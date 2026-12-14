const express = require('express');
const router = express.Router();
const checklistController = require('../controllers/checklistController');

router.get('/', checklistController.getAllChecklists);
router.post('/', checklistController.createChecklist);
router.put('/:id', checklistController.updateChecklist);

module.exports = router;