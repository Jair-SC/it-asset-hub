const express = require('express');
const router = express.Router();
const deviceController = require('../controllers/deviceController');

//Impresoras
router.get('/printers', deviceController.getPrinters);
router.post('/printers', deviceController.createPrinter);

//PINs
router.get('/pins', deviceController.getPrinterPins);
router.post('/pins', deviceController.createPrinterPin);
router.post('/pins/:id/assign', deviceController.assignPrinterPin);

//Celulares
router.get('/mobiles', deviceController.getMobileDevices);
router.post('/mobiles', deviceController.createMobileDevice);

module.exports = router;