const express = require('express');
const router = express.Router();
const computerController = require('../controllers/computerController');

router.get('/', computerController.getAllComputers);
router.post('/', computerController.createComputer);
router.put('/:id', computerController.updateComputer);
router.post('/:id/assign', computerController.assignComputer);
router.get('/:id/history', computerController.getComputerHistory);

module.exports = router;