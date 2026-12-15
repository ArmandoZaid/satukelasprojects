import { describe, expect, it } from 'vitest';
import { INITIAL_SETTINGS } from '@/lib/data/mock-data';
import {
  OFFICIAL_CONTACT,
  buildTelUrl,
  buildWhatsappUrl,
  formatPublicAddress,
  CONTACT_CTA_FALLBACK_LABEL,
  contactCtaLabel,
  formatWhatsappDisplay,
  isPlaceholderAddress,
  normalizeWhatsappNumber,
  resolvePublicContact,
  whatsappLinkProps,
} from './public-contact';

describe('normalizeWhatsappNumber', () => {
  it.each([
    ['628999891745', '628999891745'],
    ['+62 899-9891-745', '628999891745'],
    ['0899 9891 745', '628999891745'],
    ['8999891745', '628999891745'],
    [' +62 (899) 9891-745 ', '628999891745'],
  ])('normalizes %s to %s', (raw, expected) => {
    expect(normalizeWhatsappNumber(raw)).toBe(expected);
  });

  it.each(['', '   ', undefined, null, 'abc', '12345', '62', '6281234567890', '+62 812-3456-7890', '0812-3456-7890'])(
    'rejects empty, invalid, or placeholder value %s',
    (raw) => {
      expect(normalizeWhatsappNumber(raw)).toBeNull();
    },
  );
});

describe('WhatsApp and tel links', () => {
  it('builds wa.me and tel: links only from a valid number', () => {
    expect(buildWhatsappUrl('+62 899-9891-745')).toBe('https://wa.me/628999891745');
    expect(buildWhatsappUrl('0899-9891-745', 'Halo kak')).toBe('https://wa.me/628999891745?text=Halo%20kak');
    expect(buildTelUrl('0899-9891-745')).toBe('tel:+628999891745');
    expect(buildWhatsappUrl('')).toBeNull();
    expect(buildWhatsappUrl('6281234567890')).toBeNull();
    expect(buildTelUrl(undefined)).toBeNull();
  });

  it('formats a display number in +62 xxx-xxxx-xxx groups', () => {
    expect(formatWhatsappDisplay('628999891745')).toBe(OFFICIAL_CONTACT.whatsapp_display);
  });

  it('opens WhatsApp in a new tab, otherwise falls back to the contact page', () => {
    expect(whatsappLinkProps('https://wa.me/628999891745')).toEqual({
      href: 'https://wa.me/628999891745',
      target: '_blank',
      rel: 'noopener noreferrer',
    });
    expect(whatsappLinkProps(null)).toEqual({ href: '/contact' });
  });
});

describe('formatPublicAddress', () => {
  it('does not repeat Surabaya when the address already includes the city', () => {
    expect(formatPublicAddress(OFFICIAL_CONTACT.address, 'Surabaya')).toBe(OFFICIAL_CONTACT.address);
    expect(formatPublicAddress(OFFICIAL_CONTACT.address, 'Surabaya, Jawa Timur, Indonesia')).toBe(
      `${OFFICIAL_CONTACT.address}, Indonesia`,
    );
  });

  it('appends the city when the street address does not mention it', () => {
    expect(formatPublicAddress('Jl. Raya Darmo 1', 'Surabaya, Jawa Timur')).toBe('Jl. Raya Darmo 1, Surabaya, Jawa Timur');
  });

  it('drops placeholder or empty addresses', () => {
    expect(formatPublicAddress('', '')).toBeNull();
    expect(formatPublicAddress('Jl. Ahmad Yani No. 88, Wonokromo', '')).toBeNull();
    expect(formatPublicAddress('Jl. Ahmad Yani No. 88, Wonokromo', 'Surabaya')).toBe('Surabaya');
  });
});

describe('isPlaceholderAddress', () => {
  it.each([
    'Jl. Ahmad Yani No. 88, Wonokromo',
    'Jl. Ahmad Yani No. 88, Wonokromooo',
    'Jl. Ahmad Yani No. 88',
    'Jl. Ahmad Yani No. 88.',
    '  jl ahmad yani no 88 ,  WONOKROMO ',
    'Jalan Ahmad Yani Nomor 88, Wonokromo',
    'Jl. Ahmad Yani No. 88, Wonokromo, Surabaya',
  ])('treats the seeded sample address variant %s as a placeholder', (address) => {
    expect(isPlaceholderAddress(address)).toBe(true);
    expect(formatPublicAddress(address, '')).toBeNull();
  });

  it.each([
    OFFICIAL_CONTACT.address,
    'Jl. Ahmad Yani No. 88A, Gayungan',
    'Jl. Ahmad Yani No. 188, Wonokromo',
    'Jl. Ahmad Yani No. 8, Wonokromo',
    'Jl. Ahmad Yani No. 88, Gayungan, Surabaya',
    'Jl. Ahmad Yani No. 12, Wonokromo',
    'Ruko Ahmad Yani No. 88, Wonokromo',
    'Jl. Raya Darmo No. 1, Wonokromo',
  ])('keeps a real address %s visible', (address) => {
    expect(isPlaceholderAddress(address)).toBe(false);
    expect(formatPublicAddress(address, '')).toBe(address);
  });

  it('handles SQL NULL without throwing', () => {
    expect(isPlaceholderAddress(null)).toBe(false);
    expect(formatPublicAddress(null, null)).toBeNull();
  });
});

