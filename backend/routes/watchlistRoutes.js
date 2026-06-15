// watchlistRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const watchlistController = require('../controllers/watchlistController');

router.use(authMiddleware);

router.get('/', watchlistController.getWatchlist);
router.post('/', watchlistController.addToWatchlist);
router.delete('/:propertyId', watchlistController.removeFromWatchlist);

module.exports = router;
