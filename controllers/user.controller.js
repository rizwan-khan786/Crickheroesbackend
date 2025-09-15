const User = require('../models/user.model');
const { validationResult } = require('express-validator');

exports.getMe = async (req, res) => {
  const u = req.user.toObject();
  delete u.otpHash;
  delete u.resetTokenHash;
  delete u.otpExpiresAt;
  delete u.resetTokenExpiresAt;
  res.json({ user: u });
};

exports.updateMe = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const updates = {};
  const allowed = ['mobileNo', 'gender', 'playingRole', 'battingStyle', 'bowlingStyle', 'dob'];
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];

  if (updates.mobileNo) {
    const other = await User.findOne({ mobileNo: updates.mobileNo, _id: { $ne: req.user._id } });
    if (other) return res.status(400).json({ message: 'Mobile number already in use' });
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
  const u = user.toObject();
  delete u.otpHash;
  delete u.resetTokenHash;
  delete u.otpExpiresAt;
  delete u.resetTokenExpiresAt;
  res.json({ user: u });
};
