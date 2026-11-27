'use strict';

process.env.JWT_SECRET = 'test_secret_for_unit_tests';

const jwt = require('jsonwebtoken');

jest.mock('../models/User', () => ({
  findById: jest.fn(),
}));

const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => jest.clearAllMocks());

describe('authMiddleware — protect', () => {
  it('returns 401 when Authorization header is absent', async () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();
    await protect(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when Authorization header does not start with Bearer', async () => {
    const req = { headers: { authorization: 'Basic abc' } };
    const res = mockRes();
    const next = jest.fn();
    await protect(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when the token is invalid', async () => {
    const req = { headers: { authorization: 'Bearer not.a.valid.token' } };
    const res = mockRes();
    const next = jest.fn();
    await protect(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when the user no longer exists in the DB', async () => {
    const token = jwt.sign({ id: 'ghost' }, process.env.JWT_SECRET);
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();
    await protect(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next() and attaches req.user for a valid token', async () => {
    const fakeUser = { _id: 'u1', name: 'Test', role: 'renter' };
    const token = jwt.sign({ id: 'u1' }, process.env.JWT_SECRET);
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(fakeUser) });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();
    await protect(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual(fakeUser);
  });
});
