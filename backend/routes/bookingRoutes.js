// bookingRoutes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

router.post(
  '/',
  authMiddleware,
  [
    body('propertyId').optional().not().isEmpty(),
    body('property_id').optional().not().isEmpty(),
    body('startDate').optional().isISO8601(),
    body('start_date').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('end_date').optional().isISO8601()
  ],
  validate,
  bookingController.createBooking
);

router.get('/my', authMiddleware, bookingController.getMyBookings);
router.put('/:id/status', authMiddleware, bookingController.updateBookingStatus);

module.exports = router;
