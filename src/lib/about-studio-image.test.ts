import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ABOUT_IMAGE_ALT_MAX_LENGTH,
  DEFAULT_ABOUT_STUDIO_IMAGE,
  resolveAboutStudioImage,
  safeAboutImageUrl,
  validateAboutImageInput,
} from './about-studio-image';

const UUID = '0f8fad5b-d9cb-469f-a165-70867728950e';
const R2 = 'https://media.satukelas.test';
const SUPABASE = 'https://abcd.supabase.co';
const BUCKET = `${SUPABASE}/storage/v1/object/public/satukelas-media`;

function stubMediaEnv() {
  vi.stubEnv('R2_PUBLIC_BASE_URL', R2);
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', SUPABASE);
}

afterEach(() => vi.unstubAllEnvs());

describe('safeAboutImageUrl accepts only exact upload outputs', () => {
  it.each([
    '/images/about-studio.jpg',
    '/uploads/1700000000000-abc123-foto-kelas.jpg',
    `/uploads/r2/media/${UUID}.webp`,
    `${R2}/media/${UUID}.jpg`,
    `${BUCKET}/1700000000000-abc123-foto.png`,
  ])('accepts %s', (url) => {
    stubMediaEnv();
    expect(safeAboutImageUrl(url)).toBe(url);
  });

  it.each([
    // aset bawaan lain / path internal lain
    '/images/other.jpg',
    '/images/about-studio.jpg?',
    '/api/admin/upload',
    '/uploads/sub/foto.jpg',
    '/uploads/r2/ar/x.jpg',
    '/uploads/foto.svg',
    '/uploads/foto',
    '/uploads/foto.jpg.png',
    '/uploads/.jpg',
    // query/fragment kosong maupun berisi
    '/uploads/foto.jpg?',
    '/uploads/foto.jpg#',
    '/uploads/foto.jpg?x=1',
    `${R2}/media/${UUID}.jpg?`,
    `${R2}/media/${UUID}.jpg#`,
    `${BUCKET}/foto.jpg?`,
    `${BUCKET}/foto.jpg#`,
    `${R2}/?`,
    `${R2}/#`,
    // encoding (berlapis) dan traversal
    '/uploads/%2e%2e/secret.jpg',
    '/uploads/%252e%252e/secret.jpg',
    '/uploads/foto%2Ejpg',
    '/uploads/../api/x.jpg',
    '/uploads/./x.jpg',
    '/uploads\\evil.jpg',
    `${R2}/media/%2e%2e/x.jpg`,
    `${R2}/media/../x.jpg`,
    `${BUCKET}/%252e%252e/x.jpg`,
    `${BUCKET}/../other/x.jpg`,
    // origin/prefix lain
    `${R2}/ar/${UUID}.jpg`,
    `${R2}/x.jpg`,
    `${R2}/media/sub/x.jpg`,
    `https://MEDIA.satukelas.test/media/${UUID}.jpg`,
    `https://media.satukelas.test:8443/media/${UUID}.jpg`,
    `https://media.satukelas.test./media/${UUID}.jpg`,
    `http://media.satukelas.test/media/${UUID}.jpg`,
    'https://evil.supabase.co/storage/v1/object/public/satukelas-media/foto.jpg',
    `${SUPABASE}/storage/v1/object/public/other-bucket/foto.jpg`,
    `${SUPABASE}/storage/v1/object/sign/satukelas-media/foto.jpg`,
    `${SUPABASE}/auth/v1/user`,
    'https://user:pass@abcd.supabase.co/storage/v1/object/public/satukelas-media/foto.jpg',
    '//evil.example.com/uploads/x.jpg',
    'https://evil.example.com/foto.jpg',
    'javascript:alert(1)',
    'data:image/png;base64,AAAA',
    '',
    42,
    null,
  ])('rejects %j', (url) => {
    stubMediaEnv();
    expect(safeAboutImageUrl(url)).toBe('');
  });

  it('rejects remote media when the env origin is not configured', () => {
    expect(safeAboutImageUrl(`${R2}/media/${UUID}.jpg`)).toBe('');
    expect(safeAboutImageUrl(`${BUCKET}/foto.jpg`)).toBe('');
  });

  it('rejects R2 media when R2_PUBLIC_BASE_URL is the private API endpoint', () => {
    vi.stubEnv('R2_PUBLIC_BASE_URL', 'https://abc.r2.cloudflarestorage.com');
    expect(safeAboutImageUrl(`https://abc.r2.cloudflarestorage.com/media/${UUID}.jpg`)).toBe('');
  });

  it('rejects a Supabase project that next/image does not allow', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://db.example.com');
    expect(safeAboutImageUrl('https://db.example.com/storage/v1/object/public/satukelas-media/foto.jpg')).toBe('');
  });

  it('every accepted remote URL is also allowed by next/image', async () => {
    stubMediaEnv();
    const { getRemoteImagePatterns, isAllowedRemoteImageUrl } = await import('./next-image-config');
    for (const url of [`${R2}/media/${UUID}.jpg`, `${BUCKET}/foto.jpg`]) {
      expect(safeAboutImageUrl(url)).toBe(url);
      expect(isAllowedRemoteImageUrl(new URL(url), getRemoteImagePatterns(R2))).toBe(true);
    }
  });
});

