CREATE DATABASE IF NOT EXISTS employee_management
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'employee_app'@'localhost'
    IDENTIFIED BY 'replace_with_your_password';
CREATE USER IF NOT EXISTS 'employee_app'@'127.0.0.1'
    IDENTIFIED BY 'replace_with_your_password';

GRANT ALL PRIVILEGES ON employee_management.* TO 'employee_app'@'localhost';
GRANT ALL PRIVILEGES ON employee_management.* TO 'employee_app'@'127.0.0.1';
FLUSH PRIVILEGES;
