const pool = require('../config/db');

//Obtener todos los servidores
const getServers = async(req, res) => {
    try{
        const sql = `
            SELECT
                s.*,
                p.name AS plant_name,
                p.country AS plant_country
            FROM servers s
            INNER JOIN plants p ON s.plant_id = p.id
            ORDER BY s.hostname ASC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows)
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener los servidores',
            error: error.message
        });
    }
};

//Registrar un servidor nuevo
const createServer = async (req, res) => {
    try{
        const {
            hostname,
            ip_address,
            mac_address,
            brand,
            model,
            serial_number,
            operating_system,
            ram_gb,
            processor,
            storage_capacity,
            server_role_and_apps,
            plant_id,
            status,
            notes
        } = req.body;
        if(!hostname || !server_role_and_apps || !plant_id){
            return res.status(400).json({
                message: 'Hostname, rol, aplicaciones y planta son obligatorios'
            });
        }
        const [result] = await pool.query(
            `INSERT INTO servers (
                hostname, ip_address, mac_address, brand, model, serial_number,
                operating_system, ram_gb, processor, storage_capacity,
                server_role_and_apps, plant_id, status, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                hostname.trim(),
                ip_address || null,
                mac_address || null,
                brand || null,
                model || null,
                serial_number || null,
                operating_system || null,
                ram_gb || null,
                processor || null,
                storage_capacity || null,
                server_role_and_apps.trim(),
                plant_id,
                status || 'ONLINE',
                notes || null
            ]
        );
        res.status(201).json({
            message: 'Servidor registrado exitosamente',
            server_id: result.insertId
        });
    } catch(error) {
        if(error.code === 'EN_DUP_ENTRY'){
            return res.status(409).json({
                message: 'Ya existe un servidor con este hostname o serie'
            });
        }
        res.status(500).json({
            message: 'Error al registrar el servidor',
            error: error.message
        });
    }
};

//Obtener bitacoras de backups realizados
const getServerBackups = async (req, res) => {
    try{
        const [logs] = await pool.query(
            `SELECT
                bl.id,
                bl.server_id,
                s.hostname AS server_hostname,
                bl.backup_date,
                bl.week_number,
                bl.tape_name,
                bl.tape_number,
                bl.drive_or_unit,
                bl.backup_type,
                bl.status,
                bl.notes
            FROM server_backup_logs bl
            INNER JOIN servers s ON bl.server_id = s.id
            ORDER BY bl.backup_date DESC, bl.id DESC
            `
        );
        const [schedules] = await pool.query(
            `SELECT
                bs.id,
                bs.server_id,
                s.hostname AS server_hostname,
                bs.drive_or_unit,
                bs.frequency,
                bs.default_backup_type,
                bs.notes
            FROM server_backup_schedules bs
            INNER JOIN servers s ON bs.server_id = s.id
            WHERE bs.is_active = TRUE
            ORDER BY s.hostname ASC, bs.drive_or_unit ASC
            `
        );
        res.status(200).json({
            backup_logs: logs,
            backup_schedules: schedules
        });
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener los respaldos de servidores',
            error: error.message
        });
    }
};

