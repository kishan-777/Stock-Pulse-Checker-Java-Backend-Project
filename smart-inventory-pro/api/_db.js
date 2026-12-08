import mysql from 'mysql2/promise';

export function getDbConfig() {
  if (process.env.MYSQL_URL) {
    const parsed = new URL(process.env.MYSQL_URL);
    const sslMode = (parsed.searchParams.get('ssl-mode') || parsed.searchParams.get('ssl') || '').toLowerCase();
    const useSsl =
      process.env.MYSQL_SSL === 'true' ||
      sslMode === 'required' ||
      sslMode === 'true' ||
      sslMode === 'verify_ca' ||
      sslMode === 'verify_identity';
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname ? parsed.pathname.replace(/^\//, '') || undefined : undefined,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    };
  }
  return {
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'smart_inventory_db',
    ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  };
}

export async function getSyncConnection() {
  const cfg = getDbConfig();
  const conn = await mysql.createConnection(cfg);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS spc_user_sync (
      email VARCHAR(190) PRIMARY KEY,
      name VARCHAR(120) NOT NULL DEFAULT '',
      products_json LONGTEXT NOT NULL,
      movements_json LONGTEXT NOT NULL,
      sales_json LONGTEXT NOT NULL,
      theme VARCHAR(16) NOT NULL DEFAULT 'dark',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  return conn;
}
