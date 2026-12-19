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

// Use the TiDB connection as a complete, separate configuration when TIDB_HOST
// is set. Otherwise, leave the existing DB_* local connection unchanged.
const usingTiDB = Boolean(process.env.TIDB_HOST);
const dbHost = usingTiDB ? process.env.TIDB_HOST : (process.env.DB_HOST || 'localhost');
const dbPort = usingTiDB
  ? (Number(process.env.TIDB_PORT) || 4000)
  : (Number(process.env.DB_PORT) || (dbHost === 'localhost' || dbHost === '127.0.0.1' ? 3306 : 4000));
const dbUser = usingTiDB ? process.env.TIDB_USER : (process.env.DB_USER || 'root');
const dbPassword = usingTiDB ? (process.env.TIDB_PASSWORD ?? '') : (process.env.DB_PASSWORD ?? '');
const dbName = usingTiDB ? (process.env.TIDB_DATABASE || 'scanota') : (process.env.DB_DATABASE || 'scanota');
const isCloudDB = dbHost !== 'localhost' && dbHost !== '127.0.0.1';

function getTiDBCa() {
  if (!usingTiDB) return undefined;
  if (process.env.TIDB_SSL_CA) return process.env.TIDB_SSL_CA.replace(/\\n/g, '\n');
  if (process.env.TIDB_CA_PATH) {
    return require('fs').readFileSync(require('path').resolve(process.env.TIDB_CA_PATH), 'utf8');
  }
  return undefined;
}

const tidbCa = getTiDBCa();

const pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  user: dbUser,
  password: dbPassword,
  database: dbName,

  ssl: isCloudDB ? {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
    ...(tidbCa ? { ca: tidbCa } : {})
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
