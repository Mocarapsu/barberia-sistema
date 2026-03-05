// routes/appointments.routes.js
const express = require('express');
const router = express.Router();

const appointmentsController = require('../controllers/appointments.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// ==========================================
// RUTAS PÚBLICAS
// ==========================================

// Obtener catálogo de servicios
router.get('/services', appointmentsController.getServices);

// Obtener lista de barberos
router.get('/barbers', appointmentsController.getBarbers);

// Consultar disponibilidad de un barbero
router.get('/availability', appointmentsController.getBarberAvailability);

// Calendario con flujo de trabajo
router.get('/calendar', appointmentsController.getCalendarWithWorkload);

// ==========================================
// RUTAS PRIVADAS (Requieren Token)
// ==========================================

// Agendar cita
router.post('/book', verifyToken, appointmentsController.createAppointment);

// Mis citas
router.get('/my-appointments', verifyToken, appointmentsController.getMyAppointments);

// Cancelar cita
router.patch('/:appointmentId/cancel', verifyToken, appointmentsController.cancelAppointment);

module.exports = router;
