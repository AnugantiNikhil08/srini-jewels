// Creates the tables and sample data in an empty database
const fs = require('fs');
const { Client } = require('pg');
require('@next/env').loadEnvConfig(process.cwd());
const upgradeOnly = process.argv.includes('--upgrade-only');
(async () => {
  if (upgradeOnly && !process.env.DATABASE_URL) return;
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const found = await db.query(`SELECT to_regclass('"Product"') AS t`);
  if (found.rows[0].t || upgradeOnly) console.log('Existing data kept.');
  else {
    await db.query('BEGIN;' + fs.readFileSync('prisma/schema.sql', 'utf8') + fs.readFileSync('prisma/seed.sql', 'utf8') + ';COMMIT;');
    console.log('Database ready.');
  }
  if (found.rows[0].t || !upgradeOnly) await db.query(fs.readFileSync('prisma/upgrade.sql', 'utf8'));
  console.log('Database is up to date.');
  await db.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
