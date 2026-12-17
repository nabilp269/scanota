export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
  }

  const targetUrl =
    'https://www.metrotvnews.com/read/kpLCQnpJ-rincian-harga-bbm-nonsubsidi-terbaru-di-pertamina-shell-bp-dan-vivo';

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FuelScan/1.0)',
        Accept: 'text/html,application/xhtml+xml,*/*'
      }
    });

    if (!upstream.ok) {
      return res.status(upstream.status).send('Gagal mengambil daftar harga BBM.');
    }

    const html = await upstream.text();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');
    return res.status(200).send(html);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal menghubungi sumber harga BBM: ' + err.message
    });
  }
}

