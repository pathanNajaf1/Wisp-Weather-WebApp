const express = require('express');
const { getHistory, snapshotNow } = require('../controllers/historyController');

const router = express.Router();

router.get('/:city', getHistory);
router.post('/snapshot-now/:city', snapshotNow); // manual trigger, handy for testing

module.exports = router;
