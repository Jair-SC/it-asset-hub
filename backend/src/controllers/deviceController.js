const pool = require('../config/db');

const emptyToNull = (val) => (val === undefined || val === null || String(val).trim() === '' ? null : val);

exports.getAllMobiles = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        m.*,
        p.name AS plant_name,
        d.name AS department_name,
        e.full_name AS current_employee_name
      FROM mobile_devices m
      JOIN plants p ON p.id = m.plant_id
      LEFT JOIN departments d ON d.id = m.department_id
      LEFT JOIN employees e ON e.id = m.current_employee_id
      ORDER BY m.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createMobile = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const {
            device_category,
            hostname_or_tag,
            brand,
            model,
            serial_number,
            phone_number,
            imei,
            associated_account,
            mac_address,
            has_belt,
            has_protector,
            plant_id,
            department_id,
            current_employee_id,
            status,
            notes,
        } = req.body;

        const empId = emptyToNull(current_employee_id);
        const resolvedStatus = empId ? (status === 'IT_ROOM' ? 'ASSIGNED' : status || 'ASSIGNED') : status || 'IT_ROOM';

        const [result] = await conn.query(
            `INSERT INTO mobile_devices (
        device_category, hostname_or_tag, brand, model, serial_number,
        phone_number, imei, associated_account, mac_address, has_belt,
        has_protector, plant_id, department_id, current_employee_id, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                device_category || 'CELLPHONE',
                emptyToNull(hostname_or_tag),
                brand,
                model,
                serial_number,
                emptyToNull(phone_number),
                emptyToNull(imei),
                emptyToNull(associated_account),
                emptyToNull(mac_address),
                Boolean(has_belt),
                Boolean(has_protector),
                plant_id,
                emptyToNull(department_id),
                empId,
                resolvedStatus,
                emptyToNull(notes),
            ]
        );

        if (empId) {
            await conn.query(
                `INSERT INTO asset_assignments (
          asset_type, mobile_device_id, employee_id, assigned_date, is_current, assigned_by, notes
        ) VALUES ('MOBILE_DEVICE', ?, ?, CURDATE(), TRUE, 'Sistema TI', ?)`,
                [result.insertId, empId, emptyToNull(notes)]
            );
        }

        await conn.commit();
        res.status(201).json({ id: result.insertId, message: 'Dispositivo móvil registrado' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.updateMobile = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const {
            device_category,
            hostname_or_tag,
            brand,
            model,
            serial_number,
            phone_number,
            imei,
            associated_account,
            mac_address,
            has_belt,
            has_protector,
            plant_id,
            department_id,
            current_employee_id,
            status,
            notes,
        } = req.body;

        const [existingRows] = await conn.query('SELECT current_employee_id FROM mobile_devices WHERE id = ?', [id]);
        if (existingRows.length === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'Dispositivo móvil no encontrado' });
        }

        const prevEmpId = existingRows[0].current_employee_id;
        const nextEmpId = emptyToNull(current_employee_id);
        const resolvedStatus = nextEmpId
            ? status === 'IT_ROOM'
                ? 'ASSIGNED'
                : status || 'ASSIGNED'
            : status === 'ASSIGNED'
                ? 'IT_ROOM'
                : status || 'IT_ROOM';

        await conn.query(
            `UPDATE mobile_devices SET
        device_category = ?, hostname_or_tag = ?, brand = ?, model = ?, serial_number = ?,
        phone_number = ?, imei = ?, associated_account = ?, mac_address = ?, has_belt = ?,
        has_protector = ?, plant_id = ?, department_id = ?, current_employee_id = ?, status = ?, notes = ?
      WHERE id = ?`,
            [
                device_category || 'CELLPHONE',
                emptyToNull(hostname_or_tag),
                brand,
                model,
                serial_number,
                emptyToNull(phone_number),
                emptyToNull(imei),
                emptyToNull(associated_account),
                emptyToNull(mac_address),
                Boolean(has_belt),
                Boolean(has_protector),
                plant_id,
                emptyToNull(department_id),
                nextEmpId,
                resolvedStatus,
                emptyToNull(notes),
                id,
            ]
        );

        if (String(prevEmpId || '') !== String(nextEmpId || '')) {
            if (prevEmpId) {
                await conn.query(
                    `UPDATE asset_assignments
           SET is_current = FALSE, returned_date = CURDATE(), return_reason = 'CHANGE'
           WHERE mobile_device_id = ? AND is_current = TRUE`,
                    [id]
                );
            }
            if (nextEmpId) {
                await conn.query(
                    `INSERT INTO asset_assignments (
            asset_type, mobile_device_id, employee_id, assigned_date, is_current, assigned_by, notes
          ) VALUES ('MOBILE_DEVICE', ?, ?, CURDATE(), TRUE, 'Edición directa', ?)`,
                    [id, nextEmpId, emptyToNull(notes)]
                );
            }
        }

        await conn.commit();
        res.json({ message: 'Dispositivo móvil actualizado correctamente' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.assignMobile = async (req, res) => {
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
       WHERE mobile_device_id = ? AND is_current = TRUE`,
            [return_reason || 'CHANGE', id]
        );

        await conn.query(
            `INSERT INTO asset_assignments (
        asset_type, mobile_device_id, employee_id, assigned_date, is_current,
        assigned_by, responsive_letter_signed, responsive_letter_nas, notes
      ) VALUES ('MOBILE_DEVICE', ?, ?, CURDATE(), TRUE, ?, ?, ?, ?)`,
            [
                id,
                new_employee_id,
                assigned_by || 'Ingeniería TI',
                Boolean(responsive_letter_signed),
                Boolean(responsive_letter_nas),
                emptyToNull(notes),
            ]
        );

        const [empRows] = await conn.query('SELECT department_id FROM employees WHERE id = ?', [new_employee_id]);
        const empDept = empRows[0]?.department_id || null;

        await conn.query(
            `UPDATE mobile_devices
       SET current_employee_id = ?, department_id = COALESCE(?, department_id), status = 'ASSIGNED'
       WHERE id = ?`,
            [new_employee_id, empDept, id]
        );

        await conn.commit();
        res.json({ message: 'Dispositivo asignado correctamente' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.getMobileHistory = async (req, res) => {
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
      WHERE aa.mobile_device_id = ?
      ORDER BY aa.is_current DESC, aa.assigned_date DESC, aa.id DESC`,
            [id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getAllPrinters = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        pr.*,
        p.name AS plant_name,
        d.name AS department_name
      FROM printers pr
      JOIN plants p ON p.id = pr.plant_id
      LEFT JOIN departments d ON d.id = pr.department_id
      ORDER BY pr.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createPrinter = async (req, res) => {
    try {
        const {
            printer_category,
            name,
            plant_id,
            department_id,
            ip_address,
            print_server,
            brand,
            model,
            serial_number,
            cartridge_or_ribbon,
            is_color,
            ownership_type,
            dpi,
            status,
            comments,
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO printers (
        printer_category, name, plant_id, department_id, ip_address,
        print_server, brand, model, serial_number, cartridge_or_ribbon,
        is_color, ownership_type, dpi, status, comments
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                printer_category || 'STANDARD',
                name,
                plant_id,
                emptyToNull(department_id),
                emptyToNull(ip_address),
                emptyToNull(print_server),
                emptyToNull(brand),
                model,
                serial_number,
                emptyToNull(cartridge_or_ribbon),
                Boolean(is_color),
                ownership_type || 'OWNED',
                emptyToNull(dpi),
                status || 'ACTIVE',
                emptyToNull(comments),
            ]
        );

        res.status(201).json({ id: result.insertId, message: 'Impresora registrada correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updatePrinter = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            printer_category,
            name,
            plant_id,
            department_id,
            ip_address,
            print_server,
            brand,
            model,
            serial_number,
            cartridge_or_ribbon,
            is_color,
            ownership_type,
            dpi,
            status,
            comments,
        } = req.body;

        await pool.query(
            `UPDATE printers SET
        printer_category = ?, name = ?, plant_id = ?, department_id = ?, ip_address = ?,
        print_server = ?, brand = ?, model = ?, serial_number = ?, cartridge_or_ribbon = ?,
        is_color = ?, ownership_type = ?, dpi = ?, status = ?, comments = ?
      WHERE id = ?`,
            [
                printer_category || 'STANDARD',
                name,
                plant_id,
                emptyToNull(department_id),
                emptyToNull(ip_address),
                emptyToNull(print_server),
                emptyToNull(brand),
                model,
                serial_number,
                emptyToNull(cartridge_or_ribbon),
                Boolean(is_color),
                ownership_type || 'OWNED',
                emptyToNull(dpi),
                status || 'ACTIVE',
                emptyToNull(comments),
                id,
            ]
        );

        res.json({ message: 'Impresora actualizada correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getAllPins = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        pp.*,
        p.name AS plant_name,
        e.full_name AS current_employee_name,
        d.name AS department_name,
        (
          SELECT emp.full_name
          FROM printer_pin_assignments ppa
          JOIN employees emp ON emp.id = ppa.employee_id
          WHERE ppa.printer_pin_id = pp.id AND ppa.is_current = FALSE
          ORDER BY ppa.released_date DESC, ppa.id DESC
          LIMIT 1
        ) AS last_ex_user_name
      FROM printer_pins pp
      JOIN plants p ON p.id = pp.plant_id
      LEFT JOIN employees e ON e.id = pp.current_employee_id
      LEFT JOIN departments d ON d.id = e.department_id
      ORDER BY pp.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createPin = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const {
            pin_code,
            plant_id,
            current_employee_id,
            allow_color_p2,
            allow_color_p3,
            status,
            notes,
        } = req.body;

        const empId = emptyToNull(current_employee_id);
        const resolvedStatus = empId ? (status === 'AVAILABLE' ? 'ASSIGNED' : status || 'ASSIGNED') : status || 'AVAILABLE';

        const [result] = await conn.query(
            `INSERT INTO printer_pins (
        pin_code, plant_id, current_employee_id, allow_color_p2, allow_color_p3, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                pin_code,
                plant_id,
                empId,
                Boolean(allow_color_p2),
                Boolean(allow_color_p3),
                resolvedStatus,
                emptyToNull(notes),
            ]
        );

        if (empId) {
            await conn.query(
                `INSERT INTO printer_pin_assignments (printer_pin_id, employee_id, assigned_date, is_current)
         VALUES (?, ?, CURDATE(), TRUE)`,
                [result.insertId, empId]
            );
        }

        await conn.commit();
        res.status(201).json({ id: result.insertId, message: 'Código PIN registrado' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.updatePin = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const {
            pin_code,
            plant_id,
            current_employee_id,
            allow_color_p2,
            allow_color_p3,
            status,
            notes,
        } = req.body;

        const [existingRows] = await conn.query('SELECT current_employee_id FROM printer_pins WHERE id = ?', [id]);
        if (existingRows.length === 0) {
            await conn.rollback();
            return res.status(404).json({ error: 'PIN no encontrado' });
        }

        const prevEmpId = existingRows[0].current_employee_id;
        const nextEmpId = emptyToNull(current_employee_id);
        const resolvedStatus = nextEmpId
            ? status === 'AVAILABLE'
                ? 'ASSIGNED'
                : status || 'ASSIGNED'
            : status === 'ASSIGNED'
                ? 'AVAILABLE'
                : status || 'AVAILABLE';

        await conn.query(
            `UPDATE printer_pins SET
        pin_code = ?, plant_id = ?, current_employee_id = ?, allow_color_p2 = ?,
        allow_color_p3 = ?, status = ?, notes = ?
      WHERE id = ?`,
            [
                pin_code,
                plant_id,
                nextEmpId,
                Boolean(allow_color_p2),
                Boolean(allow_color_p3),
                resolvedStatus,
                emptyToNull(notes),
                id,
            ]
        );

        if (String(prevEmpId || '') !== String(nextEmpId || '')) {
            if (prevEmpId) {
                await conn.query(
                    `UPDATE printer_pin_assignments
           SET is_current = FALSE, released_date = CURDATE()
           WHERE printer_pin_id = ? AND is_current = TRUE`,
                    [id]
                );
            }
            if (nextEmpId) {
                await conn.query(
                    `INSERT INTO printer_pin_assignments (printer_pin_id, employee_id, assigned_date, is_current)
           VALUES (?, ?, CURDATE(), TRUE)`,
                    [id, nextEmpId]
                );
            }
        }

        await conn.commit();
        res.json({ message: 'PIN actualizado correctamente' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.assignPin = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { id } = req.params;
        const { new_employee_id, allow_color_p2, allow_color_p3, notes } = req.body;

        await conn.query(
            `UPDATE printer_pin_assignments
       SET is_current = FALSE, released_date = CURDATE()
       WHERE printer_pin_id = ? AND is_current = TRUE`,
            [id]
        );

        await conn.query(
            `INSERT INTO printer_pin_assignments (printer_pin_id, employee_id, assigned_date, is_current)
       VALUES (?, ?, CURDATE(), TRUE)`,
            [id, new_employee_id]
        );

        await conn.query(
            `UPDATE printer_pins
       SET current_employee_id = ?, allow_color_p2 = ?, allow_color_p3 = ?, status = 'ASSIGNED', notes = ?
       WHERE id = ?`,
            [new_employee_id, Boolean(allow_color_p2), Boolean(allow_color_p3), emptyToNull(notes), id]
        );

        await conn.commit();
        res.json({ message: 'PIN asignado correctamente' });
    } catch (error) {
        await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        conn.release();
    }
};

exports.getPinHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            `SELECT
        ppa.*,
        e.full_name AS employee_name
      FROM printer_pin_assignments ppa
      JOIN employees e ON e.id = ppa.employee_id
      WHERE ppa.printer_pin_id = ?
      ORDER BY ppa.is_current DESC, ppa.assigned_date DESC, ppa.id DESC`,
            [id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};