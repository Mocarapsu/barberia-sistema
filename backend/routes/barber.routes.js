// routes/barber.routes.js
const express = require('express');
const router = express.Router();

const barberController = require('../controllers/barber.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// Middleware para verificar que sea barbero o admin
const isBarberOrAdmin = (req, res, next) => {
    if (req.user.role_name !== 'barbero' && req.user.role_name !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Solo personal autorizado.' });
    }
    next();
};

// ==========================================
// RUTAS PARA BARBEROS (Protegidas)
// ==========================================

// Ver agenda del día
router.get('/schedule', verifyToken, isBarberOrAdmin, barberController.getDailySchedule);

// Actualizar estado de cita
router.patch('/appointment/:id/status', verifyToken, isBarberOrAdmin, barberController.updateAppointmentStatus);

// Estadísticas del barbero
router.get('/stats', verifyToken, isBarberOrAdmin, barberController.getBarberStats);

// Historial de trabajo
router.get('/history', verifyToken, isBarberOrAdmin, barberController.getWorkHistory);

// Resumen diario para imprimir
router.get('/daily-summary', verifyToken, isBarberOrAdmin, barberController.getDailySummary);

// Obtener mi horario
router.get('/my-schedule', verifyToken, isBarberOrAdmin, barberController.getMySchedule);

// Actualizar mi horario
router.put('/my-schedule', verifyToken, isBarberOrAdmin, barberController.updateSchedule);

module.exports = router;
