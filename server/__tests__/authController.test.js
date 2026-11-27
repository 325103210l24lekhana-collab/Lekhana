'use strict';

process.env.JWT_SECRET = 'test_secret_for_unit_tests';

jest.mock('../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

const { register, login } = require('../controllers/authController');
const User = require('../models/User');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => jest.clearAllMocks());

const validRegBody = { name: 'Alice', email: 'alice@test.com', password: 'pass123', role: 'renter' };

// ── register ─────────────────────────────────────────────────

describe('authController — register', () => {
  it('returns 400 when name is missing', async () => {
    const req = { body: { ...validRegBody, name: undefined } };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when email is missing', async () => {
    const req = { body: { ...validRegBody, email: undefined } };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when password is missing', async () => {
    const req = { body: { ...validRegBody, password: undefined } };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when role is missing', async () => {
    const req = { body: { ...validRegBody, role: undefined } };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when name is blank whitespace', async () => {
    const req = { body: { ...validRegBody, name: '   ' } };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 409 for a duplicate email', async () => {
    User.findOne.mockResolvedValue({ _id: 'existing' });
    const req = { body: validRegBody };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('returns 201 on success', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'newid',
      name: 'Alice',
      email: 'alice@test.com',
      role: 'renter',
    });
    const req = { body: validRegBody };
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('never exposes the password in the response', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'newid',
      name: 'Alice',
      email: 'alice@test.com',
      role: 'renter',
    });
    const req = { body: validRegBody };
    const res = mockRes();
    await register(req, res);
    const payload = res.json.mock.calls[0][0];
    expect(payload).toHaveProperty('token');
    expect(payload.user).not.toHaveProperty('password');
  });

  it('includes a JWT token in the success response', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'newid',
      name: 'Alice',
      email: 'alice@test.com',
      role: 'renter',
    });
    const req = { body: validRegBody };
    const res = mockRes();
    await register(req, res);
    const payload = res.json.mock.calls[0][0];
    expect(typeof payload.token).toBe('string');
    expect(payload.token.split('.')).toHaveLength(3);
  });
});

// ── login ─────────────────────────────────────────────────────

describe('authController — login', () => {
  it('returns 400 when email is missing', async () => {
    const req = { body: { password: 'x' } };
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 400 when password is missing', async () => {
    const req = { body: { email: 'alice@test.com' } };
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('returns 401 for an unknown email', async () => {
    User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    const req = { body: { email: 'no@one.com', password: 'x' } };
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('returns 401 when password does not match', async () => {
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('correctpass', 10);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        email: 'alice@test.com',
        password: hash,
        name: 'Alice',
        role: 'renter',
      }),
    });
    const req = { body: { email: 'alice@test.com', password: 'wrongpass' } };
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('returns 200 with token and non-sensitive user data for correct credentials', async () => {
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('pass123', 10);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        email: 'alice@test.com',
        password: hash,
        name: 'Alice',
        role: 'renter',
      }),
    });
    const req = { body: { email: 'alice@test.com', password: 'pass123' } };
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload).toHaveProperty('token');
    expect(payload.user).not.toHaveProperty('password');
  });
});
