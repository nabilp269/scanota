import db from './_db.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    try {
      const [rows] = await db.execute('SELECT * FROM users ORDER BY id ASC');
      return res.status(200).json({
        success: true,
        data: rows.map(u => ({
          id: `u${u.id}`,
          db_id: u.id,
          name: u.name,
          role: u.role || 'Driver Operasional',
          department: u.department || 'Logistik',
          avatarColor: u.avatar_color || '#10b981'
        }))
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { name, role, department, avatarColor } = req.body;
      if (!name || !name.trim()) {
        return res.status(400).json({ success: false, message: 'Nama pengguna wajib diisi' });
      }
      const [result] = await db.execute(
        'INSERT INTO users (name, role, department, avatar_color) VALUES (?, ?, ?, ?)',
        [name.trim(), role || 'Driver Operasional', department || 'Logistik', avatarColor || '#10b981']
      );
      return res.status(201).json({ success: true, id: result.insertId });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
}
