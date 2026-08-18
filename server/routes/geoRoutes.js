const express = require('express');
const { searchCities } = require('../controllers/geoController');

const router = express.Router();

router.get('/search', searchCities);

module.exports = router;
