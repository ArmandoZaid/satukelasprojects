import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { mkdir, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

loadEnvConfig(process.cwd());

async function main() {
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error('Konfigurasi Supabase produksi tidak lengkap.');
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: before, error: beforeError } = await supabase
  .from('settings')
  .select('*')
  .eq('id', 'default')
  .single();
if (beforeError || !before) throw beforeError || new Error('Row settings default tidak ditemukan.');

const canonicalFavicon = '/brand/satukelas-logo.png';
if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify({ mode: 'read-only', row: 'settings/default', faviconMatches: before.favicon_url === canonicalFavicon }));
  return;
}
if (!process.env.SATUKELAS_BACKUP_DIR) throw new Error('Tetapkan SATUKELAS_BACKUP_DIR di luar Git sebelum --apply.');
const backupDirectory = resolve(process.env.SATUKELAS_BACKUP_DIR);
const relativeDirectory = relative(process.cwd(), backupDirectory);
if (!isAbsolute(process.env.SATUKELAS_BACKUP_DIR) || !relativeDirectory || (!isAbsolute(relativeDirectory) && relativeDirectory !== '..' && !relativeDirectory.startsWith(`..${sep}`))) {
  throw new Error('Backup harus absolut dan berada di luar repository.');
}
await mkdir(backupDirectory, { recursive: true });
const backupPath = join(backupDirectory, `settings-before-branding-${Date.now()}.json`);
await writeFile(backupPath, JSON.stringify(before, null, 2), { encoding: 'utf8', mode: 0o600 });

const { data: updated, error: updateError } = await supabase
  .from('settings')
  .update({ favicon_url: canonicalFavicon })
  .eq('id', 'default')
  .select('*')
  .single();
if (updateError || !updated) throw updateError || new Error('Update settings tidak mengembalikan row.');

const { data: readback, error: readbackError } = await supabase
  .from('settings')
  .select('*')
  .eq('id', 'default')
  .single();
if (readbackError || !readback) throw readbackError || new Error('Readback settings gagal.');
if (readback.favicon_url !== canonicalFavicon) throw new Error('Readback favicon_url tidak sesuai.');

const ignored = new Set(['favicon_url', 'updated_at']);
const stableBefore = Object.fromEntries(Object.entries(before).filter(([key]) => !ignored.has(key)));
const stableAfter = Object.fromEntries(Object.entries(readback).filter(([key]) => !ignored.has(key)));
if (JSON.stringify(stableBefore) !== JSON.stringify(stableAfter)) {
  throw new Error('Field settings selain favicon_url/updated_at ikut berubah.');
}

console.log(JSON.stringify({
  backend: 'supabase',
  row: 'settings/default',
  previousFaviconWasCanonical: before.favicon_url === canonicalFavicon,
  faviconUrl: readback.favicon_url,
  unrelatedFieldsPreserved: true,
  backupPath,
}, null, 2));
}

main().catch(() => {
  console.error('Sinkronisasi branding gagal; periksa konfigurasi, akses Supabase, dan direktori backup. Detail kredensial tidak dicetak.');
  process.exitCode = 1;
});
