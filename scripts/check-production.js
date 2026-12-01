import { createPool, verifyDatabaseMigrations } from '../src/server/database.js';
import { validateProductionConfig } from '../src/server/production.js';

validateProductionConfig();
console.log('Production configuration is valid.');

if (process.env.DATABASE_URL) {
  const pool = createPool();
  try {
    await pool.query('SELECT 1');
    await verifyDatabaseMigrations(pool);
    console.log('Database is reachable and all migrations are applied.');
  } finally {
    await pool.end();
  }
}
