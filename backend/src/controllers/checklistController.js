const pool = require('../config/db');

const getAllChecklists = async (req, res) => {
    try {
        const [rows] = await pool.query(`
        SELECT
        chk.*,
        c.hostname,
        c.serial_number,
        c.brand,
        c.model,
        e.full_name AS employee_name
        FROM computer_delivery_checklists chk
        INNER JOIN computers c ON chk.computer_id = c.id
        INNER JOIN employees e ON chk.employee_id = e.id
        ORDER BY chk.created_at DESC
    `);
        res.json(rows);
    } catch (error) {
        console.error('Error al obtener checklists:', error);
        res.status(500).json({ error: 'Error al obtener los checklists' });
    }
};

const createChecklist = async (req, res) => {
    try {
        const {
            computer_id,
            employee_id,
            delivery_scenario,
            notes
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO computer_delivery_checklists
        (computer_id, employee_id, delivery_scenario, overall_status, notes)
        VALUES (?, ?, ?, 'IN_PROGRESS', ?)`,
            [
                computer_id,
                employee_id,
                delivery_scenario || 'NEW_COMPUTER',
                notes || null
            ]
        );

        res.status(201).json({
            message: 'Checklist creado correctamente',
            id: result.insertId
        });
    } catch (error) {
        console.error('Error al crear checklist:', error);
        res.status(500).json({ error: 'Error al crear el checklist en MySQL' });
    }
};

const updateChecklistSteps = async (req, res) => {
    try {
        const { id } = req.params;
        const chk = req.body;

        const mandatorySteps = [
            chk.step2_local_user_created,
            chk.step2_bitlocker_registered,
            chk.step2_domain_joined,
            chk.step2_hostname_nomenclature,
            chk.step2_windows_updates_100,
            chk.step3_eset_antivirus,
            chk.step3_chrome,
            chk.step4_printers_added,
            chk.step5_ad_group_moved,
            chk.step5_responsive_created,
            chk.step5_responsive_scanned_nas
        ];

        const isCompleted = mandatorySteps.every((val) => Boolean(val));
        const overallStatus = isCompleted ? 'COMPLETED' : 'IN_PROGRESS';
        const completedAt = isCompleted ? new Date() : null;

        await pool.query(
            `UPDATE computer_delivery_checklists SET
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
        completed_at = ?,
        notes = ?
        WHERE id = ?`,
            [
                Boolean(chk.step2_local_user_created),
                Boolean(chk.step2_bitlocker_registered),
                Boolean(chk.step2_domain_joined),
                Boolean(chk.step2_hostname_nomenclature),
                Boolean(chk.step2_windows_updates_100),
                Boolean(chk.step3_eset_antivirus),
                Boolean(chk.step3_7zip),
                Boolean(chk.step3_cisco_secure_client),
                Boolean(chk.step3_teamviewer),
                Boolean(chk.step3_chrome),
                Boolean(chk.step3_sap),
                Boolean(chk.step3_adobe_reader),
                Boolean(chk.step3_minitab),
                Boolean(chk.step3_foxit_reader),
                Boolean(chk.step4_vpn_configured),
                Boolean(chk.step4_sap_configured),
                Boolean(chk.step4_printer_drivers),
                Boolean(chk.step4_printers_added),
                Boolean(chk.step4_security_pins),
                Boolean(chk.step5_ad_group_moved),
                Boolean(chk.step5_responsive_created),
                Boolean(chk.step5_responsive_scanned_nas),
                overallStatus,
                completedAt,
                chk.notes || null,
                id
            ]
        );

        res.json({
            message: 'Checklist actualizado en MySQL',
            overall_status: overallStatus
        });
    } catch (error) {
        console.error('Error al actualizar checklist:', error);
        res.status(500).json({ error: 'Error al actualizar el checklist en MySQL' });
    }
};

module.exports = {
    getAllChecklists,
    createChecklist,
    updateChecklistSteps
};