// controllers/appointments.controller.js
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

// ==========================================
// 1. OBTENER CATÁLOGO DE SERVICIOS
// ==========================================
const getServices = async (req, res) => {
    try {
        const [services] = await db.query('SELECT * FROM services ORDER BY price ASC');
        res.status(200).json(services);
    } catch (error) {
        console.error('Error al obtener servicios:', error);
        res.status(500).json({ error: 'Error al cargar los servicios.' });
    }
};

// ==========================================
// 2. OBTENER LISTA DE BARBEROS DISPONIBLES
// ==========================================
const getBarbers = async (req, res) => {
    try {
        const [barbers] = await db.query(
            `SELECT 
                u.id,
                u.first_name,
                u.last_name,
                u.username,
                bp.specialty,
                bp.rating,
                bp.is_active
             FROM users u
             JOIN roles r ON u.role_id = r.id
             JOIN barber_profiles bp ON u.id = bp.user_id
             WHERE r.name = 'barbero' AND bp.is_active = true
             ORDER BY bp.rating DESC, u.first_name ASC`
        );

        res.status(200).json(barbers);
    } catch (error) {
        console.error('Error al obtener barberos:', error);
        res.status(500).json({ error: 'Error al cargar los barberos.' });
    }
};

// ==========================================
// 3. OBTENER DISPONIBILIDAD DE UN BARBERO
// ==========================================
const getBarberAvailability = async (req, res) => {
    try {
        const { barberId, date, serviceId } = req.query;

        if (!barberId || !date || !serviceId) {
            return res.status(400).json({ error: 'Faltan parámetros (barberId, date, serviceId).' });
        }

        // Saber qué día de la semana es
        const [year, month, day] = date.split('-');
        const dateObj = new Date(year, month - 1, day);
        const dayOfWeek = dateObj.getDay();

        // Obtener el horario de trabajo del barbero para ese día
        const [schedule] = await db.query(
            'SELECT start_time, end_time FROM barber_schedules WHERE barber_id = ? AND day_of_week = ?',
            [barberId, dayOfWeek]
        );

        if (schedule.length === 0) {
            return res.status(200).json({ 
                message: 'El barbero no trabaja este día.', 
                availableSlots: [],
                isWorkingDay: false 
            });
        }

        // Obtener los descansos/comidas del barbero ese día
        const [breaks] = await db.query(
            'SELECT start_time, end_time FROM barber_breaks WHERE barber_id = ? AND day_of_week = ?',
            [barberId, dayOfWeek]
        );

        // Obtener las citas que YA tiene confirmadas o pendientes para ese día específico
        const [appointments] = await db.query(
            `SELECT a.appointment_datetime, s.duration_minutes 
             FROM appointments a 
             JOIN services s ON a.service_id = s.id 
             WHERE a.barber_id = ? AND DATE(a.appointment_datetime) = ? AND a.status IN ('pendiente', 'pagado_pendiente')`,
            [barberId, date]
        );

        // Obtener la duración del servicio que el cliente quiere
        const [serviceInfo] = await db.query('SELECT duration_minutes FROM services WHERE id = ?', [serviceId]);
        if (serviceInfo.length === 0) {
            return res.status(404).json({ error: 'Servicio no encontrado.' });
        }
        const serviceDuration = serviceInfo[0].duration_minutes;

        // Generar slots disponibles
        const availableSlots = generateTimeSlots(
            schedule[0].start_time,
            schedule[0].end_time,
            breaks,
            appointments,
            serviceDuration,
            date
        );

        res.status(200).json({
            isWorkingDay: true,
            workHours: schedule[0],
            breaks: breaks,
            bookedAppointments: appointments.length,
            requestedServiceDuration: serviceDuration,
            availableSlots: availableSlots
        });

    } catch (error) {
        console.error('Error calculando disponibilidad:', error);
        res.status(500).json({ error: 'Error al calcular disponibilidad.' });
    }
};

