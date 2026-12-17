// const mysql = require('mysql2');
// require('dotenv').config();

// const pool = mysql.createPool({
//   host: process.env.DB_HOST || 'localhost',
//   port: process.env.DB_PORT || 3306,
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: process.env.DB_DATABASE || 'scanota',

//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// pool.getConnection((err, connection) => {
//   if (err) {
//     console.error('❌ MySQL gagal terhubung:', err.message);
//     return;
//   }

//   console.log('✅ MySQL berhasil terhubung');
//   connection.release();
// });

// module.exports = pool.promise();

const mysql = require('mysql2');
require('dotenv').config();

const isCloudDB = process.env.DB_HOST && process.env.DB_HOST !== 'localhost' && process.env.DB_HOST !== '127.0.0.1';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'scanota',

  ssl: isCloudDB ? {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  } : undefined,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ MySQL gagal terhubung:', err.message);
    return;
  }

  console.log('✅ MySQL berhasil terhubung');
  connection.release();
});

module.exports = pool.promise();
