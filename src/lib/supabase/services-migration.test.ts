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
    expect(migrationSql).toMatch(/pg_views|information_schema\.views/i);
    expect(migrationSql).toMatch(/pg_proc|information_schema\.routines/i);
  });

  it('removes CREATE POLICY "Admin All Services" FOR ALL TO authenticated from schema.sql and setup-supabase/page.tsx', () => {
    for (const content of [schemaSql, setupPage]) {
      expect(content).toContain('DROP POLICY IF EXISTS "Admin All Services" ON public.services;');
      expect(content).not.toContain('CREATE POLICY "Admin All Services"');
    }
  });
});
