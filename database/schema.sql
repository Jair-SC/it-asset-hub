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

USE it_asset_hub;

CREATE TABLE IF NOT EXISTS printer_pins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pin_code VARCHAR(20) NOT NULL UNIQUE,
    plant_id INT NOT NULL,
    current_employee_id INT NULL,
    allow_color_p2 BOOLEAN NOT NULL DEFAULT FALSE,
    allow_color_p3 BOOLEAN NOT NULL DEFAULT FALSE,
    status ENUM('ASSIGNED', 'AVAILABLE', 'DISABLED') NOT NULL DEFAULT 'AVAILABLE',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_pin_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_pin_employee
        FOREIGN KEY (current_employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS printer_pin_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    printer_pin_id INT NOT NULL,
    employee_id INT NOT NULL,
    assigned_date DATE NOT NULL,
    released_date DATE NULL,
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_pin_history_pin
        FOREIGN KEY (printer_pin_id) REFERENCES printer_pins(id)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT fk_pin_history_employee
        FOREIGN KEY (employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS servers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hostname VARCHAR(100) NOT NULL UNIQUE,
    ip_address VARCHAR(45),
    mac_address VARCHAR(30),
    brand VARCHAR(60),
    model VARCHAR(100),
    serial_number VARCHAR(100) UNIQUE,
    operating_system VARCHAR(100),
    ram_gb INT,
    processor VARCHAR(120),
    storage_capacity VARCHAR(100),
    server_role_and_apps TEXT NOT NULL,
    plant_id INT NOT NULL,
    status ENUM('ONLINE', 'MAINTENANCE', 'REBOOT_REQUIRED', 'OFFLINE', 'DECOMMISSIONED') NOT NULL DEFAULT 'ONLINE',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_server_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS server_backup_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    server_id INT NOT NULL,
    drive_or_unit VARCHAR(100) NOT NULL,
    frequency ENUM('DAILY', 'WEEKLY', 'MONTHLY') NOT NULL,
    default_backup_time ENUM('FULL', 'INCREMENTAL', 'PARTIAL') NOT NULL DEFAULT 'INCREMENTAL',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_schedule_server
        FOREIGN KEY (server_id) REFERENCES servers(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS server_backup_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    server_id INT NOT NULL,
    backup_date DATETIME NOT NULL,
    week_number INT NOT NULL,
    tape_name VARCHAR(80) NOT NULL,
    tape_number VARCHAR(50) NOT NULL,
    drive_or_unit VARCHAR(100) NOT NULL,
    backup_type ENUM('FULL', 'INCREMENTAL', 'PARTIAL') NOT NULL,
    state ENUM('SUCCESS', 'WARNING', 'FAILED') NOT NULL DEFAULT 'SUCCESS',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_backup_log_server
        FOREIGN KEY (server_id) REFERENCES servers(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS server_weekly_updates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    server_id INT NOT NULL,
    year INT NOT NULL,
    week_number INT NOT NULL,
    maintenance_date DATE NOT NULL,
    traffic_light_status ENUM('GREEN', 'YELLOW', 'RED') NOT NULL DEFAULT 'GREEN',
    performed_by VARCHAR(100),
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uk_server_year_week (server_id, year, week_number),

    CONSTRAINT fk_weekly_update_server
        FOREIGN KEY (server_id) REFERENCES servers(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

USE it_asset_hub;

CREATE TABLE IF NOT EXISTS employee_movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    movement_type ENUM('HIRE', 'LEAVE') NOT NULL,
    movement_date DATE NOT NULL,
    backup_completed_pc BOOLEAN NOT NULL DEFAULT FALSE,
    backup_completed_mailbox BOOLEAN NOT NULL DEFAULT FALSE,
    backup_date_pc DATETIME NULL,
    backup_date_mailbox DATETIME NULL,
    account_revoked_windows BOOLEAN NOT NULL DEFAULT FALSE,
    account_revoked_sap BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_movement_employee
        FOREIGN KEY (employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS computer_delivery_checklists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    computer_id INT NOT NULL,
    employee_id INT NOT NULL,
    delivery_scenario ENUM('NEW_COMPUTER', 'COMPUTER_CHANGE', 'REASSIGNED_EX_EMPLOYEE', 'REASSIGNED_EX_INTERN') NOT NULL DEFAULT 'NEW_COMPUTER',

    step2_local_user_created BOOLEAN NOT NULL DEFAULT FALSE,
    step2_bitlocker_registered BOOLEAN NOT NULL DEFAULT FALSE,
    step2_domain_joined BOOLEAN NOT NULL DEFAULT FALSE,
    step2_hostname_nomenclature BOOLEAN NOT NULL DEFAULT FALSE,
    step2_windows_updates_100 BOOLEAN NOT NULL DEFAULT FALSE,

    step3_eset_antivirus BOOLEAN NOT NULL DEFAULT FALSE,
    step3_7zip BOOLEAN NOT NULL DEFAULT FALSE,
    step3_cisco_secure_client BOOLEAN NOT NULL DEFAULT FALSE,
    step3_teamviewer BOOLEAN NOT NULL DEFAULT FALSE,
    step3_chrome BOOLEAN NOT NULL DEFAULT FALSE,
    step3_sap BOOLEAN NOT NULL DEFAULT FALSE,
    step3_adobe_reader BOOLEAN NOT NULL DEFAULT FALSE,
    step3_minitab BOOLEAN NOT NULL DEFAULT FALSE,
    step3_foxit_reader BOOLEAN NOT NULL DEFAULT FALSE,

    step4_vpn_configured BOOLEAN NOT NULL DEFAULT FALSE,
    step4_sap_configured BOOLEAN NOT NULL DEFAULT FALSE,
    step4_printer_drivers BOOLEAN NOT NULL DEFAULT FALSE,
    step4_printers_added BOOLEAN NOT NULL DEFAULT FALSE,
    step4_security_pins BOOLEAN NOT NULL DEFAULT FALSE,

    step5_ad_group_moved BOOLEAN NOT NULL DEFAULT FALSE,
    step5_responsive_created BOOLEAN NOT NULL DEFAULT FALSE,
    step5_responsive_scanned_nas BOOLEAN NOT NULL DEFAULT FALSE,

    overall_status ENUM('IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'IN_PROGRESS',
    completed_at DATETIME NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_checklist_computer
        FOREIGN KEY (computer_id) REFERENCES computers(id)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT fk_checklist_employee
        FOREIGN KEY (employee_id) REFERENCES employees(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS equipment_maintenances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipment_type ENUM('COMPUTER', 'PRINTER') NOT NULL,
    computer_id INT NULL,
    printer_id INT NULL,
    maintenance_category ENUM('PREVENTIVE', 'CORRECTIVE', 'UPGRADE') NOT NULL DEFAULT 'PREVENTIVE',
    maintenance_date DATETIME NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_maint_computer
        FOREIGN KEY (computer_id) REFERENCES computers(id)
        ON UPDATE CASCADE ON DELETE CASCADE,

    CONSTRAINT fk_maint_printer
        FOREIGN KEY (printer_id) REFERENCES printers(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS asset_destruction (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(150) NOT NULL,
    item_type ENUM('COMPUTER', 'PRINTER', 'MOBILE_DEVICE', 'MONITOR', 'PERIPHERAL', 'NETWORK_EQUIPMENT', 'ACCESORY', 'OTHER') NOT NULL,
    brand VARCHAR(60),
    model VARCHAR(100),
    serial_number VARCHAR(100) null,
    computer_id INT NULL,
    printer_id INT NULL,
    mobile_device_id INT NULL,
    plant_id INT NOT NULL,
    reason ENUM('OBSOLETE', 'IRREPARABLE_DAMAGE', 'END_OF_LIFE', 'OTHER') NOT NULL DEFAULT 'IRREPARABLE_DAMAGE',
    status ENUM('PENDING_DESTRUCTION', 'DESTROYED') NOT NULL DEFAULT 'PENDING_DESTRUCTION',
    destruction_date DATE NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_destruction_plant
        FOREIGN KEY (plant_id) REFERENCES plants(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_destruction_computer
        FOREIGN KEY (computer_id) REFERENCES computers(id)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT fk_destruction_printer
        FOREIGN KEY (printer_id) REFERENCES printers(id)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT fk_destruction_mobile
        FOREIGN KEY (mobile_device_id) REFERENCES mobile_devices(id)
        ON UPDATE CASCADE ON DELETE SET NULL
);

USE it_asset_hub;

CREATE TABLE IF NOT EXISTS system_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    role ENUM('ADMIN', 'TECHNICIAN', 'AUDITOR') NOT NULL DEFAULT 'ADMIN',
    password_hash VARCHAR(255) NOT NULL,
    totp_secret VARCHAR(120) NULL,
    totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
