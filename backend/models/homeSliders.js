const mongoose = require('mongoose');

module.exports = mongoose.model('HomeSliders', new mongoose.Schema({
    _id: String,
    sources: [String]
}));
