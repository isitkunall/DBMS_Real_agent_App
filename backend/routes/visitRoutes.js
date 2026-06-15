// visitRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const visitController = require('../controllers/visitController');

router.use(authMiddleware);

router.get('/', visitController.getMyVisits);
router.post('/', visitController.requestVisit);
router.put('/:id/status', visitController.updateVisitStatus);

module.exports = router;
