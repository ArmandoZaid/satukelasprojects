import { describe, expect, it } from 'vitest';
import { getSafeAdminRedirect } from './auth-redirect';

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
