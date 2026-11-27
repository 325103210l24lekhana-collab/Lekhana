const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { toggleFavorite, getFavorites } = require('../controllers/favoriteController');

// POST /api/favorites/:propertyId — renter toggles a property as favorite/unfavorite
router.post('/:propertyId', protect, requireRole('renter'), toggleFavorite);

// GET /api/favorites — renter retrieves all favorited properties (fully populated)
router.get('/', protect, requireRole('renter'), getFavorites);

module.exports = router;
