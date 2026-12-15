import { describe, expect, it } from 'vitest';
import { INITIAL_PORTFOLIO, INITIAL_SERVICES } from './data/mock-data';
import {
  buildAreaServed,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildCreativeWorkJsonLd,
  buildServiceJsonLd,
  serializeJsonLd,
} from './structured-data';
import type { Article, PortfolioItem, ServiceItem } from '@/types';

const SITE = 'https://yearbooksurabaya.com/';

describe('buildServiceJsonLd', () => {
  it('describes the service with provider reference and absolute URLs', () => {
    const service: ServiceItem = { ...INITIAL_SERVICES[0], slug: 'buku-ar', image_url: '/img/ar.jpg', starting_price: 150000 };
    const jsonLd = buildServiceJsonLd(service, SITE);
    expect(jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': 'https://yearbooksurabaya.com/services/buku-ar#service',
      name: service.title,
      url: 'https://yearbooksurabaya.com/services/buku-ar',
      image: 'https://yearbooksurabaya.com/img/ar.jpg',
      provider: { '@id': 'https://yearbooksurabaya.com/#organization' },
    });
  });

  it('never exposes starting_price (FR-21/FR-30)', () => {
    const jsonLd = buildServiceJsonLd({ ...INITIAL_SERVICES[0], starting_price: 987654321 }, SITE);
    const serialized = JSON.stringify(jsonLd);
    expect(jsonLd).not.toHaveProperty('offers');
    expect(serialized).not.toContain('987654321');
    expect(serialized).not.toMatch(/"(price|priceCurrency|offers|priceRange|lowPrice|highPrice)"/);
  });

  it('omits image when it is empty', () => {
    const jsonLd = buildServiceJsonLd({ ...INITIAL_SERVICES[0], image_url: '' }, SITE);
    expect(jsonLd).not.toHaveProperty('image');
  });
});

describe('areaServed', () => {
  it('derives the city and region from the settings city, defaulting to Surabaya', () => {
    expect(buildAreaServed('Surabaya, Jawa Timur, Indonesia')).toEqual([
      { '@type': 'City', name: 'Surabaya' },
      { '@type': 'AdministrativeArea', name: 'Jawa Timur' },
    ]);
    expect(buildAreaServed('Surabaya 60243')).toEqual([{ '@type': 'City', name: 'Surabaya' }]);
    expect(buildAreaServed(undefined)).toEqual([{ '@type': 'City', name: 'Surabaya' }]);
  });

  it('is attached to Service structured data', () => {
    expect(buildServiceJsonLd(INITIAL_SERVICES[0], SITE).areaServed).toEqual([{ '@type': 'City', name: 'Surabaya' }]);
    const areaServed = buildAreaServed('Surabaya, Jawa Timur');
    expect(buildServiceJsonLd(INITIAL_SERVICES[0], SITE, areaServed).areaServed).toEqual(areaServed);
  });
});

describe('buildFaqPageJsonLd', () => {
  it('maps questions and answers to FAQPage', () => {
    expect(buildFaqPageJsonLd([{ q: 'Berapa lama?', a: '2 bulan.' }], 'https://yearbooksurabaya.com/services/x')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': 'https://yearbooksurabaya.com/services/x#faq',
      mainEntity: [{ '@type': 'Question', name: 'Berapa lama?', acceptedAnswer: { '@type': 'Answer', text: '2 bulan.' } }],
    });
  });
});

describe('buildCreativeWorkJsonLd', () => {
  it('lists unique absolute images, school and year', () => {
    const item: PortfolioItem = {
      ...INITIAL_PORTFOLIO[0],
      slug: 'sman-5',
      year: 2025,
      school_name: 'SMAN 5 Surabaya',
      cover_image: '/cover.jpg',
      gallery_images: ['/cover.jpg', 'https://cdn.example.com/a.jpg'],
      video_url: '',
    };
    const jsonLd = buildCreativeWorkJsonLd(item, SITE);
    expect(jsonLd['@type']).toBe('CreativeWork');
    expect(jsonLd.url).toBe('https://yearbooksurabaya.com/portfolio/sman-5');
    expect(jsonLd.image).toEqual(['https://yearbooksurabaya.com/cover.jpg', 'https://cdn.example.com/a.jpg']);
    expect(jsonLd.dateCreated).toBe('2025');
    expect(jsonLd.sourceOrganization).toEqual({ '@type': 'EducationalOrganization', name: 'SMAN 5 Surabaya' });
    expect(jsonLd).not.toHaveProperty('video');
  });
});

describe('buildArticleJsonLd', () => {
  it('uses ISO dates and falls back to the published date for dateModified', () => {
    const article: Article = {
      id: 'a1', slug: 'tips', title: 'Tips Buku Tahunan', excerpt: 'Ringkasan', content: 'Isi', cover_image: '',
      status: 'published', published_at: '2026-01-02T03:04:05Z', created_at: '2026-01-01T00:00:00Z', updated_at: '',
    };
    const jsonLd = buildArticleJsonLd(article, SITE);
    expect(jsonLd).toMatchObject({
      '@type': 'Article',
      headline: article.title,
      url: 'https://yearbooksurabaya.com/articles/tips',
      datePublished: '2026-01-02T03:04:05.000Z',
      dateModified: '2026-01-02T03:04:05.000Z',
      publisher: { '@id': 'https://yearbooksurabaya.com/#organization' },
    });
    expect(jsonLd).not.toHaveProperty('image');
  });
});

describe('buildBreadcrumbJsonLd', () => {
  it('numbers items from 1 with absolute URLs', () => {
    const jsonLd = buildBreadcrumbJsonLd([
      { name: 'Beranda', path: '/' },
      { name: 'Layanan', path: '/services' },
    ], SITE);
    expect(jsonLd).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: 'https://yearbooksurabaya.com/' },
        { '@type': 'ListItem', position: 2, name: 'Layanan', item: 'https://yearbooksurabaya.com/services' },
      ],
    });
  });
});

describe('serializeJsonLd', () => {
  it('escapes < so CMS text cannot close the script tag', () => {
    const output = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(output).not.toContain('</script>');
    expect(JSON.parse(output).name).toBe('</script><script>alert(1)</script>');
  });
});
