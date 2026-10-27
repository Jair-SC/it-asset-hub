const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

//Directorio maestro de empleados
router.get('/', employeeController.getEmployees);
router.post('/', employeeController.createEmployee);

//Procesar la baja de un empleado
router.post('/:id/terminate', employeeController.terminateEmployee);

router.get('/movements', employeeController.getEmployeeMovements);
router.put('/movements/:id/backups', employeeController.updateMovementBackups);

module.exports = router;