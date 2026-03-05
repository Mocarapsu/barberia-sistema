// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');

const app = express();
const port = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());

// ==========================================
// IMPORTACIÓN DE RUTAS
// ==========================================
const authRoutes = require('./routes/auth.routes');
const appointmentRoutes = require('./routes/appointments.routes');
const barberRoutes = require('./routes/barber.routes');
const adminRoutes = require('./routes/admin.routes');
const paymentRoutes = require('./routes/payment.routes');

// ==========================================
// CONEXIÓN DE RUTAS
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/barber', barberRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);

// ==========================================
// RUTA DE PRUEBA (STATUS)
// ==========================================
app.get('/api/status', (req, res) => {
    res.json({ 
        mensaje: '¡El backend de la Barbería está en línea y listo!',
        estado: 'OK',
        timestamp: new Date().toISOString()
    });
});

// ==========================================
// MANEJO DE ERRORES 404
// ==========================================
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

// ==========================================
// MANEJO DE ERRORES GLOBAL
// ==========================================
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
    });
});

// Arrancamos el servidor
app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
    console.log(`📅 API de Barbería lista para recibir peticiones`);
});
