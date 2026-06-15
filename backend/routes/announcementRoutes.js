// announcementRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleCheck = require('../middleware/roleCheck');
const announcementController = require('../controllers/announcementController');

router.post(
  '/',
  authMiddleware,
  roleCheck(['agent', 'admin']),
  announcementController.createAnnouncement
);

router.get(
  '/',
  authMiddleware,
  announcementController.getAnnouncements
);

module.exports = router;
