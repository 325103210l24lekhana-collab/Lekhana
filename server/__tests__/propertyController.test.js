'use strict';

process.env.JWT_SECRET = 'test_secret_for_unit_tests';

jest.mock('../models/Property', () => ({
  find: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));
jest.mock('../models/Booking', () => ({
  deleteMany: jest.fn(),
  find: jest.fn(),
}));

const {
  createProperty,
  updateProperty,
  deleteProperty,
  getProperties,
  getPropertyById,
  getMyListings,
} = require('../controllers/propertyController');

const Property = require('../models/Property');
const Booking = require('../models/Booking');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => jest.clearAllMocks());

const landlord = { _id: 'landlord1', toString: () => 'landlord1' };
const validBody = {
  title: 'Nice Flat',
  city: 'London',
  address: '1 Baker St',
  price: 1200,
  images: ['https://res.cloudinary.com/demo/image/upload/sample.jpg'],
};

// ── createProperty ─────────────────────────────────────────────

describe('propertyController — createProperty', () => {
  it('returns 400 when title is missing', async () => {
    const req = { body: { ...validBody, title: undefined }, user: landlord };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when city is missing', async () => {
    const req = { body: { ...validBody, city: undefined }, user: landlord };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when address is missing', async () => {
    const req = { body: { ...validBody, address: undefined }, user: landlord };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when price is missing', async () => {
    const req = { body: { ...validBody, price: undefined }, user: landlord };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 for a non-Cloudinary image URL', async () => {
    const req = {
      body: { ...validBody, images: ['https://imgur.com/abc.jpg'] },
      user: landlord,
    };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 201 and creates property for valid input', async () => {
    Property.create.mockResolvedValue({ _id: 'p1', ...validBody, landlord: 'landlord1' });
    const req = { body: validBody, user: landlord };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('allows empty images array', async () => {
    Property.create.mockResolvedValue({ _id: 'p2', ...validBody, images: [], landlord: 'landlord1' });
    const req = { body: { ...validBody, images: [] }, user: landlord };
    const res = mockRes();
    await createProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

// ── updateProperty ─────────────────────────────────────────────

describe('propertyController — updateProperty (ownership)', () => {
  const ownedProp = {
    _id: 'p1',
    landlord: { toString: () => 'landlord1' },
    save: jest.fn().mockResolvedValue({ _id: 'p1', title: 'Updated' }),
  };

  it('returns 404 when property is not found', async () => {
    Property.findById.mockResolvedValue(null);
    const req = { params: { id: 'bad' }, body: { title: 'X' }, user: landlord };
    const res = mockRes();
    await updateProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('returns 403 when requester does not own the property', async () => {
    const otherProp = { _id: 'p2', landlord: { toString: () => 'otherLandlord' } };
    Property.findById.mockResolvedValue(otherProp);
    const req = { params: { id: 'p2' }, body: { title: 'X' }, user: landlord };
    const res = mockRes();
    await updateProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('succeeds when requester owns the property', async () => {
    Property.findById.mockResolvedValue(ownedProp);
    const req = { params: { id: 'p1' }, body: { title: 'Updated' }, user: landlord };
    const res = mockRes();
    await updateProperty(req, res);
    expect(res.status).not.toHaveBeenCalledWith(403);
    expect(ownedProp.save).toHaveBeenCalled();
  });

  it('returns 400 for a non-Cloudinary URL on update', async () => {
    Property.findById.mockResolvedValue(ownedProp);
    const req = {
      params: { id: 'p1' },
      body: { images: ['https://notcloudinary.com/img.png'] },
      user: landlord,
    };
    const res = mockRes();
    await updateProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});

// ── deleteProperty ─────────────────────────────────────────────

describe('propertyController — deleteProperty', () => {
  it('returns 403 when requester does not own the property', async () => {
    Property.findById.mockResolvedValue({
      _id: 'p3',
      landlord: { toString: () => 'otherLandlord' },
    });
    const req = { params: { id: 'p3' }, user: landlord };
    const res = mockRes();
    await deleteProperty(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('deletes property and cascades to bookings', async () => {
    const propId = { toString: () => 'p4', valueOf: () => 'p4' };
    Property.findById.mockResolvedValue({
      _id: propId,
      landlord: { toString: () => 'landlord1' },
    });
    Property.findByIdAndDelete.mockResolvedValue({});
    Booking.deleteMany.mockResolvedValue({ deletedCount: 2 });
    const req = { params: { id: 'p4' }, user: landlord };
    const res = mockRes();
    await deleteProperty(req, res);
    expect(Property.findByIdAndDelete).toHaveBeenCalled();
    expect(Booking.deleteMany).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalled();
  });
});

// ── getProperties (filter logic) ────────────────────────────

describe('propertyController — getProperties filters', () => {
  it('passes city regex filter to Property.find', async () => {
    const chain = { populate: jest.fn().mockResolvedValue([]) };
    Property.find.mockReturnValue(chain);
    const req = { query: { city: 'London' } };
    const res = mockRes();
    await getProperties(req, res);
    const filterArg = Property.find.mock.calls[0][0];
    expect(filterArg.city).toEqual({ $regex: 'London', $options: 'i' });
  });

  it('passes maxPrice lte filter to Property.find', async () => {
    const chain = { populate: jest.fn().mockResolvedValue([]) };
    Property.find.mockReturnValue(chain);
    const req = { query: { maxPrice: '1500' } };
    const res = mockRes();
    await getProperties(req, res);
    const filterArg = Property.find.mock.calls[0][0];
    expect(filterArg.price).toEqual({ $lte: 1500 });
  });

  it('applies both city and price filters simultaneously (AND)', async () => {
    const chain = { populate: jest.fn().mockResolvedValue([]) };
    Property.find.mockReturnValue(chain);
    const req = { query: { city: 'Paris', maxPrice: '2000' } };
    const res = mockRes();
    await getProperties(req, res);
    const filterArg = Property.find.mock.calls[0][0];
    expect(filterArg.city).toBeDefined();
    expect(filterArg.price).toBeDefined();
  });
});

// ── getPropertyById ────────────────────────────────────────

describe('propertyController — getPropertyById', () => {
  it('returns 404 when property does not exist', async () => {
    Property.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(null) });
    const req = { params: { id: 'badid' } };
    const res = mockRes();
    await getPropertyById(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('returns the property when found', async () => {
    const fakeProp = { _id: 'p1', title: 'Flat' };
    Property.findById.mockReturnValue({ populate: jest.fn().mockResolvedValue(fakeProp) });
    const req = { params: { id: 'p1' } };
    const res = mockRes();
    await getPropertyById(req, res);
    expect(res.json).toHaveBeenCalledWith(fakeProp);
  });
});
