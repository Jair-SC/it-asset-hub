const express = require('express');
const router = express.Router();
const operationController = require('../controllers/operationController');

router.get('/maintenances', operationController.getAllMaintenances);
router.post('/maintenances', operationController.createMaintenance);
router.put('/maintenances/:id', operationController.updateMaintenance);

router.get('/destructions', operationController.getAllDestructions);
router.post('/destructions', operationController.createDestruction);
router.put('/destructions/:id', operationController.updateDestruction);
router.put('/destructions/:id/complete', operationController.completeDestruction);

module.exports = router;