import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { BRAND_APPLE_TOUCH_ICON, BRAND_ICON_32, BRAND_LOGO_LIGHT, resolveLogoSrc } from './brand-assets';

const publicFile = (url: string) => join(process.cwd(), 'public', url);

describe('lightweight brand assets', () => {
  it.each([
    [BRAND_LOGO_LIGHT, 10 * 1024],
    [BRAND_ICON_32, 10 * 1024],
    [BRAND_APPLE_TOUCH_ICON, 20 * 1024],
  ])('%s exists and stays small', (url, maxBytes) => {
    expect(statSync(publicFile(url)).size).toBeLessThanOrEqual(maxBytes);
  });

  it('keeps 2x the displayed logo size (40 px tall) and exact icon sizes', async () => {
    const logo = await sharp(publicFile(BRAND_LOGO_LIGHT)).metadata();
    expect(logo.height).toBeGreaterThanOrEqual(80);
    expect(logo.height).toBeLessThanOrEqual(120);
    expect(await sharp(publicFile(BRAND_ICON_32)).metadata()).toMatchObject({ width: 32, height: 32 });
    expect(await sharp(publicFile(BRAND_APPLE_TOUCH_ICON)).metadata()).toMatchObject({ width: 180, height: 180 });
  });

  it('keeps favicon.ico small', () => {
    expect(statSync(join(process.cwd(), 'src/app/favicon.ico')).size).toBeLessThanOrEqual(10 * 1024);
  });

  it('does not ship a second, 300 KB app/icon.png favicon next to the metadata icons', () => {
    expect(existsSync(join(process.cwd(), 'src/app/icon.png'))).toBe(false);
  });

  it('keeps the old /icon.png URL working via a permanent redirect to the same master image', async () => {
    const { default: nextConfig } = await import('../../next.config');
    const redirects = (await nextConfig.redirects?.()) ?? [];
    expect(redirects).toContainEqual({ source: '/icon.png', destination: '/brand/satukelas-logo.png', permanent: true });
    expect(existsSync(publicFile('/brand/satukelas-logo.png'))).toBe(true);
  });
});

describe('resolveLogoSrc', () => {
  it.each(['', '  ', undefined, null, '/brand/satukelas-logo-tight.png'])('uses the lightweight default for %s', (value) => {
    expect(resolveLogoSrc(value)).toBe(BRAND_LOGO_LIGHT);
  });

  it('keeps a custom logo chosen in the CMS', () => {
    expect(resolveLogoSrc('https://cdn.example.com/logo-baru.png')).toBe('https://cdn.example.com/logo-baru.png');
    expect(resolveLogoSrc('/brand/satukelas-symbol.png')).toBe('/brand/satukelas-symbol.png');
  });
});
