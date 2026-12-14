const pool = require('../config/db');

const emptyToNull = (val) => (val === undefined || val === null || String(val).trim() === '' ? null : val);

exports.getDashboardStats = async (req, res) => {
    try {
        const [[compStats]] = await pool.query(`
      SELECT
        SUM(CASE WHEN status = 'ASSIGNED' THEN 1 ELSE 0 END) AS assignedComputers,
        SUM(CASE WHEN status = 'IT_ROOM' THEN 1 ELSE 0 END) AS itRoomComputers,
        SUM(CASE WHEN status = 'MAINTENANCE' THEN 1 ELSE 0 END) AS maintenanceComputers,
        SUM(CASE WHEN status = 'BROKEN' THEN 1 ELSE 0 END) AS brokenComputers
      FROM computers
    `);

        const [[srvStats]] = await pool.query(`SELECT COUNT(*) AS totalServers FROM servers`);
        const [[empStats]] = await pool.query(`SELECT COUNT(*) AS activeEmployees FROM employees WHERE status = 'ACTIVE'`);
        const [[bkpStats]] = await pool.query(`
      SELECT COUNT(*) AS pendingBackups
      FROM employee_movements
      WHERE movement_type = 'LEAVE'
        AND (backup_completed_pc = FALSE OR backup_completed_mailbox = FALSE)
    `);

        const [computersByPlant] = await pool.query(`
      SELECT
        p.id,
        p.code,
        p.name,
        p.city,
        COUNT(c.id) AS total
      FROM plants p
      LEFT JOIN computers c ON c.plant_id = p.id
      GROUP BY p.id, p.code, p.name, p.city
      ORDER BY p.id ASC
    `);

        res.json({
            assignedComputers: Number(compStats.assignedComputers || 0),
            itRoomComputers: Number(compStats.itRoomComputers || 0),
            maintenanceComputers: Number(compStats.maintenanceComputers || 0),
            brokenComputers: Number(compStats.brokenComputers || 0),
            totalServers: Number(srvStats.totalServers || 0),
            activeEmployees: Number(empStats.activeEmployees || 0),
            pendingBackups: Number(bkpStats.pendingBackups || 0),
            computersByPlant: computersByPlant.map((p) => ({
                ...p,
                total: Number(p.total || 0),
            })),
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getAllServers = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT s.*, p.name AS plant_name
      FROM servers s
      JOIN plants p ON p.id = s.plant_id
      ORDER BY s.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createServer = async (req, res) => {
    try {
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
            notes,
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO servers (
        hostname, ip_address, mac_address, brand, model, serial_number,
        operating_system, ram_gb, processor, storage_capacity,
        server_role_and_apps, plant_id, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                hostname,
                emptyToNull(ip_address),
                emptyToNull(mac_address),
                emptyToNull(brand),
                emptyToNull(model),
                emptyToNull(serial_number),
                emptyToNull(operating_system),
                emptyToNull(ram_gb),
                emptyToNull(processor),
                emptyToNull(storage_capacity),
                server_role_and_apps,
                plant_id,
                status || 'ONLINE',
                emptyToNull(notes),
            ]
        );

        res.status(201).json({ id: result.insertId, message: 'Servidor registrado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateServer = async (req, res) => {
    try {
        const { id } = req.params;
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
            notes,
        } = req.body;

        await pool.query(
            `UPDATE servers SET
        hostname = ?, ip_address = ?, mac_address = ?, brand = ?, model = ?, serial_number = ?,
        operating_system = ?, ram_gb = ?, processor = ?, storage_capacity = ?,
        server_role_and_apps = ?, plant_id = ?, status = ?, notes = ?
      WHERE id = ?`,
            [
                hostname,
                emptyToNull(ip_address),
                emptyToNull(mac_address),
                emptyToNull(brand),
                emptyToNull(model),
                emptyToNull(serial_number),
                emptyToNull(operating_system),
                emptyToNull(ram_gb),
                emptyToNull(processor),
                emptyToNull(storage_capacity),
                server_role_and_apps,
                plant_id,
                status || 'ONLINE',
                emptyToNull(notes),
                id,
            ]
        );

        res.json({ message: 'Servidor actualizado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getBackupSchedules = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT sbs.*, s.hostname
      FROM server_backup_schedules sbs
      JOIN servers s ON s.id = sbs.server_id
      ORDER BY sbs.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createBackupSchedule = async (req, res) => {
    try {
        const { server_id, drive_or_unit, frequency, default_backup_type, is_active, notes } = req.body;
        const [result] = await pool.query(
            `INSERT INTO server_backup_schedules (
        server_id, drive_or_unit, frequency, default_backup_type, is_active, notes
      ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                server_id,
                drive_or_unit,
                frequency || 'WEEKLY',
                default_backup_type || 'INCREMENTAL',
                is_active !== undefined ? Boolean(is_active) : true,
                emptyToNull(notes),
            ]
        );
        res.status(201).json({ id: result.insertId, message: 'Programación creada' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateBackupSchedule = async (req, res) => {
    try {
        const { id } = req.params;
        const { server_id, drive_or_unit, frequency, default_backup_type, is_active, notes } = req.body;
        await pool.query(
            `UPDATE server_backup_schedules SET
        server_id = ?, drive_or_unit = ?, frequency = ?, default_backup_type = ?, is_active = ?, notes = ?
      WHERE id = ?`,
            [
                server_id,
                drive_or_unit,
                frequency || 'WEEKLY',
                default_backup_type || 'INCREMENTAL',
                Boolean(is_active),
                emptyToNull(notes),
                id,
            ]
        );
        res.json({ message: 'Programación actualizada' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getBackupLogs = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT l.*, s.hostname
      FROM server_backup_logs l
      JOIN servers s ON s.id = l.server_id
      ORDER BY l.backup_date DESC, l.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createBackupLog = async (req, res) => {
    try {
        const {
            server_id,
            backup_date,
            week_number,
            tape_name,
            tape_number,
            drive_or_unit,
            backup_type,
            status,
            notes,
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO server_backup_logs (
        server_id, backup_date, week_number, tape_name, tape_number,
        drive_or_unit, backup_type, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                server_id,
                backup_date,
                week_number,
                tape_name,
                tape_number,
                drive_or_unit,
                backup_type || 'FULL',
                status || 'SUCCESS',
                emptyToNull(notes),
            ]
        );
        res.status(201).json({ id: result.insertId, message: 'Respaldo registrado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateBackupLog = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            server_id,
            backup_date,
            week_number,
            tape_name,
            tape_number,
            drive_or_unit,
            backup_type,
            status,
            notes,
        } = req.body;

        await pool.query(
            `UPDATE server_backup_logs SET
        server_id = ?, backup_date = ?, week_number = ?, tape_name = ?, tape_number = ?,
        drive_or_unit = ?, backup_type = ?, status = ?, notes = ?
      WHERE id = ?`,
            [
                server_id,
                backup_date,
                week_number,
                tape_name,
                tape_number,
                drive_or_unit,
                backup_type || 'FULL',
                status || 'SUCCESS',
                emptyToNull(notes),
                id,
            ]
        );
        res.json({ message: 'Respaldo actualizado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getWeeklyUpdates = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT u.*, s.hostname, s.ip_address
      FROM server_weekly_updates u
      JOIN servers s ON s.id = u.server_id
      ORDER BY u.year DESC, u.week_number DESC, u.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createWeeklyUpdate = async (req, res) => {
    try {
        const {
            server_id,
            year,
            week_number,
            maintenance_date,
            traffic_light_status,
            performed_by,
            notes,
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO server_weekly_updates (
        server_id, year, week_number, maintenance_date, traffic_light_status, performed_by, notes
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
                maintenance_date,
                traffic_light_status || 'GREEN',
                emptyToNull(performed_by),
                emptyToNull(notes),
            ]
        );
        res.status(201).json({ id: result.insertId, message: 'Semáforo guardado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateWeeklyUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            server_id,
            year,
            week_number,
            maintenance_date,
            traffic_light_status,
            performed_by,
            notes,
        } = req.body;

        await pool.query(
            `UPDATE server_weekly_updates SET
        server_id = ?, year = ?, week_number = ?, maintenance_date = ?,
        traffic_light_status = ?, performed_by = ?, notes = ?
      WHERE id = ?`,
            [
                server_id,
                year,
                week_number,
                maintenance_date,
                traffic_light_status || 'GREEN',
                emptyToNull(performed_by),
                emptyToNull(notes),
                id,
            ]
        );
        res.json({ message: 'Semáforo actualizado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};