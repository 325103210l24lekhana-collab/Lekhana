const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const {
  createBooking,
  getMyBookings,
  getLandlordBookings,
  updateBookingStatus,
  confirmBooking,
} = require('../controllers/bookingController');

router.post('/', protect, requireRole('renter'), createBooking);
router.get('/mine', protect, requireRole('renter'), getMyBookings);
router.get('/landlord', protect, requireRole('landlord'), getLandlordBookings);
router.patch('/:id/status', protect, requireRole('landlord'), updateBookingStatus);
router.patch('/:id/confirm', protect, requireRole('renter'), confirmBooking);

module.exports = router;