//Registrar un nuevo backup
const createServerBackupLog = async (req, res) => {
    try{
        const {
            server_id,
            backup_date,
            week_number,
            tape_name,
            tape_number,
            drive_or_unit,
            backup_type,
            status,
            notes
        } = req.body;
        if(!server_id || !week_number || !tape_name || !tape_number || !drive_or_unit || !backup_type){
            return res.status(400).json({
                message: 'Servidor, semana, nombre y numero de cinta, unidad y tipo de backup son obligatorios'
            });
        }
        const effectiveDateTime = backup_date || new Date();
        const [result] = await pool.query(
            `INSERT INTO server_backup_logs (
                server_id, backup_date, week_number, tape_name, tape_number,
                drive_or_unit, backup_type, status, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                server_id,
                effectiveDateTime,
                week_number,
                tape_name.trim(),
                tape_number.trim(),
                drive_or_unit.trim(),
                backup_type,
                status || 'SUCCESS',
                notes || null
            ]
        );
        res.status(201).json({
            message: 'Respaldo de servidor registrado correctamente',
            backup_log_id: result.insertId
        });
    } catch(error){
        res.status(500).json({
            message: 'Error al registrar el backup',
            error: error.message
        });
    }
};

const createBackupSchedule = async (req, res) => {
    try{
        const {
            server_id,
            drive_or_unit,
            frequency,
            default_backup_type,
            notes
        } = req.body;
        if(!server_id || !drive_or_unit || !frequency){
            return res.status(400).json({
                message: 'Servidor, unidad y frecuencia son obligatorios'
            });
        }
        const [result] = await pool.query(
            `INSER INTO server_backup_schedules (
                server_id, drive_or_unit, frequency, default_backup_type, notes
            ) VALUES (?, ?, ?, ?, ?)`,
            [
                server_id,
                drive_or_unit.trim(),
                frequency,
                default_backup_type || 'INCREMENTAL',
                notes || null
            ]
        );
        res.status(201).json({
            message: 'Politica de frecuencia de backup creada',
            schedule_id: result.insertId
        });
    } catch(error){
        res.status(500).json({
            message: 'Error al crear politica de backup',
            error: error.message
        });
    }
};

//Consultar semaforo de mantenimientos
const getWeeklyUpdates = async (req, res) => {
    try{
        const year = req.query.year || new Date().getFullYear();
        const sql = `
            SELECT
                wu.id,
                wu.server_id,
                s.hostname AS server_hostname,
                wu.year,
                wu.week_number,
                wu.maintenance_date,
                wu.traffic_light_status,
                wu.performed_by,
                wu.notes
            FROM server_weekly_updates wu
            INNER JOIN servers s ON wu.server_id = s.id
            WHERE wu.year = ?
            ORDER BY wu.week_number ASC, s.hostname ASC
        `;
        const [rows] = await pool.query(sql, [year]);
        res.status(200).json(rows);
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener el semaforo de servidores',
            error: error.message
        });
    }
};

//Registrar o actualizar celda del semaforo semanal
const recordWeeklyUpdate = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const {
            server_id,
            year,
            week_number,
            maintenance_date,
            traffic_light_status, // 'GREEN', 'YELLOW', 'RED'
            performed_by,
            notes
        } = req.body;
        if(!server_id || !year || !week_number || !traffic_light_status){
            return res.status(400).json({
                message: 'Servidor, año, número de semana y color de semáforo son obligatorios'
            });
        }
        await connection.beginTransaction();
        const effectiveDate = maintenance_date || new Date().toISOString().split('T')[0];
        await connection.query(
            `INSERT INTO server_weekly_updates (
                server_id, year, week_number, maintenance_date, traffic_light_status,
                performed_by, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                maintenance_date = VALUES(maintenance_date),
                traffic_light_status = VALUES(traffic_light_status),
                performed_by = VALUES(performed_by),
                notes = VALUES(notes)`,
                [
                    server_id,
                    year,
                    week_number,
                    effectiveDate,
                    traffic_light_status,
                    performed_by || 'IT Admin',
                    notes || null
                ]
        );
        let newServerStatus = 'ONLINE';
        if (traffic_light_status === 'YELLOW') newServerStatus = 'REBOOT_REQUIRED';
        if (traffic_light_status === 'RED') newServerStatus = 'OFFLINE';
        await connection.query(
            `UPDATE servers SET status = ? WHERE id = ?`, [newServerStatus, server_id]
        );
        await connection.commit();
        res.status(200).json({
            message: 'Semaforo de Windows Server Update actualizado correctamente'
        });
    } catch(error){
        await connection.rollback();
        res.status(500).json({
            message: 'Error al registrar actualizacion semanal',
            error: error.message
        });
    } finally{
        connection.release();
    }
};

//Resumen y metricas
const getDashboardStatus = async (req, res) => {
    try{
        const [computersByStatus] = await pool.query(
            `SELECT status, COUNT(*) AS total FROM computers GROUP BY status`
        );
        const [computersByPlant] = await pool.query(
            `SELECT p.name AS plant_name, COUNT(c.id) AS total
            FROM plants p LEFT JOIN computers c ON p.id = c.plant_id GROUP BY p.id, p.name`
        );
        const [pendingLeaveBackups] = await pool.query(`
                SELECT COUNT(*) AS pending_count
                FROM employee_movements
                WHERE movement_type = 'LEAVE'
                AND (backup_completed_pc = FALSE OR backup_completed_mailbox = FALSE)
            `
        );
        const [serversByStatus] = await pool.query(`
                SELECT status, COUNT(*) AS total FROM servers GROUP BY status
            `
        );
        res.status(200).json({
            computers_by_status: computersByStatus,
            computers_by_plant: computersByPlant,
            pending_leave_backups: pendingLeaveBackups[0]?.pending_count || 0,
            servers_by_status: serversByStatus
        });
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener estadistica del dashboard',
            error: error.message
        });
    }
};

module.exports = {
    getServers,
    createServer,
    getServerBackups,
    createServerBackupLog,
    createBackupSchedule,
    getWeeklyUpdates,
    recordWeeklyUpdate,
    getDashboardStatus
};
