const express = require('express');
const router = express.Router();
const { toggleBookmark } = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

router.post('/toggle', protect, toggleBookmark);

module.exports = router;