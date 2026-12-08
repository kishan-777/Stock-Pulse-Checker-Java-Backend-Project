import { getSyncConnection } from './_db.js';

function safeJsonParse(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let conn;
  try {
    conn = await getSyncConnection();

    if (req.method === 'GET') {
      const email = String(req.query?.email || '').trim().toLowerCase();
      if (!email) {
        return res.status(400).json({ ok: false, error: 'Missing email' });
      }

      const [rows] = await conn.query(
        'SELECT name, products_json, movements_json, sales_json, theme, updated_at FROM spc_user_sync WHERE email = ?',
        [email]
      );

      if (!rows || rows.length === 0) {
        return res.status(200).json({
          ok: true,
          found: false,
          products: null,
          movements: null,
          sales: null,
          theme: null,
        });
      }

      const row = rows[0];
      return res.status(200).json({
        ok: true,
        found: true,
        name: row.name || '',
        products: safeJsonParse(row.products_json, null),
        movements: safeJsonParse(row.movements_json, null),
        sales: safeJsonParse(row.sales_json, null),
        theme: row.theme || 'dark',
        updatedAt: row.updated_at,
      });
    }

    // POST: Save user's complete synced workspace state to Cloud MySQL
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || '').trim();
    if (!email) {
      return res.status(400).json({ ok: false, error: 'Missing email' });
    }

    const products = Array.isArray(body.products) ? body.products : [];
    const movements = Array.isArray(body.movements) ? body.movements : [];
    const sales = Array.isArray(body.sales) ? body.sales : [];
    const theme = body.theme === 'light' ? 'light' : 'dark';

    await conn.query(
      `INSERT INTO spc_user_sync (email, name, products_json, movements_json, sales_json, theme)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         products_json = VALUES(products_json),
         movements_json = VALUES(movements_json),
         sales_json = VALUES(sales_json),
         theme = VALUES(theme)`,
      [
        email,
        name,
        JSON.stringify(products),
        JSON.stringify(movements),
        JSON.stringify(sales),
        theme,
      ]
    );

    return res.status(200).json({
      ok: true,
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      error: err?.sqlMessage || err?.message || 'Cloud sync unavailable',
    });
  } finally {
    if (conn) {
      try {
        await conn.end();
      } catch {}
    }
  }
}