// ==========================================
// 4. CREAR LA RESERVA (AGENDAR CITA)
// ==========================================
const createAppointment = async (req, res) => {
    try {
        const clientId = req.user.userId; 
        
        const { barberId, serviceId, appointmentDatetime, paymentMethod } = req.body;

        if (!barberId || !serviceId || !appointmentDatetime || !paymentMethod) {
            return res.status(400).json({ error: 'Faltan datos para agendar la cita.' });
        }

        if (!req.user.is_email_verified) {
            return res.status(403).json({ error: 'Debes confirmar tu correo electrónico antes de agendar una cita.' });
        }

        const appointmentId = uuidv4();
        const initialStatus = paymentMethod === 'efectivo' ? 'pendiente' : 'pagado_pendiente';

        await db.query(
            `INSERT INTO appointments (id, client_id, barber_id, service_id, appointment_datetime, payment_method, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [appointmentId, clientId, barberId, serviceId, appointmentDatetime, paymentMethod, initialStatus]
        );

        res.status(201).json({
            message: 'Cita agendada con éxito.',
            appointmentId: appointmentId
        });

    } catch (error) {
        console.error('Error al agendar cita:', error);
        res.status(500).json({ error: 'Error interno al intentar agendar la cita.' });
    }
};

// ==========================================
// 5. OBTENER CALENDARIO CON FLUJO DE TRABAJO
// ==========================================
const getCalendarWithWorkload = async (req, res) => {
    try {
        const { barberId, month, year } = req.query;
        
        if (!month || !year) {
            return res.status(400).json({ error: 'Se requiere mes y año.' });
        }

        // Construir rango de fechas
        const startDate = `${year}-${month}-01`;
        const endDate = new Date(year, month, 0).toISOString().split('T')[0];

        let barberFilter = '';
        let params = [startDate, endDate];
        
        if (barberId) {
            barberFilter = 'AND barber_id = ?';
            params = [startDate, endDate, barberId];
        }

        // Obtener citas por día
        const [appointmentsByDay] = await db.query(
            `SELECT 
                DATE(appointment_datetime) as date,
                COUNT(*) as total_appointments,
                COUNT(CASE WHEN status = 'completado' THEN 1 END) as completed,
                COUNT(CASE WHEN status IN ('pendiente', 'pagado_pendiente') THEN 1 END) as pending,
                COUNT(CASE WHEN status = 'cancelado' THEN 1 END) as cancelled
             FROM appointments 
             WHERE DATE(appointment_datetime) BETWEEN ? AND ? ${barberFilter}
             GROUP BY DATE(appointment_datetime)
             ORDER BY date`,
            params
        );

        // Obtener información de barberos para calcular capacidad
        const [barberSchedules] = await db.query(
            `SELECT 
                barber_id,
                day_of_week,
                TIMESTAMPDIFF(MINUTE, start_time, end_time) as available_minutes
             FROM barber_schedules`
        );

        // Calcular flujo de trabajo para cada día
        const calendarData = [];
        const currentDate = new Date(startDate);
        const lastDate = new Date(endDate);

        while (currentDate <= lastDate) {
            const dateStr = currentDate.toISOString().split('T')[0];
            const dayOfWeek = currentDate.getDay();
            
            // Buscar citas para este día
            const dayData = appointmentsByDay.find(d => d.date === dateStr);
            
            // Calcular capacidad del día
            let dailyCapacity = 0;
            if (barberId) {
                const schedule = barberSchedules.find(s => s.barber_id === barberId && s.day_of_week === dayOfWeek);
                if (schedule) {
                    dailyCapacity = Math.floor(schedule.available_minutes / 30); // Asumiendo slots de 30 min
                }
            } else {
                // Capacidad total de todos los barberos
                const daySchedules = barberSchedules.filter(s => s.day_of_week === dayOfWeek);
                dailyCapacity = daySchedules.reduce((sum, s) => sum + Math.floor(s.available_minutes / 30), 0);
            }

            const totalAppointments = dayData ? dayData.total_appointments : 0;
            const occupancyRate = dailyCapacity > 0 ? (totalAppointments / dailyCapacity * 100).toFixed(1) : 0;
            
            // Determinar nivel de ocupación
            let occupancyLevel = 'low';
            if (occupancyRate >= 80) occupancyLevel = 'high';
            else if (occupancyRate >= 40) occupancyLevel = 'medium';

            calendarData.push({
                date: dateStr,
                dayOfWeek,
                totalAppointments,
                pending: dayData ? dayData.pending : 0,
                completed: dayData ? dayData.completed : 0,
                cancelled: dayData ? dayData.cancelled : 0,
                dailyCapacity,
                occupancyRate: parseFloat(occupancyRate),
                occupancyLevel,
                availableSlots: Math.max(0, dailyCapacity - totalAppointments)
            });

            currentDate.setDate(currentDate.getDate() + 1);
        }

        res.status(200).json({
            month: parseInt(month),
            year: parseInt(year),
            totalDays: calendarData.length,
            calendar: calendarData
        });

    } catch (error) {
        console.error('Error en getCalendarWithWorkload:', error);
        res.status(500).json({ error: 'Error al cargar el calendario.' });
    }
};

// ==========================================
// 6. OBTENER MIS CITAS (Cliente)
// ==========================================
const getMyAppointments = async (req, res) => {
    try {
        const clientId = req.user.userId;
        const { status, page = 1, limit = 10 } = req.query;

        let statusFilter = '';
        let params = [clientId];
        
        if (status) {
            statusFilter = 'AND a.status = ?';
            params.push(status);
        }

        const offset = (page - 1) * limit;

        const [appointments] = await db.query(
            `SELECT 
                a.id,
                a.appointment_datetime,
                a.status,
                a.payment_method,
                a.created_at,
                u.first_name AS barber_name,
                u.last_name AS barber_lastname,
                s.name AS service_name,
                s.price,
                s.duration_minutes
             FROM appointments a
             JOIN users u ON a.barber_id = u.id
             JOIN services s ON a.service_id = s.id
             WHERE a.client_id = ? ${statusFilter}
             ORDER BY a.appointment_datetime DESC
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), parseInt(offset)]
        );

        const [totalCount] = await db.query(
            `SELECT COUNT(*) as count FROM appointments WHERE client_id = ? ${statusFilter}`,
            params
        );

        res.status(200).json({
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: totalCount[0].count,
                totalPages: Math.ceil(totalCount[0].count / limit)
            },
            appointments
        });

    } catch (error) {
        console.error('Error en getMyAppointments:', error);
        res.status(500).json({ error: 'Error al cargar las citas.' });
    }
};

