const pool = require('../config/db');

const emptyToNull = (val) => (val === undefined || val === null || String(val).trim() === '' ? null : val);

exports.getAllEmployees = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        e.*,
        p.code AS plant_code,
        p.name AS plant_name,
        d.name AS department_name
      FROM employees e
      JOIN plants p ON p.id = e.plant_id
      JOIN departments d ON d.id = e.department_id
      ORDER BY e.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createEmployee = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const {
            full_name,
            employee_type,
            job_title,
            plant_id,
            department_id,
            windows_account,
            email,
            sap_account,
            hire_date,
            notes,
        } = req.body;

        const [result] = await conn.query(
            `INSERT INTO employees (
        full_name, employee_type, job_title, plant_id, department_id,
        windows_account, email, sap_account, status, hire_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`,
            [
                full_name,
                employee_type || 'EMPLOYEE',
                emptyToNull(job_title),
                plant_id,
                department_id,
                emptyToNull(windows_account),
                emptyToNull(email),
                emptyToNull(sap_account),
                emptyToNull(hire_date),
            ]
        );

        await conn.query(
            `INSERT INTO employee_movements (employee_id, movement_type, movement_date, notes)
       VALUES (?, 'HIRE', COALESCE(?, CURDATE()), ?)`,
            [result.insertId, emptyToNull(hire_date), emptyToNull(notes) || 'Alta de personal']
        );

        await conn.commit();
        res.status(201).json({ id: result.insertId, message: 'Empleado registrado correctamente' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            full_name,
            employee_type,
            job_title,
            plant_id,
            department_id,
            windows_account,
            email,
            sap_account,
            status,
            hire_date,
            termination_date,
        } = req.body;

        await pool.query(
            `UPDATE employees SET
        full_name = ?, employee_type = ?, job_title = ?, plant_id = ?, department_id = ?,
        windows_account = ?, email = ?, sap_account = ?, status = ?, hire_date = ?, termination_date = ?
      WHERE id = ?`,
            [
                full_name,
                employee_type || 'EMPLOYEE',
                emptyToNull(job_title),
                plant_id,
                department_id,
                emptyToNull(windows_account),
                emptyToNull(email),
                emptyToNull(sap_account),
                status || 'ACTIVE',
                emptyToNull(hire_date),
                emptyToNull(termination_date),
                id,
            ]
        );

        res.json({ message: 'Empleado actualizado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.processEmployeeLeave = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const {
            termination_date,
            backup_completed_pc,
            backup_completed_mailbox,
            account_revoked_windows,
            account_revoked_sap,
            notes,
        } = req.body;

        const termDate = emptyToNull(termination_date);

        await conn.query(
            `UPDATE employees SET status = 'TERMINATED', termination_date = COALESCE(?, CURDATE()) WHERE id = ?`,
            [termDate, id]
        );

        await conn.query(
            `INSERT INTO employee_movements (
        employee_id, movement_type, movement_date,
        backup_completed_pc, backup_completed_mailbox,
        backup_date_pc, backup_date_mailbox,
        account_revoked_windows, account_revoked_sap, notes
      ) VALUES (?, 'LEAVE', COALESCE(?, CURDATE()), ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                termDate,
                Boolean(backup_completed_pc),
                Boolean(backup_completed_mailbox),
                backup_completed_pc ? new Date() : null,
                backup_completed_mailbox ? new Date() : null,
                Boolean(account_revoked_windows),
                Boolean(account_revoked_sap),
                emptyToNull(notes),
            ]
        );

        await conn.query(
            `UPDATE asset_assignments
       SET is_current = FALSE, returned_date = COALESCE(?, CURDATE()), return_reason = 'TERMINATION'
       WHERE employee_id = ? AND is_current = TRUE`,
            [termDate, id]
        );

        await conn.query(
            `UPDATE computers SET current_employee_id = NULL, status = 'IT_ROOM' WHERE current_employee_id = ?`,
            [id]
        );

        await conn.query(
            `UPDATE mobile_devices SET current_employee_id = NULL, status = 'IT_ROOM' WHERE current_employee_id = ?`,
            [id]
        );

        await conn.query(
            `UPDATE printer_pin_assignments
       SET is_current = FALSE, released_date = COALESCE(?, CURDATE())
       WHERE employee_id = ? AND is_current = TRUE`,
            [termDate, id]
        );

        await conn.query(
            `UPDATE printer_pins SET current_employee_id = NULL, status = 'AVAILABLE' WHERE current_employee_id = ?`,
            [id]
        );

        await conn.commit();
        res.json({ message: 'Baja procesada y activos liberados correctamente' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.getEmployeeMovements = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        em.*,
        e.full_name,
        e.sap_account,
        e.employee_type,
        d.name AS department_name,
        p.name AS plant_name
      FROM employee_movements em
      JOIN employees e ON e.id = em.employee_id
      JOIN departments d ON d.id = e.department_id
      JOIN plants p ON p.id = e.plant_id
      ORDER BY em.movement_date DESC, em.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateMovementBackup = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            backup_completed_pc,
            backup_completed_mailbox,
            account_revoked_windows,
            account_revoked_sap,
            notes,
        } = req.body;

        await pool.query(
            `UPDATE employee_movements SET
        backup_completed_pc = ?,
        backup_completed_mailbox = ?,
        backup_date_pc = IF(? = TRUE, COALESCE(backup_date_pc, NOW()), NULL),
        backup_date_mailbox = IF(? = TRUE, COALESCE(backup_date_mailbox, NOW()), NULL),
        account_revoked_windows = ?,
        account_revoked_sap = ?,
        notes = ?
      WHERE id = ?`,
            [
                Boolean(backup_completed_pc),
                Boolean(backup_completed_mailbox),
                Boolean(backup_completed_pc),
                Boolean(backup_completed_mailbox),
                Boolean(account_revoked_windows),
                Boolean(account_revoked_sap),
                emptyToNull(notes),
                id,
            ]
        );

        res.json({ message: 'Estado de respaldos actualizado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};