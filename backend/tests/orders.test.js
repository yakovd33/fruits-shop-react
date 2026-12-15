const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const axios = require('axios').default;
const Product = require('../models/productModel');
const Discount = require('../models/discountModel');
const Order = require('../models/orderModel');
const City = require('../models/cityModel');
const ordersRouter = require('../routes/orders');

test('orders route applies product quantity discounts and unitType pricing before charging', async (t) => {
    const originals = {
        productFindOne: Product.findOne,
        discountFind: Discount.find,
        cityFindOne: City.findOne,
        orderSave: Order.prototype.save,
        axiosPost: axios.post
    };

    const app = express();
    app.use(express.json());
    app.use('/orders', ordersRouter);

    const server = await new Promise((resolve) => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });

    t.after(() => {
        Product.findOne = originals.productFindOne;
        Discount.find = originals.discountFind;
        City.findOne = originals.cityFindOne;
        Order.prototype.save = originals.orderSave;
        axios.post = originals.axiosPost;
        server.close();
    });

    const url = `http://127.0.0.1:${server.address().port}`;
    const postOrder = async (body) => {
        const response = await fetch(`${url}/orders`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body)
        });
        return { status: response.status, body: await response.json() };
    };

    const mockOrderFlow = ({ productsById, discountsByProduct, cityPrice = 25 }) => {
        const captured = { savedPrice: null, meshulamSum: null };

        Product.findOne = async ({ _id }) => productsById[_id] || null;
        Discount.find = ({ product }) => ({
            sort: async () => discountsByProduct[product] || []
        });
        City.findOne = async () => ({ price: cityPrice });
        Order.prototype.save = async function () {
            captured.savedPrice = this.price;
            return this;
        };
        axios.post = async (_endpoint, params) => {
            captured.meshulamSum = params.get('sum');
            return { data: { data: { url: 'https://secure.meshulam.co.il/pay/mock' } } };
        };

        return captured;
    };

    await t.test('applies 40 NIS quantity discount on 4x35 NIS item and charges 100 NIS with free shipping', async () => {
        const captured = mockOrderFlow({
            productsById: {
                'prod-raspberry': { _id: 'prod-raspberry', name: 'פטל אדום', price: 35, salePrice: 0, unitType: 'יחידה' }
            },
            discountsByProduct: {
                'prod-raspberry': [{ amount: 4, discount: 40 }]
            }
        });

        const res = await postOrder({
            fullname: 'ישראל ישראלי',
            email: 'test@example.com',
            phone: '0501234567',
            city: 'city-1',
            street: 'הרצל',
            apartment: '1',
            cart: JSON.stringify([{ id: 'prod-raspberry', amount: 4, unit: 'יחידה' }])
        });

        assert.equal(res.status, 200);
        assert.equal(captured.savedPrice, '100');
        assert.equal(captured.meshulamSum, '100');
    });

    await t.test('applies 10 NIS quantity discount on 3x20 NIS item and charges 50 NIS with free shipping', async () => {
        const captured = mockOrderFlow({
            productsById: {
                'prod-pear': { _id: 'prod-pear', name: 'אגס בוסקה חום', price: 20, salePrice: 0, unitType: 'יחידה' }
            },
            discountsByProduct: {
                'prod-pear': [{ amount: 3, discount: 10 }]
            }
        });

        const res = await postOrder({
            fullname: 'ישראל ישראלי',
            email: 'test@example.com',
            phone: '0501234567',
            city: 'city-1',
            street: 'הרצל',
            apartment: '1',
            cart: JSON.stringify([{ id: 'prod-pear', amount: 3, unit: 'יחידה' }])
        });

        assert.equal(res.status, 200);
        assert.equal(captured.savedPrice, '50');
        assert.equal(captured.meshulamSum, '50');
    });

    await t.test('uses priceKg/salePriceKg when unitType is both and customer selects kg', async () => {
        const captured = mockOrderFlow({
            productsById: {
                'prod-both': { _id: 'prod-both', name: 'אבוקדו', price: 10, salePrice: 0, priceKg: 28, salePriceKg: 24, unitType: 'both' }
            },
            discountsByProduct: {
                'prod-both': [{ amount: 4, discount: 16 }]
            }
        });

        const res = await postOrder({
            fullname: 'ישראל ישראלי',
            email: 'test@example.com',
            phone: '0501234567',
            city: 'city-1',
            street: 'הרצל',
            apartment: '1',
            cart: JSON.stringify([{ id: 'prod-both', amount: 4, unit: 'ק״ג' }])
        });

        assert.equal(res.status, 200);
        assert.equal(captured.savedPrice, '80');
        assert.equal(captured.meshulamSum, '80');
    });
});
