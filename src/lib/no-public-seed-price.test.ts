// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_SERVICES } from './data/mock-data';
import { resetToDemoData } from './data-service';

const SEED_PRICES = [250000, 7500000, 4500000, 5500000, 3500000, 500000, 2500000];

describe('public seed data & browser reset have no starting_price', () => {
  let storage: Map<string, string>;

  beforeEach(() => {
    storage = new Map();
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => storage.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
      removeItem: vi.fn((key: string) => {
        storage.delete(key);
      }),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('INITIAL_SERVICES in mock-data.ts contains no starting_price field or seed prices', () => {
    const serialized = JSON.stringify(INITIAL_SERVICES);
    expect(serialized).not.toContain('starting_price');
    for (const service of INITIAL_SERVICES) {
      expect(service).not.toHaveProperty('starting_price');
    }
    for (const price of SEED_PRICES) {
      expect(serialized).not.toContain(String(price));
    }
  });

  it('resetToDemoData writes price-free service catalog and clears legacy satukelas_articles', () => {
    storage.set('satukelas_articles', JSON.stringify([{ id: 'draft-1', status: 'draft' }]));
    resetToDemoData();
    const raw = storage.get('satukelas_services') ?? '';
    expect(raw).not.toBe('');
    expect(raw).not.toContain('starting_price');
    for (const price of SEED_PRICES) {
      expect(raw).not.toContain(String(price));
    }
    expect(storage.has('satukelas_articles')).toBe(false);
  });

  it('admin services client page does not hardcode default starting_price 150000', () => {
    const pageSource = readFileSync(
      join(process.cwd(), 'src/app/admin/(protected)/services/page.tsx'),
      'utf8',
    );
    expect(pageSource).not.toContain('150000');
  });
});
