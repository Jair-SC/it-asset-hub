const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

router.get('/', employeeController.getAllEmployees);
router.post('/', employeeController.createEmployee);
router.get('/movements', employeeController.getEmployeeMovements);
router.put('/movements/:id/backup', employeeController.updateMovementBackup);
router.put('/:id', employeeController.updateEmployee);
router.post('/:id/leave', employeeController.processEmployeeLeave);

module.exports = router;