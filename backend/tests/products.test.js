const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const Product = require('../models/productModel');
const productsRouter = require('../routes/products');
const ordersRouter = require('../routes/orders');

test('soft-deleted products are hidden, recoverable, and cannot be ordered', async (t) => {
    const originals = {
        find: Product.find,
        findOne: Product.findOne,
        findOneAndUpdate: Product.findOneAndUpdate,
        updateMany: Product.updateMany,
        countDocuments: Product.countDocuments,
        aggregate: Product.aggregate
    };
    const app = express();
    app.use(express.json());
    app.use('/products', productsRouter);
    app.use('/orders', ordersRouter);
    const server = await new Promise((resolve) => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    t.after(() => {
        Object.assign(Product, originals);
        server.close();
    });
    const url = `http://127.0.0.1:${server.address().port}`;
    const request = async (path, options) => {
        const response = await fetch(url + path, options);
        return { status: response.status, body: await response.json() };
    };
    const post = (body) => ({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
    });

    await t.test('list, search and random queries exclude deleted products', async () => {
        let countFilter;
        let listFilter;
        let pipeline;
        Product.countDocuments = async (filter) => { countFilter = filter; return 1; };
        Product.find = (filter) => {
            listFilter = filter;
            const query = originals.find.call(Product, filter);
            query.sort = () => ({ limit: () => ({ skip: async () => [{ id: '1' }] }) });
            return query;
        };
        Product.aggregate = async (stages) => { pipeline = stages; return [{ id: '1' }]; };

        assert.equal((await request('/products?search=apple')).body.length, 1);
        assert.deepEqual(countFilter.isDeleted, { $ne: true });
        assert.deepEqual(listFilter.name, { $regex: 'apple', $options: 'i' });
        await request('/products?deleted=true');
        assert.equal(listFilter.isDeleted, true);
        await request('/products?rand=true&category_id=2&isHomepage=true&limit=3');
        assert.deepEqual(pipeline[0].$match.isDeleted, { $ne: true });
        assert.equal(pipeline[0].$match.category, 2);
        assert.equal(pipeline[0].$match.isHomepage, true);
        assert.equal(pipeline[1].$sample.size, 3);
    });

    await t.test('detail excludes deleted products', async () => {
        Product.findOne = async (filter) => {
            assert.deepEqual(filter, { id: '1', isDeleted: { $ne: true } });
            return null;
        };
        assert.equal((await request('/products/1')).body, null);
    });

    await t.test('admin can still see deleted product details in existing orders and gifts', async () => {
        Product.findOne = async (filter) => {
            assert.deepEqual(filter, { id: '1' });
            return { id: '1', isDeleted: true };
        };
        assert.equal((await request('/products/admin/1')).body.isDeleted, true);
    });

    await t.test('bulk selection respects search and individual exclusions', async () => {
        let filter;
        let update;
        Product.updateMany = async (query, change) => {
            filter = query;
            update = change;
            return { modifiedCount: 2 };
        };
        const result = await request('/products/bulk-delete', post({ all: true, search: 'apple', excludedIds: ['2'] }));
        assert.equal(result.body.modifiedCount, 2);
        assert.deepEqual(filter, { isDeleted: { $ne: true }, name: { $regex: 'apple', $options: 'i' }, id: { $nin: ['2'] } });
        assert.deepEqual(update, { $set: { isDeleted: true } });
        await request('/products/bulk-delete', post({ all: false, ids: ['1', '3'] }));
        assert.deepEqual(filter.id, { $in: ['1', '3'] });
        const invalid = await fetch(url + '/products/bulk-delete', post({ all: false, ids: [] }));
        assert.equal(invalid.status, 400);
    });

    await t.test('single delete and restore update state only after database success', async () => {
        const calls = [];
        Product.findOneAndUpdate = async (filter, update) => { calls.push({ filter, update }); return { id: '1' }; };
        assert.equal((await fetch(url + '/products/1', { method: 'DELETE' })).status, 200);
        assert.equal((await fetch(url + '/products/restore/1', post({}))).status, 200);
        assert.deepEqual(calls, [
            { filter: { id: '1', isDeleted: { $ne: true } }, update: { $set: { isDeleted: true } } },
            { filter: { id: '1', isDeleted: true }, update: { $set: { isDeleted: false } } }
        ]);
        Product.findOneAndUpdate = async () => null;
        assert.equal((await fetch(url + '/products/restore/1', post({}))).status, 404);
    });

    await t.test('checkout rejects a deleted product or gift', async () => {
        Product.findOne = async () => ({ name: 'תפוח', isDeleted: true });
        const cartResult = await request('/orders', post({ cart: JSON.stringify([{ id: '1', amount: 1 }]) }));
        assert.equal(cartResult.status, 400);
        assert.match(cartResult.body.msg, /תפוח/);
        const giftResult = await request('/orders', post({ cart: '[]', gift: '1' }));
        assert.equal(giftResult.status, 400);
        assert.match(giftResult.body.msg, /מתנה/);
    });
});
