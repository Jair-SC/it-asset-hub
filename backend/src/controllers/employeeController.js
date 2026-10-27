const pool = require('../config/db');

//Obtener empleados con planta y departamento
const getEmployees = async (req, res) => {
    try{
        const sql = `
            SELECT
                e.id,
                e.employee_number,
                e.full_name,
                e.employee_type,
                e.job_title,
                e.plant_id,
                p.code AS plant_code,
                p.name AS plant_name,
                p.country AS plant_country,
                e.department_id,
                d.name AS department_name,
                e.windows_account,
                e.email,
                e.sap_account,
                e.status,
                e.hire_date,
                e.termination_date
            FROM employees e
            INNER JOIN plants p ON e.plant_id = p.id
            INNER JOIN departments d ON e.department_id = d.id
            ORDER BY e.full_name ASC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows)
    } catch (error){
        res.status(500).json({
            message: 'Error al obtener empleados',
            error: error.message
        });
    }
};

//Registrar nuevo empleado y crear registro
const createEmployee = async (req, res) => {
    //Conexion para transaccion
    const connection = await pool.getConnection();
    try{
        const {
            employee_number,
            full_name,
            employee_type,
            job_title,
            plant_id,
            department_id,
            windows_account,
            email,
            sap_account,
            hire_date,
        } = req.body;
        if (!full_name || !plant_id || !department_id){
            return res.status(400).json({
                message: 'Nombre completo, planta y departamento son obligatorios'
            });
        }
        await connection.beginTransaction();
        const effectiveHireDate = hire_date || new Date().toISOString().split('T')[0];
        //Insertar a tabla
        const [empResult] = await connection.query(
            `INSERT INTO employees (
                employee_number, full_name, employee_type, job_title,
                plant_id, department_id, windows_account, email, sap_account, status, hire_date
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`,
            [
                employee_number || null,
                full_name.trim(),
                employee_type || 'EMPLOYEE',
                job_title || null,
                plant_id,
                department_id,
                windows_account || null,
                email || null,
                sap_account || null,
                effectiveHireDate
            ]
        );
        const newEmployeeId = empResult.insertId;
        //Registrar ingreso
        await connection.query(
            `INSERT INTO employee_movements (employee_id,
            movement_type, movement_date, notes)
            VALUES (?, 'HIRE', ?, 'Alta registrada automaticamente al crear empleado')`,
            [newEmployeeId, effectiveHireDate]
        );
        //Confirmacion de transaccion
        await connection.commit();
        res.status(201).json({
            message: 'Empleado registrado y dado de alta en Leaves & Hires automaticamente',
            employee_id: newEmployeeId
        });
    } catch(error){
        await connection.rollback();
        if(error.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({
                message: 'El numero de empleado ya esta registrado'
            });
        }
        res.status(500).json({
            message: 'Error al registrar empleado',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

//Dar de baja a un empleado
const terminateEmployee = async (req, res) => {
    const connection = await pool.getConnection();
    try{
        const { id } = req.params;
        const { termination_date, notes } = req.body;
        const effectiveDate = termination_date || new Date().toISOString().split('T')[0];
        await connection.beginTransaction();
        //Marcar como TERMINATED
        const [updateEmp] = await connection.query(`UPDATE employees SET status = 'TERMINATED',
            termination_date = ? WHERE id = ?`, [effectiveDate, id]);
        if(updateEmp.affectedRows === 0){
            await connection.rollback();
            return res.status(404).json({
                message: 'Empleado no encontrado'
            });
        }
        //Crear registro de salida
        await connection.query(
            `INSERT INTO employee_movements (
                employee_id, movement_type, movement_date,
                backup_completed_pc, backup_completed_mailbox,
                account_revoked_windows, account_revoked_sap, notes)
                VALUES (?, 'LEAVE', ?, FALSE, FALSE, FALSE, FALSE, ?)`,
                [id, effectiveDate, notes || 'baja de personal']
        );
        //Historial como Ex-empleado
        await connection.query(
            `UPDATE asset_assignments
            SET is_current = FALSE, returned_date = ?, return_reason = 'TERMINATION'
            WHERE employee_id = ? AND is_current = TRUE`,
            [effectiveDate, id]
        );
        //Pasar equipos a IT ROOM
        await connection.query(
            `UPDATE computers SET current_employee_id = NULL, status = 'IT_ROOM'
            WHERE current_employee_id = ?`, [id]
        );
        await connection.query(
            `UPDATE mobile_devices SET current_employee_id = NULL, status 'IT_ROOM'
            WHERE current_employee_id = ?`, [id]
        );
        //Liberar PIN de impresion y crear historial
        await connection.query(
            `UPDATE printer_pin_assignments SET is_current = FALSE, released_date = ?
            WHERE employee_id = ? AND is_current = TRUE`, [effectiveDate, id]
        );
        await connection.query(
            `UPDATE printer_pins SET current_employee_id = NULL, status = 'AVAILABLE'
            WHERE current_employee_id = ?`, [id]
        );
        await connection.commit();
        res.status(200).json({
            message: 'Baja procesada con éxito: equipos enviados a IT ROOM, PIN liberado y seguimiento de respaldos creado.'
        });
    } catch(error){
        await connection.rollback();
        res.status(500).json({
            message: 'Error al procesar la baja del empleado',
            error: error.message
        });
    } finally {
        connection.release();
    }
};

//Consultar historial de altas y bajas
const getEmployeeMovements = async (req, res) => {
    try{
        const sql = `
            SELECT
                m.id,
                m.employee_id,
                e.employee_number,
                e.full_name,
                e.job_title,
                p.name AS plant_name,
                d.name AS department_name,
                e.windows_account,
                e.email,
                e.sap_account,
                m.movement_type,
                m.movement_date,
                m.backup_completed_pc,
                m.backup_completed_mailbox,
                m.backup_date_pc,
                m.backup_date_mailbox,
                m.account_revoked_windows,
                m.account_revoked_sap,
                m.notes
            FROM employee_movements m
            INNER JOIN employees e ON m.employee_id = e.id
            INNER JOIN plants p ON e.plant_id = p.id
            INNER JOIN departments d ON e.department_id = d.id
            ORDER BY m.movement_date DESC, m.id DESC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    } catch (error){
        res.status(500).json({
            message: 'Error al obtener movimientos de personal',
            error: error.message
        });
    }
};

//Actualizar el estado de los respaldos
const updateMovementBackups = async (req, res) => {
    try{
        const { id } = req.params;
        const {
            backup_completed_pc,
            backup_completed_mailbox,
            backup_date_pc,
            backup_date_mailbox,
            account_revoked_windows,
            account_revoked_sap,
            notes
        } = req.body;
        await pool.query(
            `UPDATE employee_movements
            SET
                backup_completed_pc = ?,
                backup_completed_mailbox = ?,
                backup_date_pc = ?,
                backup_date_mailbox = ?,
                account_revoked_windows = ?,
                account_revoked_sap = ?,
                notes = ?
            WHERE id = ?`,
            [
                Boolean(backup_completed_pc),
                Boolean(backup_completed_mailbox),
                backup_date_pc || null,
                backup_date_mailbox || null,
                Boolean(account_revoked_windows),
                Boolean(account_revoked_sap),
                notes || null,
                id
            ]
        );
        res.status(200).json({
            message: 'Control de respaldos y cuentas actualizado correctamente'
        });
    } catch(error){
        res.status(500).json({
            message: 'Error al actualizar el control de respaldos',
            error: error.message
        });
    }
};

module.exports = {
    getEmployees, //Ver lista de empleados
    createEmployee, //Crear un empleado
    terminateEmployee, //Terminacion de un empleado
    getEmployeeMovements, //Ver historial de empleados
    updateMovementBackups //Actualizar los backups pendientes
};
