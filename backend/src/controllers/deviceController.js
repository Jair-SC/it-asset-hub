const pool = require('../config/db');

//Obtener impresoras
const getPrinters = async (req, res) => {
    try{
        const { category } = req.query;
        let sql = `
            SELECT
                pr.id,
                pr.printer_category,
                pr.name,
                pr.plant_id,
                p.name AS plant_name,
                p.country AS plant_country,
                pr.department_id,
                d.name AS department_name,
                pr.ip_address,
                pr.print_server,
                pr.brand,
                pr.model,
                pr.serial_number,
                pr.cartridge_or_ribbon,
                pr.is_color,
                pr.ownership_type,
                pr.dpi,
                pr.status,
                pr.comments,
                (
                    SELECT COUNT(*)
                    FROM equipment_maintenances m
                    WHERE m.printer_id = pr.id
                ) AS maintenance_count
            FROM printers pr
            INNER JOIN plants p ON pr.plant_id = p.id
            LEFT JOIN departments d ON pr.department_id = d.id
        `;
        const params = [];
        if(category){
            sql += 'WHERE pr.printer_category = ?';
            params.push(category);
        }
        sql += ` ORDER BY pr.name ASC`;
        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    }catch(error){
        res.status(500).json({
            message: 'Error al obtener las impresoras',
            error: error.message
        });
    }
};

//Registrar una impresora nueva
const createPrinter = async (req, res) => {
    try{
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
            comments
        } = req.body;
        if(!name || !plant_id || !model || !serial_number){
            return res.status(400).json({
                message: 'Nombre, planta, modelo y número de serie son obligatorios'
            });
        }
        const [result] = await pool.query(
            `INSERT INTO printers (
                printer_category, name, plant_id, department_id, ip_address, print_server, brand,
                model, serial_number, cartridge_or_ribbon, is_color, ownership_type, dpi, status, comments
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                printer_category || 'STANDARD',
                name.trim(),
                plant_id,
                department_id || null,
                ip_address || null,
                print_server || null,
                brand || null,
                model.trim(),
                serial_number.trim(),
                cartridge_or_ribbon || null,
                Boolean(is_color),
                ownership_type || 'OWNED',
                dpi || null,
                status || 'ACTIVE',
                comments || null
            ]
        );
        res.status(201).json({
            message: 'Impresora registrada exitosamente',
            printer_id: result.insertId
        });
    } catch (error){
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({
                message: 'Ya existe una impresora con ese numero de serie'
            });
        }
        res.status(500).json({
            message: 'Error al registrar las impresoras',
            error: error.message
        });
    }
};

//Obtener PINS
const getPrinterPins = async (req, res) => {
    try{
        const { color_p2, color_p3} = req.query;
        let sql = `
            SELECT
                pp.id,
                pp.pin_code,
                pp.plant_id,
                p.name AS plant_name,
                p.city AS plant_city,
                p.country AS plant_country,
                pp.current_employee_id,
                e.full_name AS current_employee_name,
                e.email AS current_employee_email,
                pp.allow_color_p2,
                pp.allow_color_p3,
                pp.status,
                pp.notes,
                (
                    SELECT emp_ex.full_name
                    FROM printer_pin_assignments ppa
                    INNER JOIN employees emp_ex ON ppa.employee_id = emp_ex.id
                    WHERE ppa.printer_pin_id = pp.id AND ppa.is_current = FALSE
                    ORDER BY ppa.released_date DESC, ppa.id DESC
                    LIMIT 1
                ) AS last_ex_holder_name
            FROM printer_pins pp
            INNER JOIN plants p ON pp.plant_id = p.id
            LEFT JOIN employees e ON pp.current_employee_id = e.id
            WHERE 1 = 1
        `;
        if (color_p2 === 'true'){
            sql += ` AND pp.allow_color_p2 = TRUE`;
        }
        if (color_p3 === 'true'){
            sql += ` AND pp.allow_color_p3 = TRUE`;
        }
        sql += ` ORDER BY pp.pin_code ASC`;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows)
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener los PINs de impresión',
            error: error.message
        });
    }
};

//Crear nuevo PIN o asignarlo
const createPrinterPin = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const {
            pin_code,
            plant_id,
            current_employee_id,
            allow_color_p2,
            allow_color_p3,
            notes
        } = req.body;
        if(!pin_code || !plant_id){
            return res.status(400).json({
                message: 'El código de PIN y la planta son obligatorios'
            });
        }
        await connection.beginTransaction();
        const finalStatus = current_employee_id ? 'ASSIGNED' : 'AVAILABLE';
        const [result] = await connection.query(
            `INSERT INTO printer_pins (
            pin_code, plant_id, current_employee_id, allow_color_p2, allow_color_p3, status, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                pin_code.trim(),
                plant_id,
                current_employee_id || null,
                Boolean(allow_color_p2),
                Boolean(allow_color_p3),
                finalStatus,
                notes || null
            ]
        );
        const newPinId = result.insertId;
        if (current_employee_id){
            const today = new Date().toISOString().split('T')[0];
            await connection.query(
                `INSERT INTO printer_pin_assignments (printer_pin_id, employee_id, assigned_date, is_current)
                VALUES (?, ?, ?, TRUE)`,[newPinId, current_employee_id, today]
            );
        }
        await connection.commit();
        res.status(201).json({
            message: 'PIN de impresión registrado correctamente',
            pin_id: newPinId
        });
    } catch(error){
        await connection.rollback();
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({
                message: 'Ese codigo de PIN ya existe'
            });
        }
        res.status(500).json({
            message: 'Error al crear el PIN',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

//Asignar o reciclar PIN ecistente
const assignPrinterPin = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const { id } = req.params;
        const { new_employee_id, allow_color_p2, allow_color_p3} = req.body;
        if (!new_employee_id){
            return res.status(400).json({
                message: 'Debes iniciar el ID del empleado que recibirá el PIN'
            });
        }
        await connection.beginTransaction();
        const today = new Date().toISOString().split('T')[0];
        //Poner como ex-portador a alguien
        await connection.query(
            `UPDATE printer_pin_assignments
            SET is_current = FALSE, released_date = ?
            WHERE printer_pin_id = ? AND is_current = TRUE`, [today, id]
        );
        await connection.query(
            `INSERT INTO printer_pin_assignments (printer_pin_id, employee_id, assigned_date, is_current)
            VALUES (?, ?, ?, TRUE)`, [id, new_employee_id, today]
        );
        await connection.query(
            `UPDATE printer_pins
            SET
                current_employee_id = ?,
                allow_color_p2 = COALESCE(?, allow_color_p2),
                allow_color_p3 = COALESCE(?, allow_color_p3),
                status = 'ASSGINED'
            WHERE id = ?`,
            [
                new_employee_id,
                allow_color_p2 !== undefined ? Boolean(allow_color_p2) : null,
                allow_color_p3 !== undefined ? Boolean(allow_color_p3) : null,
                id
            ]
        );
        await connection.commit();
        res.status(200).json({
            message: 'PIN asignado con éxito. El portador anterior ya fue registrado en el historial'
        });
    } catch (error){
        await connection.rollback();
        res.status(500).json({
            message: 'Error al asignar el PIN',
            error: error.message
        });
    } finally{
        connection.release();
    }
};