// ==========================================
// 7. CANCELAR CITA (Cliente)
// ==========================================
const cancelAppointment = async (req, res) => {
    try {
        const clientId = req.user.userId;
        const { appointmentId } = req.params;

        // Verificar que la cita existe y pertenece al cliente
        const [appointments] = await db.query(
            `SELECT id, status, appointment_datetime FROM appointments 
             WHERE id = ? AND client_id = ?`,
            [appointmentId, clientId]
        );

        if (appointments.length === 0) {
            return res.status(404).json({ error: 'Cita no encontrada.' });
        }

        const appointment = appointments[0];

        // No permitir cancelar citas ya completadas o canceladas
        if (['completado', 'cancelado'].includes(appointment.status)) {
            return res.status(400).json({ error: 'No se puede cancelar esta cita.' });
        }

        // Verificar que no sea menos de 2 horas antes
        const appointmentTime = new Date(appointment.appointment_datetime);
        const now = new Date();
        const hoursDiff = (appointmentTime - now) / (1000 * 60 * 60);

        if (hoursDiff < 2) {
            return res.status(400).json({ 
                error: 'Las citas solo pueden cancelarse con al menos 2 horas de anticipación.' 
            });
        }

        await db.query(
            'UPDATE appointments SET status = ? WHERE id = ?',
            ['cancelado', appointmentId]
        );

        res.status(200).json({ message: 'Cita cancelada exitosamente.' });

    } catch (error) {
        console.error('Error en cancelAppointment:', error);
        res.status(500).json({ error: 'Error al cancelar la cita.' });
    }
};

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================
function generateTimeSlots(startTime, endTime, breaks, appointments, serviceDuration, date) {
    const slots = [];
    const slotDuration = 30; // minutos
    
    // Convertir horas a minutos desde medianoche
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);
    
    // Convertir breaks a rangos de minutos
    const breakRanges = breaks.map(b => ({
        start: timeToMinutes(b.start_time),
        end: timeToMinutes(b.end_time)
    }));
    
    // Convertir citas existentes a rangos de minutos
    const appointmentRanges = appointments.map(a => {
        const dateTime = new Date(a.appointment_datetime);
        const start = dateTime.getHours() * 60 + dateTime.getMinutes();
        return {
            start: start,
            end: start + a.duration_minutes
        };
    });
    
    // Generar slots
    for (let minutes = startMinutes; minutes + serviceDuration <= endMinutes; minutes += slotDuration) {
        const slotEnd = minutes + serviceDuration;
        
        // Verificar si cae en un descanso
        const inBreak = breakRanges.some(b => 
            (minutes >= b.start && minutes < b.end) || 
            (slotEnd > b.start && slotEnd <= b.end) ||
            (minutes <= b.start && slotEnd >= b.end)
        );
        
        // Verificar si cae en una cita existente
        const inAppointment = appointmentRanges.some(a => 
            (minutes >= a.start && minutes < a.end) || 
            (slotEnd > a.start && slotEnd <= a.end) ||
            (minutes <= a.start && slotEnd >= a.end)
        );
        
        if (!inBreak && !inAppointment) {
            slots.push(minutesToTime(minutes));
        }
    }
    
    return slots;
}

function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

module.exports = {
    getServices,
    getBarbers,
    getBarberAvailability,
    createAppointment,
    getCalendarWithWorkload,
    getMyAppointments,
    cancelAppointment
};