describe('contactCtaLabel', () => {
  it('keeps the WhatsApp copy only when the CTA really opens WhatsApp', () => {
    expect(contactCtaLabel('https://wa.me/628999891745', 'Tanya via WhatsApp')).toBe('Tanya via WhatsApp');
    expect(contactCtaLabel(null, 'Tanya via WhatsApp')).toBe(CONTACT_CTA_FALLBACK_LABEL);
    expect(CONTACT_CTA_FALLBACK_LABEL).not.toMatch(/whatsapp/i);
  });
});

describe('resolvePublicContact', () => {
  it('uses the CMS display number when the number is valid', () => {
    const contact = resolvePublicContact({ whatsapp_number: '0899-9891-745', whatsapp_display: '0899 9891 745' });
    expect(contact.whatsappNumber).toBe('628999891745');
    expect(contact.whatsappDisplay).toBe('0899 9891 745');
    expect(contact.whatsappUrl('Halo')).toBe('https://wa.me/628999891745?text=Halo');
  });

  it('formats the display number when the CMS display is empty or a placeholder', () => {
    expect(resolvePublicContact({ whatsapp_number: '628999891745', whatsapp_display: '' }).whatsappDisplay).toBe('+62 899-9891-745');
    expect(resolvePublicContact({ whatsapp_number: '628999891745', whatsapp_display: '+62 812-3456-7890' }).whatsappDisplay).toBe(
      '+62 899-9891-745',
    );
  });

  it.each(['0812-3456-7890', '+62 812 3456 7890', '6281234567890', '+62-812-3456-7890', '812 3456 7890'])(
    'replaces the sample display %s with the formatted valid number',
    (display) => {
      const contact = resolvePublicContact({ whatsapp_number: '628999891745', whatsapp_display: display });
      expect(contact.whatsappDisplay).toBe('+62 899-9891-745');
    },
  );

  it('tolerates SQL NULL contact fields', () => {
    const nullRow = { whatsapp_number: null, whatsapp_display: null, address: null, city: null } as unknown as Parameters<
      typeof resolvePublicContact
    >[0];
    const contact = resolvePublicContact(nullRow);
    expect(contact).toMatchObject({ whatsappNumber: null, whatsappDisplay: null, telUrl: null, addressLine: null });
    const withNumber = resolvePublicContact({ ...nullRow, whatsapp_number: '628999891745' });
    expect(withNumber.whatsappDisplay).toBe('+62 899-9891-745');
  });

  it('returns no number, display, link, or address for empty settings', () => {
    for (const settings of [null, undefined, { whatsapp_number: '', whatsapp_display: '+62 812-3456-7890', address: '', city: '' }]) {
      const contact = resolvePublicContact(settings);
      expect(contact.whatsappNumber).toBeNull();
      expect(contact.whatsappDisplay).toBeNull();
      expect(contact.whatsappUrl('Halo')).toBeNull();
      expect(contact.telUrl).toBeNull();
      expect(contact.addressLine).toBeNull();
    }
  });
});

describe('default (non-CMS) settings', () => {
  it('ship the official Satukelas contact instead of placeholders', () => {
    expect(INITIAL_SETTINGS.whatsapp_number).toBe('628999891745');
    expect(INITIAL_SETTINGS.whatsapp_display).toBe('+62 899-9891-745');
    expect(INITIAL_SETTINGS.address).toBe('Jl. Sukosemolo XII No.C-20, Semolowaru, Kec. Sukolilo, Surabaya, Jawa Timur 60119');
    expect(INITIAL_SETTINGS.city).toBe('Surabaya');
    expect(OFFICIAL_CONTACT).toMatchObject({
      whatsapp_number: INITIAL_SETTINGS.whatsapp_number,
      address: INITIAL_SETTINGS.address,
      city: INITIAL_SETTINGS.city,
    });
  });
});
