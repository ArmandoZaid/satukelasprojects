import type { SiteSettings } from '@/types';

/** Kontak resmi Satukelas Projects (dipakai sebagai default non-CMS). */
export const OFFICIAL_CONTACT = {
  whatsapp_number: '628999891745',
  whatsapp_display: '+62 899-9891-745',
  address: 'Jl. Sukosemolo XII No.C-20, Semolowaru, Kec. Sukolilo, Surabaya, Jawa Timur 60119',
  city: 'Surabaya',
} as const;

/**
 * Nilai contoh lama (seed `schema.sql`/mock). Bisa masih tersimpan di CMS,
 * jadi diperlakukan sama dengan kosong dan tidak pernah tampil di publik.
 */
const PLACEHOLDER_WHATSAPP = new Set(['6281234567890']);

/**
 * Alamat contoh seed lama beserta varian yang pernah tersimpan di CMS
 * ("Jl. Ahmad Yani No. 88", "…, Wonokromo", typo "…, Wonokromooo",
 * opsional "…, Surabaya"). Sengaja dicocokkan utuh dari awal sampai akhir:
 * nomor lain (8, 88A, 188) atau distrik lain (Gayungan) tetap dianggap nyata.
 */
const PLACEHOLDER_ADDRESS_PATTERN =
  /^(?:jl|jalan)\.?\s*ahmad\s+yani\s+(?:no|nomor)\.?\s*88(?:\s*,\s*wonokrom+o+)?(?:\s*,\s*surabaya)?\s*[.,]?$/i;

/** Digit `62…` dari teks nomor apa pun (`0…`/`8…`/`+62…`), tanpa validasi. */
function toIndonesianDigits(raw?: string | null): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

/** Nomor WhatsApp Indonesia dalam format `62…` (hanya digit), atau null bila kosong/tidak valid/contoh. */
export function normalizeWhatsappNumber(raw?: string | null): string | null {
  const digits = toIndonesianDigits(raw);
  if (!/^628\d{7,11}$/.test(digits) || PLACEHOLDER_WHATSAPP.has(digits)) return null;
  return digits;
}

/** Teks tampilan nomor contoh dalam format apa pun ("0812-3456-7890", "+62 812 3456 7890", …). */
function isPlaceholderWhatsappDisplay(display: string): boolean {
  return PLACEHOLDER_WHATSAPP.has(toIndonesianDigits(display));
}

/** `628999891745` -> `+62 899-9891-745`. */
export function formatWhatsappDisplay(number: string): string {
  const local = number.replace(/^62/, '');
  return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
}

export function buildWhatsappUrl(raw?: string | null, text?: string): string | null {
  const number = normalizeWhatsappNumber(raw);
  if (!number) return null;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function buildTelUrl(raw?: string | null): string | null {
  const number = normalizeWhatsappNumber(raw);
  return number ? `tel:+${number}` : null;
}

/** Atribut tautan CTA: WhatsApp di tab baru, atau halaman kontak bila nomor belum valid. */
export function whatsappLinkProps(url: string | null): { href: string; target?: '_blank'; rel?: string } {
  return url ? { href: url, target: '_blank', rel: 'noopener noreferrer' } : { href: '/contact' };
}

/** Label CTA saat nomor WhatsApp belum valid dan tautan jatuh ke `/contact`. */
export const CONTACT_CTA_FALLBACK_LABEL = 'Hubungi lewat formulir kontak';

/**
 * Label pasangan `whatsappLinkProps`: copy WhatsApp hanya bila tautannya
 * benar-benar ke WhatsApp. Menerima URL WhatsApp atau hasil `whatsappLinkProps`.
 */
export function contactCtaLabel(
  link: string | null | { href: string },
  whatsappLabel: string,
  fallbackLabel: string = CONTACT_CTA_FALLBACK_LABEL,
): string {
  const href = typeof link === 'string' ? link : link?.href;
  return href && href !== '/contact' ? whatsappLabel : fallbackLabel;
}

export function isPlaceholderAddress(address?: string | null): boolean {
  return PLACEHOLDER_ADDRESS_PATTERN.test((address ?? '').trim());
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Satu baris alamat publik: alamat jalan + bagian kota yang belum tertulis di
 * alamat itu, sehingga "Surabaya" tidak muncul dua kali.
 */
export function formatPublicAddress(address?: string | null, city?: string | null): string | null {
  const street = isPlaceholderAddress(address) ? '' : (address ?? '').trim();
  const cityParts = (city ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && !new RegExp(`\\b${escapeRegExp(part)}\\b`, 'i').test(street));
  const line = [street, ...cityParts].filter(Boolean).join(', ');
  return line || null;
}

export type PublicContact = {
  whatsappNumber: string | null;
  whatsappDisplay: string | null;
  whatsappUrl: (text?: string) => string | null;
  telUrl: string | null;
  addressLine: string | null;
};

export function resolvePublicContact(
  settings?: Partial<Pick<SiteSettings, 'whatsapp_number' | 'whatsapp_display' | 'address' | 'city'>> | null,
): PublicContact {
  const whatsappNumber = normalizeWhatsappNumber(settings?.whatsapp_number);
  const display = settings?.whatsapp_display?.trim();
  const whatsappDisplay = whatsappNumber
    ? display && !isPlaceholderWhatsappDisplay(display)
      ? display
      : formatWhatsappDisplay(whatsappNumber)
    : null;
  return {
    whatsappNumber,
    whatsappDisplay,
    whatsappUrl: (text?: string) => buildWhatsappUrl(whatsappNumber, text),
    telUrl: buildTelUrl(whatsappNumber),
    addressLine: formatPublicAddress(settings?.address, settings?.city),
  };
}

/**
 * Settings untuk jalur publik (layout, halaman, `SiteSettingsProvider`).
 * Seluruh objek ini ikut terserialisasi ke payload RSC di HTML, jadi nilai
 * contoh dikosongkan dan nomor dinormalkan di sini, di sumber server.
 */
export function toPublicSiteSettings(settings: SiteSettings): SiteSettings {
  const row = withoutSqlNulls(settings);
  const contact = resolvePublicContact(row);
  return {
    ...row,
    whatsapp_number: contact.whatsappNumber ?? '',
    whatsapp_display: contact.whatsappDisplay ?? '',
    address: isPlaceholderAddress(row.address) ? '' : row.address,
  };
}

/**
 * Kolom SQL `NULL` -> string kosong untuk kolom teks, atau dihapus untuk kolom
 * non-teks (opsional), agar komponen yang memanggil `.trim()` tidak error dan
 * `null` tidak ikut ke HTML/RSC. Dipakai juga oleh pembaca settings admin.
 */
export function withoutSqlNulls(settings: SiteSettings): SiteSettings {
  const row: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(settings ?? {})) {
    if (value !== null && value !== undefined) row[key] = value;
    else if (TEXT_SETTING_KEYS.has(key)) row[key] = '';
  }
  return row as unknown as SiteSettings;
}

const TEXT_SETTING_KEYS = new Set<string>([
  ...Object.keys(OFFICIAL_CONTACT),
  'site_name', 'tagline', 'description', 'whatsapp_display', 'instagram_handle', 'instagram_url', 'tiktok_handle',
  'tiktok_url', 'threads_handle', 'threads_url', 'email', 'hero_headline', 'hero_subheadline', 'logo_url',
  'logo_alt', 'favicon_url', 'seo_title', 'seo_description', 'seo_keywords', 'seo_canonical_url', 'seo_image',
]);
