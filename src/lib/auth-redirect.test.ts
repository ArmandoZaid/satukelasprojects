import { describe, expect, it } from 'vitest';
import { getSafeAdminRedirect, getSafeYearbookRedirect } from './auth-redirect';

describe('getSafeAdminRedirect', () => {
  it('keeps an internal admin destination', () => {
    expect(getSafeAdminRedirect('/admin/articles?status=draft')).toBe('/admin/articles?status=draft');
  });

  it.each([
    'https://malicious.example/admin',
    '//malicious.example/admin',
    '/portfolio',
    '/admin/login',
    '',
    null,
  ])('falls back for unsafe destination %s', (destination) => {
    expect(getSafeAdminRedirect(destination)).toBe('/admin');
  });
});

describe('getSafeYearbookRedirect', () => {
  it('keeps an internal yearbook destination', () => {
    expect(getSafeYearbookRedirect('/yearbooks/ruang-bertumbuh-2026')).toBe('/yearbooks/ruang-bertumbuh-2026');
  });

  it.each([
    'https://malicious.example/yearbooks',
    '//malicious.example/yearbooks',
    '/admin',
    '/yearbooks/login',
    '',
    null,
  ])('falls back for unsafe destination %s', (destination) => {
    expect(getSafeYearbookRedirect(destination)).toBe('/yearbooks');
  });
});
