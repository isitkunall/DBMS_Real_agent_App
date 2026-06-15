// buddyRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const buddyController = require('../controllers/buddyController');

router.use(authMiddleware);

router.post('/request', buddyController.sendBuddyRequest);
router.put('/accept', buddyController.acceptBuddyRequest);
router.get('/', buddyController.getBuddies);
router.get('/pending', buddyController.getPendingRequests);

module.exports = router;
