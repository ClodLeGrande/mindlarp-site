import { getDatabase } from '@/src/server/database.js';
import { json } from '@/src/server/responses.js';
import { getStore } from '@/src/server/store.js';

export async function GET() {
  try {
    await getStore();
    if (process.env.DATABASE_URL) await getDatabase().query('SELECT 1');
    return json({ status: 'ok', service: 'mindlarp-site' });
  } catch {
    return json({ status: 'error', service: 'mindlarp-site' }, 503);
  }
}
