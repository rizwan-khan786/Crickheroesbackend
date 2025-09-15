const express = require('express');
const { body } = require('express-validator');
const { requestOtp, verifyOtp, requestReset, consumeReset } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/request-otp', body('email').isEmail(), requestOtp);
router.post('/verify-otp', body('email').isEmail(), body('otp').isLength({ min: 4 }), verifyOtp);
router.post('/request-reset', body('email').isEmail(), requestReset);
router.post('/consume-reset', body('email').isEmail(), body('token').isString(), consumeReset);

module.exports = router;
