const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const pool = require('./config/db');

const catalogRoutes = require('./routes/catalogRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const computerRoutes = require('./routes/computerRoutes');
const checklistRoutes = require('./routes/checklistRoutes');
const operationRoutes = require('./routes/operationRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const serverRoutes = require('./routes/serverRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS solution');
        res.json({
            status: 'OK',
            message: 'Servidor Backend IT Asset Hub activo',
            db_connection: rows[0].solution === 2 ? 'Conectado a MySQL exitosamente' : 'Error'
        });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', error: error.message });
    }
});

app.use('/api/auth', authRoutes);
app.use('/api/catalogs', catalogRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/computers', computerRoutes);
app.use('/api/checklists', checklistRoutes);
app.use('/api/operations', operationRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/servers', serverRoutes);

const frontendDistPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistPath));

app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(frontendDistPath, 'index.html'));
    }
    next();
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor en produccion escuchando en todas las interfaces de red en el puerto ${PORT}`);
});