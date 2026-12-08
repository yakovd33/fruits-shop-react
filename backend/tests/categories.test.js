const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const Category = require('../models/category');
const categoriesRouter = require('../routes/categories');

test('categories endpoint returns current categories and reports database errors', async (t) => {
    const originalFind = Category.find;
    const app = express();
    app.use('/categories', categoriesRouter);
    const server = await new Promise((resolve) => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    t.after(() => {
        Category.find = originalFind;
        server.close();
    });
    const url = `http://127.0.0.1:${server.address().port}/categories`;

    Category.find = async () => [{ id: 42, name: 'קטגוריה חדשה' }];
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), [{ id: 42, name: 'קטגוריה חדשה' }]);

    Category.find = async () => { throw new Error('database unavailable'); };
    const failed = await fetch(url);
    assert.equal(failed.status, 500);
    assert.match(await failed.text(), /שגיאה/);
});
