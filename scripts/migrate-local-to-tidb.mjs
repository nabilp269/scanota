import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';

const TABLES = ['users', 'fuel_receipts'];
const confirmed = process.argv.includes('--confirm');

if (!confirmed) {
  console.error('Tidak ada perubahan. Jalankan ulang dengan --confirm setelah mengisi TIDB_* di .env.');
  process.exit(1);
}

const sourceHost = process.env.DB_HOST || 'localhost';
if (!['localhost', '127.0.0.1'].includes(sourceHost)) {
  console.error('Migrasi dibatalkan: DB_* bukan koneksi lokal yang diharapkan.');
  process.exit(1);
}

const targetConfig = {
  host: process.env.TIDB_HOST,
  port: Number(process.env.TIDB_PORT) || 4000,
  user: process.env.TIDB_USER,
  password: process.env.TIDB_PASSWORD,
  database: process.env.TIDB_DATABASE || 'scanota',
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
    ...(process.env.TIDB_SSL_CA
      ? { ca: process.env.TIDB_SSL_CA.replace(/\\n/g, '\n') }
      : (process.env.TIDB_CA_PATH
          ? { ca: fs.readFileSync(path.resolve(process.env.TIDB_CA_PATH), 'utf8') }
          : {}))
  }
};

if (!targetConfig.host || !targetConfig.user || !targetConfig.password) {
  console.error('Migrasi dibatalkan: isi TIDB_HOST, TIDB_USER, dan TIDB_PASSWORD di .env.');
  process.exit(1);
}

const sourceConfig = {
  host: sourceHost,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'scanota'
};

let source;
let target;

try {
  source = await mysql.createConnection(sourceConfig);
  target = await mysql.createConnection(targetConfig);

  const sourceRows = {};
  const sourceSchemas = {};
  for (const table of TABLES) {
    const [rows] = await source.query(`SELECT * FROM \`${table}\``);
    const [schemaRows] = await source.query(`SHOW CREATE TABLE \`${table}\``);
    sourceRows[table] = rows;
    sourceSchemas[table] = schemaRows[0]['Create Table'];
  }

  const [targetTableRows] = await target.query('SHOW TABLES');
  const targetTables = new Set(targetTableRows.map(row => Object.values(row)[0]));
  const targetCounts = {};
  for (const table of TABLES) {
    if (targetTables.has(table)) {
      const [rows] = await target.query(`SELECT COUNT(*) AS count FROM \`${table}\``);
      targetCounts[table] = Number(rows[0].count);
    } else {
      targetCounts[table] = 0;
    }
  }

  if (Object.values(targetCounts).some(count => count > 0)) {
    console.error('Migrasi dibatalkan: tabel users atau fuel_receipts di TiDB sudah berisi data. Tidak ada data yang diubah.');
    process.exitCode = 1;
  } else {
    for (const table of TABLES) {
      if (!targetTables.has(table)) {
        await target.query(sourceSchemas[table]);
      }

      const [sourceColumns] = await source.query(`SHOW COLUMNS FROM \`${table}\``);
      const [targetColumns] = await target.query(`SHOW COLUMNS FROM \`${table}\``);
      const sourceNames = sourceColumns.map(column => column.Field);
      const targetNames = targetColumns.map(column => column.Field);
      if (sourceNames.join('|') !== targetNames.join('|')) {
        throw new Error(`Struktur tabel ${table} di TiDB tidak sama dengan database lokal.`);
      }
    }

    await target.beginTransaction();
    try {
      for (const table of TABLES) {
        const rows = sourceRows[table];
        if (!rows.length) continue;

        const columns = Object.keys(rows[0]);
        const columnSql = columns.map(column => `\`${column}\``).join(', ');
        const placeholders = columns.map(() => '?').join(', ');
        const insertSql = `INSERT INTO \`${table}\` (${columnSql}) VALUES (${placeholders})`;
        for (const row of rows) {
          await target.execute(insertSql, columns.map(column => row[column]));
        }
      }
      await target.commit();
    } catch (error) {
      await target.rollback();
      throw error;
    }

    console.log(`Selesai: ${sourceRows.users.length} pengguna dan ${sourceRows.fuel_receipts.length} nota disalin ke TiDB.`);
    console.log('Database lokal tetap utuh; tabel TiDB yang sebelumnya berisi data tidak ditimpa.');
  }
} catch (error) {
  console.error(`Migrasi gagal: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (source) await source.end();
  if (target) await target.end();
}
