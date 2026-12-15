import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { PostgrestClient } from '@supabase/postgrest-js';
import { describe, expect, it } from 'vitest';

const MIGRATION = 'src/lib/supabase/migrations/20261213_portfolio_visibility.sql';
const ROLLBACK = 'src/lib/supabase/rollbacks/20261213_portfolio_visibility.rollback.sql';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

// Skema portfolio + ACL/RLS seperti produksi sebelum migrasi (lihat schema.sql versi main).
const LEGACY_SETUP = `
  CREATE ROLE anon NOLOGIN;
  CREATE ROLE authenticated NOLOGIN;
  CREATE ROLE service_role NOLOGIN BYPASSRLS;
  CREATE SCHEMA auth;
  CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$
    SELECT coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
  $$;
  GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
  GRANT EXECUTE ON FUNCTION auth.jwt() TO anon, authenticated, service_role;

  CREATE TABLE public.portfolio (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    school_name TEXT NOT NULL,
    category TEXT NOT NULL,
    year INTEGER NOT NULL,
    cover_image TEXT NOT NULL,
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
  );
  ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "Public Read Portfolio" ON public.portfolio FOR SELECT USING (true);
  CREATE POLICY "Admin All Portfolio" ON public.portfolio FOR ALL TO authenticated
    USING ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin')
    WITH CHECK ((auth.jwt()->>'role')::text = 'service_role' OR (auth.jwt()->'app_metadata'->>'role')::text = 'admin');
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  GRANT ALL ON TABLE public.portfolio TO anon, authenticated, service_role;

  INSERT INTO public.portfolio (id, title, slug, school_name, category, year, cover_image, featured)
  VALUES ('legacy-1', 'Proyek Lama', 'proyek-lama', 'SMA Lama', 'yearbook', 2024, '/a.jpg', true);
`;

async function slugsAs(db: PGlite, role: string, claims: Record<string, unknown> = {}): Promise<string[]> {
  await db.exec(`SET ROLE ${role}`);
  await db.query(`SELECT set_config('request.jwt.claims', $1, false)`, [JSON.stringify(claims)]);
  try {
    const result = await db.query<{ slug: string }>('SELECT slug FROM public.portfolio ORDER BY slug');
    return result.rows.map((row) => row.slug);
  } finally {
    await db.exec('RESET ROLE');
  }
}

