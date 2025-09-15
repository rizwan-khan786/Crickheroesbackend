const User = require('../models/user.model');
const { validationResult } = require('express-validator');
const { generateNumericOTP, hashString, compareHash, signJwt } = require('../utils/helpers.util');
const sendEmail = require('../utils/email.util');
const crypto = require('crypto');

const OTP_TTL_MINUTES = 10;
const RESET_TOKEN_TTL_MINUTES = 60;
const JWT_EXPIRES_IN = '7d';

// Request OTP
exports.requestOtp = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const otp = generateNumericOTP(6);
  const otpHash = await hashString(otp);
  const otpExpiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  let user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    user = new User({ email: normalizedEmail, otpHash, otpExpiresAt });
  } else {
    user.otpHash = otpHash;
    user.otpExpiresAt = otpExpiresAt;
  }
  await user.save();

  await sendEmail(normalizedEmail, 'Your OTP', `Your OTP is ${otp}, valid for ${OTP_TTL_MINUTES} minutes.`);

  res.json({ message: 'OTP sent (check email logs in dev).' });
};

// Verify OTP
exports.verifyOtp = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, otp } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.otpHash || !user.otpExpiresAt) return res.status(400).json({ message: 'Invalid OTP request' });
  if (user.otpExpiresAt < new Date()) return res.status(400).json({ message: 'OTP expired' });

  const ok = await compareHash(otp, user.otpHash);
  if (!ok) return res.status(400).json({ message: 'Invalid OTP' });

  user.otpHash = undefined;
  user.otpExpiresAt = undefined;
  await user.save();

  const token = signJwt({ id: user._id });
  res.json({ token, expiresIn: JWT_EXPIRES_IN });
};

// Request reset token
exports.requestReset = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const token = crypto.randomBytes(24).toString('hex');
  const tokenHash = await hashString(token);
  user.resetTokenHash = tokenHash;
  user.resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);
  await user.save();

  await sendEmail(normalizedEmail, 'Reset Token', `Your reset token: ${token}`);
  res.json({ message: 'Reset token sent.' });
};

// Consume reset token
exports.consumeReset = async (req, res) => {
  const { email, token } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.resetTokenHash || !user.resetTokenExpiresAt) return res.status(400).json({ message: 'Invalid request' });
  if (user.resetTokenExpiresAt < new Date()) return res.status(400).json({ message: 'Token expired' });

  const ok = await compareHash(token, user.resetTokenHash);
  if (!ok) return res.status(400).json({ message: 'Invalid token' });

  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  const jwtToken = signJwt({ id: user._id });
  res.json({ token: jwtToken, expiresIn: JWT_EXPIRES_IN });
};
