import db from './_db.js';

function sanitizeDate(dateStr) {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  const str = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const dmy = str.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  const d = new Date(str);
  return !isNaN(d.getTime()) ? d.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
}

function sanitizeTime(timeStr) {
  if (!timeStr) return '12:00:00';
  const str = String(timeStr).trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(str)) return str;
  if (/^\d{1,2}:\d{2}$/.test(str)) return `${str.padStart(5, '0')}:00`;
  return '12:00:00';
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    try {
      const [rows] = await db.execute(
        `SELECT f.*, 
                COALESCE(u.name, 'Umum') AS employee_name, 
                COALESCE(u.department, 'Operasional') AS department,
                u.avatar_color
         FROM fuel_receipts f
         LEFT JOIN users u ON f.id_pengisi_bbm = u.id
         ORDER BY f.id DESC`
      );

      const formatted = rows.map(r => {
        let formattedDate = '';
        if (r.transaction_date) {
          const d = new Date(r.transaction_date);
          if (!isNaN(d.getTime())) formattedDate = d.toISOString().split('T')[0];
        }
        return {
          id: `db_${r.id}`,
          db_id: r.id,
          user_id: r.user_id,
          id_pengisi_bbm: r.id_pengisi_bbm,
          employeeName: r.employee_name || 'Umum',
          department: r.department || 'Operasional',
          avatarColor: r.avatar_color || '#10b981',
          spbuName: r.spbu_name,
          spbuCode: r.spbu_code,
          fuelType: r.fuel_type,
          fuelBrand: r.fuel_brand,
          volumeLiters: parseFloat(r.volume_liters) || 0,
          pricePerLiter: parseFloat(r.price_per_liter) || 0,
          totalPrice: parseFloat(r.total_price) || 0,
          paymentMethod: r.payment_method,
          date: formattedDate,
          time: r.transaction_time ? String(r.transaction_time).slice(0, 5) : '',
          pumpNo: r.pump_no,
          receiptNo: r.receipt_no,
          rawText: r.raw_text,
          imageUrl: r.image_url || null,
          status: r.status,
          createdAt: r.created_at
        };
      });

      return res.status(200).json({ success: true, data: formatted });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const data = req.body;
      const driverName = (data.employeeName || '').trim();
      let pengisiId = null;

      if (driverName) {
        const [uRows] = await db.execute('SELECT id FROM users WHERE name = ? LIMIT 1', [driverName]);
        if (uRows.length > 0) {
          pengisiId = uRows[0].id;
        } else {
          const [newU] = await db.execute(
            'INSERT INTO users (name, role, department, avatar_color) VALUES (?, ?, ?, ?)',
            [driverName, 'Driver Operasional', data.department || 'Logistik', '#10b981']
          );
          pengisiId = newU.insertId;
        }
      } else {
        const [firstU] = await db.execute('SELECT id FROM users ORDER BY id ASC LIMIT 1');
        pengisiId = firstU.length > 0 ? firstU[0].id : 1;
      }

      const [result] = await db.execute(
        `INSERT INTO fuel_receipts (
          user_id, id_pengisi_bbm, spbu_name, spbu_code, fuel_type, fuel_brand,
          volume_liters, price_per_liter, total_price, payment_method,
          transaction_date, transaction_time, pump_no, receipt_no, raw_text, image_url, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          pengisiId,
          pengisiId,
          data.spbuName || 'SPBU Pertamina',
          data.spbuCode || '',
          data.fuelType || 'Pertalite',
          data.fuelBrand || 'Pertamina',
          parseFloat(data.volumeLiters) || 0,
          parseFloat(data.pricePerLiter) || 0,
          parseFloat(data.totalPrice) || 0,
          data.paymentMethod || 'Tunai (Cash)',
          sanitizeDate(data.date),
          sanitizeTime(data.time),
          data.pumpNo || '',
          data.receiptNo || '',
          (data.rawText || '').slice(0, 5000),
          data.imageUrl || null,
          'approved'
        ]
      );

      return res.status(201).json({
        success: true,
        message: 'Nota berhasil disimpan',
        id: result.insertId,
        imageUrl: data.imageUrl || null
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
}
