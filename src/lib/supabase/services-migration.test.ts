import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';

function extractIndentedSqlStatements(sectionText: string): string[] {
  const sqlLines = sectionText
    .split(/\r?\n/)
    .filter((line) => line.startsWith('--    '))
    .map((line) => line.slice(6));

  const statements: string[] = [];
  let current: string[] | null = null;

  for (const line of sqlLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('--')) {
      continue;
    }
    if (!current) {
      if (/^(?:WITH|SELECT)\b/i.test(trimmed)) {
        current = [line];
      } else {
        continue;
      }
    } else {
      current.push(line);
    }
    if (trimmed.endsWith(';')) {
      statements.push(current.join('\n'));
      current = null;
    }
  }

  return statements;
}

describe('services migration & schema privilege alignment', () => {
  const migrationSql = readFileSync(
    join(process.cwd(), 'src/lib/supabase/migrations/20261126_services_hide_starting_price.sql'),
    'utf8',
  );
  const schemaSql = readFileSync(
    join(process.cwd(), 'src/lib/supabase/schema.sql'),
    'utf8',
  );
  const setupPage = readFileSync(
    join(process.cwd(), 'src/app/admin/(protected)/setup-supabase/page.tsx'),
    'utf8',
  );

  it('wraps 20261126_services_hide_starting_price.sql in an explicit transaction and drops stale Admin All Services policy', () => {
    expect(migrationSql).toMatch(/^\s*(?:--.*\r?\n)*\s*BEGIN;/m);
    expect(migrationSql).toMatch(/COMMIT;\s*$/m);
    expect(migrationSql).toContain('DROP POLICY IF EXISTS "Admin All Services" ON public.services;');
  });

  it('includes staging verification queries for per-column privileges, transitive pg_depend/pg_rewrite views, and wrapper RPCs', () => {
    expect(migrationSql).toMatch(/role_column_grants/i);
    expect(migrationSql).toMatch(/has_column_privilege/i);
    expect(migrationSql).toMatch(/select=\*/i);
    expect(migrationSql).toMatch(/relkind\s+IN\s*\(\s*'v'\s*,\s*'m'\s*\)/i);
    expect(migrationSql).toMatch(/prokind\s+IN\s*\(\s*'f'\s*,\s*'p'\s*\)/i);
    expect(migrationSql).toMatch(/CASE[\s\S]*prokind[\s\S]*pg_get_functiondef/i);
    expect(migrationSql).toMatch(/has_function_privilege/i);
    expect(migrationSql).toMatch(/has_schema_privilege/i);

    const stagingInventorySection = migrationSql.split('-- 3.')[1] ?? '';
    expect(stagingInventorySection).not.toMatch(/has_table_privilege/i);
    expect(stagingInventorySection).toMatch(/has_column_privilege\([\s\S]*starting_price/i);
    expect(stagingInventorySection).toMatch(/WITH\s+RECURSIVE/i);
    expect(stagingInventorySection).toMatch(/pg_depend/i);
    expect(stagingInventorySection).toMatch(/pg_rewrite/i);
    expect(stagingInventorySection).toMatch(/pg_proc/i);
    expect(stagingInventorySection).toMatch(/touches_sensitive_routine/i);
    expect(stagingInventorySection).not.toMatch(/schemaname\s*=\s*'public'|nspname\s*=\s*'public'/i);
  });

  it('executes migration and staging audit queries in PGlite to verify column lock and detect view/column/RPC wrapper leaks', async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        CREATE ROLE anon NOLOGIN;
        CREATE ROLE authenticated NOLOGIN;
        CREATE ROLE service_role NOLOGIN;

        CREATE TABLE public.services (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          tagline TEXT,
          description TEXT,
          icon_name TEXT DEFAULT 'Sparkles',
          badge TEXT,
          image_url TEXT,
          starting_price BIGINT DEFAULT 0,
          featured BOOLEAN DEFAULT false,
          features TEXT[] DEFAULT '{}',
          seo_title TEXT,
          seo_description TEXT,
          seo_keywords TEXT,
          seo_canonical_url TEXT,
          seo_image TEXT,
          seo_no_index BOOLEAN DEFAULT false,
          created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
        );

        ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Public Read Services" ON public.services FOR SELECT USING (true);
        CREATE POLICY "Admin All Services" ON public.services FOR ALL TO authenticated USING (true) WITH CHECK (true);
      `);

      await db.exec(migrationSql);

      const stagingSection = migrationSql.split('-- Verifikasi Staging')[1] ?? '';
      const section1 = stagingSection.split('-- 1.')[1]?.split('-- 2.')[0] ?? '';
      const section3 = stagingSection.split('-- 3.')[1]?.split('COMMIT;')[0] ?? '';
      const section1Queries = extractIndentedSqlStatements(section1);
      const section3Queries = extractIndentedSqlStatements(section3);

      expect(section1Queries.length).toBe(2);
      expect(section3Queries.length).toBe(2);
      expect(section3Queries[0]).toMatch(/pg_proc/i);

      // 1. Verify base table column privileges via staging query #1
      const grantsResult = await db.query<{ grantee: string; column_name: string }>(section1Queries[0]);
      expect(grantsResult.rows.some((row) => row.column_name === 'starting_price')).toBe(false);
      expect(grantsResult.rows.some((row) => row.grantee === 'anon' && row.column_name === 'title')).toBe(true);

      const hasPrivResult = await db.query<{ anon_can_read_price: boolean; auth_can_read_price: boolean }>(
        section1Queries[1],
      );
      expect(hasPrivResult.rows[0]).toEqual({
        anon_can_read_price: false,
        auth_can_read_price: false,
      });

      // 2. Seed leak & non-leak scenarios: column-level view grant, transitive alias views/matviews,
      //    RPC wrappers, views/matviews depending on sensitive routines (and transitive descendants), plus negative control
      await db.exec(`
        CREATE SCHEMA private_analytics;
        REVOKE ALL ON SCHEMA private_analytics FROM PUBLIC, anon, authenticated;

        CREATE VIEW public.services_public_ok AS
          SELECT id, title FROM public.services;
        GRANT SELECT ON public.services_public_ok TO anon, authenticated;

        CREATE VIEW public.services_col_leak_v AS
          SELECT id, starting_price FROM public.services;
        REVOKE ALL ON public.services_col_leak_v FROM PUBLIC, anon, authenticated;
        GRANT SELECT (id, starting_price) ON public.services_col_leak_v TO anon;

        CREATE VIEW public.services_col_safe_v AS
          SELECT id, starting_price FROM public.services;
        REVOKE ALL ON public.services_col_safe_v FROM PUBLIC, anon, authenticated;
        GRANT SELECT (id) ON public.services_col_safe_v TO anon;

        CREATE VIEW private_analytics.catalog_base AS
          SELECT id, starting_price AS hidden_cost FROM public.services;

        CREATE VIEW public.catalog_chain_v AS
          SELECT id, hidden_cost FROM private_analytics.catalog_base;
        GRANT SELECT ON public.catalog_chain_v TO anon;

        CREATE MATERIALIZED VIEW public.catalog_chain_mv AS
          SELECT id, hidden_cost FROM public.catalog_chain_v;
        GRANT SELECT ON public.catalog_chain_mv TO authenticated;

        CREATE FUNCTION private_analytics.read_hidden_cost()
        RETURNS TABLE(id text, cost bigint)
        LANGUAGE sql
        AS $$ SELECT id, hidden_cost FROM private_analytics.catalog_base; $$;

        CREATE FUNCTION public.get_catalog_via_view()
        RETURNS TABLE(id text, cost bigint)
        LANGUAGE sql
        SECURITY DEFINER
        AS $$ SELECT id, hidden_cost FROM private_analytics.catalog_base; $$;

        CREATE FUNCTION public.get_catalog_via_rpc()
        RETURNS TABLE(id text, cost bigint)
        LANGUAGE sql
        SECURITY DEFINER
        AS $$ SELECT id, cost FROM private_analytics.read_hidden_cost(); $$;

        CREATE FUNCTION public.admin_only_services_fn()
        RETURNS bigint
        LANGUAGE sql
        SECURITY DEFINER
        AS $$ SELECT max(starting_price) FROM public.services; $$;
        REVOKE ALL ON FUNCTION public.admin_only_services_fn() FROM PUBLIC, anon, authenticated;
        GRANT EXECUTE ON FUNCTION public.admin_only_services_fn() TO service_role;

        CREATE FUNCTION public.ping_public()
        RETURNS text
        LANGUAGE sql
        AS $$ SELECT 'ok'::text; $$;

        CREATE VIEW public.services_via_rpc_v AS
          SELECT id, cost FROM public.get_catalog_via_rpc();
        GRANT SELECT ON public.services_via_rpc_v TO anon;

        CREATE VIEW public.services_via_admin_fn_v AS
          SELECT public.admin_only_services_fn() AS max_price;
        GRANT SELECT ON public.services_via_admin_fn_v TO anon;

        CREATE VIEW public.services_via_rpc_chain_v AS
          SELECT id, cost FROM public.services_via_rpc_v;
        GRANT SELECT ON public.services_via_rpc_chain_v TO anon;

        CREATE MATERIALIZED VIEW public.services_via_rpc_chain_mv AS
          SELECT id, cost FROM public.services_via_rpc_chain_v;
        GRANT SELECT ON public.services_via_rpc_chain_mv TO authenticated;

        CREATE VIEW public.ping_public_v AS
          SELECT public.ping_public() AS status;
        GRANT SELECT ON public.ping_public_v TO anon;
      `);

      const viewResult = await db.query<{
        schema_name: string;
        object_name: string;
        relkind: string;
        touches_starting_price_col: boolean;
        touches_sensitive_routine: boolean;
        anon_can_select_starting_price: boolean;
        auth_can_select_starting_price: boolean;
        anon_readable_columns: string;
        auth_readable_columns: string;
      }>(section3Queries[0]);

      const viewByName = new Map(
        viewResult.rows.map((row) => [`${row.schema_name}.${row.object_name}`, row]),
      );

      // Column-level SELECT (id, starting_price) leak must be reported as true even without table-level SELECT
      expect(viewByName.get('public.services_col_leak_v')).toMatchObject({
        anon_can_select_starting_price: true,
        auth_can_select_starting_price: false,
      });

      // Column-level SELECT (id) only must report false for starting_price
      expect(viewByName.get('public.services_col_safe_v')).toMatchObject({
        anon_can_select_starting_price: false,
        auth_can_select_starting_price: false,
        anon_readable_columns: 'id',
      });

      // Safe view without starting_price column and without sensitive routine dependency
      expect(viewByName.get('public.services_public_ok')).toMatchObject({
        touches_starting_price_col: false,
        touches_sensitive_routine: false,
        anon_can_select_starting_price: false,
        auth_can_select_starting_price: false,
      });

      // Transitive view & materialized view (neither contains 'services' in its own definition)
      expect(viewByName.get('private_analytics.catalog_base')).toMatchObject({
        touches_starting_price_col: true,
      });
      expect(viewByName.get('public.catalog_chain_v')).toMatchObject({
        relkind: 'v',
        touches_starting_price_col: true,
        anon_readable_columns: expect.stringContaining('hidden_cost'),
      });
      expect(viewByName.get('public.catalog_chain_mv')).toMatchObject({
        relkind: 'm',
        touches_starting_price_col: true,
        auth_readable_columns: expect.stringContaining('hidden_cost'),
      });

      // Views/materialized views depending on sensitive routines (pg_depend -> pg_proc) and their transitive descendants
      expect(viewByName.get('public.services_via_rpc_v')).toMatchObject({
        relkind: 'v',
        touches_sensitive_routine: true,
        anon_readable_columns: expect.stringContaining('cost'),
      });
      expect(viewByName.get('public.services_via_admin_fn_v')).toMatchObject({
        relkind: 'v',
        touches_sensitive_routine: true,
        anon_readable_columns: expect.stringContaining('max_price'),
      });
      expect(viewByName.get('public.services_via_rpc_chain_v')).toMatchObject({
        relkind: 'v',
        touches_sensitive_routine: true,
        anon_readable_columns: expect.stringContaining('cost'),
      });
      expect(viewByName.get('public.services_via_rpc_chain_mv')).toMatchObject({
        relkind: 'm',
        touches_sensitive_routine: true,
        auth_readable_columns: expect.stringContaining('cost'),
      });

      // Negative control: view calling non-sensitive ping_public() must not be flagged
      expect(viewByName.get('public.ping_public_v')).toBeUndefined();

      const rpcResult = await db.query<{
        schema_name: string;
        object_name: string;
        anon_can_execute: boolean;
        auth_can_execute: boolean;
        touches_services_chain: boolean;
      }>(section3Queries[1]);

      const rpcByName = new Map(
        rpcResult.rows.map((row) => [`${row.schema_name}.${row.object_name}`, row]),
      );

      expect(rpcByName.get('public.get_catalog_via_view')).toMatchObject({
        anon_can_execute: true,
        auth_can_execute: true,
        touches_services_chain: true,
      });
      expect(rpcByName.get('public.get_catalog_via_rpc')).toMatchObject({
        anon_can_execute: true,
        auth_can_execute: true,
        touches_services_chain: true,
      });
      expect(rpcByName.get('public.admin_only_services_fn')).toMatchObject({
        anon_can_execute: false,
        auth_can_execute: false,
        touches_services_chain: true,
      });
      expect(rpcByName.get('public.ping_public')).toMatchObject({
        anon_can_execute: true,
        auth_can_execute: true,
        touches_services_chain: false,
      });
    } finally {
      await db.close();
    }
  }, 15000);

  it('removes CREATE POLICY "Admin All Services" FOR ALL TO authenticated from schema.sql and setup-supabase/page.tsx', () => {
    for (const content of [schemaSql, setupPage]) {
      expect(content).toContain('DROP POLICY IF EXISTS "Admin All Services" ON public.services;');
      expect(content).not.toContain('CREATE POLICY "Admin All Services"');
    }
  });
});
