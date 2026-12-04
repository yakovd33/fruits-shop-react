var express = require("express");
var router = express.Router();
const productModel = require("../models/productModel");
const s3 = require('../s3')
const upload = require('../middleware/upload');

// Get all products
router.get("/", async (req, res, next) => {
	res.set("content-type", "application/json");

	let { page, category_id, search, all, limit, rand, isRecommended, isHomepage, subcategory, deleted } = req.query;

	if (!page) {
		page = 1;
	}

	let result = {
		products: [],
		length: 0,
	};

	try {
		let filter;
		if (category_id) {
			if (category_id != 7) {
				filter = { category: category_id };

				if (subcategory) {
					filter['subCategory'] = subcategory;
				}
			} else {
				// Get all products on sale
				filter = { salePrice: { $ne: 0 } }
			}
		} else {
			filter = {};
		}
		filter.isDeleted = deleted === 'true' ? true : { $ne: true };

		if (search) {
			filter.name = { "$regex": search, "$options": "i" };
		}

		if (all && !limit) {
			limit = 9999;
		} else {
			if (!limit) {
				limit = 20;
			}
		}

		if (isRecommended) {
			filter.isRecommended = isRecommended;
		}

		if (isHomepage) {
			filter.isHomepage = isHomepage;
		}

		result.length = await productModel.countDocuments(filter);
		if (!rand) {
			result.products = await productModel
				.find(filter)
				.sort({ name: "asc", _id: 1 })
				.limit(parseInt(limit))
				.skip(limit * (page - 1));
		} else {
			result.products = await productModel.aggregate([
				{ $match: productModel.find(filter).cast(productModel) },
				{ $sample: { size: parseInt(limit) } }
			]);
		}
	} catch (err) {
		console.error(err);
		return res.status(500).send('שגיאה בטעינת מוצרים');
	}

	res.status(200).json(result);
});

// Move selected products to the deleted products list
router.post("/bulk-delete", async (req, res) => {
	const { ids, all, search, excludedIds } = req.body;
	if (all === true) {
		if (typeof search !== 'string' || !Array.isArray(excludedIds) || !excludedIds.every(id => typeof id === 'string')) {
			return res.status(400).send('בחירת מוצרים לא תקינה');
		}
	} else if (all !== false || !Array.isArray(ids) || !ids.length || !ids.every(id => typeof id === 'string')) {
		return res.status(400).send('בחירת מוצרים לא תקינה');
	}

	const filter = { isDeleted: { $ne: true } };
	if (all) {
		if (search) filter.name = { $regex: search, $options: 'i' };
		filter.id = { $nin: excludedIds };
	} else {
		filter.id = { $in: ids };
	}

	try {
		const result = await productModel.updateMany(filter, { $set: { isDeleted: true } });
		res.json({ modifiedCount: result.modifiedCount });
	} catch (err) {
		console.error(err);
		res.status(500).send('שגיאה במחיקת מוצרים');
	}
});

router.delete("/:id", async (req, res) => {
	try {
		const product = await productModel.findOneAndUpdate(
			{ id: req.params.id, isDeleted: { $ne: true } },
			{ $set: { isDeleted: true } }
		);
		if (!product) return res.status(404).send('המוצר לא נמצא');
		res.send(req.params.id);
	} catch (err) {
		console.error(err);
		res.status(500).send('שגיאה במחיקת המוצר');
	}
});

router.post("/restore/:id", async (req, res) => {
	try {
		const product = await productModel.findOneAndUpdate(
			{ id: req.params.id, isDeleted: true },
			{ $set: { isDeleted: false } }
		);
		if (!product) return res.status(404).send('המוצר לא נמצא');
		res.send(req.params.id);
	} catch (err) {
		console.error(err);
		res.status(500).send('שגיאה בשחזור המוצר');
	}
});

// Upload a product
router.post('/', upload.single('file'), async (req, res, next) => {
	if (req.file) {
		try {
			var product_id = Date.now();
			req.body.id = product_id;

			const fileContent = req.file.buffer;
			const params = {
				Bucket: 'pryerek-product-thumbs',
				Key: `${product_id}.jpg`, // File name you want to save as in S3
				Body: fileContent,
				ACL: 'public-read',
				ContentType: 'image/png'
			};
		
			// Uploading files to the bucket
			s3.upload(params, (err, data) => {
				if (err) {
					throw err;
				}

				let newProduct = new productModel(req.body);
				newProduct.save();
			});

			res.json({
				msg: 'מוצר נוסף בהצלחה',
				id: product_id
			});
		} catch (e) {
			console.log(e);
		}
	} else {
		res.send('');
	}
});

// Edit product
router.post('/update/:id', async (req, res, next) => {
	let id = req.params.id;

	try {
		productModel.findOneAndUpdate({ id: id }, {
			$set: req.body
		}, { upsert: true, new: true }, (err, docs) => {
			if (!err) res.send('שינוי בוצע בהצלחה.')
		});
	} catch (e) {
		console.log(e);
		res.send('')
	}
});


// Update thumb
router.post('/update_thumb/:id', upload.single('file'), async (req, res, next) => {
	let id = req.params.id;

	try {
		if (req.file) {
			const fileContent = req.file.buffer;
			const params = {
				Bucket: 'pryerek-product-thumbs',
				Key: `${id}.jpg`,
				Body: fileContent,
				ACL: 'public-read',
				ContentType: 'image/png'
			};
			console.log('rrrrr');

			s3.upload(params, (err, data) => {
				console.log('asdasd');
				console.log(data);
				console.log(err);
			});
		}
	} catch (e) {
		console.log(e);
	}

	res.send('')
});

// Preserve product details in the admin's existing gifts and orders
router.get('/admin/:id', async (req, res) => {
	try {
		const product = await productModel.findOne({ id: req.params.id });
		res.status(200).json(product || null);
	} catch (err) {
		console.error(err);
		res.status(500).send('שגיאה בטעינת המוצר');
	}
});

// Get product details
router.get('/:id', async (req, res, next) => {
	try {
		const product = await productModel.findOne({ id: req.params.id, isDeleted: { $ne: true } });
		res.status(200).json(product || null);
	} catch (err) {
		console.error(err);
		res.status(500).send('שגיאה בטעינת המוצר');
	}
});

module.exports = router;
