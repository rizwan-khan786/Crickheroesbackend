const express = require('express');
const { body } = require('express-validator');
const { getMe, updateMe } = require('../controllers/user.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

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

router.get('/me', authMiddleware, getMe);

// 🔹 Update current user
router.put(
  '/me',
  authMiddleware,
  body('mobileNo').optional().isMobilePhone('any').withMessage('Invalid mobile number'),
  body('gender').optional().isIn(GENDERS).withMessage('Invalid gender'),
  body('playingRole').optional().isIn(PLAYING_ROLES).withMessage('Invalid playing role'),
  body('battingStyle').optional().isIn(BATTING_STYLES).withMessage('Invalid batting style'),
  body('bowlingStyle').optional().isIn(BOWLING_STYLES).withMessage('Invalid bowling style'),
  body('dob').optional().isISO8601().toDate().withMessage('Invalid date format (use YYYY-MM-DD)'),
  updateMe
);

module.exports = router;
