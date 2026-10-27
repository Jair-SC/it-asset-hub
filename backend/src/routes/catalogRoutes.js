const express = require('express');
const router = express.Router();
const catalogController = require('../controllers/catalogController');

//GET /api/catalogs/departments
router.get('/plants', catalogController.getPlants);

//GET /api/catalogs/departments
router.get('/departments', catalogController.getDepartments);

//POST /api/catalogs/departments
router.post('/departments', catalogController.createDepartment);

module.exports = router;