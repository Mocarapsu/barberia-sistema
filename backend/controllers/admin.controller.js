// controllers/admin.controller.js
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

// ==========================================
// 1. CREAR NUEVO BARBERO (Solo Admin)
// ==========================================
const createBarber = async (req, res) => {
    try {
        const { firstName, lastName, username, email, password, phone, specialty, commissionRate } = req.body;

        // Validaciones
        if (!firstName || !lastName || !username || !email || !password) {
            return res.status(400).json({ error: 'Todos los campos obligatorios deben ser proporcionados.' });
        }

        // Verificar que no exista el username o email
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({ error: 'El correo o nombre de usuario ya está en uso.' });
        }

        // Obtener ID del rol barbero
        const [roles] = await db.query('SELECT id FROM roles WHERE name = ?', ['barbero']);
        if (roles.length === 0) {
            return res.status(500).json({ error: 'Error crítico: Rol de barbero no configurado en la BD.' });
        }
        const roleId = roles[0].id;

        // Encriptar contraseña
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Generar UUID
        const userId = uuidv4();

        // Insertar usuario
        await db.query(
            `INSERT INTO users (id, role_id, first_name, last_name, username, email, password_hash, phone, is_email_verified) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, roleId, firstName, lastName, username, email, passwordHash, phone || null, true]
        );

        // Insertar perfil de barbero
        await db.query(
            `INSERT INTO barber_profiles (user_id, specialty, commission_rate, is_active) 
             VALUES (?, ?, ?, ?)`,
            [userId, specialty || 'Barbero General', commissionRate || 50, true]
        );

        // Crear horario por defecto (Lunes a Sábado, 9am - 7pm)
        const defaultSchedule = [
            { day: 1, start: '09:00:00', end: '19:00:00' }, // Lunes
            { day: 2, start: '09:00:00', end: '19:00:00' }, // Martes
            { day: 3, start: '09:00:00', end: '19:00:00' }, // Miércoles
            { day: 4, start: '09:00:00', end: '19:00:00' }, // Jueves
            { day: 5, start: '09:00:00', end: '19:00:00' }, // Viernes
            { day: 6, start: '09:00:00', end: '17:00:00' }, // Sábado
        ];

        for (const sched of defaultSchedule) {
            await db.query(
                `INSERT INTO barber_schedules (barber_id, day_of_week, start_time, end_time) 
                 VALUES (?, ?, ?, ?)`,
                [userId, sched.day, sched.start, sched.end]
            );
        }

        res.status(201).json({ 
            message: 'Barbero creado exitosamente.',
            barberId: userId,
            username: username
        });

    } catch (error) {
        console.error('Error en createBarber:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 2. ELIMINAR BARBERO (Solo Admin)
// ==========================================
const deleteBarber = async (req, res) => {
    try {
        const { barberId } = req.params;

        // Verificar que el usuario existe y es barbero
        const [users] = await db.query(
            `SELECT u.id, r.name as role_name FROM users u 
             JOIN roles r ON u.role_id = r.id 
             WHERE u.id = ?`,
            [barberId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        if (users[0].role_name !== 'barbero') {
            return res.status(400).json({ error: 'Solo se pueden eliminar cuentas de barberos.' });
        }

        // Verificar si tiene citas pendientes
        const [pendingAppointments] = await db.query(
            `SELECT COUNT(*) as count FROM appointments 
             WHERE barber_id = ? AND status IN ('pendiente', 'pagado_pendiente')`,
            [barberId]
        );

        if (pendingAppointments[0].count > 0) {
            return res.status(400).json({ 
                error: 'No se puede eliminar el barbero porque tiene citas pendientes.',
                pendingAppointments: pendingAppointments[0].count
            });
        }

        // Eliminar en orden (primero registros hijos)
        await db.query('DELETE FROM barber_breaks WHERE barber_id = ?', [barberId]);
        await db.query('DELETE FROM barber_schedules WHERE barber_id = ?', [barberId]);
        await db.query('DELETE FROM barber_profiles WHERE user_id = ?', [barberId]);
        await db.query('DELETE FROM users WHERE id = ?', [barberId]);

        res.status(200).json({ 
            message: 'Barbero eliminado exitosamente.',
            barberId: barberId
        });

    } catch (error) {
        console.error('Error en deleteBarber:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 3. LISTAR TODOS LOS BARBEROS
// ==========================================
const getAllBarbers = async (req, res) => {
    try {
        const [barbers] = await db.query(
            `SELECT 
                u.id,
                u.first_name,
                u.last_name,
                u.username,
                u.email,
                u.phone,
                u.created_at,
                bp.specialty,
                bp.commission_rate,
                bp.is_active,
                (SELECT COUNT(*) FROM appointments WHERE barber_id = u.id AND status = 'completado') as total_clients,
                (SELECT COALESCE(SUM(s.price), 0) FROM appointments a 
                 JOIN services s ON a.service_id = s.id 
                 WHERE a.barber_id = u.id AND a.status = 'completado') as total_earnings
             FROM users u
             JOIN roles r ON u.role_id = r.id
             LEFT JOIN barber_profiles bp ON u.id = bp.user_id
             WHERE r.name = 'barbero'
             ORDER BY u.created_at DESC`
        );

        res.status(200).json({ 
            total: barbers.length,
            barbers: barbers
        });

    } catch (error) {
        console.error('Error en getAllBarbers:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 4. OBTENER ESTADÍSTICAS GLOBALES
// ==========================================
const getGlobalStats = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let dateFilter = '';
        let params = [];
        
        if (startDate && endDate) {
            dateFilter = 'WHERE DATE(a.appointment_datetime) BETWEEN ? AND ?';
            params = [startDate, endDate];
        }

        // Total de citas
        const [totalAppointments] = await db.query(
            `SELECT COUNT(*) as count FROM appointments a ${dateFilter}`,
            params
        );

        // Citas por estado
        const [appointmentsByStatus] = await db.query(
            `SELECT status, COUNT(*) as count FROM appointments a ${dateFilter} GROUP BY status`,
            params
        );

        // Ingresos totales
        const [totalRevenue] = await db.query(
            `SELECT COALESCE(SUM(s.price), 0) as total 
             FROM appointments a 
             JOIN services s ON a.service_id = s.id 
             ${dateFilter} AND a.status = 'completado'`,
            params
        );

        // Servicios más populares
        const [popularServices] = await db.query(
            `SELECT s.name, COUNT(*) as count, SUM(s.price) as revenue
             FROM appointments a
             JOIN services s ON a.service_id = s.id
             ${dateFilter}
             GROUP BY s.id
             ORDER BY count DESC
             LIMIT 5`,
            params
        );

        // Rendimiento por barbero
        const [barberPerformance] = await db.query(
            `SELECT 
                u.first_name,
                u.last_name,
                COUNT(a.id) as total_appointments,
                COALESCE(SUM(s.price), 0) as total_revenue,
                COALESCE(SUM(s.price * bp.commission_rate / 100), 0) as total_commission
             FROM users u
             JOIN roles r ON u.role_id = r.id
             JOIN barber_profiles bp ON u.id = bp.user_id
             LEFT JOIN appointments a ON u.id = a.barber_id AND a.status = 'completado'
             LEFT JOIN services s ON a.service_id = s.id
             WHERE r.name = 'barbero'
             ${dateFilter ? 'AND ' + dateFilter.replace('WHERE', '') : ''}
             GROUP BY u.id
             ORDER BY total_revenue DESC`,
            params
        );

        res.status(200).json({
            period: { startDate, endDate },
            totalAppointments: totalAppointments[0].count,
            appointmentsByStatus,
            totalRevenue: totalRevenue[0].total,
            popularServices,
            barberPerformance
        });

    } catch (error) {
        console.error('Error en getGlobalStats:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 5. ACTUALIZAR BARBERO
// ==========================================
const updateBarber = async (req, res) => {
    try {
        const { barberId } = req.params;
        const { firstName, lastName, email, phone, specialty, commissionRate, isActive } = req.body;

        // Verificar que existe
        const [users] = await db.query(
            `SELECT u.id FROM users u 
             JOIN roles r ON u.role_id = r.id 
             WHERE u.id = ? AND r.name = 'barbero'`,
            [barberId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Barbero no encontrado.' });
        }

        // Actualizar usuario
        const userUpdates = [];
        const userValues = [];
        
        if (firstName) { userUpdates.push('first_name = ?'); userValues.push(firstName); }
        if (lastName) { userUpdates.push('last_name = ?'); userValues.push(lastName); }
        if (email) { userUpdates.push('email = ?'); userValues.push(email); }
        if (phone) { userUpdates.push('phone = ?'); userValues.push(phone); }
        
        if (userUpdates.length > 0) {
            userValues.push(barberId);
            await db.query(
                `UPDATE users SET ${userUpdates.join(', ')} WHERE id = ?`,
                userValues
            );
        }

        // Actualizar perfil de barbero
        const profileUpdates = [];
        const profileValues = [];
        
        if (specialty) { profileUpdates.push('specialty = ?'); profileValues.push(specialty); }
        if (commissionRate !== undefined) { profileUpdates.push('commission_rate = ?'); profileValues.push(commissionRate); }
        if (isActive !== undefined) { profileUpdates.push('is_active = ?'); profileValues.push(isActive); }
        
        if (profileUpdates.length > 0) {
            profileValues.push(barberId);
            await db.query(
                `UPDATE barber_profiles SET ${profileUpdates.join(', ')} WHERE user_id = ?`,
                profileValues
            );
        }

        res.status(200).json({ message: 'Barbero actualizado exitosamente.' });

    } catch (error) {
        console.error('Error en updateBarber:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 6. LISTAR TODOS LOS CLIENTES
// ==========================================
const getAllClients = async (req, res) => {
    try {
        const [clients] = await db.query(
            `SELECT 
                u.id,
                u.first_name,
                u.last_name,
                u.username,
                u.email,
                u.phone,
                u.created_at,
                u.is_email_verified,
                (SELECT COUNT(*) FROM appointments WHERE client_id = u.id) as total_appointments,
                (SELECT MAX(appointment_datetime) FROM appointments WHERE client_id = u.id) as last_appointment
             FROM users u
             JOIN roles r ON u.role_id = r.id
             WHERE r.name = 'cliente'
             ORDER BY u.created_at DESC`
        );

        res.status(200).json({ 
            total: clients.length,
            clients: clients
        });

    } catch (error) {
        console.error('Error en getAllClients:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

module.exports = {
    createBarber,
    deleteBarber,
    getAllBarbers,
    updateBarber,
    getGlobalStats,
    getAllClients
};
