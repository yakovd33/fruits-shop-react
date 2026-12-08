const express = require('express');
const router = express.Router();
const topMenuModel = require('../models/topMenu');
const s3 = require('../s3');
const upload = require('../middleware/upload');

const isValidCustomLink = (href) => {
    if (typeof href !== 'string' || href.length > 2048 || /[\u0000-\u0020\\]/.test(href)) return false;
    if (href.startsWith('/') && !href.startsWith('//')) return true;
    try {
        const url = new URL(href);
        return (url.protocol === 'http:' || url.protocol === 'https:') && !!url.hostname;
    } catch (error) {
        return false;
    }
};

const validateItems = (items) => {
    if (!Array.isArray(items) || items.length > 30) return false;

    const ids = new Set();
    return items.every((item) => {
        if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || ids.has(item.id)) return false;
        if (typeof item.title !== 'string' || !item.title.trim() || item.title.length > 100) return false;
        if (item.type === 'category') {
            if (!Number.isSafeInteger(item.categoryId) || item.categoryId < 1 ||
                item.href !== `/category/${item.categoryId}`) return false;
        } else if (item.type === 'custom') {
            if (item.categoryId !== null || !isValidCustomLink(item.href)) return false;
        } else if (item.type === undefined) {
            if (!isValidCustomLink(item.href) || !item.href.startsWith('/')) return false;
        } else {
            return false;
        }
        if (typeof item.menuImage !== 'string' || item.menuImage.length > 2048) return false;
        if (!Array.isArray(item.fallbackSubCategories) ||
            !item.fallbackSubCategories.every((name) => typeof name === 'string')) return false;
        if (item.subItems !== undefined &&
            (!Array.isArray(item.subItems) || item.subItems.length > 30 ||
                !item.subItems.every((sub) => sub && typeof sub.title === 'string' &&
                    sub.title.trim() && sub.title.length <= 100 && isValidCustomLink(sub.href)))) return false;

        ids.add(item.id);
        return true;
    });
};

router.get('/', async (req, res) => {
    try {
        const menu = await topMenuModel.findOne({ key: 'main' }).lean();
        res.status(200).json(menu ? menu.items : null);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'טעינת התפריט נכשלה' });
    }
});

router.put('/', async (req, res) => {
    const { items } = req.body;
    if (!validateItems(items)) {
        return res.status(400).json({ message: 'נתוני התפריט אינם תקינים' });
    }

    const normalizedItems = items.map((item) => ({
        id: item.id,
        ...(item.type ? { type: item.type, categoryId: item.categoryId } : {}),
        title: item.title.trim(),
        href: item.href,
        menuImage: item.menuImage,
        fallbackSubCategories: item.fallbackSubCategories,
        ...(item.subItems !== undefined ? {
            subItems: item.subItems.map((sub) => ({ title: sub.title.trim(), href: sub.href }))
        } : {})
    }));

    try {
        const menu = await topMenuModel.findOneAndUpdate(
            { key: 'main' },
            { $set: { items: normalizedItems } },
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json(menu.items);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'שמירת התפריט נכשלה' });
    }
});

router.post('/image', upload.single('file'), async (req, res) => {
    if (!req.file || !req.file.mimetype.startsWith('image/')) {
        return res.status(400).json({ message: 'יש לבחור קובץ תמונה' });
    }

    const extension = req.file.mimetype.split('/')[1].replace(/[^a-z0-9]/gi, '') || 'image';
    const params = {
        Bucket: 'pryerek-product-thumbs',
        Key: `menu-images/menu-${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`,
        Body: req.file.buffer,
        ACL: 'public-read',
        ContentType: req.file.mimetype
    };

    try {
        const uploaded = await s3.upload(params).promise();
        res.status(201).json({ url: uploaded.Location });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'העלאת תמונת התפריט נכשלה' });
    }
});

module.exports = router;