describe('portfolio visibility migration', () => {
  it('ships an explicit transaction, additive column and rollback kept outside the runner', () => {
    const sql = read(MIGRATION);
    expect(sql).toMatch(/^\s*(?:--.*\r?\n)*\s*BEGIN;/m);
    expect(sql).toMatch(/COMMIT;\s*$/m);
    expect(sql).toMatch(/ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT false/i);
    expect(sql).not.toMatch(/DROP\s+(TABLE|COLUMN)/i);
    expect(existsSync(join(process.cwd(), ROLLBACK))).toBe(true);
  });

  it('keeps legacy rows visible, hides flagged rows from anon and non-admins, and keeps admins able to manage them', async () => {
    const db = new PGlite();
    try {
      await db.exec(LEGACY_SETUP);
      const migration = read(MIGRATION);
      await db.exec(migration);
      // Idempotent: dijalankan ulang tidak gagal dan tidak mengubah data.
      await db.exec(migration);

      const legacy = await db.query<{ is_hidden: boolean }>(`SELECT is_hidden FROM public.portfolio WHERE id = 'legacy-1'`);
      expect(legacy.rows[0].is_hidden).toBe(false);

      // Baris baru tanpa kolom is_hidden (kode lama) tetap tampil.
      await db.exec(`INSERT INTO public.portfolio (id, title, slug, school_name, category, year, cover_image)
        VALUES ('new-1', 'Proyek Baru', 'proyek-baru', 'SMA Baru', 'yearbook', 2026, '/b.jpg')`);
      await db.exec(`INSERT INTO public.portfolio (id, title, slug, school_name, category, year, cover_image, is_hidden)
        VALUES ('hidden-1', 'Proyek Rahasia', 'proyek-rahasia', 'SMA Rahasia', 'yearbook', 2026, '/c.jpg', true)`);

      expect(await slugsAs(db, 'anon')).toEqual(['proyek-baru', 'proyek-lama']);
      expect(await slugsAs(db, 'authenticated', { role: 'authenticated' })).toEqual(['proyek-baru', 'proyek-lama']);
      expect(await slugsAs(db, 'authenticated', { role: 'authenticated', app_metadata: { role: 'admin' } }))
        .toEqual(['proyek-baru', 'proyek-lama', 'proyek-rahasia']);
      expect(await slugsAs(db, 'service_role', { role: 'service_role' }))
        .toEqual(['proyek-baru', 'proyek-lama', 'proyek-rahasia']);

      // anon tidak bisa membuka (unhide) baris tersembunyi.
      await db.exec('SET ROLE anon');
      await db.query(`UPDATE public.portfolio SET is_hidden = false WHERE id = 'hidden-1'`);
      await db.exec('RESET ROLE');
      expect(await slugsAs(db, 'anon')).not.toContain('proyek-rahasia');

      // Restore oleh service role mengembalikan ke publik.
      await db.exec(`UPDATE public.portfolio SET is_hidden = false WHERE id = 'hidden-1'`);
      expect(await slugsAs(db, 'anon')).toContain('proyek-rahasia');

      await expect(db.exec(`INSERT INTO public.portfolio (id, title, slug, school_name, category, year, cover_image, is_hidden)
        VALUES ('null-1', 'Null', 'null', 'SMA', 'yearbook', 2026, '/d.jpg', NULL)`)).rejects.toThrow();
    } finally {
      await db.close();
    }
  }, 15000);

  it('rollback restores the original public policy without dropping hide state', async () => {
    const db = new PGlite();
    try {
      await db.exec(LEGACY_SETUP);
      await db.exec(read(MIGRATION));
      await db.exec(`UPDATE public.portfolio SET is_hidden = true WHERE id = 'legacy-1'`);
      await db.exec(read(ROLLBACK));
      const rows = await db.query<{ is_hidden: boolean }>(`SELECT is_hidden FROM public.portfolio WHERE id = 'legacy-1'`);
      expect(rows.rows[0].is_hidden).toBe(true);
      const policy = await db.query<{ qual: string }>(
        `SELECT qual FROM pg_policies WHERE tablename = 'portfolio' AND policyname = 'Public Read Portfolio'`,
      );
      expect(policy.rows[0].qual).toBe('true');
    } finally {
      await db.close();
    }
  }, 15000);

  it('keeps schema.sql and the admin setup SQL aligned with the migration', () => {
    for (const source of [read('src/lib/supabase/schema.sql'), read('src/app/admin/(protected)/setup-supabase/page.tsx')]) {
      expect(source).toMatch(/is_hidden BOOLEAN NOT NULL DEFAULT false/);
      expect(source).toMatch(/CREATE POLICY "Public Read Portfolio" ON public\.portfolio FOR SELECT USING \(is_hidden = false\);/);
    }
  });

  it('keeps hidden rows hidden when the previous app version (unaware of is_hidden) writes after an app rollback', async () => {
    const db = new PGlite();
    try {
      await db.exec(LEGACY_SETUP);
      await db.exec(read(MIGRATION));
      await db.exec(`UPDATE public.portfolio SET is_hidden = true WHERE id = 'legacy-1'`);
      // Aplikasi lama: upsert snapshot katalog tanpa kolom is_hidden (service role) + insert baris baru.
      await db.exec(`INSERT INTO public.portfolio (id, title, slug, school_name, category, year, cover_image, featured)
        VALUES ('legacy-1', 'Judul Tab Lama', 'proyek-lama', 'SMA Lama', 'yearbook', 2024, '/a.jpg', true),
               ('old-app-new', 'Baru dari App Lama', 'baru-app-lama', 'SMA', 'yearbook', 2026, '/e.jpg', false)
        ON CONFLICT (id) DO UPDATE SET title = excluded.title, slug = excluded.slug, school_name = excluded.school_name,
          category = excluded.category, year = excluded.year, cover_image = excluded.cover_image, featured = excluded.featured`);
      const rows = await db.query<{ id: string; is_hidden: boolean; title: string }>(
        `SELECT id, is_hidden, title FROM public.portfolio ORDER BY id`,
      );
      expect(rows.rows).toEqual([
        { id: 'legacy-1', is_hidden: true, title: 'Judul Tab Lama' },
        { id: 'old-app-new', is_hidden: false, title: 'Baru dari App Lama' },
      ]);
      // Pembaca publik aplikasi lama memakai anon key: RLS tetap menyaring baris tersembunyi.
      expect(await slugsAs(db, 'anon')).toEqual(['baru-app-lama']);
    } finally {
      await db.close();
    }
  }, 15000);

  it('documents that rollback reopens hidden rows and that public media stays reachable by URL', () => {
    for (const source of [read(MIGRATION), read(ROLLBACK)]) {
      expect(source).toMatch(/rollback SQL.*membuka kembali/i);
      expect(source).toMatch(/aset media|gambar/i);
      expect(source).toMatch(/URL langsung/i);
      expect(source).toMatch(/R2|bucket publik/i);
    }
    expect(read(MIGRATION)).toMatch(/\/api\/admin\/portfolio\/\[id\]/);
  });
  it('documents the rollout/rollback guard: RLS stays, hold legacy flag-sending mutations, migrate first, hide only after full rollout', () => {
    // Gabungkan komentar SQL yang terpotong baris agar frasa bisa dicocokkan utuh.
    for (const source of [read(MIGRATION), read(ROLLBACK)].map((sql) => sql.replace(/\s*\r?\n--\s*/g, ' '))) {
      expect(source).toMatch(/policy RLS baru tetap aktif saat rollback aplikasi/i);
      expect(source).toMatch(/tahan mutasi CMS portofolio versi lama/i);
      expect(source).toMatch(/route kompatibilitas yang membuang (flag )?`?is_hidden`?/i);
      expect(source).toMatch(/migrasi maju mendahului kode baru/i);
      expect(source).toMatch(/hide.*menunggu sampai semua instance/i);
    }
  });

  it('documents that rolling back to main (579dfa8) keeps the new RLS and requires holding or filtering legacy portfolio CMS writes', () => {
    for (const source of [read(MIGRATION), read(ROLLBACK)].map((sql) => sql.replace(/\s*\r?\n--\s*/g, ' '))) {
      expect(source).toMatch(/rollback aplikasi ke `main` \(`579dfa8`\)/i);
      expect(source).toMatch(/policy RLS baru tetap aktif/i);
      expect(source).toMatch(/ditahan atau tetap lewat endpoint yang menyaring flag/i);
      expect(source).toMatch(/dapat membawa flag `?is_hidden`? dari snapshot/i);
      // Tidak boleh ada pengecualian yang menganggap `main` aman karena tidak mengirim `is_hidden`.
      expect(source).not.toMatch(/main`? sebelum fitur ini tidak mengirim/i);
    }
  });

  it('documents that pre-production validation uses local Supabase/PostgREST or a separate test project, not dev-staging', () => {
    for (const source of [read(MIGRATION), read(ROLLBACK)].map((sql) => sql.replace(/\s*\r?\n--\s*/g, ' '))) {
      expect(source).toMatch(/validasi sebelum produksi memakai Supabase\/PostgREST lokal atau project uji terpisah/i);
      expect(source).toMatch(/`dev-staging` hanya menjalankan CI/i);
      expect(source).not.toMatch(/staging, lalu produksi/i);
      expect(source).not.toMatch(/Verifikasi staging/i);
    }
  });

  it('shows why legacy writes that resend a stale is_hidden must be held (full-row upsert unhides)', async () => {
    const db = new PGlite();
    try {
      await db.exec(LEGACY_SETUP);
      await db.exec(read(MIGRATION));
      await db.exec(`UPDATE public.portfolio SET is_hidden = true WHERE id = 'legacy-1'`);
      // Tab/versi yang membaca `select *` lalu mengirim balik snapshot penuh membawa flag basi.
      await db.exec(`INSERT INTO public.portfolio (id, title, slug, school_name, category, year, cover_image, featured, is_hidden)
        VALUES ('legacy-1', 'Proyek Lama', 'proyek-lama', 'SMA Lama', 'yearbook', 2024, '/a.jpg', true, false)
        ON CONFLICT (id) DO UPDATE SET is_hidden = excluded.is_hidden`);
      expect(await slugsAs(db, 'anon')).toEqual(['proyek-lama']);
    } finally {
      await db.close();
    }
  }, 15000);

  it('bulk legacy upsert via postgrest-js keeps an existing hidden row hidden and defaults a new row to visible', async () => {
    // PostgREST lokal tidak tersedia di environment ini: request dibangun oleh postgrest-js asli,
    // lalu dieksekusi di PGlite dengan pola SQL bulk upsert PostgREST
    // (json_populate_recordset + kolom dari `?columns=` + ON CONFLICT ... DO UPDATE SET kolom = EXCLUDED.kolom).
    let captured: { url: URL; body: Record<string, unknown>[]; prefer: string } | undefined;
    const client = new PostgrestClient('http://postgrest.local', {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        captured = {
          url: new URL(String(input)),
          body: JSON.parse(String(init?.body)),
          prefer: new Headers(init?.headers).get('Prefer') ?? '',
        };
        return new Response('[]', { status: 201, headers: { 'Content-Type': 'application/json' } });
      }) as typeof fetch,
    });
    // Payload seperti route kompatibilitas: `is_hidden` sudah dibuang dari setiap baris.
    const payload = [
      { id: 'legacy-1', title: 'Judul Tab Lama', slug: 'proyek-lama', school_name: 'SMA Lama', category: 'yearbook', year: 2024, cover_image: '/a.jpg', featured: true },
      { id: 'bulk-new', title: 'Baris Baru', slug: 'baris-baru', school_name: 'SMA Baru', category: 'yearbook', year: 2026, cover_image: '/n.jpg', featured: false },
    ];
    await client.from('portfolio').upsert(payload).select('id');
    expect(captured).toBeDefined();
    expect(captured!.prefer).toMatch(/resolution=merge-duplicates/);
    const columns = (captured!.url.searchParams.get('columns') ?? '').split(',').map((c) => c.replaceAll('"', ''));
    expect(columns).not.toContain('is_hidden');
    expect(columns).toEqual(expect.arrayContaining(['id', 'title', 'slug']));

    const db = new PGlite();
    try {
      await db.exec(LEGACY_SETUP);
      await db.exec(read(MIGRATION));
      await db.exec(`UPDATE public.portfolio SET is_hidden = true WHERE id = 'legacy-1'`);
      const cols = columns.map((c) => `"${c}"`).join(', ');
      const updates = columns.filter((c) => c !== 'id').map((c) => `"${c}" = EXCLUDED."${c}"`).join(', ');
      await db.exec('SET ROLE service_role');
      await db.query(
        `INSERT INTO public.portfolio (${cols}) SELECT ${cols} FROM json_populate_recordset(NULL::public.portfolio, $1) _
         ON CONFLICT (id) DO UPDATE SET ${updates}`,
        [JSON.stringify(captured!.body)],
      );
      await db.exec('RESET ROLE');
      const rows = await db.query<{ id: string; is_hidden: boolean; title: string }>(
        `SELECT id, is_hidden, title FROM public.portfolio ORDER BY id`,
      );
      expect(rows.rows).toEqual([
        { id: 'bulk-new', is_hidden: false, title: 'Baris Baru' },
        { id: 'legacy-1', is_hidden: true, title: 'Judul Tab Lama' },
      ]);
      expect(await slugsAs(db, 'anon')).toEqual(['baris-baru']);
    } finally {
      await db.close();
    }
  }, 15000);
});
