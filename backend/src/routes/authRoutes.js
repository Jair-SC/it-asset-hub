const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/setup-status', authController.checkInitialSetup);
router.post('/setup-admin', authController.registerInitialAdmin);
router.post('/login', authController.loginStep1);
router.post('/verify-2fa', authController.verify2FA);
router.get('/users', authController.getSystemUsers);
router.post('/users', authController.createSystemUser);
router.put('/users/:id', authController.updateSystemUser);
router.delete('/users/:id', authController.deleteSystemUser);

module.exports = router;