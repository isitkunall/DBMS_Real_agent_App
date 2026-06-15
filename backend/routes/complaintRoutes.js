// complaintRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const complaintController = require('../controllers/complaintController');

router.use(authMiddleware);

router.get('/analytics', complaintController.getComplaintAnalytics);
router.get('/', complaintController.getMyComplaints);
router.post('/', complaintController.raiseComplaint);
router.put('/:id/resolve', complaintController.resolveComplaint);

module.exports = router;
