const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const TopMenu = require('../models/topMenu');
const topMenuRouter = require('../routes/topMenu');

test('top menu saves category and custom links without losing their targets', async (t) => {
    const originalUpdate = TopMenu.findOneAndUpdate;
    const app = express();
    app.use(express.json());
    app.use('/top-menu', topMenuRouter);
    const server = await new Promise((resolve) => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    t.after(() => {
        TopMenu.findOneAndUpdate = originalUpdate;
        server.close();
    });
    const url = `http://127.0.0.1:${server.address().port}/top-menu`;
    const save = async (items) => fetch(url, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items })
    });
    TopMenu.findOneAndUpdate = async (query, update) => ({ items: update.$set.items });

    const base = { menuImage: '/images/menu-images/sales.png', fallbackSubCategories: [] };
    const items = [
        { ...base, id: 1, type: 'category', categoryId: 42, href: '/category/42', title: 'קטגוריה' },
        { ...base, id: 2, type: 'custom', categoryId: null, href: '/about', title: 'אודות' },
        { ...base, id: 3, type: 'custom', categoryId: null, href: 'https://example.com/path', title: 'קישור' },
        { ...base, id: 4, href: '/category/4', title: 'ישן' }
    ];
    const response = await save(items);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), items);

    assert.equal((await save([{ ...items[0], href: '/category/1' }])).status, 400);
    assert.equal((await save([{ ...items[1], href: '//example.com' }])).status, 400);
    assert.equal((await save([{ ...items[1], href: 'javascript:alert(1)' }])).status, 400);
    assert.equal((await save([{ ...items[1], categoryId: 42 }])).status, 400);
    assert.equal((await save([items[0], items[0]])).status, 400);
});

test('menu subitems retain their order, links and explicit empty lists', async (t) => {
    const originalUpdate = TopMenu.findOneAndUpdate;
    const app = express();
    app.use(express.json());
    app.use('/top-menu', topMenuRouter);
    const server = await new Promise((resolve) => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    t.after(() => {
        TopMenu.findOneAndUpdate = originalUpdate;
        server.close();
    });
    TopMenu.findOneAndUpdate = async (query, update) => ({ items: update.$set.items });
    const url = `http://127.0.0.1:${server.address().port}/top-menu`;
    const save = async (items) => fetch(url, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items })
    });
    const base = { type: 'custom', categoryId: null, href: '/about', title: 'אודות', menuImage: '', fallbackSubCategories: [] };
    const subItems = [
        { title: 'פירות', href: '/category/42/?subcategory=%D7%A4%D7%A8%D7%99' },
        { title: 'אתר', href: 'https://example.com' }
    ];
    const items = [{ ...base, id: 1, subItems }, { ...base, id: 2, subItems: [] }, { ...base, id: 3 }];
    const response = await save(items);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), items);
    assert.equal((await save([{ ...items[0], subItems: [{ title: 'קישור', href: 'javascript:alert(1)' }] }])).status, 400);
    assert.equal((await save([{ ...items[0], subItems: [{ title: ' ', href: '/about' }] }])).status, 400);
    assert.equal((await save([{ ...items[0], subItems: 'invalid' }])).status, 400);
});
