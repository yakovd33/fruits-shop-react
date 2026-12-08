const mongoose = require('mongoose');

const TopMenuSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    items: { type: [mongoose.Schema.Types.Mixed], default: [] }
});

module.exports = mongoose.model('TopMenu', TopMenuSchema);
