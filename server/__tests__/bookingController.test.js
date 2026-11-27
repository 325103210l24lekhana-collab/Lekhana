'use strict';

process.env.JWT_SECRET = 'test_secret_for_unit_tests';

jest.mock('../models/Booking', () => ({
  create: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
}));
jest.mock('../models/Property', () => ({
  find: jest.fn(),
  findById: jest.fn(),
}));

const {
  createBooking,
  getMyBookings,
  getLandlordBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');

const Booking = require('../models/Booking');
const Property = require('../models/Property');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => jest.clearAllMocks());

const renter = { _id: 'renter1', toString: () => 'renter1' };
const landlord = { _id: 'landlord1', toString: () => 'landlord1' };

// ── createBooking ─────────────────────────────────────────────

describe('bookingController — createBooking', () => {
  it('returns 400 when property is missing', async () => {
    const req = { body: { moveInDate: '2025-01-01', endDate: '2025-02-01' }, user: renter };
    const res = mockRes();
    await createBooking(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when moveInDate is missing', async () => {
    const req = { body: { property: 'p1', endDate: '2025-02-01' }, user: renter };
    const res = mockRes();
    await createBooking(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when endDate is missing', async () => {
    const req = { body: { property: 'p1', moveInDate: '2025-01-01' }, user: renter };
    const res = mockRes();
    await createBooking(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 404 when the property does not exist', async () => {
    Property.findById.mockResolvedValue(null);
    const req = {
      body: { property: 'badid', moveInDate: '2025-01-01', endDate: '2025-02-01' },
      user: renter,
    };
    const res = mockRes();
    await createBooking(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('always forces status to pending regardless of body status', async () => {
    Property.findById.mockResolvedValue({ _id: 'p1' });
    Booking.create.mockImplementation((data) => Promise.resolve(data));
    const req = {
      body: { property: 'p1', moveInDate: '2025-01-01', endDate: '2025-02-01', status: 'approved' },
      user: renter,
    };
    const res = mockRes();
    await createBooking(req, res);
    const createdData = Booking.create.mock.calls[0][0];
    expect(createdData.status).toBe('pending');
  });

  it('returns 201 on successful booking', async () => {
    Property.findById.mockResolvedValue({ _id: 'p1' });
    Booking.create.mockResolvedValue({ _id: 'b1', status: 'pending' });
    const req = {
      body: { property: 'p1', moveInDate: '2025-01-01', endDate: '2025-02-01' },
      user: renter,
    };
    const res = mockRes();
    await createBooking(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

// ── updateBookingStatus ────────────────────────────────────────

describe('bookingController — updateBookingStatus', () => {
  it('returns 400 for an invalid status value', async () => {
    const req = { params: { id: 'b1' }, body: { status: 'canceled' }, user: landlord };
    const res = mockRes();
    await updateBookingStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 404 when booking is not found', async () => {
    Booking.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(null) });
    const req = { params: { id: 'missing' }, body: { status: 'approved' }, user: landlord };
    const res = mockRes();
    await updateBookingStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('returns 403 when booking belongs to another landlord\'s property', async () => {
    const fakeBooking = {
      _id: 'b1',
      property: { landlord: { toString: () => 'otherLandlord' } },
    };
    Booking.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(fakeBooking) });
    const req = { params: { id: 'b1' }, body: { status: 'approved' }, user: landlord };
    const res = mockRes();
    await updateBookingStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('approves booking when landlord owns the property', async () => {
    const fakeBooking = {
      _id: 'b1',
      property: { landlord: { toString: () => 'landlord1' } },
      status: 'pending',
      save: jest.fn().mockResolvedValue({ _id: 'b1', status: 'approved' }),
    };
    Booking.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(fakeBooking) });
    const req = { params: { id: 'b1' }, body: { status: 'approved' }, user: landlord };
    const res = mockRes();
    await updateBookingStatus(req, res);
    expect(fakeBooking.status).toBe('approved');
    expect(fakeBooking.save).toHaveBeenCalled();
  });

  it('rejects booking when landlord owns the property', async () => {
    const fakeBooking = {
      _id: 'b1',
      property: { landlord: { toString: () => 'landlord1' } },
      status: 'pending',
      save: jest.fn().mockResolvedValue({ _id: 'b1', status: 'rejected' }),
    };
    Booking.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(fakeBooking) });
    const req = { params: { id: 'b1' }, body: { status: 'rejected' }, user: landlord };
    const res = mockRes();
    await updateBookingStatus(req, res);
    expect(fakeBooking.status).toBe('rejected');
  });
});

// ── getMyBookings ──────────────────────────────────────────────

describe('bookingController — getMyBookings', () => {
  it('returns only the renter\'s bookings', async () => {
    const fakeBookings = [{ _id: 'b1', renter: 'renter1' }];
    Booking.find.mockReturnValue({ populate: jest.fn().mockResolvedValue(fakeBookings) });
    const req = { user: renter };
    const res = mockRes();
    await getMyBookings(req, res);
    // Verify it filtered by the renter's id
    const filterArg = Booking.find.mock.calls[0][0];
    expect(filterArg).toEqual({ renter: renter._id });
    expect(res.json).toHaveBeenCalledWith(fakeBookings);
  });
});
