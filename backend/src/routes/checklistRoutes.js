const express = require('express');
const router = express.Router();
const checklistController = require('../controllers/checklistController');

//Consultar o iniciar checklist
router.get('/', checklistController.getChecklists);
router.post('/', checklistController.createChecklist);

//Consultar o actualizar checklist
router.get('/:id', checklistController.getChecklistById);
router.put('/:id', checklistController.updateChecklist);

module.exports = router;