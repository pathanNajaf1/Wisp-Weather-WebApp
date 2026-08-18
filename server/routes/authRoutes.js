const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { register, login, getMe, saveCity, removeCity, updatePreferences } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/cities', protect, saveCity);
router.delete('/cities/:city', protect, removeCity);
router.patch('/preferences', protect, updatePreferences);

module.exports = router;
