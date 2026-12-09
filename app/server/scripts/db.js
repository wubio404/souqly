// Rebuilds the database: schema → procedures → reports → seed, each folder in filename order.
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = new URL('../../../database/', import.meta.url);
const dirs = ['schema', 'procedures', 'reports', 'seed'];

export async function sqlFiles() {
  const files = [];
  for (const dir of dirs) {
    const names = (await readdir(new URL(dir + '/', root))).filter((f) => f.endsWith('.sql')).sort();
    for (const name of names) files.push({ name: join(dir, name), sql: await readFile(new URL(`${dir}/${name}`, root), 'utf8') });
  }
  return files;
}

export async function reset(client) {
  await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  for (const { name, sql } of await sqlFiles()) {
    try {
      await client.query(sql);
    } catch (e) {
      throw new Error(`${name}: ${e.message}`);
    }
    console.log('✓', name);
  }
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await reset(client);
  } finally {
    await client.end();
  }
}
