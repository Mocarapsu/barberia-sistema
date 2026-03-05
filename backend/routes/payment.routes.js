// routes/payment.routes.js
const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// ==========================================
// RUTAS DE PAGO (Protegidas)
// ==========================================

// Crear preferencia de pago en MercadoPago
router.post('/create-preference', verifyToken, paymentController.createPaymentPreference);

module.exports = router;
