// routes/auth.routes.js
const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');

// ==========================================
// RUTAS PÚBLICAS DE AUTENTICACIÓN
// ==========================================

// Registro de cliente
router.post('/register', authController.registerClient);

// Inicio de sesión
router.post('/login', authController.login);

module.exports = router;