const getMobileDevices = async (req, res) => {
    try{
        const { category } = req.query;
        let sql = `
            SELECT
                md.*,
                p.name AS plant_name,
                d.name AS department_name,
                e.full_name AS current_employee_name,
                (
                    SELECT emp_ex.full_name
                    FROM asset_assignments aa
                    INNER JOIN employees emp_ex ON aa.employee_id = emp_ex.id
                    WHERE aa.mobile_device_id = md.id AND aa.is_current = FALSE
                    ORDER BY aa.returned_date DESC, aa.id DESC
                    LIMIT 1
                ) AS last_ex_user_name
            FROM mobile_devices md
            INNER JOIN plants p ON md.plant_id = p.id
            LEFT JOIN departments d ON md.department_id = d.id
            LEFT JOIN employees e ON md.current_employee_id = e.id
        `;
        const params = [];
        if(category){
            sql += ` WHERE md.devices_category = ?`;
            params.push(category);
        }
        sql += ` ORDER BY md.id DESC`;
        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    } catch(error){
        res.status(500).json({
            message: 'Error al obtener los dispositivos móviles',
            error: error.message
        });
    }
};

const createMobileDevice = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const {
            device_category, // 'CELLPHONE' o 'HANDHELD'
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
            notes
        } = req.body;
        if(!device_category || !brand || !model || !serial_number || !plant_id){
            return res.status(400).json({
                message: 'Categoria, marca, modelo, numero de serie y planta son obligatorios'
            });
        }
        await connection.beginTransaction();
        const finalStatus = current_employee_id ? 'ASSIGNED' : (status || 'IT_ROOM');
        const [result] = await connection.query(
            `INSERT INTO mobile_devices (
                device_category, hostname_or_tag, brand, model, serial_number,
                phone_number, imei, associated_account, mac_address, has_belt,
                has_protector, plant_id, department_id, current_employee_id, status, notes
            )VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                device_category,
                hostname_or_tag || null,
                brand.trim(),
                model.trim(),
                serial_number.trim(),
                phone_number || null,
                imei || null,
                associated_account || null,
                mac_address || null,
                Boolean(has_belt),
                Boolean(has_protector),
                plant_id,
                department_id || null,
                current_employee_id || null,
                finalStatus,
                notes || null
            ]
        )
        const newMobileId = result.insertId;
        if(current_employee_id){
            const today = new Date().toISOString().split('T')[0];
            await connection.query(
                `INSERT INTO asset_assignments (
                    asset_type, mobile_device_id, employee_id, assigned_date, is_current, notes
                ) VALUES ('MOBILE_DEVICE', ?, ?, ?, TRUE, 'Asignación inicial')`,
                [newMobileId, current_employee_id, today]
            );
        }
        await connection.commit();
        res.status(201).json({
            messgae: 'Dispositivo móvil registrado exitosamente',
            mobile_device_id: newMobileId
        });
    } catch(error){
        await connection.rollback();
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({
                message: 'Error al registrar dispositvo movil',
                error: error.message
            });
        }
    } finally {
        connection.release();
    }
};

module.exports = {
    getPrinters,
    createPrinter,
    getPrinterPins,
    createPrinterPin,
    assignPrinterPin,
    getMobileDevices,
    createMobileDevice
};