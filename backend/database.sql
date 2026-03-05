-- ==========================================
-- BASE DE DATOS - SISTEMA DE BARBERÍA
-- ==========================================

CREATE DATABASE IF NOT EXISTS barbershop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE barbershop;

-- ==========================================
-- TABLA: ROLES
-- ==========================================
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar roles iniciales
INSERT INTO roles (name, description) VALUES
('admin', 'Administrador del sistema'),
('barbero', 'Barbero/Empleado'),
('cliente', 'Cliente final');

-- ==========================================
-- TABLA: USUARIOS
-- ==========================================
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    role_id INT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    is_email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
);

-- ==========================================
-- TABLA: PERFILES DE BARBERO
-- ==========================================
CREATE TABLE barber_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36) NOT NULL UNIQUE,
    specialty VARCHAR(255) DEFAULT 'Barbero General',
    commission_rate DECIMAL(5,2) DEFAULT 50.00,
    rating DECIMAL(3,2) DEFAULT 5.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================================
-- TABLA: HORARIOS DE BARBEROS
-- ==========================================
CREATE TABLE barber_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    barber_id CHAR(36) NOT NULL,
    day_of_week TINYINT NOT NULL COMMENT '0=Domingo, 1=Lunes, ..., 6=Sábado',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (barber_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_barber_day (barber_id, day_of_week)
);

-- ==========================================
-- TABLA: DESCANSOS DE BARBEROS
-- ==========================================
CREATE TABLE barber_breaks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    barber_id CHAR(36) NOT NULL,
    day_of_week TINYINT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    description VARCHAR(100) DEFAULT 'Descanso',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (barber_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================================
-- TABLA: SERVICIOS
-- ==========================================
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    duration_minutes INT NOT NULL,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar servicios iniciales
INSERT INTO services (name, description, price, duration_minutes) VALUES
('Corte Clásico', 'Corte de cabello tradicional con tijera y máquina', 150.00, 30),
('Corte Moderno', 'Corte con diseño y estilo personalizado', 200.00, 45),
('Barba', 'Afeitado y arreglo de barba', 100.00, 20),
('Corte + Barba', 'Paquete completo de corte y barba', 220.00, 50),
('Diseño de cejas', 'Arreglo y diseño de cejas', 80.00, 15),
('Tratamiento capilar', 'Tratamiento nutritivo para el cabello', 250.00, 40),
('Coloración', 'Tinte y coloración del cabello', 350.00, 60),
('Facial', 'Limpieza facial para hombres', 200.00, 35);

-- ==========================================
-- TABLA: CITAS
-- ==========================================
CREATE TABLE appointments (
    id CHAR(36) PRIMARY KEY,
    client_id CHAR(36) NOT NULL,
    barber_id CHAR(36) NOT NULL,
    service_id INT NOT NULL,
    appointment_datetime DATETIME NOT NULL,
    payment_method ENUM('efectivo', 'tarjeta', 'transferencia') NOT NULL,
    status ENUM('pendiente', 'pagado_pendiente', 'completado', 'cancelado') DEFAULT 'pendiente',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (barber_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
);

-- ==========================================
-- TABLA: PAGOS
-- ==========================================
CREATE TABLE payments (
    id CHAR(36) PRIMARY KEY,
    appointment_id CHAR(36) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('efectivo', 'tarjeta', 'transferencia', 'mercadopago') NOT NULL,
    mercadopago_preference_id VARCHAR(255),
    mercadopago_payment_id VARCHAR(255),
    status ENUM('pendiente', 'aprobado', 'rechazado', 'reembolsado') DEFAULT 'pendiente',
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE RESTRICT
);

-- ==========================================
-- TABLA: CONFIGURACIÓN DEL SISTEMA
-- ==========================================
CREATE TABLE system_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value TEXT,
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar configuración inicial
INSERT INTO system_config (config_key, config_value, description) VALUES
('shop_name', 'El Burguer Barber Shop', 'Nombre de la barbería'),
('shop_address', 'Calle Principal #123', 'Dirección de la barbería'),
('shop_phone', '555-123-4567', 'Teléfono de contacto'),
('shop_email', 'contacto@barbershop.com', 'Correo electrónico'),
('opening_time', '09:00', 'Hora de apertura'),
('closing_time', '19:00', 'Hora de cierre'),
('slot_duration', '30', 'Duración de cada slot en minutos'),
('currency', 'MXN', 'Moneda utilizada'),
('tax_rate', '16.00', 'Porcentaje de impuestos');

-- ==========================================
-- ÍNDICES PARA MEJORAR RENDIMIENTO
-- ==========================================
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_barber ON appointments(barber_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_datetime);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);

-- ==========================================
-- VISTAS ÚTILES
-- ==========================================

-- Vista de citas con información completa
CREATE VIEW vw_appointments_complete AS
SELECT 
    a.id,
    a.appointment_datetime,
    a.status,
    a.payment_method,
    a.notes,
    a.created_at,
    c.first_name AS client_first_name,
    c.last_name AS client_last_name,
    c.username AS client_username,
    c.phone AS client_phone,
    b.first_name AS barber_first_name,
    b.last_name AS barber_last_name,
    s.name AS service_name,
    s.price AS service_price,
    s.duration_minutes
FROM appointments a
JOIN users c ON a.client_id = c.id
JOIN users b ON a.barber_id = b.id
JOIN services s ON a.service_id = s.id;

-- Vista de ganancias por barbero
CREATE VIEW vw_barber_earnings AS
SELECT 
    b.id AS barber_id,
    b.first_name,
    b.last_name,
    bp.commission_rate,
    COUNT(a.id) AS total_appointments,
    COALESCE(SUM(s.price), 0) AS total_revenue,
    COALESCE(SUM(s.price * bp.commission_rate / 100), 0) AS total_commission,
    COALESCE(SUM(s.price * (100 - bp.commission_rate) / 100), 0) AS net_earnings
FROM users b
JOIN roles r ON b.role_id = r.id
JOIN barber_profiles bp ON b.id = bp.user_id
LEFT JOIN appointments a ON b.id = a.barber_id AND a.status = 'completado'
LEFT JOIN services s ON a.service_id = s.id
WHERE r.name = 'barbero'
GROUP BY b.id, b.first_name, b.last_name, bp.commission_rate;

-- ==========================================
-- DATOS DE PRUEBA (Opcional - para desarrollo)
-- ==========================================

-- Admin por defecto (contraseña: admin123)
-- INSERT INTO users (id, role_id, first_name, last_name, username, email, password_hash, is_email_verified)
-- VALUES (UUID(), 1, 'Administrador', 'Sistema', 'admin', 'admin@barbershop.com', '$2b$10$YourHashedPasswordHere', TRUE);

-- Barbero de prueba (contraseña: barber123)
-- INSERT INTO users (id, role_id, first_name, last_name, username, email, password_hash, is_email_verified)
-- VALUES (UUID(), 2, 'Juan', 'Pérez', 'juanperez', 'juan@barbershop.com', '$2b$10$YourHashedPasswordHere', TRUE);

-- Cliente de prueba (contraseña: client123)
-- INSERT INTO users (id, role_id, first_name, last_name, username, email, password_hash, is_email_verified)
-- VALUES (UUID(), 3, 'Carlos', 'García', 'carlosg', 'carlos@email.com', '$2b$10$YourHashedPasswordHere', TRUE);
