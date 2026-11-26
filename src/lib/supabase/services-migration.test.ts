import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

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

  it('includes staging verification queries for effective anon/authenticated privileges, select=*, and views/RPCs', () => {
    expect(migrationSql).toMatch(/role_column_grants|has_column_privilege/i);
    expect(migrationSql).toMatch(/select=\*/i);
    expect(migrationSql).toMatch(/relkind\s+IN\s*\(\s*'v'\s*,\s*'m'\s*\)/i);
    expect(migrationSql).toMatch(/prokind\s+IN\s*\(\s*'f'\s*,\s*'p'\s*\)/i);
    expect(migrationSql).toMatch(/CASE[\s\S]*prokind[\s\S]*pg_get_functiondef/i);
    expect(migrationSql).toMatch(/has_table_privilege/i);
    expect(migrationSql).toMatch(/has_function_privilege/i);
    expect(migrationSql).toMatch(/has_schema_privilege/i);

    const stagingInventorySection = migrationSql.split('-- 3.')[1] ?? '';
    expect(stagingInventorySection).not.toMatch(/schemaname\s*=\s*'public'|nspname\s*=\s*'public'/i);
  });

  it('removes CREATE POLICY "Admin All Services" FOR ALL TO authenticated from schema.sql and setup-supabase/page.tsx', () => {
    for (const content of [schemaSql, setupPage]) {
      expect(content).toContain('DROP POLICY IF EXISTS "Admin All Services" ON public.services;');
      expect(content).not.toContain('CREATE POLICY "Admin All Services"');
    }
  });
});
