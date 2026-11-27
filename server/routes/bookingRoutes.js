const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const {
  createBooking,
  getMyBookings,
  getLandlordBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');

// POST /api/bookings — renter submits a booking request
router.post('/', protect, requireRole('renter'), createBooking);

// GET /api/bookings/mine — renter views their own bookings
router.get('/mine', protect, requireRole('renter'), getMyBookings);

// GET /api/bookings/landlord — landlord views all bookings for their properties
router.get('/landlord', protect, requireRole('landlord'), getLandlordBookings);

// PATCH /api/bookings/:id/status — landlord approves or rejects a booking
router.patch('/:id/status', protect, requireRole('landlord'), updateBookingStatus);

module.exports = router;
