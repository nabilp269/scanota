import db from '../_db.js';

export default async function handler(req, res) {
  const cleanId = String(req.query.id).replace('db_', '').replace('fuel_', '');

  if (req.method === 'GET') {
    try {
      const [rows] = await db.execute(
        `SELECT f.*, COALESCE(u.name, 'Umum') AS employee_name, COALESCE(u.department, 'Operasional') AS department
         FROM fuel_receipts f
         LEFT JOIN users u ON f.id_pengisi_bbm = u.id
         WHERE f.id = ?`,
        [cleanId]
      );
      if (rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Nota tidak ditemukan' });
      }
      return res.status(200).json({ success: true, data: rows[0] });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const [result] = await db.execute('DELETE FROM fuel_receipts WHERE id = ?', [cleanId]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: 'Nota tidak ditemukan' });
      }
      return res.status(200).json({ success: true, message: 'Nota berhasil dihapus' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
}
