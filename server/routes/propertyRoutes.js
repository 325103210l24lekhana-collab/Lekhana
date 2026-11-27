const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const {
  getProperties,
  getPropertyById,
  getMyListings,
  createProperty,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');

// IMPORTANT: /mine must be declared before /:id so Express doesn't treat
// the literal string "mine" as an ID parameter.

// GET /api/properties/mine — landlord's own listings
router.get('/mine', protect, requireRole('landlord'), getMyListings);

// GET /api/properties — browse all (with optional city + maxPrice query params)
router.get('/', protect, getProperties);

// GET /api/properties/:id — single property detail
router.get('/:id', protect, getPropertyById);

// POST /api/properties — create a new property (landlords only)
router.post('/', protect, requireRole('landlord'), createProperty);

// PUT /api/properties/:id — update a property (owner landlord only)
router.put('/:id', protect, requireRole('landlord'), updateProperty);

// DELETE /api/properties/:id — delete a property + cascade bookings (owner landlord only)
router.delete('/:id', protect, requireRole('landlord'), deleteProperty);

module.exports = router;
