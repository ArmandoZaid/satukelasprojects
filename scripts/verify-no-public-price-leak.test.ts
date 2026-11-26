import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_SERVICE_STARTING_PRICE, SERVICE_SEED_PRICES } from '../src/lib/data/services-seed';
import { DEFAULT_SEED_PRICES, verifyNoPublicPriceLeak } from './verify-no-public-price-leak.mjs';

function writeFixtureFile(rootDir: string, relPath: string, content: string) {
  const fullPath = join(rootDir, relPath);
  mkdirSync(join(fullPath, '..'), { recursive: true });
  writeFileSync(fullPath, content, 'utf8');
}

describe('verify-no-public-price-leak build scanner', () => {
  const tempDirs: string[] = [];

  function createTempBuildDir() {
    const dir = mkdtempSync(join(tmpdir(), 'price-leak-fixture-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()!;
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('keeps DEFAULT_SEED_PRICES aligned with services-seed.ts', () => {
    const expected = new Set([
      DEFAULT_SERVICE_STARTING_PRICE,
      ...Object.values(SERVICE_SEED_PRICES),
    ]);
    expect(new Set(DEFAULT_SEED_PRICES)).toEqual(expected);
  });

  it('passes on a clean build fixture where starting_price only exists in admin-only chunks with non-seed price', () => {
    const rootDir = createTempBuildDir();

    writeFixtureFile(
      rootDir,
      '.next/build-manifest.json',
      JSON.stringify({
        polyfillFiles: ['static/chunks/polyfills.js'],
        rootMainFiles: ['static/chunks/main-app.js'],
        lowPriorityFiles: [],
        pages: {},
      }),
    );
    writeFixtureFile(
      rootDir,
      '.next/server/app/contact.html',
      '<html><script src="/_next/static/chunks/public-contact.js"></script><body>Hubungi kami</body></html>',
    );
    writeFixtureFile(
      rootDir,
      '.next/server/app/contact/page_client-reference-manifest.js',
      'globalThis.__RSC_MANIFEST["/contact/page"] = { clientModules: { x: { chunks: ["/_next/static/chunks/public-contact.js"] } } };',
    );
    writeFixtureFile(
      rootDir,
      '.next/server/app/admin/(protected)/services/page_client-reference-manifest.js',
      'globalThis.__RSC_MANIFEST["/admin/(protected)/services/page"] = { clientModules: { x: { chunks: ["/_next/static/chunks/admin-services.js"] } } };',
    );

    writeFixtureFile(rootDir, '.next/static/chunks/polyfills.js', 'console.log("polyfill");');
    writeFixtureFile(rootDir, '.next/static/chunks/main-app.js', 'console.log("main-app");');
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/public-contact.js',
      'Promise.all(["static/chunks/lazy-public.js"].map(loadChunk));',
    );
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/lazy-public.js',
      'export const catalog = [{ id: "srv-1", title: "Yearbook AR" }];',
    );
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/admin-services.js',
      'Promise.all(["static/chunks/admin-lazy.js"].map(loadChunk)); export const adminRow = { starting_price: 999999 };',
    );
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/admin-lazy.js',
      'export const adminEditor = { starting_price: 888888 };',
    );

    const result = verifyNoPublicPriceLeak({ rootDir });
    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it('fails when non-seed starting_price leaks inside a lazy chunk only imported by a public chunk', () => {
    const rootDir = createTempBuildDir();

    writeFixtureFile(
      rootDir,
      '.next/build-manifest.json',
      JSON.stringify({
        polyfillFiles: [],
        rootMainFiles: ['static/chunks/main-app.js'],
        lowPriorityFiles: [],
        pages: {},
      }),
    );
    writeFixtureFile(
      rootDir,
      '.next/server/app/services.html',
      '<html><script src="/_next/static/chunks/public-services.js"></script></html>',
    );
    writeFixtureFile(
      rootDir,
      '.next/server/app/services/page_client-reference-manifest.js',
      'globalThis.__RSC_MANIFEST["/services/page"] = { clientModules: { x: { chunks: ["/_next/static/chunks/public-services.js"] } } };',
    );
    writeFixtureFile(rootDir, '.next/static/chunks/main-app.js', 'console.log("main");');
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/public-services.js',
      'const loadLazy = () => Promise.all(["static/chunks/lazy-only-public.js"].map(e.l));',
    );
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/lazy-only-public.js',
      'export const leaked = { id: "srv-custom", starting_price: 999999 };',
    );

    const result = verifyNoPublicPriceLeak({ rootDir });
    expect(result.ok).toBe(false);
    expect(result.violations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'public-static-chunk',
          file: expect.stringContaining('lazy-only-public.js'),
          hits: expect.arrayContaining(['starting_price']),
        }),
      ]),
    );
  });

  it('fails when a seed price appears in scientific notation or underscore numeric separators', () => {
    const rootDir = createTempBuildDir();

    writeFixtureFile(
      rootDir,
      '.next/server/app/contact.html',
      '<html><script src="/_next/static/chunks/public-contact.js"></script></html>',
    );
    writeFixtureFile(
      rootDir,
      '.next/static/chunks/public-contact.js',
      'const a = 1.5e5; const b = 2.5e6; const c = 7_500_000;',
    );

    const defaultResult = verifyNoPublicPriceLeak({ rootDir });
    expect(defaultResult.ok).toBe(false);
    expect(defaultResult.violations[0].hits).toEqual(
      expect.arrayContaining(['150000', '2500000', '7500000']),
    );

    // Also verify semantic equality for arbitrary seed prices like 1500000 == 1.5e6 == 1_500_000
    const sciDir = createTempBuildDir();
    writeFixtureFile(
      sciDir,
      '.next/server/app/contact.html',
      '<html><script src="/_next/static/chunks/public-contact.js"></script></html>',
    );
    writeFixtureFile(
      sciDir,
      '.next/static/chunks/public-contact.js',
      'export const x = 1.5e6;',
    );

    const sciResult = verifyNoPublicPriceLeak({ rootDir: sciDir, seedPrices: [1500000] });
    expect(sciResult.ok).toBe(false);
    expect(sciResult.violations[0].hits).toContain('1500000');

    const sepDir = createTempBuildDir();
    writeFixtureFile(
      sepDir,
      '.next/server/app/contact.html',
      '<html><script src="/_next/static/chunks/public-contact.js"></script></html>',
    );
    writeFixtureFile(
      sepDir,
      '.next/static/chunks/public-contact.js',
      'export const x = 1_500_000;',
    );

    const sepResult = verifyNoPublicPriceLeak({ rootDir: sepDir, seedPrices: [1500000] });
    expect(sepResult.ok).toBe(false);
    expect(sepResult.violations[0].hits).toContain('1500000');
  });
});
