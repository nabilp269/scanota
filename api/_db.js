import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';

const usingTiDB = Boolean(process.env.TIDB_HOST);
const dbHost = usingTiDB ? process.env.TIDB_HOST : process.env.DB_HOST;
const dbPort = usingTiDB
  ? (Number(process.env.TIDB_PORT) || 4000)
  : (Number(process.env.DB_PORT) || (dbHost === 'localhost' || dbHost === '127.0.0.1' ? 3306 : 4000));
const dbUser = usingTiDB ? process.env.TIDB_USER : process.env.DB_USER;
const dbPassword = usingTiDB ? (process.env.TIDB_PASSWORD ?? '') : process.env.DB_PASSWORD;
const dbName = usingTiDB ? (process.env.TIDB_DATABASE || 'scanota') : (process.env.DB_DATABASE || 'scanota');
const isCloudDB = dbHost && dbHost !== 'localhost' && dbHost !== '127.0.0.1';
const tidbCa = usingTiDB
  ? (process.env.TIDB_SSL_CA
      ? process.env.TIDB_SSL_CA.replace(/\\n/g, '\n')
      : (process.env.TIDB_CA_PATH
          ? fs.readFileSync(path.resolve(process.env.TIDB_CA_PATH), 'utf8')
          : undefined))
  : undefined;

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
  connectionLimit: 5,
  queueLimit: 0
});

export default pool;
