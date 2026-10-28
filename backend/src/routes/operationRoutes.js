const express = require('express');
const router = express.Router();
const operationController = require('../controllers/operationController');

//Obtener con control de mantos y crear
router.get('/maintenances', operationController.getMaintenances);
router.post('/maintenances', operationController.createMaintenance);

//Obtener y crear destrucciones
router.get('/destruction', operationController.getDestructions);
router.post('/destruction', operationController.createDestruction);

module.exports = router;