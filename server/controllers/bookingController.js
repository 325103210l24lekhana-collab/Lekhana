const Booking = require('../models/Booking');
const Property = require('../models/Property');

// @desc Submit a booking request (status always starts as 'pending')
// @route POST /api/bookings
// @access Protected (renter only)
const createBooking = async (req, res) => {
  const { property, moveInDate, endDate } = req.body;

  if (!property || !moveInDate || !endDate) {
    return res.status(400).json({ message: 'property, moveInDate, and endDate are required' });
  }

  const moveIn = new Date(moveInDate);
  const end = new Date(endDate);
  if (Number.isNaN(moveIn.getTime()) || Number.isNaN(end.getTime())) {
    return res.status(400).json({ message: 'Please provide valid booking dates.' });
  }
  if (moveIn >= end) {
    return res.status(400).json({ message: 'Move-in date must be before the end date.' });
  }

  const existingProperty = await Property.findById(property);
  if (!existingProperty) return res.status(404).json({ message: 'Property not found' });

  const booking = await Booking.create({
    property,
    renter: req.user._id,
    moveInDate: moveIn,
    endDate: end,
    status: 'pending',
  });
  return res.status(201).json(booking);
};

// @desc Get renter bookings; reveal landlord contact only for approved bookings.
const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ renter: req.user._id })
    .populate({
      path: 'property',
      select: 'title city price landlord',
      populate: { path: 'landlord', select: 'name email phone' },
    });

  const safeBookings = bookings.map((booking) => {
    const item = booking.toObject();
    if (item.status !== 'approved' && item.property?.landlord) {
      item.property.landlord = { _id: item.property.landlord._id, name: item.property.landlord.name };
    }
    return item;
  });
  return res.json(safeBookings);
};

// @desc Get landlord bookings; reveal renter contact only for approved bookings.
const getLandlordBookings = async (req, res) => {
  const properties = await Property.find({ landlord: req.user._id }).select('_id');
  const propertyIds = properties.map((property) => property._id);
  const bookings = await Booking.find({ property: { $in: propertyIds } })
    .populate('renter', 'name email phone')
    .populate('property', 'title');

  const safeBookings = bookings.map((booking) => {
    const item = booking.toObject();
    if (item.status !== 'approved' && item.renter) {
      item.renter = { _id: item.renter._id, name: item.renter.name };
    }
    return item;
  });
  return res.json(safeBookings);
};

// @desc Approve or reject a booking (landlord must own the booking's property)
const updateBookingStatus = async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: "status must be 'approved' or 'rejected'" });
  }

  const booking = await Booking.findById(req.params.id).populate('property', 'landlord');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (!booking.property) return res.status(404).json({ message: 'The property for this booking no longer exists.' });
  if (booking.property.landlord.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Forbidden: you do not own this property' });
  }

  booking.status = status;
  const updatedBooking = await booking.save();
  return res.json(updatedBooking);
};

module.exports = { createBooking, getMyBookings, getLandlordBookings, updateBookingStatus };
