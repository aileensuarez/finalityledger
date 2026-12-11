// Package runtime assets and database maintenance files without private .env defaults.
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
const out = '.next/standalone';
await cp('public', out + '/public', { recursive: true });
await cp('.next/static', out + '/.next/static', { recursive: true });
for (const name of await readdir(out)) if (name.startsWith('.env')) await rm(out + '/' + name, { force: true });
await mkdir(out + '/scripts', { recursive: true });
for (const file of ['migrate.mjs', 'seed.mjs', 'cleanup.mjs']) await cp('scripts/' + file, out + '/scripts/' + file);
await cp('core/backend/db/migrations', out + '/core/backend/db/migrations', { recursive: true });
await cp('core/backend/db/seed.sql', out + '/core/backend/db/seed.sql');
for (const entry of await readdir('features', { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  await mkdir(`${out}/features/${entry.name}`, { recursive: true });
  await cp(`features/${entry.name}/manifest.json`, `${out}/features/${entry.name}/manifest.json`);
  try { await cp(`features/${entry.name}/backend/db`, `${out}/features/${entry.name}/backend/db`, { recursive: true }); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}
console.log('Standalone runtime, public assets and database tools prepared; environment files excluded.');