describe('validateAboutImageInput', () => {
  it('normalizes valid values and allows clearing to defaults', () => {
    expect(validateAboutImageInput({ about_image_url: ' /uploads/a.jpg ', about_image_alt: ' Kru memotret ' }))
      .toEqual({ ok: true, value: { about_image_url: '/uploads/a.jpg', about_image_alt: 'Kru memotret' } });
    expect(validateAboutImageInput({ about_image_url: '', about_image_alt: '' }))
      .toEqual({ ok: true, value: { about_image_url: '', about_image_alt: '' } });
    expect(validateAboutImageInput({})).toEqual({ ok: true, value: {} });
  });

  it.each([
    [{ about_image_url: 'javascript:alert(1)', about_image_alt: 'x' }],
    [{ about_image_url: 'https://evil.example.com/x.jpg', about_image_alt: 'x' }],
    [{ about_image_url: '/uploads/a.jpg?', about_image_alt: 'x' }],
    [{ about_image_url: 5 }],
    [{ about_image_url: '/uploads/a.jpg', about_image_alt: 'x'.repeat(ABOUT_IMAGE_ALT_MAX_LENGTH + 1) }],
    [{ about_image_alt: 7 }],
  ])('rejects %j', (input) => {
    expect(validateAboutImageInput(input).ok).toBe(false);
  });
});

describe('resolveAboutStudioImage', () => {
  it('uses stored values when valid', () => {
    expect(resolveAboutStudioImage({ about_image_url: '/uploads/a.jpg', about_image_alt: 'Kru memotret' }))
      .toEqual({ src: '/uploads/a.jpg', alt: 'Kru memotret' });
  });

  it.each([
    [{}],
    [null],
    [{ about_image_url: '', about_image_alt: '' }],
    [{ about_image_url: 'javascript:alert(1)', about_image_alt: 'Jahat' }],
    [{ about_image_url: 'https://evil.example.com/x.jpg', about_image_alt: 'Asing' }],
    [{ about_image_url: '/uploads/a.jpg#', about_image_alt: 'Fragmen' }],
  ])('falls back to the bundled studio photo for %j', (content) => {
    expect(resolveAboutStudioImage(content)).toEqual(DEFAULT_ABOUT_STUDIO_IMAGE);
  });

  it('uses the default alt when a valid image has no alt', () => {
    expect(resolveAboutStudioImage({ about_image_url: '/uploads/a.jpg', about_image_alt: '' }))
      .toEqual({ src: '/uploads/a.jpg', alt: DEFAULT_ABOUT_STUDIO_IMAGE.alt });
  });

  it('exposes the agreed default asset and alt', () => {
    expect(DEFAULT_ABOUT_STUDIO_IMAGE).toEqual({
      src: '/images/about-studio.jpg',
      alt: 'Dua kru Satukelas Projects mengarahkan siswa saat sesi pemotretan di sekolah',
    });
  });
});

describe('aboutImageMergeError', () => {
  it('requires alt on the merged row, not only on the payload', async () => {
    const { aboutImageMergeError } = await import('./about-studio-image');
    expect(aboutImageMergeError({ about_image_url: '/uploads/a.jpg', about_image_alt: '' })).toMatch(/alt/i);
    expect(aboutImageMergeError({ about_image_url: '/uploads/a.jpg', about_image_alt: 'A' })).toBeNull();
    expect(aboutImageMergeError({ about_image_url: '', about_image_alt: '' })).toBeNull();
    expect(aboutImageMergeError({})).toBeNull();
  });
});
