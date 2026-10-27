const pool = require('../config/db');

//Obtener plantas
const getPlants = async (req, res) => {
    try{
        const [rows] = await pool.query(
            'SELECT id, code, name, country, city FROM plants WHERE is_active = TRUE ORDER BY id ASC'
        );
        res.status(200).json(rows);
    } catch (error){
        res.status(500).json({
            message: 'Error al obtener las plantas',
            error: error.message
        });
    }
};

//Obtener departamentos alfabeticamente
const getDepartments = async (req, res) => {
    try{
        const [rows] = await pool.query(
            'SELECT id, name FROM departments ORDER BY name ASC'
        )
        res.status(200).json(rows);
    } catch (error){
        res.status(500).json({
            message: 'Error al obtener los departamentos',
            error: error.message
        });
    }
};

//Crear nuevo departamento
const createDepartment = async (req, res) => {
    try{
        const { name } = req.body;
        //Verificar envio de nombre vacio
        if(!name || name.trim() === ''){
            return res.status(400).json({
                message: "El nombre del departamento es obligatorio"
            });
        }
        const [result] = await pool.query(
            'INSERT INTO departments (name) VALUES (?)',
            [name.trim()]
        );
        res.status(201).json({
            message: 'Departamento creado exitosamente',
            id: result.insertId,
            name: name.trim()
        });
    } catch (error){
        if(error.code === 'ER.DUP.ENTRY'){
            return res.status(409).json({
                message: 'Ese departamento ya existe en el sistema'
            });
        }
        res.status(500).json({
            message: 'Error al crear el departamento',
            error: error.message
        });
    }
};

module.exports = {
    getPlants,
    getDepartments,
    createDepartment
};