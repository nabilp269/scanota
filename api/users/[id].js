import db from '../_db.js';

export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    try {
      const param = req.query.id;
      const cleanId = String(param).replace('u', '');
      if (/^\d+$/.test(cleanId)) {
        await db.execute('DELETE FROM users WHERE id = ?', [cleanId]);
      } else {
        await db.execute('DELETE FROM users WHERE name = ?', [param]);
      }
      return res.status(200).json({ success: true, message: 'Pengguna berhasil dihapus' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
}
