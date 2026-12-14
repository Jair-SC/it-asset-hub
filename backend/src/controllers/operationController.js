const pool = require('../config/db');

const emptyToNull = (val) => (val === undefined || val === null || String(val).trim() === '' ? null : val);

exports.getAllMaintenances = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        em.*,
        c.hostname AS computer_hostname,
        c.serial_number AS computer_serial,
        pr.name AS printer_name,
        pr.serial_number AS printer_serial
      FROM equipment_maintenances em
      LEFT JOIN computers c ON c.id = em.computer_id
      LEFT JOIN printers pr ON pr.id = em.printer_id
      ORDER BY em.maintenance_date DESC, em.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createMaintenance = async (req, res) => {
    try {
        const {
            equipment_type,
            computer_id,
            printer_id,
            maintenance_category,
            maintenance_date,
            description,
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO equipment_maintenances (
        equipment_type, computer_id, printer_id, maintenance_category, maintenance_date, description
      ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                equipment_type || 'COMPUTER',
                equipment_type === 'COMPUTER' ? emptyToNull(computer_id) : null,
                equipment_type === 'PRINTER' ? emptyToNull(printer_id) : null,
                maintenance_category || 'PREVENTIVE',
                maintenance_date,
                description,
            ]
        );
        res.status(201).json({ id: result.insertId, message: 'Mantenimiento registrado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateMaintenance = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            equipment_type,
            computer_id,
            printer_id,
            maintenance_category,
            maintenance_date,
            description,
        } = req.body;

        await pool.query(
            `UPDATE equipment_maintenances SET
        equipment_type = ?, computer_id = ?, printer_id = ?,
        maintenance_category = ?, maintenance_date = ?, description = ?
      WHERE id = ?`,
            [
                equipment_type || 'COMPUTER',
                equipment_type === 'COMPUTER' ? emptyToNull(computer_id) : null,
                equipment_type === 'PRINTER' ? emptyToNull(printer_id) : null,
                maintenance_category || 'PREVENTIVE',
                maintenance_date,
                description,
                id,
            ]
        );
        res.json({ message: 'Mantenimiento actualizado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getAllDestructions = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT d.*, p.name AS plant_name
      FROM asset_destructions d
      JOIN plants p ON p.id = d.plant_id
      ORDER BY d.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createDestruction = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const {
            item_name,
            item_type,
            brand,
            model,
            serial_number,
            computer_id,
            printer_id,
            mobile_device_id,
            plant_id,
            reason,
            status,
            destruction_date,
            notes,
        } = req.body;

        const compId = emptyToNull(computer_id);
        const prnId = emptyToNull(printer_id);
        const mobId = emptyToNull(mobile_device_id);
        const finalStatus = status || 'PENDING_DESTRUCTION';

        const [result] = await conn.query(
            `INSERT INTO asset_destructions (
        item_name, item_type, brand, model, serial_number,
        computer_id, printer_id, mobile_device_id, plant_id,
        reason, status, destruction_date, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                item_name,
                item_type || 'OTHER',
                emptyToNull(brand),
                emptyToNull(model),
                emptyToNull(serial_number),
                compId,
                prnId,
                mobId,
                plant_id,
                reason || 'IRREPARABLE_DAMAGE',
                finalStatus,
                emptyToNull(destruction_date),
                emptyToNull(notes),
            ]
        );

        const linkedStatus = finalStatus === 'DESTROYED' ? 'DESTROYED' : 'FOR_DESTRUCTION';
        if (compId) {
            await conn.query('UPDATE computers SET status = ?, current_employee_id = NULL WHERE id = ?', [linkedStatus, compId]);
        }
        if (mobId) {
            await conn.query('UPDATE mobile_devices SET status = ?, current_employee_id = NULL WHERE id = ?', [linkedStatus, mobId]);
        }
        if (prnId) {
            await conn.query(`UPDATE printers SET status = 'FOR_DESTRUCTION' WHERE id = ?`, [prnId]);
        }

        await conn.commit();
        res.status(201).json({ id: result.insertId, message: 'Registro para destrucción guardado' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.updateDestruction = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const {
            item_name,
            item_type,
            brand,
            model,
            serial_number,
            computer_id,
            printer_id,
            mobile_device_id,
            plant_id,
            reason,
            status,
            destruction_date,
            notes,
        } = req.body;

        const compId = emptyToNull(computer_id);
        const prnId = emptyToNull(printer_id);
        const mobId = emptyToNull(mobile_device_id);
        const finalStatus = status || 'PENDING_DESTRUCTION';

        await conn.query(
            `UPDATE asset_destructions SET
        item_name = ?, item_type = ?, brand = ?, model = ?, serial_number = ?,
        computer_id = ?, printer_id = ?, mobile_device_id = ?, plant_id = ?,
        reason = ?, status = ?, destruction_date = ?, notes = ?
      WHERE id = ?`,
            [
                item_name,
                item_type || 'OTHER',
                emptyToNull(brand),
                emptyToNull(model),
                emptyToNull(serial_number),
                compId,
                prnId,
                mobId,
                plant_id,
                reason || 'IRREPARABLE_DAMAGE',
                finalStatus,
                emptyToNull(destruction_date),
                emptyToNull(notes),
                id,
            ]
        );

        const linkedStatus = finalStatus === 'DESTROYED' ? 'DESTROYED' : 'FOR_DESTRUCTION';
        if (compId) {
            await conn.query('UPDATE computers SET status = ?, current_employee_id = NULL WHERE id = ?', [linkedStatus, compId]);
        }
        if (mobId) {
            await conn.query('UPDATE mobile_devices SET status = ?, current_employee_id = NULL WHERE id = ?', [linkedStatus, mobId]);
        }
        if (prnId) {
            await conn.query(`UPDATE printers SET status = 'FOR_DESTRUCTION' WHERE id = ?`, [prnId]);
        }

        await conn.commit();
        res.json({ message: 'Registro de destrucción actualizado' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.completeDestruction = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const { destruction_date, notes } = req.body;

        const [rows] = await conn.query('SELECT computer_id, mobile_device_id FROM asset_destructions WHERE id = ?', [id]);

        await conn.query(
            `UPDATE asset_destructions
       SET status = 'DESTROYED', destruction_date = COALESCE(?, CURDATE()), notes = ?
       WHERE id = ?`,
            [emptyToNull(destruction_date), emptyToNull(notes), id]
        );

        if (rows[0]?.computer_id) {
            await conn.query(`UPDATE computers SET status = 'DESTROYED', current_employee_id = NULL WHERE id = ?`, [rows[0].computer_id]);
        }
        if (rows[0]?.mobile_device_id) {
            await conn.query(`UPDATE mobile_devices SET status = 'DESTROYED', current_employee_id = NULL WHERE id = ?`, [rows[0].mobile_device_id]);
        }

        await conn.commit();
        res.json({ message: 'Destrucción física confirmada' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};