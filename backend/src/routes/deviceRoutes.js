const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');

router.get('/mobiles', deviceController.getAllMobiles);
router.post('/mobiles', deviceController.createMobile);
router.put('/mobiles/:id', deviceController.updateMobile);
router.post('/mobiles/:id/assign', deviceController.assignMobile);
router.get('/mobiles/:id/history', deviceController.getMobileHistory);

router.get('/printers', deviceController.getAllPrinters);
router.post('/printers', deviceController.createPrinter);
router.put('/printers/:id', deviceController.updatePrinter);

router.get('/pins', deviceController.getAllPins);
router.post('/pins', deviceController.createPin);
router.put('/pins/:id', deviceController.updatePin);
router.post('/pins/:id/assign', deviceController.assignPin);
router.get('/pins/:id/history', deviceController.getPinHistory);

module.exports = router;