const mongoose = require('mongoose');

const GENDERS = ['Male', 'Female', 'Prefer not to say'];
const PLAYING_ROLES = ['Batsman', 'Bowler', 'Allrounder', 'WicketKeeper', 'Prefer not to say'];
const BATTING_STYLES = [
  'Right-hand bat',
  'Left-hand bat',
  'Switch hit',
  'Prefer not to say'
];

const BOWLING_STYLES = [
  'Right-arm fast',
  'Right-arm medium',
  'Right-arm offbreak',
  'Right-arm legbreak',
  'Left-arm fast',
  'Left-arm medium',
  'Left-arm orthodox',
  'Left-arm chinaman',
  'None',
  'Prefer not to say'
];

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  mobileNo: { type: String },
  gender: { type: String, enum: GENDERS, default: 'Prefer not to say' },
  playingRole: { type: String, enum: PLAYING_ROLES, default: 'Prefer not to say' },
  battingStyle: { type: String, enum: BATTING_STYLES, default: 'Prefer not to say' },
  bowlingStyle: { type: String, enum: BOWLING_STYLES, default: 'Prefer not to say' },
  dob: { type: Date },

  otpHash: String,
  otpExpiresAt: Date,

  resetTokenHash: String,
  resetTokenExpiresAt: Date,

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

userSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);
