// routes/admin.routes.js
const express = require('express');
const router = express.Router();

const adminController = require('../controllers/admin.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// Middleware para verificar que sea admin
const isAdmin = (req, res, next) => {
    if (req.user.role_name !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Solo administradores.' });
    }
    next();
};

// ==========================================
// RUTAS DE ADMINISTRACIÓN (Protegidas)
// ==========================================

// Crear nuevo barbero
router.post('/barbers', verifyToken, isAdmin, adminController.createBarber);

// Listar todos los barberos
router.get('/barbers', verifyToken, isAdmin, adminController.getAllBarbers);

// Actualizar barbero
router.patch('/barbers/:barberId', verifyToken, isAdmin, adminController.updateBarber);

// Eliminar barbero
router.delete('/barbers/:barberId', verifyToken, isAdmin, adminController.deleteBarber);

// Listar todos los clientes
router.get('/clients', verifyToken, isAdmin, adminController.getAllClients);

// Estadísticas globales
router.get('/stats', verifyToken, isAdmin, adminController.getGlobalStats);

module.exports = router;
