const express = require('express');
const router = express.Router();
const serverController = require('../controllers/serverController');

router.get('/dashboard-stats', serverController.getDashboardStats);

router.get('/', serverController.getAllServers);
router.post('/', serverController.createServer);
router.put('/:id', serverController.updateServer);

router.get('/backups/schedules', serverController.getBackupSchedules);
router.post('/backups/schedules', serverController.createBackupSchedule);
router.put('/backups/schedules/:id', serverController.updateBackupSchedule);

router.get('/backups/logs', serverController.getBackupLogs);
router.post('/backups/logs', serverController.createBackupLog);
router.put('/backups/logs/:id', serverController.updateBackupLog);

router.get('/weekly-updates', serverController.getWeeklyUpdates);
router.post('/weekly-updates', serverController.createWeeklyUpdate);
router.put('/weekly-updates/:id', serverController.updateWeeklyUpdate);

module.exports = router;