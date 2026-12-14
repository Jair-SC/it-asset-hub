const pool = require("../config/db");

const emptyToNull = (val) =>
    val === undefined || val === null || String(val).trim() === "" ? null : val;

exports.getAllComputers = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        c.*,
        p.code AS plant_code,
        p.name AS plant_name,
        p.country AS plant_country,
        d.name AS department_name,
        e.full_name AS current_employee_name,
        e.employee_type AS current_employee_type,
        (SELECT COUNT(*) FROM equipment_maintenances em WHERE em.computer_id = c.id) AS maintenance_count,
        (
          SELECT emp.full_name
          FROM asset_assignments aa
          JOIN employees emp ON emp.id = aa.employee_id
          WHERE aa.computer_id = c.id AND aa.is_current = FALSE
          ORDER BY aa.returned_date DESC, aa.id DESC
          LIMIT 1
        ) AS last_ex_user_name
      FROM computers c
      JOIN plants p ON p.id = c.plant_id
      LEFT JOIN departments d ON d.id = c.department_id
      LEFT JOIN employees e ON e.id = c.current_employee_id
      ORDER BY c.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createComputer = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const {
            hostname,
            device_type,
            brand,
            model,
            serial_number,
            operating_system,
            ram_gb,
            processor,
            storage_type,
            storage_capacity,
            office_package,
            invoice_number,
            antivirus_name,
            plant_id,
            department_id,
            current_employee_id,
            status,
            notes,
        } = req.body;

        const empId = emptyToNull(current_employee_id);
        const resolvedStatus = empId
            ? status === "IT_ROOM"
                ? "ASSIGNED"
                : status || "ASSIGNED"
            : status || "IT_ROOM";

        const [result] = await conn.query(
            `INSERT INTO computers (
        hostname, device_type, brand, model, serial_number,
        operating_system, ram_gb, processor, storage_type, storage_capacity,
        office_package, invoice_number, antivirus_name, plant_id,
        department_id, current_employee_id, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                hostname,
                device_type || "LAPTOP",
                brand,
                model,
                serial_number,
                emptyToNull(operating_system),
                emptyToNull(ram_gb),
                emptyToNull(processor),
                storage_type || "SSD",
                emptyToNull(storage_capacity),
                emptyToNull(office_package),
                emptyToNull(invoice_number),
                antivirus_name || "ESET Endpoint Security",
                plant_id,
                emptyToNull(department_id),
                empId,
                resolvedStatus,
                emptyToNull(notes),
            ],
        );

        if (empId) {
            await conn.query(
                `INSERT INTO asset_assignments (
          asset_type, computer_id, employee_id, assigned_date, is_current, assigned_by, notes
        ) VALUES ('COMPUTER', ?, ?, CURDATE(), TRUE, 'Sistema TI', ?)`,
                [result.insertId, empId, emptyToNull(notes)],
            );
        }

        await conn.commit();
        res
            .status(201)
            .json({
                id: result.insertId,
                message: "Computadora registrada correctamente",
            });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.updateComputer = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const {
            hostname,
            device_type,
            brand,
            model,
            serial_number,
            operating_system,
            ram_gb,
            processor,
            storage_type,
            storage_capacity,
            office_package,
            invoice_number,
            antivirus_name,
            plant_id,
            department_id,
            current_employee_id,
            status,
            notes,
        } = req.body;

        const [existingRows] = await conn.query(
            "SELECT current_employee_id FROM computers WHERE id = ?",
            [id],
        );
        if (existingRows.length === 0) {
            await conn.rollback();
            return res.status(404).json({ error: "Computadora no encontrada" });
        }

        const prevEmpId = existingRows[0].current_employee_id;
        const nextEmpId = emptyToNull(current_employee_id);
        const resolvedStatus = nextEmpId
            ? status === "IT_ROOM"
                ? "ASSIGNED"
                : status || "ASSIGNED"
            : status === "ASSIGNED"
                ? "IT_ROOM"
                : status || "IT_ROOM";

        await conn.query(
            `UPDATE computers SET
        hostname = ?, device_type = ?, brand = ?, model = ?, serial_number = ?,
        operating_system = ?, ram_gb = ?, processor = ?, storage_type = ?, storage_capacity = ?,
        office_package = ?, invoice_number = ?, antivirus_name = ?, plant_id = ?,
        department_id = ?, current_employee_id = ?, status = ?, notes = ?
      WHERE id = ?`,
            [
                hostname,
                device_type || "LAPTOP",
                brand,
                model,
                serial_number,
                emptyToNull(operating_system),
                emptyToNull(ram_gb),
                emptyToNull(processor),
                storage_type || "SSD",
                emptyToNull(storage_capacity),
                emptyToNull(office_package),
                emptyToNull(invoice_number),
                antivirus_name || "ESET Endpoint Security",
                plant_id,
                emptyToNull(department_id),
                nextEmpId,
                resolvedStatus,
                emptyToNull(notes),
                id,
            ],
        );

        if (String(prevEmpId || "") !== String(nextEmpId || "")) {
            if (prevEmpId) {
                await conn.query(
                    `UPDATE asset_assignments
           SET is_current = FALSE, returned_date = CURDATE(), return_reason = 'CHANGE'
           WHERE computer_id = ? AND is_current = TRUE`,
                    [id],
                );
            }
            if (nextEmpId) {
                await conn.query(
                    `INSERT INTO asset_assignments (
            asset_type, computer_id, employee_id, assigned_date, is_current, assigned_by, notes
          ) VALUES ('COMPUTER', ?, ?, CURDATE(), TRUE, 'Edición directa', ?)`,
                    [id, nextEmpId, emptyToNull(notes)],
                );
            }
        }

        await conn.commit();
        res.json({ message: "Computadora actualizada correctamente" });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.assignComputer = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const {
            new_employee_id,
            return_reason,
            assigned_by,
            responsive_letter_signed,
            responsive_letter_nas,
            notes,
        } = req.body;

        await conn.query(
            `UPDATE asset_assignments
       SET is_current = FALSE, returned_date = CURDATE(), return_reason = ?
       WHERE computer_id = ? AND is_current = TRUE`,
            [return_reason || "CHANGE", id],
        );

        await conn.query(
            `INSERT INTO asset_assignments (
        asset_type, computer_id, employee_id, assigned_date, is_current,
        assigned_by, responsive_letter_signed, responsive_letter_nas, notes
      ) VALUES ('COMPUTER', ?, ?, CURDATE(), TRUE, ?, ?, ?, ?)`,
            [
                id,
                new_employee_id,
                assigned_by || "Ingeniería TI",
                Boolean(responsive_letter_signed),
                Boolean(responsive_letter_nas),
                emptyToNull(notes),
            ],
        );

        const [empRows] = await conn.query(
            "SELECT department_id, plant_id FROM employees WHERE id = ?",
            [new_employee_id],
        );
        const empDept = empRows[0]?.department_id || null;

        await conn.query(
            `UPDATE computers
       SET current_employee_id = ?, department_id = COALESCE(?, department_id), status = 'ASSIGNED'
       WHERE id = ?`,
            [new_employee_id, empDept, id],
        );

        await conn.commit();
        res.json({ message: "Equipo asignado correctamente" });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.getComputerHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            `SELECT
        aa.*,
        e.full_name AS employee_name,
        d.name AS department_name
      FROM asset_assignments aa
      JOIN employees e ON e.id = aa.employee_id
      LEFT JOIN departments d ON d.id = e.department_id
      WHERE aa.computer_id = ?
      ORDER BY aa.is_current DESC, aa.assigned_date DESC, aa.id DESC`,
            [id],
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
