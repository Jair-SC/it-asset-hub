const pool = require('../config/db');

//Obtener todas las computadoras
const getComputers = async (req, res) => {
    try{
        const sql = `
            SELECT
                c.id,
                c.hostname,
                c.device_type,
                c.brand,
                c.model,
                c.serial_number,
                c.operating_system,
                c.ram_gb,
                c.processor,
                c.storage_type,
                c.storage_capacity,
                c.office_package,
                c.invoice_number,
                c.antivirus_name,
                c.plant_id,
                p.code AS plant_code,
                p.name AS plant_name,
                p.country AS plant_country,
                c.department_id,
                d.name AS department_name,
                c.current_employee_id,
                e.full_name AS current_employee_name,
                e.employee_type AS current_employee_type,
                c.status,
                c.notes,
                -- Conteo de mantenimientos
                (
                    SELECT COUNT (*) FROM equipment_maintenances m
                    WHERE m.computer_id = c.id
                ) AS maintenance_count,
                -- Nombre del ultimo usuario
                (
                    SELECT emp_ex.full_name FROM asset_assignments aa
                    INNER JOIN employees emp_ex ON aa.employee_id = emp_ex.id
                    WHERE aa.computer_id = c.id AND aa.is_current = FALSE
                    ORDER BY aa.returned_date DESC, aa.id DESC LIMIT 1
                ) AS last_ex_user_name
                FROM computers c
                INNER JOIN plants p ON c.plant_id = p.id
                LEFT JOIN departments d ON c.department_id = d.id
                LEFT JOIN employees e ON c.current_employee_id = e.id
                ORDER BY c.hostname ASC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    }catch(error){
        res.status(500).json({
            message: 'Error al obtener el inventario de computadoras',
            error: error.message
        });
    }
};

//Registrar computadora nueva en el inventario
const createComputer = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const{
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
            notes
        } = req.body;
        if (!hostname || !brand || !model || !serial_number || !plant_id){
            return res.status(400).json({
                message: 'Hostname, marca, modelo, número de serie y planta son obligatorios'
            });
        }
        await connection.beginTransaction();
        //Si al crear ya indican dueño, su estado será ASSIGNED, si no, IT ROOM
        const finalStatus = current_employee_id ? 'ASSIGNED' : (status || 'IT_ROOM');
        const [result] = await connection.query(
            `INSERT INTO computers (
                hostname, device_type, brand, model, serial_number, operating_system, ram_gb,
                processor, storage_type, storage_capacity, office_package, invoice_number,
                antivirus_name, plant_id, department_id, current_employee_id, status, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                hostname.trim(),
                device_type || 'LAPTOP',
                brand.trim(),
                model.trim(),
                serial_number.trim(),
                operating_system || null,
                ram_gb || null,
                processor || null,
                storage_type || 'SSD',
                storage_capacity || null,
                office_package || null,
                invoice_number || null,
                antivirus_name || 'ESET Endpoint Security',
                plant_id,
                department_id || null,
                current_employee_id || null,
                finalStatus,
                notes || null
            ]
        );
        const newComputerId = result.insertId;
        if(current_employee_id){
            const today = new Date().toISOString().split('T')[0];
            await connection.query(
                `INSERT INTO asset_assignments (asset_type, computer_id, employee_id, assigned_date, is_current, notes)
                VALUES ('COMPUTER', ?, ?, ?, TRUE, 'Asignación inicial al registrar el equipo')`,
                [newComputerId, current_employee_id, today]
            );
        }
        await connection.commit();
        res.status(201).json({
            message: 'Computadora registrada exitosamente en el inventario',
            computer_id: newComputerId
        });
    } catch (error){
        await connection.rollback();
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({
                message: 'Ya existe una computadora con ese hostname o número de serie'
            });
        }
        res.status(500).json({
            message: 'Error al registrar la computadora',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

//Asignación o reasignación de una computadora
const assignComputer = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const { id } = req.params;
        const {
            new_employee_id,
            return_reason,
            assigned_by,
            responsive_letter_signed,
            responsive_letter_nas,
            notes
        } = req.body;
        if(!new_employee_id){
            return res.status(400).json({
                message: 'Debes de indicar el ID del empleado que recibirá el equipo'
            });
        }
        await connection.beginTransaction();
        const today = new Date().toISOString().split('T')[0];
        //Busqueda el departamento y planta del nuevo empleado
        const [empRows] = await connection.query(
            `SELECT id, department_id, plant_id FROM employees WHERE id = ?`, [new_employee_id]
        );
        if(empRows.length === 0){
            await connection.rollback();
            return res.status(404).json({
                message: 'El empleado seleccionado no existe'
            });
        }
        const employeeDeptId = empRows[0].department_id;
        // Si tenia un usuario activo, se cierra como ex-usuario
        await connection.query(
            `UPDATE asset_assignments SET is_current = FALSE, returned_date = ?, return_reason = ?
            WHERE computer_id = ? AND is_current = TRUE`, [today, return_reason || 'CHANGE', id]
        );
        //Insertar al dueño actual
        await connection.query(
            `INSERT INTO asset_assignments (
                asset_type, computer_id, employee_id, assigned_date, is_current, assigned_by, responsive_letter_signed, responsive_letter_nas, notes
            ) VALUES ('COMPUTER', ?, ?, ?, TRUE, ?, ?, ?, ?)`,
            [
                id,
                new_employee_id,
                today,
                assigned_by || 'IT Department',
                Boolean(responsive_letter_signed),
                responsive_letter_nas || null,
                notes || null
            ]
        );
        //Actualizacion de la tabla de computadoras
        await connection.query(
            `UPDATE computers SET current_employee_id = ?, department_id = ?, status = 'ASSIGNED'
            WHERE id = ?`, [new_employee_id, employeeDeptId, id]
        );
        await connection.commit();
        res.status(200).json({
            message: 'Equipo asignado correctamente. El usuario anterior quedo registrado en el historial de Ex-usuarios'
        });
    } catch(error){
        await connection.rollback();
        res.status(500).json({
            message: 'Error al asignar la computadora',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

//Consultar a los Ex-usuarios de una computadora
const getComputerHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT
                aa.id,
                aa.employee_id,
                e.full_name AS employee_name,
                e.employee_type,
                d.name AS department_name,
                aa.assigned_date,
                aa.returned_date,
                aa.is_current,
                aa.return_reason,
                aa.assigned_by,
                aa.responsive_letter_signed,
                aa.responsive_letter_nas,
                aa.notes
            FROM asset_assignments aa
            INNER JOIN employees e ON aa.employee_id = e.id
            INNER JOIN departments d ON e.department_id = d.id
            WHERE aa.computer_id = ?
            ORDER BY aa.assigned_date DESC, aa.id DESC
        `
        const [rows] = await pool.query(sql, [id]);
        res.status(200).json(rows);
    } catch (error){
        res.status(500).json({
            message: 'Error al obtener el historial del equipo',
            error: error.message
        });
    }
};

module.exports = {
    getComputers,
    createComputer,
    assignComputer,
    getComputerHistory
};