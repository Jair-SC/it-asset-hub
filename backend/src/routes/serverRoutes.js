const express = require('express');
const router = express.Router();
const serverController = require('../controllers/serverController');

//Estadisticas
router.get('/dashboard-stats', serverController.getDashboardStatus);

//Inventario de Servidores
router.get('/', serverController.getServers);
router.post('/', serverController.createServer);

//Backups
router.get('/backups', serverController.getServerBackups);
router.post('/backups/logs', serverController.createServerBackupLog);
router.post('/backups/schedules', serverController.createBackupSchedule);

//Semáforo de actualizaciones de servidores
router.get('/weekly-updates', serverController.getWeeklyUpdates);
router.post('/weekly-updates', serverController.recordWeeklyUpdate);

module.exports = router;