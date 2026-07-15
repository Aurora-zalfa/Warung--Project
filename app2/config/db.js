const mysql = require('mysql2');

// Koneksi ke MySQL menggunakan environment variable
// DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool.promise();
