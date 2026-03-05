// db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

// Creamos un "Pool" de conexiones
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'barbershop',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Probamos la conexión inmediatamente
pool.getConnection()
    .then(connection => {
        console.log('✅ Conexión exitosa a la base de datos MySQL');
        connection.release();
    })
    .catch(error => {
        console.error('❌ Error conectando a la base de datos:', error.message);
    });

module.exports = pool;
