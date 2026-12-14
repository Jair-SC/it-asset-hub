const pool = require('../config/db');

const emptyToNull = (val) => (val === undefined || val === null || String(val).trim() === '' ? null : val);

exports.getAllChecklists = async (req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT
        chk.*,
        c.hostname,
        c.serial_number,
        e.full_name AS employee_name
      FROM computer_delivery_checklists chk
      JOIN computers c ON c.id = chk.computer_id
      JOIN employees e ON e.id = chk.employee_id
      ORDER BY chk.id DESC
    `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createChecklist = async (req, res) => {
    try {
        const { computer_id, employee_id, delivery_scenario, notes } = req.body;
        const [result] = await pool.query(
            `INSERT INTO computer_delivery_checklists (
        computer_id, employee_id, delivery_scenario, notes
      ) VALUES (?, ?, ?, ?)`,
            [computer_id, employee_id, delivery_scenario || 'NEW_COMPUTER', emptyToNull(notes)]
        );
        res.status(201).json({ id: result.insertId, message: 'Checklist creado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateChecklist = async (req, res) => {
    try {
        const { id } = req.params;
        const b = req.body;
        const isCompleted = b.overall_status === 'COMPLETED';

        await pool.query(
            `UPDATE computer_delivery_checklists SET
        computer_id = ?,
        employee_id = ?,
        delivery_scenario = ?,
        step2_local_user_created = ?,
        step2_bitlocker_registered = ?,
        step2_domain_joined = ?,
        step2_hostname_nomenclature = ?,
        step2_windows_updates_100 = ?,
        step3_eset_antivirus = ?,
        step3_7zip = ?,
        step3_cisco_secure_client = ?,
        step3_teamviewer = ?,
        step3_chrome = ?,
        step3_sap = ?,
        step3_adobe_reader = ?,
        step3_minitab = ?,
        step3_foxit_reader = ?,
        step4_vpn_configured = ?,
        step4_sap_configured = ?,
        step4_printer_drivers = ?,
        step4_printers_added = ?,
        step4_security_pins = ?,
        step5_ad_group_moved = ?,
        step5_responsive_created = ?,
        step5_responsive_scanned_nas = ?,
        overall_status = ?,
        completed_at = IF(? = TRUE, COALESCE(completed_at, NOW()), NULL),
        notes = ?
      WHERE id = ?`,
            [
                b.computer_id,
                b.employee_id,
                b.delivery_scenario || 'NEW_COMPUTER',
                Boolean(b.step2_local_user_created),
                Boolean(b.step2_bitlocker_registered),
                Boolean(b.step2_domain_joined),
                Boolean(b.step2_hostname_nomenclature),
                Boolean(b.step2_windows_updates_100),
                Boolean(b.step3_eset_antivirus),
                Boolean(b.step3_7zip),
                Boolean(b.step3_cisco_secure_client),
                Boolean(b.step3_teamviewer),
                Boolean(b.step3_chrome),
                Boolean(b.step3_sap),
                Boolean(b.step3_adobe_reader),
                Boolean(b.step3_minitab),
                Boolean(b.step3_foxit_reader),
                Boolean(b.step4_vpn_configured),
                Boolean(b.step4_sap_configured),
                Boolean(b.step4_printer_drivers),
                Boolean(b.step4_printers_added),
                Boolean(b.step4_security_pins),
                Boolean(b.step5_ad_group_moved),
                Boolean(b.step5_responsive_created),
                Boolean(b.step5_responsive_scanned_nas),
                b.overall_status || 'IN_PROGRESS',
                isCompleted,
                emptyToNull(b.notes),
                id,
            ]
        );
        res.json({ message: 'Checklist actualizado' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};