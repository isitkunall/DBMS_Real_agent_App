// maintenanceRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const maintenanceController = require('../controllers/maintenanceController');

router.use(authMiddleware);

router.get('/', maintenanceController.getMyMaintenance);
router.post('/', maintenanceController.requestMaintenance);
router.put('/:id/status', maintenanceController.updateMaintenanceStatus);

module.exports = router;
