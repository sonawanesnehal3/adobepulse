const aepService = require('../services/aepService');
const express = require('express');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const products = await aepService.getAepUserDataByEmail(req.query.email);
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/events', async (req, res) => {
    try {
        const events = await aepService.getAepUserEventsByECID(req.query.ecid);
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
