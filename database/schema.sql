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

USE it_asset_hub;

CREATE TABLE IF NOT EXISTS computers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hostname VARCHAR(100) NOT NULL UNIQUE,
    device_type ENUM('LAPTOP', 'PRODESK', 'TABLET') NOT NULL DEFAULT 'LAPTOP',
    brand VARCHAR(60) NOT NULL,
    model VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    operating_system VARCHAR(80),
    ram_gb INT,
    processor VARCHAR(100),
    storage_type ENUM('SSD', 'NVME', 'HDD', 'EMMC') DEFAULT 'SSD',
    storage_capacity VARCHAR(50),
    office_package VARCHAR(80),
    invoice_number VARCHAR(80),
    antivirus_name VARCHAR(60) DEFAULT 'Eset Endpoint Security',
    plant_id INT NOT NULL,
    department_id INT NULL,
    current_employee_id INT NULL,
    status ENUM('ASSIGNED', 'IT_ROOM', 'MAINTENANCE', 'BROKEN', 'FOR_DESTRUCTION', 'DESTROYED') NOT NULL DEFAULT 'IT_ROOM',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_computer_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
        
    CONSTRAINT fk_computer_department
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
        
    CONSTRAINT fk_computer_employee
        FOREIGN KEY (current_employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS mobile_devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_category ENUM('CELLPHONE', 'HANDHELD') NOT NULL,
    hostname_or_tag VARCHAR(100),
    brand VARCHAR(60) NOT NULL,
    model VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    phone_number VARCHAR(30),
    imei VARCHAR(30) UNIQUE,
    associated_account VARCHAR(150),
    mac_address VARCHAR(30),
    has_belt BOOLEAN DEFAULT FALSE,
    has_protector BOOLEAN DEFAULT FALSE,
    plant_id INT NOT NULL,
    department_id INT NULL,
    current_employee_id INT NULL,
    status ENUM ('ASSIGNED', 'IT_ROOM', 'MAINTENANCE', 'BROKEN', 'FOR_DESTRUCTION', 'DESTROYED') NOT NULL DEFAULT 'IT_ROOM',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_mobile_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_mobile_department
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT fk_mobile_employee
        FOREIGN KEY (current_employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS printers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    printer_category ENUM('STANDARD', 'ZEBRA') NOT NULL DEFAULT 'STANDARD',
    name VARCHAR(100) NOT NULL,
    plant_id INT NOT NULL,
    department_id INT NULL,
    ip_address VARCHAR(45),
    print_server VARCHAR(100),
    brand VARCHAR(60),
    model VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    cartridge_or_ribbon VARCHAR(100),
    is_color BOOLEAN NOT NULL DEFAULT FALSE,
    ownership_type ENUM('RENTED', 'OWNED') NOT NULL DEFAULT 'OWNED',
    dpi INT NULL,
    status ENUM('ACTIVE', 'IT_ROOM', 'MAINTENANCE', 'BROKEN', 'FOR_DESTRUCTION') NOT NULL DEFAULT 'ACTIVE',
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_printer_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_printer_department
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS asset_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_type ENUM('COMPUTER', 'MOBILE_DEVICE') NOT NULL,
    computer_id INT NULL,
    mobile_device_id INT NULL,
    employee_id INT NOT NULL,
    assigned_date DATE NOT NULL,
    returned_date DATE NULL,
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_by VARCHAR(150),
    return_reason ENUM('CHANGE', 'TERMINATION', 'LOST', 'DAMAGED', 'UPGRADE') NULL,
    responsive_letter_signed BOOLEAN NOT NULL DEFAULT FALSE,
    responsive_letter_nas BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_assignment_computer
        FOREIGN KEY (computer_id) REFERENCES computers(id)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT fk_assignment_mobile
        FOREIGN KEY (mobile_device_id) REFERENCES mobile_devices(id)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT fk_assignment_employee
        FOREIGN KEY (employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);
