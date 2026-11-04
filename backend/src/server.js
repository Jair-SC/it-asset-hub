const express = require('express');
const cors = require('cors');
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

app.use(cors());
app.use(express.json());

//Diagnostico
app.get('/api/health', async (req, res) => {
    try{
        const [plants] = await pool.query('SELECT id, code, name, country, city FROM plants');
        res.status(200).json({
            status: 'OK',
            message: 'Servidor Backend y MySQL conectados correctamente',
            plants_in_db: plants
        });
    }catch (error){
        console.error('Error al conectar con MySQL', error.message);
        res.status(500).json({
            status: 'ERROR',
            message: 'No se pudo conectar a la base de datos MySQL',
            error: error.message
        });
    }
});

app.use('/api/catalogs', catalogRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/computers', computerRoutes);
app.use('/api/checklists', checklistRoutes);
app.use('/api/operations', operationRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => {
    console.log('============================================================');
    console.log(`Servidor Backend corriendo en: http:localhost:${PORT}`);
    console.log(`Prueba la conexión en http://localhost:${PORT}/api/health`);
    console.log('============================================================');
});