// marketplaceRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const marketplaceController = require('../controllers/marketplaceController');

// List items (publicly accessible)
router.get('/', marketplaceController.getItems);

// Protected actions
router.post('/', authMiddleware, marketplaceController.createItem);
router.put('/:id/status', authMiddleware, marketplaceController.updateItemStatus);
router.delete('/:id', authMiddleware, marketplaceController.deleteItem);

module.exports = router;
