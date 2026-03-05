// controllers/payment.controller.js
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

// Crear preferencia de pago (Simulado por ahora)
const createPaymentPreference = async (req, res) => {
    try {
        const { appointmentId, amount } = req.body;
        
        if (!appointmentId || !amount) {
            return res.status(400).json({ error: 'Faltan datos para procesar el pago.' });
        }

        // Simulación de respuesta de MercadoPago
        const simulatedPreferenceId = `pref_${uuidv4()}`;

        res.status(200).json({ 
            preferenceId: simulatedPreferenceId,
            message: 'Preferencia de pago creada exitosamente.'
        });
    } catch (error) {
        console.error('Error al crear pago:', error);
        res.status(500).json({ error: 'Error interno del servidor al procesar pago.' });
    }
};

module.exports = { createPaymentPreference };