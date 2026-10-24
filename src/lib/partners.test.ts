import { describe, expect, it } from 'vitest';
import { parsePartners } from './partners';
import { parseHomepageContent } from './homepage-content';

describe('curated public partners', () => {
  it('starts empty rather than turning demo schools or branding logos into partners', () => {
    expect(parseHomepageContent(null).partners).toEqual([]);
    expect(parseHomepageContent({ hero_title: 'Existing content' }).partners).toEqual([]);
  });

  it('normalizes names, drops incomplete rows and duplicate IDs, and preserves order', () => {
    expect(parsePartners([
      null, { id: 'a', name: '  Mitra Pilihan  ', description: '  Produksi  ' },
      { id: 'a', name: 'Duplicate' }, { id: 'b', name: ' ' },
      { id: 'c', name: 'Komunitas', logo_url: '/uploads/logo.png', website_url: 'https://example.org' },
    ])).toEqual([
      { id: 'a', name: 'Mitra Pilihan', description: 'Produksi', logo_url: '', website_url: '' },
      { id: 'c', name: 'Komunitas', description: '', logo_url: '/uploads/logo.png', website_url: 'https://example.org' },
    ]);
  });

  it('never publishes unsafe links, protocol-relative URLs or unapproved asset paths', () => {
    for (const unsafe of ['javascript:alert(1)', 'data:text/html,test', '//evil.test', '/api/yearbooks/private', 'https://user:pass@example.org']) {
      const [partner] = parsePartners([{ id: 'a', name: 'Partner', logo_url: unsafe, website_url: unsafe }]);
      expect(partner.logo_url).toBe('');
      expect(partner.website_url).toBe('');
    }
  });

  it('preserves explicit empty lists and safely handles non-arrays', () => {
    expect(parseHomepageContent({ partners: [] }).partners).toEqual([]);
    expect(parseHomepageContent({ partners: 'wrong' }).partners).toEqual([]);
    expect(parsePartners(undefined)).toEqual([]);
  });
});
