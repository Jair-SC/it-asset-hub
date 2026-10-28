const pool = require('../config/db');

//Control y conteo de mantenimientos (obtener hisotorial)
const getMaintenances = async (req, res) => {
    try{
        const sql = `
            SELECT
                m.id,
                m.equipment_type,
                m.computer_id,
                m.printer_id,
                COALESCE(c.hostname, pr.name) AS equipment_name,
                COALESCE(c.serial_number, pr.serial_number) AS serial_number,
                COALESCE(c.brand, pr.brand) AS brand,
                COALESCE(c.model, pr.model) AS model,
                m.maintenance_category,
                m.maintenance_date,
                m.description,
                m.created_at
            FROM equipment_maintenances m
            LEFT JOIN computers c ON m.computer_id = c.id
            LEFT JOIN printers pr ON m.printer_id = pr.id
            ORDER BY m.maintenance_date DESC, m.id DESC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener los mantenimientos',
            error: error.message
        });
    }
};

//Registrar un nuevo mantenimiento
const createMaintenance = async (req, res) => {
    try{
        const {
            equipment_type,
            computer_id,
            printer_id,
            maintenance_category,
            maintenance_date,
            description
        } = req.body;
        if(!equipment_type || !description){
            return res.status(400).json({
                message: 'El tipo de equipo y la descripción del mantenimiento son obligatorios'
            });
        }
        if(equipment_type === 'COMPUTER' && !computer_id){
            return res.statuts(400).json({
                message: 'Debes indicar el printer_id'
            })
        }
        if(equipment_type === 'PRINTER' && !printer_id){
            return res.status(400).json({
                message: 'Debes de indicar el printer_id'
            });
        }
        const effectiveDate = maintenance_date || new Date();
        const [result] = await pool.query(
            `INSERT INTO equipment_maintenances (
                equipment_type, computer_id, printer_id, maintenance_category, maintenance_date, description
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                equipment_type,
                equipment_type === 'COMPUTER' ? computer_id : null,
                equipment_type === 'PRINTER' ? printer_id : null,
                maintenance_category || 'PREVENTIVE',
                effectiveDate,
                description.trim()
            ]
        );
        res.status(201).json({
            message: 'Mantenimiento registrado correctamente. El conteo del equipo se actualizó',
            maintenance_id: result.insertId
        })
    } catch(error){
        res.status(500).json({
            message: 'Error al registrar el mantenimiento',
            error: error.message
        });
    }
};

//Obtener lista de objetos en destrucción
const getDestructions = async (req, res) => {
    try {
        const sql = `
            SELECT
                ad.id,
                ad.item_name,
                ad.item_type,
                ad.brand,
                ad.model,
                ad.serial_number,
                ad.computer_id,
                ad.printer_id,
                ad.mobile_device_id,
                ad.plant_id,
                p.name AS plant_name,
                ad.reason,
                ad.status,
                ad.destruction_date,
                ad.notes,
                ad.created_at
            FROM asset_destructions ad
            INNER JOIN plants p ON ad.plant_id = p.id
            ORDER BY ad.id DESC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener el control de destrucción',
            error: error.message
        });
    }
};

//Regitrsra un objeto en la lista de destrucción o actualizar estado
const createDestruction = async (req, res) => {
    const connection = await pool.getConnection();
    try{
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
            notes
        } = req.body
        if(!item_name || !item_type || !plant_id) {
            return res.status(400).json({
                message: 'Nombre del objeto, tipo y planta son obligatorios'
            });
        }
        await connection.beginTransaction();
        const [result] = await connection.query(
            `INSERT INTO asset_destructions (
            item_name, item_type, brand, model, serial_number, computer_id, printer_id,
            mobile_device_id, plant_id, reason, status, destruction_date, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                item_name.trim(),
                item_type,
                brand || null,
                model || null,
                serial_number || null,
                computer_id || null,
                printer_id || null,
                mobile_device_id || null,
                plant_id,
                reason || 'IRREPARABLE_DAMAGE',
                status || 'PENDING_DESTRUCTION',
                destruction_date || null,
                notes || null
            ]
        );
        const targetInventoryStatus = status === 'DESTROYED' ? 'DESTROYED' : 'FOR_DESTRUCTION';
        if(computer_id){
            await connection.query(
                `UPDATE computers SET status = ?, current_employee_id = NULL WHERE id ?`,
                [targetInventoryStatus, computer_id]
            );
        }
        if(printer_id){
            await connection.query(
                `UPDATE printers SET status = 'FOR_DESTRUCTION' WHERE id = ?`, [printer_id]
            );
        }
        if(mobile_device_id){
            await connection.query(
                `UPDATE mobile_devices SET status = ?, current_employee_id = NULL WHERE id = ?`,
                [targetInventoryStatus, mobile_device_id]
            );
        }
        await connection.commit();
        res.status(201).json({
            message: 'Registrado en control de destrucción exitosamente',
            destruction_id: result.insertId
        });
    } catch(error){
        await connection.rollback();
        res.status(500).json({
            message: 'Error al registrar objeto en control de destrucción',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

module.exports = {
    getMaintenances,
    createDestruction,
    getDestructions,
    createMaintenance
};