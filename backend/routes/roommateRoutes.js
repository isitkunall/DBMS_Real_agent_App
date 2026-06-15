// roommateRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roommateController = require('../controllers/roommateController');

router.use(authMiddleware);

router.get('/match', roommateController.getMatchingRoommates);
router.post('/groups', roommateController.createGroup);
router.get('/groups', roommateController.getMyGroups);
router.get('/groups/:id', roommateController.getGroupDetails);
router.post('/groups/:id/members', roommateController.addGroupMember);

module.exports = router;
