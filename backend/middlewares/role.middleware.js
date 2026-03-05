// backend/middlewares/role.middleware.js

// Middleware para Administradores
const requireAdmin = (req, res, next) => {
    // Aceptamos role_name o role, y lo pasamos a minúsculas por si en la DB dice "Administrador"
    const userRole = (req.user.role_name || req.user.role || '').toLowerCase();
    
    if (userRole !== 'admin' && userRole !== 'administrador') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de administrador.' });
    }
    next();
};

// Middleware para Barberos
const requireBarber = (req, res, next) => {
    const userRole = (req.user.role_name || req.user.role || '').toLowerCase();
    
    // El admin también debería poder ver cosas de barberos por si acaso
    if (userRole !== 'barbero' && userRole !== 'barber' && userRole !== 'admin' && userRole !== 'administrador') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de barbero.' });
    }
    next();
};

module.exports = { requireAdmin, requireBarber };