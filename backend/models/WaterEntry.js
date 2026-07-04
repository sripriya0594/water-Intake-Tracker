const mongoose = require('mongoose');

const WaterEntrySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
    intakeML: { type: Number, required: true }
});

module.exports = mongoose.model('WaterEntry', WaterEntrySchema);
