const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'XYST';
const JWT_EXPIRES_IN = '7d';

exports.generateNumericOTP = (digits = 6) => {
  const max = 10 ** digits;
  const num = Math.floor(Math.random() * (max - 10 ** (digits - 1))) + 10 ** (digits - 1);
  return String(num).slice(0, digits);
};

exports.hashString = async (plain) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
};

exports.compareHash = async (plain, hash) => bcrypt.compare(plain, hash);

exports.signJwt = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
