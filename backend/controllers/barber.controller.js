// controllers/barber.controller.js
const db = require('../db');

// ==========================================
// 1. VER AGENDA DEL DÍA (Exclusivo del Barbero)
// ==========================================
const getDailySchedule = async (req, res) => {
    try {
        const barberId = req.user.userId; 
        const targetDate = req.query.date || new Date().toISOString().split('T')[0];

        const [appointments] = await db.query(
            `SELECT 
                a.id AS appointment_id,
                a.appointment_datetime,
                a.status,
                a.payment_method,
                u.first_name AS client_name,
                u.last_name AS client_lastname,
                u.phone AS client_phone,
                s.name AS service_name,
                s.price,
                s.duration_minutes
             FROM appointments a
             JOIN users u ON a.client_id = u.id
             JOIN services s ON a.service_id = s.id
             WHERE a.barber_id = ? 
             AND DATE(a.appointment_datetime) = ?
             ORDER BY a.appointment_datetime ASC`,
            [barberId, targetDate]
        );

        res.status(200).json({
            date: targetDate,
            totalAppointments: appointments.length,
            appointments: appointments
        });

    } catch (error) {
        console.error('Error al obtener agenda del barbero:', error);
        res.status(500).json({ error: 'Error interno al cargar la agenda.' });
    }
};

// ==========================================
// 2. ACTUALIZAR ESTADO DE LA CITA (Cobrar / Cancelar)
// ==========================================
const updateAppointmentStatus = async (req, res) => {
    try {
        const barberId = req.user.userId;
        const appointmentId = req.params.id;
        const { status } = req.body; 

        const validStatuses = ['pendiente', 'pagado_pendiente', 'completado', 'cancelado'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Estado no válido.' });
        }

        const [existing] = await db.query(
            'SELECT id FROM appointments WHERE id = ? AND barber_id = ?',
            [appointmentId, barberId]
        );

        if (existing.length === 0) {
            return res.status(403).json({ error: 'No tienes permiso para modificar esta cita o la cita no existe.' });
        }

        await db.query(
            'UPDATE appointments SET status = ? WHERE id = ?',
            [status, appointmentId]
        );

        res.status(200).json({ message: `Cita actualizada a: ${status}` });

    } catch (error) {
        console.error('Error al actualizar estado:', error);
        res.status(500).json({ error: 'Error interno al actualizar la cita.' });
    }
};

