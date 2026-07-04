const express = require('express');
const router = express.Router();
const WaterEntry = require('../models/WaterEntry');
const User = require('../models/User');

// Add daily intake
router.post('/add', async (req, res) => {
    const { userId, intakeML } = req.body;
    try {
        const entry = new WaterEntry({ userId, intakeML });
        await entry.save();
        res.json({ msg: 'Water intake added' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get daily intake
router.get('/:userId', async (req, res) => {
    try {
        const entries = await WaterEntry.find({ userId: req.params.userId });
        res.json(entries);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
