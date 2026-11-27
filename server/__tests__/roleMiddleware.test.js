'use strict';

const { requireRole } = require('../middleware/roleMiddleware');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('roleMiddleware — requireRole', () => {
  it('calls next() when role matches', () => {
    const req = { user: { role: 'landlord' } };
    const res = mockRes();
    const next = jest.fn();
    requireRole('landlord')(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('returns 403 when role does not match', () => {
    const req = { user: { role: 'renter' } };
    const res = mockRes();
    const next = jest.fn();
    requireRole('landlord')(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 403 when req.user is null', () => {
    const req = { user: null };
    const res = mockRes();
    const next = jest.fn();
    requireRole('renter')(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 403 when req.user is undefined', () => {
    const req = {};
    const res = mockRes();
    const next = jest.fn();
    requireRole('renter')(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
