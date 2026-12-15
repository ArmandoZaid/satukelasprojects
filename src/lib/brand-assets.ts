/**
 * Aset merek ringan untuk tampilan publik. File PNG besar di `/brand` tetap
 * disimpan sebagai master (admin, schema `logo`), tetapi tidak dimuat di
 * setiap halaman.
 */
export const BRAND_LOGO_MASTER = '/brand/satukelas-logo-tight.png';
export const BRAND_FAVICON_MASTER = '/brand/satukelas-logo.png';

/** Logo header/footer: 165x96 WebP (2x tinggi tampil 40 px). */
export const BRAND_LOGO_LIGHT = '/brand/satukelas-logo-tight.webp';
export const BRAND_ICON_32 = '/brand/satukelas-icon-32.png';
export const BRAND_APPLE_TOUCH_ICON = '/brand/apple-touch-icon-180.png';

/**
 * Sumber logo publik. Logo kustom dari CMS dipakai apa adanya; kosong atau
 * master bawaan diganti versi ringan.
 */
export function resolveLogoSrc(logoUrl?: string | null): string {
  const value = logoUrl?.trim();
  return !value || value === BRAND_LOGO_MASTER ? BRAND_LOGO_LIGHT : value;
}
