const Booking = require('../models/Booking');
const Property = require('../models/Property');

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
    renterApproved: false,
    landlordApproved: false,
    status: 'pending',
  });
  return res.status(201).json(booking);
};

// Contact numbers are populated only after BOTH parties have approved.
const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ renter: req.user._id })
    .populate({
      path: 'property',
      select: 'title city price landlord',
      populate: { path: 'landlord', select: 'name phone' },
    });

  const safeBookings = bookings.map((booking) => {
    const item = booking.toObject();
    // Legacy records may have status='approved' but no two-party approvals.
    // Treat them as pending and never reveal a phone unless both flags are true.
    const fullyApproved = item.status !== 'rejected' && item.renterApproved === true && item.landlordApproved === true;
    if (item.status !== 'rejected' && !fullyApproved) item.status = 'pending';
    if (!fullyApproved && item.property?.landlord) {
      item.property.landlord = { _id: item.property.landlord._id, name: item.property.landlord.name };
    }
    return item;
  });
  return res.json(safeBookings);
};

const getLandlordBookings = async (req, res) => {
  const properties = await Property.find({ landlord: req.user._id }).select('_id');
  const propertyIds = properties.map((property) => property._id);
  const bookings = await Booking.find({ property: { $in: propertyIds } })
    .populate('renter', 'name phone')
    .populate('property', 'title');

  const safeBookings = bookings.map((booking) => {
    const item = booking.toObject();
    // Legacy records may have status='approved' but no two-party approvals.
    const fullyApproved = item.status !== 'rejected' && item.renterApproved === true && item.landlordApproved === true;
    if (item.status !== 'rejected' && !fullyApproved) item.status = 'pending';
    if (!fullyApproved && item.renter) {
      item.renter = { _id: item.renter._id, name: item.renter.name };
    }
    return item;
  });
  return res.json(safeBookings);
};

// Landlord approval is only one half of the approval process.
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
  if (booking.status === 'rejected') {
    return res.status(400).json({ message: 'This booking has already been rejected.' });
  }

  if (status === 'rejected') {
    booking.status = 'rejected';
  } else {
    booking.landlordApproved = true;
    booking.status = booking.renterApproved ? 'approved' : 'pending';
  }
  return res.json(await booking.save());
};

// Renter gives the second approval after the landlord approves.
const confirmBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.renter.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'You can only confirm your own booking.' });
  }
  if (booking.status === 'rejected') {
    return res.status(400).json({ message: 'This booking was rejected.' });
  }
  booking.renterApproved = true;
  booking.status = booking.landlordApproved ? 'approved' : 'pending';
  return res.json(await booking.save());
};

module.exports = { createBooking, getMyBookings, getLandlordBookings, updateBookingStatus, confirmBooking };
