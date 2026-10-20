CREATE DATABASE IF NOT EXISTS it_asset_hub
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_general_ci;

USE it_asset_hub;

CREATE TABLE IF NOT EXISTS plants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    country ENUM('MX', 'US') NOT NULL,
    city VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_number VARCHAR(30) UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    employee_type ENUM('EMPLOYEE', 'INTERN', 'CONTRACTOR') NOT NULL DEFAULT 'EMPLOYEE',
    job_title VARCHAR(120),
    plant_id INT NOT NULL,
    department_id INT NOT NULL,
    windows_account VARCHAR(100),
    email VARCHAR(150),
    sap_account VARCHAR(100),
    status ENUM('ACTIVE', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    hire_date DATE,
    termination_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_employee_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_employee_department
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

INSERT INTO plants (code, name, country, city) VALUES
    ('MX-P2', 'Planta 2', 'MX', 'San Luis Potosí'),
    ('MX-P3', 'Planta 3', 'MX', 'San Luis Potosí'),
    ('US-NB', 'Planta New Boston', 'US', 'New Boston');

INSERT INTO departments (name) VALUES
    ('IT'),
    ('Quality'),
    ('Production'),
    ('Maintenance'),
    ('Human Resources'),
    ('Finance'),
    ('Purchases'),
    ('Logistics'),
    ('Operations Manager'),
    ('General Manager'),
    ('Continuos Improvement'),
    ('Health and Safety'),
    ('Process'),
    ('Materials'),
    ('Foreign Trade');