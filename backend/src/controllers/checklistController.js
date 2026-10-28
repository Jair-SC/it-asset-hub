const pool = require('../config/db');

//Obtener checklist con info de computadora y empleado
const getChecklists = async (req, res) => {
    try {
        const sql = `
            SELECT
                chk.id,
                chk.computer_id,
                c.hostname,
                c.serial_number,
                c.brand,
                c.model,
                chk.employee_id,
                e.full_name AS employee_name,
                p.code AS plant_code,
                p.country AS plant_country,
                chk.delivery_scenario,
                chk.overall_status,
                chk.completed_at,
                chk.step2_local_user_created,
                chk.step2_bitlocker_registered,
                chk.step2_domain_joined,
                chk.step2_hostname_nomenclature,
                chk.step2_windows_updates_100,
                chk.step3_eset_antivirus,
                chk.step3_7zip,
                chk.step3_cisco_secure_client,
                chk.step3_teamviewer,
                chk.step3_chrome,
                chk.step3_sap,
                chk.step3_adobe_reader,
                chk.step3_minitab,
                chk.step3_foxit_reader,
                chk.step4_vpn_configured,
                chk.step4_sap_configured,
                chk.step4_printer_drivers,
                chk.step4_printers_added,
                chk.step4_security_pins,
                chk.step5_ad_group_moved,
                chk.step5_responsive_created,
                chk.step5_responsive_scanned_nas,
                chk.notes,
                chk.created_at
            FROM computer_delivery_checklists chk
            INNER JOIN computers c ON chk.computer_id = c.id
            INNER JOIN employees e ON chk.employee_id = e.id
            INNER JOIN plants p ON c.plant_id = p.id
            ORDER BY chk.id DESC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener los checklist',
            error: error.message
        });
    }
};

//Obtener un checklist especifico
const getChecklistById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT
                chk.*,
                c.hostname,
                c.serial_number,
                c.brand,
                c.model,
                e.full_name AS employee_name,
                p.country AS plant_country
            FROM computer_delivery_checklists chk
            INNER JOIN computers c ON chk.computer_id = c.id
            INNER JOIN employees e ON chk.employee_id = e.id
            INNER JOIN plants p ON c.plant_id = p.id
            WHERE chk.id = ?
        `;
        const [rows] = await pool.query(sql, [id]);
        if (rows.length === 0){
            return res.status(404).json({
                message: 'Checklist no encontrado'
            });
        }
        res.status(200).json(rows[0]);
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener el checklist',
            error: error.message
        });
    }
};

//Iniciar nuevo checklist
const createChecklist = async (req, res) => {
    try{
        const{
            computer_id,
            employee_id,
            delivery_scenario,
            notes
        } = req.body;
        if(!computer_id || !employee_id){
            return res.status(400).json({
                message: "Se requiere computer_id y employee_id para iniciar el checklist"
            });
        }
        const [result] = await pool.query(
            `INSERT INTO computer_delivery_checklists (
            computer_id, employee_id, delivery_scenario, overall_status, notes)
            VALUES (?, ?, ?, 'IN_PROGRESS', ?)`,
            [
                computer_id,
                employee_id,
                delivery_scenario || 'NEW_COMPUTER',
                notes || null
            ]
        );
        res.status(201).json({
            message: 'Checklist iniciado exitosamente en estado IN_PROGRESS',
            checklist_id: result.insertId
        });
    } catch (error){
        res.status(500).json({
            message: 'Error al iniciar checklist',
            error: error.message
        });
    }
};

//Actualizar el progreso del checklist
const updateChecklist = async (req, res) => {
    try{
        const { id } = req.params;
        const data = req.body;
        //Si marcan como completado se registra fecha y hora
        const completedAt = data.overall_status === 'COMPLETED' ? new Date() : null;
        const sql = `
            UPDATE computer_user_created = ?,
            SET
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
                overall_status = COALESCE(?, overall_status),
                completed_at = COALESCE(?, completed_at),
                notes = COALESCE(?, notes)
            WHERE id = ?
        `;
        await pool.query(sql, [
            Boolean(data.step2_local_user_created),
            Boolean(data.step2_bitlocker_registered),
            Boolean(data.step2_domain_joined),
            Boolean(data.step2_hostname_nomenclature),
            Boolean(data.step2_windows_updates_100),
            Boolean(data.step3_eset_antivirus),
            Boolean(data.step3_7zip),
            Boolean(data.step3_cisco_secure_client),
            Boolean(data.step3_teamviewer),
            Boolean(data.step3_chrome),
            Boolean(data.step3_sap),
            Boolean(data.step3_adobe_reader),
            Boolean(data.step3_minitab),
            Boolean(data.step3_foxit_reader),
            Boolean(data.step4_vpn_configured),
            Boolean(data.step4_sap_configured),
            Boolean(data.step4_printer_drivers),
            Boolean(data.step4_printers_added),
            Boolean(data.step4_security_pins),
            Boolean(data.step5_ad_group_moved),
            Boolean(data.step5_responsive_created),
            Boolean(data.step5_responsive_scanned_nas),
            data.overall_status || null,
            completedAt,
            data.notes || null,
            id
        ]);
        res.status(200).json({
            message: 'Checklist actualizado con exito'
        });
    } catch(error){
        res.statuts(500).json({
            message: 'Error al actualizar el checklist',
            error: error.message
        });
    }
};

module.exports = {
    getChecklists,
    getChecklistById,
    createChecklist,
    updateChecklist
};