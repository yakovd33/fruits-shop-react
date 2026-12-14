const express = require('express');
const HomeSliders = require('../models/homeSliders');
const Category = require('../models/category');
const router = express.Router();

router.get('/', async (req, res, next) => {
    try {
        const config = await HomeSliders.findById('home').lean();
        res.json(config ? config.sources : null);
    } catch (error) {
        next(error);
    }
});

router.put('/', async (req, res, next) => {
    const sources = req.body.sources;
    if (!Array.isArray(sources) || sources.some(source =>
        typeof source !== 'string' || (source !== 'weekly' &&
        (!/^[1-9]\d*$/.test(source) || !Number.isSafeInteger(Number(source)))))) {
        return res.status(400).json({ message: 'בחירת הסליידרים אינה תקינה' });
    }

    try {
        // The storefront also supports these built-in category pages.
        const supported = new Set(['weekly', '2', '1', '25', '28', '4', '7']);
        const custom = sources.filter(source => !supported.has(source)).map(Number);
        if (custom.length) {
            const existing = await Category.distinct('id', { id: { $in: custom } });
            existing.forEach(id => supported.add(String(id)));
        }
        if (sources.some(source => !supported.has(source))) {
            return res.status(400).json({ message: 'אחת הקטגוריות כבר אינה זמינה' });
        }
        await HomeSliders.findByIdAndUpdate('home', { $set: { sources } }, { upsert: true });
        res.json(sources);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
