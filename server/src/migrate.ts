import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

async function migrate(): Promise<void> {
  const connectionString =
    process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/work_journal';
  const pool = new Pool({ connectionString });

  const sql = fs.readFileSync(
    path.join(process.cwd(), 'migrations', '001_initial.sql'),
    'utf-8',
  );

  await pool.query(sql);
  console.log('[migrate] done');
  await pool.end();
}

migrate().catch((err) => {
  console.error('[migrate] failed', err);
  process.exit(1);
});
