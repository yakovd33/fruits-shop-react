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
        const categoryIds = sources.filter(source => source !== 'weekly').map(Number);
        const existing = new Set((await Category.distinct('id', { id: { $in: categoryIds } })).map(String));
        if (sources.some(source => source !== 'weekly' && !existing.has(source))) {
            return res.status(400).json({ message: 'אחת הקטגוריות כבר אינה זמינה' });
        }
        await HomeSliders.findByIdAndUpdate('home', { $set: { sources } }, { upsert: true });
        res.json(sources);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
