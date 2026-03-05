// controllers/auth.controller.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

// Registro de cliente
const registerClient = async (req, res) => {
    try {
        const { firstName, lastName, username, email, password, phone } = req.body;

        if (!firstName || !lastName || !username || !email || !password) {
            return res.status(400).json({ error: 'Faltan campos obligatorios.' });
        }

        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({ error: 'El correo o nombre de usuario ya está en uso.' });
        }

        const [roles] = await db.query('SELECT id FROM roles WHERE name = ?', ['cliente']);
        const roleId = roles[0].id;

        const passwordHash = await bcrypt.hash(password, 10);
        const userId = uuidv4();

        await db.query(
            `INSERT INTO users (id, role_id, first_name, last_name, username, email, password_hash, phone, is_email_verified) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
            [userId, roleId, firstName, lastName, username, email, passwordHash, phone || null]
        );

        res.status(201).json({ message: 'Cliente registrado exitosamente.' });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// Inicio de sesión
// Inicio de sesión
const login = async (req, res) => {
    try {
        // Aceptamos "email" o "identifier" dependiendo de cómo lo mande el frontend
        const { email, identifier, password } = req.body;
        
        // Usamos el que venga con datos
        const loginId = email || identifier;

        if (!loginId || !password) {
            return res.status(400).json({ error: 'Correo/Usuario y contraseña son requeridos.' });
        }

        const [users] = await db.query(
            `SELECT u.*, r.name as role_name 
             FROM users u 
             JOIN roles r ON u.role_id = r.id 
             WHERE u.email = ? OR u.username = ?`,
            [loginId, loginId]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        const token = jwt.sign(
            { userId: user.id, role_name: user.role_name },
            process.env.JWT_SECRET || 'supersecreto123',
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: 'Login exitoso',
            token,
            user: {
                id: user.id,
                username: user.username,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                role: user.role_name
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

module.exports = { registerClient, login };