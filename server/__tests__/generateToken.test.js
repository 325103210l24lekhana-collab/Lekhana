'use strict';

process.env.JWT_SECRET = 'test_secret_for_unit_tests';

const jwt = require('jsonwebtoken');
const { generateToken } = require('../utils/generateToken');

describe('generateToken', () => {
  it('returns a JWT string', () => {
    const token = generateToken('user123');
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  it('encodes the id claim', () => {
    const token = generateToken('abc');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.id).toBe('abc');
  });

  it('expires in exactly 7 days', () => {
    const token = generateToken('xyz');
    const decoded = jwt.decode(token);
    const sevenDaysSeconds = 7 * 24 * 60 * 60;
    expect(decoded.exp - decoded.iat).toBe(sevenDaysSeconds);
  });
});
