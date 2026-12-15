const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const { transform } = require('next/dist/build/swc');

const loadTranspiledModule = async (relativePath) => {
    const file = path.resolve(__dirname, relativePath);
    const result = await transform(fs.readFileSync(file, 'utf8'), {
        filename: file,
        jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'classic' } } },
        module: { type: 'commonjs' }
    });
    const loaded = new Module(file, module);
    loaded.filename = file;
    loaded.paths = Module._nodeModulePaths(path.dirname(file));
    loaded._compile(result.code, file);
    return loaded.exports;
};

test('calculateCartSummary subtracts quantity discounts from checkout subtotal', async () => {
    const { calculateCartSummary } = await loadTranspiledModule('../helpers/CartHelper.js');

    const raspberrySummary = await calculateCartSummary(
        [{ id: 'prod-raspberry', price: 35, amount: 4 }],
        {
            apiUrl: 'https://api.example.test',
            fetcher: async (url) => {
                assert.equal(url, 'https://api.example.test/discounts/product_discount/prod-raspberry/4');
                return { data: '40' };
            }
        }
    );

    assert.deepEqual(raspberrySummary, {
        saleSubtotal: 140,
        productDiscount: 40,
        appliedProductDiscount: 40,
        subtotalAfterDiscounts: 100
    });

    const pearSummary = await calculateCartSummary(
        [{ id: 'prod-pear', price: 20, amount: 3 }],
        {
            apiUrl: 'https://api.example.test',
            fetcher: async () => ({ data: 10 })
        }
    );

    assert.deepEqual(pearSummary, {
        saleSubtotal: 60,
        productDiscount: 10,
        appliedProductDiscount: 10,
        subtotalAfterDiscounts: 50
    });

    const clampedSummary = await calculateCartSummary(
        [{ id: 'prod-cheap', price: 10, amount: 1 }],
        {
            apiUrl: 'https://api.example.test',
            fetcher: async () => ({ data: 25 })
        }
    );

    assert.deepEqual(clampedSummary, {
        saleSubtotal: 10,
        productDiscount: 25,
        appliedProductDiscount: 10,
        subtotalAfterDiscounts: 0
    });

    const fallbackSummary = await calculateCartSummary(
        [{ id: 'prod-err', price: 30, amount: 2 }],
        {
            apiUrl: 'https://api.example.test',
            fetcher: async () => {
                throw new Error('network error');
            }
        }
    );

    assert.deepEqual(fallbackSummary, {
        saleSubtotal: 60,
        productDiscount: 0,
        appliedProductDiscount: 0,
        subtotalAfterDiscounts: 60
    });
});