// ==========================================
// 3. ESTADÍSTICAS DEL BARBERO
// ==========================================
const getBarberStats = async (req, res) => {
    try {
        const barberId = req.user.userId;
        const { startDate, endDate } = req.query;

        let dateFilter = '';
        let params = [barberId];
        
        // CORRECCIÓN: Usamos el alias 'a' para que coincida con las consultas de abajo
        if (startDate && endDate) {
            dateFilter = 'AND DATE(a.appointment_datetime) BETWEEN ? AND ?';
            params = [barberId, startDate, endDate];
        }

        // Obtener comisión del barbero
        const [barberInfo] = await db.query(
            'SELECT commission_rate FROM barber_profiles WHERE user_id = ?',
            [barberId]
        );

        const commissionRate = barberInfo.length > 0 ? barberInfo[0].commission_rate : 50;

        // Total de clientes atendidos
        // CORRECCIÓN: Agregué el alias 'a' aquí
        const [totalClients] = await db.query(
         `SELECT COUNT(*) as count FROM appointments a
          WHERE a.barber_id = ? AND a.status = 'completado' ${dateFilter}`,
          params
            );
        // Total de ganancias
        const [totalEarnings] = await db.query(
            `SELECT COALESCE(SUM(s.price), 0) as total 
             FROM appointments a 
             JOIN services s ON a.service_id = s.id 
             WHERE a.barber_id = ? AND a.status = 'completado' ${dateFilter}`,
            params
        );

        const totalEarningsValue = parseFloat(totalEarnings[0].total);
        const commissionAmount = totalEarningsValue * (commissionRate / 100);
        const netEarnings = totalEarningsValue - commissionAmount;

        // Citas por día de la semana
        // CORRECCIÓN: Agregué el alias 'a' aquí también
        const [appointmentsByDay] = await db.query(
            `SELECT 
                DAYOFWEEK(a.appointment_datetime) as day_of_week,
                COUNT(*) as count
             FROM appointments a
             WHERE a.barber_id = ? AND a.status = 'completado' ${dateFilter}
             GROUP BY day_of_week
             ORDER BY day_of_week`,
            params
        );

        // Servicios más realizados
        const [topServices] = await db.query(
            `SELECT 
                s.name,
                COUNT(*) as count,
                SUM(s.price) as revenue
             FROM appointments a
             JOIN services s ON a.service_id = s.id
             WHERE a.barber_id = ? AND a.status = 'completado' ${dateFilter}
             GROUP BY s.id
             ORDER BY count DESC
             LIMIT 5`,
            params
        );

        // ... El resto del código de comparación está bien porque ya usa alias 'a'

        res.status(200).json({
            period: { startDate, endDate },
            commissionRate,
            totalClients: totalClients[0].count,
            totalEarnings: totalEarningsValue,
            commissionAmount,
            netEarnings,
            appointmentsByDay,
            topServices,
            comparison: comparison || null
        });

    } catch (error) {
        console.error('Error en getBarberStats:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 4. HISTORIAL DE TRABAJO
// ==========================================
const getWorkHistory = async (req, res) => {
    try {
        const barberId = req.user.userId;
        const { startDate, endDate, page = 1, limit = 20 } = req.query;

        let dateFilter = '';
        let params = [barberId];
        
        if (startDate && endDate) {
            dateFilter = 'AND DATE(a.appointment_datetime) BETWEEN ? AND ?';
            params = [barberId, startDate, endDate];
        }

        const offset = (page - 1) * limit;

        // Obtener historial
        const [history] = await db.query(
            `SELECT 
                a.id,
                a.appointment_datetime,
                a.status,
                a.payment_method,
                a.created_at,
                u.first_name AS client_name,
                u.last_name AS client_lastname,
                s.name AS service_name,
                s.price,
                s.duration_minutes
             FROM appointments a
             JOIN users u ON a.client_id = u.id
             JOIN services s ON a.service_id = s.id
             WHERE a.barber_id = ? ${dateFilter}
             ORDER BY a.appointment_datetime DESC
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        // Contar total para paginación
     /*   const [totalCount] = await db.query(
            `SELECT COUNT(*) as count FROM appointments 
             WHERE barber_id = ? ${dateFilter}`,
            params
        );*/
        const [totalCount] = await db.query(
          `SELECT COUNT(*) as count FROM appointments a
           WHERE a.barber_id = ? ${dateFilter}`,
             params
            );

        // Resumen del período
        const [summary] = await db.query(
            `SELECT 
                COUNT(*) as total_appointments,
                COUNT(CASE WHEN status = 'completado' THEN 1 END) as completed,
                COUNT(CASE WHEN status = 'cancelado' THEN 1 END) as cancelled,
                COUNT(CASE WHEN status IN ('pendiente', 'pagado_pendiente') THEN 1 END) as pending,
                COALESCE(SUM(CASE WHEN status = 'completado' THEN s.price END), 0) as total_revenue
             FROM appointments a
             JOIN services s ON a.service_id = s.id
             WHERE a.barber_id = ? ${dateFilter}`,
            params
        );

        res.status(200).json({
            period: { startDate, endDate },
            summary: summary[0],
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: totalCount[0].count,
                totalPages: Math.ceil(totalCount[0].count / limit)
            },
            history
        });

    } catch (error) {
        console.error('Error en getWorkHistory:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 5. OBTENER RESUMEN PARA IMPRESIÓN (Día específico)
// ==========================================
const getDailySummary = async (req, res) => {
    try {
        const barberId = req.user.userId;
        const targetDate = req.query.date || new Date().toISOString().split('T')[0];

        // Obtener información del barbero
        const [barberInfo] = await db.query(
            `SELECT 
                u.first_name,
                u.last_name,
                bp.commission_rate
             FROM users u
             JOIN barber_profiles bp ON u.id = bp.user_id
             WHERE u.id = ?`,
            [barberId]
        );

        // Obtener citas del día
        const [appointments] = await db.query(
            `SELECT 
                a.id,
                a.appointment_datetime,
                a.status,
                a.payment_method,
                u.first_name AS client_name,
                u.last_name AS client_lastname,
                s.name AS service_name,
                s.price,
                s.duration_minutes
             FROM appointments a
             JOIN users u ON a.client_id = u.id
             JOIN services s ON a.service_id = s.id
             WHERE a.barber_id = ? 
             AND DATE(a.appointment_datetime) = ?
             ORDER BY a.appointment_datetime ASC`,
            [barberId, targetDate]
        );

        // Calcular totales
        const completedAppointments = appointments.filter(a => a.status === 'completado');
        const totalRevenue = completedAppointments.reduce((sum, a) => sum + parseFloat(a.price), 0);
        const commissionRate = barberInfo.length > 0 ? barberInfo[0].commission_rate : 50;
        const commissionAmount = totalRevenue * (commissionRate / 100);
        const netEarnings = totalRevenue - commissionAmount;

        res.status(200).json({
            date: targetDate,
            barber: barberInfo[0],
            summary: {
                totalAppointments: appointments.length,
                completed: completedAppointments.length,
                pending: appointments.filter(a => ['pendiente', 'pagado_pendiente'].includes(a.status)).length,
                cancelled: appointments.filter(a => a.status === 'cancelado').length,
                totalRevenue,
                commissionRate,
                commissionAmount,
                netEarnings
            },
            appointments
        });

    } catch (error) {
        console.error('Error en getDailySummary:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 6. ACTUALIZAR HORARIO DEL BARBERO
// ==========================================
const updateSchedule = async (req, res) => {
    try {
        const barberId = req.user.userId;
        const { schedules } = req.body; // Array de { dayOfWeek, startTime, endTime, isWorking }

        if (!Array.isArray(schedules)) {
            return res.status(400).json({ error: 'El formato de horarios es inválido.' });
        }

        // Eliminar horarios existentes
        await db.query('DELETE FROM barber_schedules WHERE barber_id = ?', [barberId]);

        // Insertar nuevos horarios
        for (const sched of schedules) {
            if (sched.isWorking !== false) {
                await db.query(
                    `INSERT INTO barber_schedules (barber_id, day_of_week, start_time, end_time) 
                     VALUES (?, ?, ?, ?)`,
                    [barberId, sched.dayOfWeek, sched.startTime, sched.endTime]
                );
            }
        }

        res.status(200).json({ message: 'Horario actualizado exitosamente.' });

    } catch (error) {
        console.error('Error en updateSchedule:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// ==========================================
// 7. OBTENER MI HORARIO
// ==========================================
const getMySchedule = async (req, res) => {
    try {
        const barberId = req.user.userId;

        const [schedules] = await db.query(
            `SELECT 
                day_of_week,
                start_time,
                end_time
             FROM barber_schedules 
             WHERE barber_id = ?
             ORDER BY day_of_week`,
            [barberId]
        );

        // Mapear a días de la semana
        const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        const formattedSchedules = schedules.map(s => ({
            dayOfWeek: s.day_of_week,
            dayName: dayNames[s.day_of_week],
            startTime: s.start_time,
            endTime: s.end_time
        }));

        res.status(200).json({
            schedules: formattedSchedules
        });

    } catch (error) {
        console.error('Error en getMySchedule:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

module.exports = {
    getDailySchedule,
    updateAppointmentStatus,
    getBarberStats,
    getWorkHistory,
    getDailySummary,
    updateSchedule,
    getMySchedule
};
