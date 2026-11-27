'use strict';

jest.mock('../models/User', () => ({
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
}));

const { toggleFavorite, getFavorites } = require('../controllers/favoriteController');
const User = require('../models/User');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => jest.clearAllMocks());

const renterUser = { _id: 'u1', toString: () => 'u1' };

// ── toggleFavorite ─────────────────────────────────────────────

describe('favoriteController — toggleFavorite', () => {
  it('uses $pull when property is already favorited', async () => {
    const propId = 'prop1';
    const fakeUser = { _id: 'u1', favorites: [{ toString: () => propId }] };
    const updatedUser = { favorites: [] };

    User.findById
      .mockResolvedValueOnce(fakeUser)
      .mockReturnValueOnce({ select: jest.fn().mockResolvedValue(updatedUser) });
    User.findByIdAndUpdate.mockResolvedValue({});

    const req = { user: renterUser, params: { propertyId: propId } };
    const res = mockRes();
    await toggleFavorite(req, res);

    const updateCall = User.findByIdAndUpdate.mock.calls[0];
    expect(updateCall[1]).toHaveProperty('$pull');
    expect(res.json).toHaveBeenCalledWith({ favorites: [] });
  });

  it('uses $addToSet when property is not yet favorited', async () => {
    const propId = 'prop2';
    const fakeUser = { _id: 'u1', favorites: [] };
    const updatedUser = { favorites: [propId] };

    User.findById
      .mockResolvedValueOnce(fakeUser)
      .mockReturnValueOnce({ select: jest.fn().mockResolvedValue(updatedUser) });
    User.findByIdAndUpdate.mockResolvedValue({});

    const req = { user: renterUser, params: { propertyId: propId } };
    const res = mockRes();
    await toggleFavorite(req, res);

    const updateCall = User.findByIdAndUpdate.mock.calls[0];
    expect(updateCall[1]).toHaveProperty('$addToSet');
    expect(res.json).toHaveBeenCalledWith({ favorites: [propId] });
  });

  it('returns the updated favorites list after toggle', async () => {
    const propId = 'prop3';
    const fakeUser = { _id: 'u1', favorites: [] };
    const updatedUser = { favorites: [propId] };

    User.findById
      .mockResolvedValueOnce(fakeUser)
      .mockReturnValueOnce({ select: jest.fn().mockResolvedValue(updatedUser) });
    User.findByIdAndUpdate.mockResolvedValue({});

    const req = { user: renterUser, params: { propertyId: propId } };
    const res = mockRes();
    await toggleFavorite(req, res);

    expect(res.json).toHaveBeenCalledWith({ favorites: [propId] });
  });
});

// ── getFavorites ───────────────────────────────────────────────

describe('favoriteController — getFavorites', () => {
  it('returns the fully populated favorites array', async () => {
    const fakeProp = { _id: 'p1', title: 'Test Flat' };
    User.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue({ favorites: [fakeProp] }),
    });

    const req = { user: renterUser };
    const res = mockRes();
    await getFavorites(req, res);

    expect(res.json).toHaveBeenCalledWith([fakeProp]);
  });
});
