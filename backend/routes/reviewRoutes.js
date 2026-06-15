// reviewRoutes.js
const express = require('express');
const router = express.Router();
const { body, oneOf } = require('express-validator');
const validate = require('../middleware/validate');
const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/score/:propertyId', reviewController.getLivingScore);
router.get('/:propertyId', reviewController.getReviews);

router.post(
  '/',
  authMiddleware,
  [
    oneOf([
      body('bookingId', 'Booking ID must be provided').not().isEmpty(),
      body('booking_id', 'Booking ID must be provided').not().isEmpty()
    ]),
    oneOf([
      body('ratingFood', 'Must be between 1 and 10').isInt({ min: 1, max: 10 }),
      body('rating_food', 'Must be between 1 and 10').isInt({ min: 1, max: 10 })
    ]),
    oneOf([
      body('ratingWifi', 'Must be between 1 and 10').isInt({ min: 1, max: 10 }),
      body('rating_wifi', 'Must be between 1 and 10').isInt({ min: 1, max: 10 })
    ]),
    oneOf([
      body('ratingSafety', 'Must be between 1 and 10').isInt({ min: 1, max: 10 }),
      body('rating_safety', 'Must be between 1 and 10').isInt({ min: 1, max: 10 })
    ]),
    oneOf([
      body('ratingStudyEnv', 'Must be between 1 and 10').isInt({ min: 1, max: 10 }),
      body('rating_study_env', 'Must be between 1 and 10').isInt({ min: 1, max: 10 })
    ]),
    oneOf([
      body('ratingWater', 'Must be between 1 and 10').isInt({ min: 1, max: 10 }),
      body('rating_water', 'Must be between 1 and 10').isInt({ min: 1, max: 10 })
    ]),
    oneOf([
      body('ratingCleanliness', 'Must be between 1 and 10').isInt({ min: 1, max: 10 }),
      body('rating_cleanliness', 'Must be between 1 and 10').isInt({ min: 1, max: 10 })
    ]),
    body('comment').optional().isString()
  ],
  validate,
  reviewController.addReview
);

module.exports = router;
