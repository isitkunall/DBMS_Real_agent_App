// authRoutes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post(
  '/register',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    body('role').optional().isIn(['student', 'agent'])
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists()
  ],
  validate,
  authController.login
);

router.post(
  '/refresh',
  [
    body('refreshToken', 'Refresh token is required').not().isEmpty()
  ],
  validate,
  authController.refresh
);

router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
