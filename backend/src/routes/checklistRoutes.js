const express = require('express');
const router = express.Router();
const {
    getAllChecklists,
    createChecklist,
    updateChecklistSteps
} = require('../controllers/checklistController');

router.get('/', getAllChecklists);
router.post('/', createChecklist);
router.put('/:id', updateChecklistSteps);
router.put('/:id/steps', updateChecklistSteps);

module.exports = router;