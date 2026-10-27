const express = require('express');
const router = express.Router();
const computerController = require('../controllers/computerController');

//Consultar el inventario completo
router.get('/', computerController.getComputers);
router.post('/', computerController.createComputer);

//Asginar o cambiar de dueño
router.post('/:id/assign', computerController.assignComputer);

//Ver ex-usuarios de una computadora
router.get('/:id/history', computerController.getComputerHistory);

module.exports = router;