const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { loginController } = require('../controllers/auth.controller');
const { validate } = require('../middleware/validate.middleware');
const { loginSchema } = require('../validators/auth.validator');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', authLimiter, validate(loginSchema), loginController);

module.exports = router;
