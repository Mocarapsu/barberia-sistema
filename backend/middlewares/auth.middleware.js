// middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // 1. Buscamos el token en los headers de la petición
    const authHeader = req.headers['authorization'];
    
    // Si no hay header, o no empieza con "Bearer ", lo rebotamos
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado o formato inválido.' });
    }

    // 2. Extraemos el token limpio
    const token = authHeader.split(' ')[1];

    try {
        // 3. Verificamos que el token sea auténtico usando nuestra firma secreta
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecreto123');        
        // 4. Guardamos los datos del usuario en la petición para que el controlador los pueda usar
        req.user = decoded; 
        
        // 5. Le damos pase al siguiente nivel (al controlador)
        next();
    } catch (error) {
        // Si el token expiró o fue alterado por un hacker, cae aquí
        return res.status(403).json({ error: 'Token inválido o expirado.' });
    }
};

module.exports = { verifyToken };
