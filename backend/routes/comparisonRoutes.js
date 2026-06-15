// comparisonRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const comparisonController = require('../controllers/comparisonController');

router.use(authMiddleware);

router.get('/', comparisonController.getComparisons);
router.post('/', comparisonController.createComparison);
router.delete('/:id', comparisonController.deleteComparison);

module.exports = router;
