import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
}));

vi.mock('next/server', () => ({
  after: mocks.after,
}));

import {
  buildArticleIndexNowUrls,
  buildIndexNowPayload,
  buildPortfolioIndexNowUrls,
  buildPublicPagesIndexNowUrls,
  buildServiceIndexNowUrls,
  getIndexNowKey,
  INDEXNOW_ENDPOINT,
  getIndexNowKeyLocation,
  INDEXNOW_MAX_URLS_PER_REQUEST,
  INDEXNOW_PRODUCTION_HOST,
  isIndexNowEnabled,
  isProductionIndexNowSiteConfigured,
  normalizeIndexNowUrls,
  notifyIndexNow,
  resetIndexNowDedupeCache,
  submitIndexNowUrls,
  buildPageSeoIndexNowUrls,
} from './indexnow';
import { STATIC_SEO_PAGES_BY_KEY } from './page-seo';

const TEST_KEY = 'a1b2c3d4e5f67890abcdef1234567890';
const ORIGINAL_KEY = process.env.INDEXNOW_KEY;
const ORIGINAL_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;
const ORIGINAL_NODE_ENV = process.env.NODE_ENV;

beforeEach(() => {
  vi.clearAllMocks();
  resetIndexNowDedupeCache();
  delete process.env.INDEXNOW_KEY;
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  if (ORIGINAL_KEY === undefined) delete process.env.INDEXNOW_KEY;
  else process.env.INDEXNOW_KEY = ORIGINAL_KEY;
  if (ORIGINAL_SITE_URL === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = ORIGINAL_SITE_URL;
  if (ORIGINAL_NODE_ENV !== undefined) {
    vi.stubEnv('NODE_ENV', ORIGINAL_NODE_ENV);
  }
});

describe('IndexNow key configuration and disabled behavior', () => {
  it('treats unset, empty, or malformed keys as safely disabled', () => {
    expect(getIndexNowKey(undefined)).toBeNull();
    expect(getIndexNowKey('')).toBeNull();
    expect(getIndexNowKey('   ')).toBeNull();
    expect(getIndexNowKey('short')).toBeNull();
    expect(getIndexNowKey('a'.repeat(129))).toBeNull();
    expect(getIndexNowKey('bad_key_with_symbol!')).toBeNull();
    expect(isIndexNowEnabled(undefined)).toBe(false);
    expect(isIndexNowEnabled('  ' + TEST_KEY + '  ')).toBe(true);
    expect(getIndexNowKey('  ' + TEST_KEY + '  ')).toBe(TEST_KEY);
  });

  it('skips submission without invoking fetch when INDEXNOW_KEY is disabled', async () => {
    const fetchMock = vi.fn();
    const result = await submitIndexNowUrls(['/articles/tips'], {
      __testOnly: { fetchImpl: fetchMock as unknown as typeof fetch },
    });

    expect(result).toEqual({
      ok: false,
      skipped: true,
      reason: 'disabled',
      submittedUrls: [],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('IndexNow fixed production host and test-only seam isolation', () => {
  it('locks production host, keyLocation, and endpoint to yearbooksurabaya.com', () => {
    expect(INDEXNOW_PRODUCTION_HOST).toBe('yearbooksurabaya.com');
    expect(getIndexNowKeyLocation(TEST_KEY)).toBe(`https://yearbooksurabaya.com/${TEST_KEY}.txt`);
    expect(INDEXNOW_ENDPOINT).toBe('https://api.indexnow.org/indexnow');

    expect(isProductionIndexNowSiteConfigured(undefined)).toBe(true);
    expect(isProductionIndexNowSiteConfigured('')).toBe(true);
    expect(isProductionIndexNowSiteConfigured('https://yearbooksurabaya.com')).toBe(true);
    expect(isProductionIndexNowSiteConfigured('https://yearbooksurabaya.com/')).toBe(true);
  });

  it.each([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://yearbooksurabaya.com',
    'https://staging.yearbooksurabaya.com',
    'https://www.yearbooksurabaya.com',
    'https://evil.example.com',
    'https://yearbooksurabaya.com:8443',
    'https://yearbooksurabaya.com/subpath',
    'https://user:pass@yearbooksurabaya.com',
    'not-a-url',
  ])('never redirects submission when NEXT_PUBLIC_SITE_URL is non-production (%s)', async (siteUrl) => {
    process.env.NEXT_PUBLIC_SITE_URL = siteUrl;
    process.env.INDEXNOW_KEY = TEST_KEY;
    const fetchMock = vi.fn();

    expect(isProductionIndexNowSiteConfigured(siteUrl)).toBe(false);
    expect(normalizeIndexNowUrls(['/services'])).toBeNull();
    expect(buildIndexNowPayload(['/services'])).toBeNull();

    const result = await submitIndexNowUrls(['/services'], {
      __testOnly: { fetchImpl: fetchMock as unknown as typeof fetch },
    });

    expect(result).toEqual({
      ok: false,
      skipped: true,
      reason: 'non_production_site_url',
      submittedUrls: [],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ignores __testOnly overrides outside NODE_ENV=test so production always uses env key and global fetch', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.INDEXNOW_KEY;

    const injectedFetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    const globalFetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 200 }));

    // Even if a caller passes __testOnly.key and __testOnly.fetchImpl, production ignores both!
    const disabledInProd = await submitIndexNowUrls(['/services'], {
      __testOnly: {
        key: TEST_KEY,
        fetchImpl: injectedFetch as unknown as typeof fetch,
      },
    });
    expect(disabledInProd).toEqual({
      ok: false,
      skipped: true,
      reason: 'disabled',
      submittedUrls: [],
    });
    expect(injectedFetch).not.toHaveBeenCalled();
    expect(globalFetchSpy).not.toHaveBeenCalled();

    // With real process.env.INDEXNOW_KEY in production, it uses globalThis.fetch and official endpoint only.
    process.env.INDEXNOW_KEY = TEST_KEY;
    const prodRes = await submitIndexNowUrls(['/services'], {
      dedupeWindowMs: 0,
      __testOnly: {
        key: 'ffffffffffffffffffffffffffffffff',
        fetchImpl: injectedFetch as unknown as typeof fetch,
      },
    });
    expect(prodRes.ok).toBe(true);
    expect(injectedFetch).not.toHaveBeenCalled();
    expect(globalFetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = globalFetchSpy.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe(INDEXNOW_ENDPOINT);
    expect(JSON.parse(String(init.body))).toEqual({
      host: 'yearbooksurabaya.com',
      key: TEST_KEY,
      keyLocation: `https://yearbooksurabaya.com/${TEST_KEY}.txt`,
      urlList: ['https://yearbooksurabaya.com/services'],
    });
  });
});

describe('IndexNow payload, canonical URL normalization, and encoded private path defense', () => {
  it('builds a valid payload for yearbooksurabaya.com with keyLocation and deduplicated canonical URLs', () => {
    const payload = buildIndexNowPayload(
      [
        '/',
        'https://yearbooksurabaya.com',
        '/services/',
        'https://yearbooksurabaya.com/services',
        '/articles/panduan-bts#bagian-1',
      ],
      { __testOnly: { key: TEST_KEY } },
    );

    expect(payload).toEqual({
      host: 'yearbooksurabaya.com',
      key: TEST_KEY,
      keyLocation: `https://yearbooksurabaya.com/${TEST_KEY}.txt`,
      urlList: [
        'https://yearbooksurabaya.com/',
        'https://yearbooksurabaya.com/services',
        'https://yearbooksurabaya.com/articles/panduan-bts',
      ],
    });
  });

  it('rejects plain, uppercase, slash-collapsed, traversal, and single/multi percent-encoded private/technical paths', () => {
    const normalized = normalizeIndexNowUrls([
      '',
      '   ',
      '//evil.example.com/path',
      'javascript:alert(1)',
      'http://yearbooksurabaya.com/services',
      'https://other-domain.example/services',
      'https://user:pass@yearbooksurabaya.com/services',
      'https://yearbooksurabaya.com/services?utm_source=test',
      // Plain private & technical paths
      '/admin',
      '/admin/articles',
      '/ADMIN/settings',
      '///admin/secret',
      '/yearbooks',
      '/yearbooks/sma-1',
      '/api/services',
      '/uploads/photo.webp',
      '/indexnow-key.txt',
      '/robots.txt',
      '/llms.txt',
      `/${TEST_KEY}.txt`,
      '/sitemap.xml',
      // Percent-encoded private & technical paths
      '/%61dmin',
      '/%61%64%6d%69%6e/articles',
      '/%2561dmin',
      '/%252561dmin',
      '/admin%2fsettings',
      '/admin%2Farticles',
      '/%79earbooks/sma-1',
      '/yearbooks%2Fsma-1',
      '/%61pi/services',
      '/api%2Fadmin%2Farticles',
      '/%75ploads/r2/cover.webp',
      '/%69ndexnow-key.txt',
      '/indexnow-key%2etxt',
      '/robots%2etxt',
      '/sitemap%2exml',
      // Encoded traversal, query/hash smuggling, control chars, malformed escapes
      '/articles/../admin/secret',
      '/articles/%2e%2e/admin',
      '/articles/%2e%2e/services',
      '/articles/tips%3Futm=1',
      '/articles/tips%23frag',
      '/articles/%00nul',
      '/articles/%5cwin',
      '/articles/%ZZ',
      // Valid canonical public URL should still pass
      '/portfolio/sd-khairunnas',
    ]);

    expect(normalized?.urlList).toEqual([
      'https://yearbooksurabaya.com/portfolio/sd-khairunnas',
    ]);
  });

  it('bounds urlList count to INDEXNOW_MAX_URLS_PER_REQUEST and custom maxUrls', () => {
    const many = Array.from({ length: 150 }, (_, idx) => `/articles/post-${idx}`);

    const defaultBounded = normalizeIndexNowUrls(many);
    expect(defaultBounded?.urlList).toHaveLength(INDEXNOW_MAX_URLS_PER_REQUEST);

    const customBounded = normalizeIndexNowUrls(many, { maxUrls: 5 });
    expect(customBounded?.urlList).toHaveLength(5);
    expect(customBounded?.urlList[0]).toBe('https://yearbooksurabaya.com/articles/post-0');
  });
});

describe('IndexNow HTTP submission, timeout, non-2xx handling, and key secrecy', () => {
  it.each([200, 202])('succeeds on HTTP %s from official IndexNow endpoint', async (status) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status }));

    const result = await submitIndexNowUrls(['/services/yearbook-ar'], {
      dedupeWindowMs: 0,
      __testOnly: {
        key: TEST_KEY,
        fetchImpl: fetchMock as unknown as typeof fetch,
      },
    });

    expect(result).toEqual({
      ok: true,
      skipped: false,
      status,
      submittedUrls: ['https://yearbooksurabaya.com/services/yearbook-ar'],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(INDEXNOW_ENDPOINT);
    expect(init.method).toBe('POST');
    // Endpoint terkunci: redirect tidak pernah diikuti.
    expect(init.redirect).toBe('error');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json; charset=utf-8' });
    expect(JSON.parse(String(init.body))).toEqual({
      host: 'yearbooksurabaya.com',
      key: TEST_KEY,
      keyLocation: `https://yearbooksurabaya.com/${TEST_KEY}.txt`,
      urlList: ['https://yearbooksurabaya.com/services/yearbook-ar'],
    });
  });

  it('refuses to follow a redirect from the IndexNow endpoint (redirect: error)', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    // Meniru fetch WHATWG: 3xx + redirect:'error' -> TypeError; selain itu redirect diikuti.
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.redirect === 'error') throw new TypeError('fetch failed: unexpected redirect');
      return new Response(null, { status: 200 });
    });

    const result = await submitIndexNowUrls(['/services'], {
      dedupeWindowMs: 0,
      __testOnly: { key: TEST_KEY, fetchImpl: fetchMock as unknown as typeof fetch },
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ ok: false, skipped: false, reason: 'network_error' });
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(TEST_KEY);
  });

  it.each([400, 403, 422, 429, 500])('handles non-2xx HTTP %s safely without throwing or logging the key', async (status) => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchMock = vi.fn().mockResolvedValue(new Response(`rejected ${TEST_KEY}`, { status }));

    const result = await submitIndexNowUrls(['/articles/panduan'], {
      dedupeWindowMs: 0,
      __testOnly: {
        key: TEST_KEY,
        fetchImpl: fetchMock as unknown as typeof fetch,
      },
    });

    expect(result).toEqual({
      ok: false,
      skipped: false,
      reason: 'http_error',
      status,
      submittedUrls: ['https://yearbooksurabaya.com/articles/panduan'],
    });
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(TEST_KEY);
  });

  it('aborts and returns timeout result without throwing or logging the key', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const err = new Error(`Aborted with ${TEST_KEY}`);
          err.name = 'AbortError';
          reject(err);
        });
      });
    });

    const result = await submitIndexNowUrls(['/portfolio/proyek-a'], {
      timeoutMs: 25,
      dedupeWindowMs: 0,
      __testOnly: {
        key: TEST_KEY,
        fetchImpl: fetchMock as unknown as typeof fetch,
      },
    });

    expect(result).toEqual({
      ok: false,
      skipped: false,
      reason: 'timeout',
      submittedUrls: ['https://yearbooksurabaya.com/portfolio/proyek-a'],
    });
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(TEST_KEY);
  });

  it('handles network errors safely without throwing or logging the key', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchMock = vi.fn().mockRejectedValue(new Error(`ECONNREFUSED ${TEST_KEY}`));

    const result = await submitIndexNowUrls(['/services'], {
      dedupeWindowMs: 0,
      __testOnly: {
        key: TEST_KEY,
        fetchImpl: fetchMock as unknown as typeof fetch,
      },
    });

    expect(result).toEqual({
      ok: false,
      skipped: false,
      reason: 'network_error',
      submittedUrls: ['https://yearbooksurabaya.com/services'],
    });
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(TEST_KEY);
  });

  it('suppresses duplicate submissions within the dedupe window only after a successful response', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));

    // 1) Failure should NOT enter the dedupe cache
    const first = await submitIndexNowUrls(['/articles/a'], {
      dedupeWindowMs: 10_000,
      __testOnly: { key: TEST_KEY, fetchImpl: fetchMock as unknown as typeof fetch },
    });
    expect(first.ok).toBe(false);
    expect(warnSpy).toHaveBeenCalledTimes(1);

    // 2) Retry succeeds
    const second = await submitIndexNowUrls(['/articles/a'], {
      dedupeWindowMs: 10_000,
      __testOnly: { key: TEST_KEY, fetchImpl: fetchMock as unknown as typeof fetch },
    });
    expect(second.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // 3) Immediate duplicate is skipped without a network call
    const third = await submitIndexNowUrls(['/articles/a'], {
      dedupeWindowMs: 10_000,
      __testOnly: { key: TEST_KEY, fetchImpl: fetchMock as unknown as typeof fetch },
    });
    expect(third).toEqual({
      ok: false,
      skipped: true,
      reason: 'duplicate_recent',
      submittedUrls: [],
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('schedules notifications through Next.js after() when enabled and skips when disabled or non-production', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));

    notifyIndexNow(['/services'], {
      __testOnly: { fetchImpl: fetchMock as unknown as typeof fetch },
    });
    expect(mocks.after).not.toHaveBeenCalled();

    process.env.INDEXNOW_KEY = TEST_KEY;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://staging.example.com';
    notifyIndexNow(['/services'], {
      __testOnly: { fetchImpl: fetchMock as unknown as typeof fetch },
    });
    expect(mocks.after).not.toHaveBeenCalled();

    process.env.NEXT_PUBLIC_SITE_URL = 'https://yearbooksurabaya.com';
    notifyIndexNow(['/services'], {
      dedupeWindowMs: 0,
      __testOnly: { fetchImpl: fetchMock as unknown as typeof fetch },
    });
    expect(mocks.after).toHaveBeenCalledTimes(1);

    const scheduled = mocks.after.mock.calls[0]?.[0] as () => Promise<void>;
    await scheduled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('swallows errors thrown by a lazy inputs() function inside the after() task', async () => {
    process.env.INDEXNOW_KEY = TEST_KEY;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://yearbooksurabaya.com';
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fetchMock = vi.fn();

    notifyIndexNow(async () => {
      throw new Error(`lookup failed ${TEST_KEY}`);
    }, { __testOnly: { fetchImpl: fetchMock as unknown as typeof fetch } });

    const scheduled = mocks.after.mock.calls.at(-1)?.[0] as () => Promise<void>;
    await expect(scheduled()).resolves.toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(JSON.stringify(warnSpy.mock.calls)).not.toContain(TEST_KEY);
  });
});

describe('Entity URL builders for CMS mutations', () => {
  it('excludes drafts and non-indexable article URLs while handling publish/unpublish/rename', () => {
    expect(
      buildArticleIndexNowUrls({
        listIndexable: true,
        after: { slug: 'rahasia', status: 'draft' },
      }),
    ).toEqual([]);

    expect(
      buildArticleIndexNowUrls({
        listIndexable: true,
        before: { slug: 'rahasia', status: 'draft' },
        after: { slug: 'rahasia', status: 'draft' },
      }),
    ).toEqual([]);

    expect(
      buildArticleIndexNowUrls({
        listIndexable: true,
        after: { slug: 'terbit-noindex', status: 'published', seo_no_index: true },
      }),
    ).toEqual(['/articles']);

    expect(
      buildArticleIndexNowUrls({
        listIndexable: true,
        after: {
          slug: 'terbit-external-canonical',
          status: 'published',
          seo_canonical_url: 'https://external.example.com/post',
        },
      }),
    ).toEqual(['/articles']);

    expect(
      buildArticleIndexNowUrls({
        listIndexable: true,
        before: { slug: 'lama', status: 'published' },
        after: { slug: 'baru', status: 'published' },
      }),
    ).toEqual(['/articles', '/articles/lama', '/articles/baru']);

    expect(
      buildArticleIndexNowUrls({
        listIndexable: true,
        before: { slug: 'dicabut', status: 'published' },
        after: { slug: 'dicabut', status: 'draft' },
      }),
    ).toEqual(['/articles', '/articles/dicabut']);

    // `/articles` di-noindex saat tidak ada artikel terbit: jangan dikirim.
    expect(
      buildArticleIndexNowUrls({
        listIndexable: false,
        before: { slug: 'terakhir', status: 'published' },
        after: { slug: 'terakhir', status: 'draft' },
      }),
    ).toEqual(['/articles/terakhir']);
    expect(
      buildArticleIndexNowUrls({
        listIndexable: false,
        before: { slug: 'terakhir', status: 'published' },
      }),
    ).toEqual(['/articles/terakhir']);
  });

  it('excludes hidden portfolio items and includes visible or visibility-transition items', () => {
    expect(
      buildPortfolioIndexNowUrls({
        after: { slug: 'hidden-a', is_hidden: true },
      }),
    ).toEqual([]);

    expect(
      buildPortfolioIndexNowUrls({
        before: { slug: 'hidden-a', is_hidden: true },
        after: { slug: 'hidden-a', is_hidden: true },
      }),
    ).toEqual([]);

    expect(
      buildPortfolioIndexNowUrls({
        before: { slug: 'proyek-a', is_hidden: false },
        after: { slug: 'proyek-a', is_hidden: true },
      }),
    ).toEqual(['/', '/portfolio', '/portfolio/proyek-a']);

    expect(
      buildPortfolioIndexNowUrls({
        after: { slug: 'proyek-noindex', is_hidden: false, seo_no_index: true },
      }),
    ).toEqual(['/', '/portfolio']);
  });

  it('treats an unknown is_hidden flag as NOT public (fail-closed) for portfolio detail URLs', () => {
    expect(buildPortfolioIndexNowUrls({ after: { slug: 'tak-diketahui' } })).toEqual([]);
    expect(buildPortfolioIndexNowUrls({ before: { slug: 'tak-diketahui' } })).toEqual([]);
    expect(
      buildPortfolioIndexNowUrls({
        before: { slug: 'tak-diketahui' },
        after: { slug: 'tak-diketahui', is_hidden: undefined },
      }),
    ).toEqual([]);
    expect(buildPortfolioIndexNowUrls({ after: { slug: 'terbukti', is_hidden: false } })).toEqual([
      '/',
      '/portfolio',
      '/portfolio/terbukti',
    ]);
  });

  it('builds canonical service and public page URLs respecting homepage seo_no_index transitions', () => {
    expect(
      buildServiceIndexNowUrls({
        before: { slug: 'paket-lama' },
        after: { slug: 'paket-baru' },
      }),
    ).toEqual(['/', '/services', '/contact', '/services/paket-lama', '/services/paket-baru']);

    // Staying noindex skips /
    expect(
      buildPublicPagesIndexNowUrls(['/', '/portfolio'], {
        beforeHomepageSeo: { seo_no_index: true },
        homepageSeo: { seo_no_index: true },
      }),
    ).toEqual(['/portfolio']);

    // Transitioning indexable -> noindex notifies / once so crawlers see noindex
    expect(
      buildPublicPagesIndexNowUrls(['/'], {
        beforeHomepageSeo: { seo_no_index: false },
        homepageSeo: { seo_no_index: true },
      }),
    ).toEqual(['/']);

    // Transitioning noindex -> indexable notifies /
    expect(
      buildPublicPagesIndexNowUrls(['/'], {
        beforeHomepageSeo: { seo_no_index: true },
        homepageSeo: { seo_no_index: false },
      }),
    ).toEqual(['/']);
  });
});

describe('buildPageSeoIndexNowUrls', () => {
  const build = (before: unknown, after: unknown, articlesListIndexable = true) =>
    buildPageSeoIndexNowUrls({ before, after, articlesListIndexable });

  it('returns only the pages whose public metadata changed', () => {
    expect(build({ about: { seo_title: 'Lama' } }, { about: { seo_title: 'Lama' }, contact: { seo_title: 'Baru' } })).toEqual(['/contact']);
    expect(build({ about: { seo_title: 'Lama' } }, {})).toEqual(['/about']);
    expect(build(undefined, {})).toEqual([]);
  });

  it('ignores edits that render the same metadata as the code fallback', () => {
    expect(build({}, {
      about: { seo_title: STATIC_SEO_PAGES_BY_KEY.about.fallback.seo_title, seo_canonical_url: '/about' },
    })).toEqual([]);
  });

  it('notifies when a page enters or leaves noindex, but not while it stays non-indexable', () => {
    expect(build({}, { about: { seo_no_index: true } })).toEqual(['/about']);
    expect(build({ about: { seo_no_index: true } }, {})).toEqual(['/about']);
    expect(build({ about: { seo_no_index: true } }, { about: { seo_no_index: true, seo_title: 'Baru' } })).toEqual([]);
    expect(build({ about: { seo_canonical_url: '/services' } }, { about: { seo_canonical_url: '/contact' } })).toEqual([]);
  });

  it('skips /articles while the list has no published article', () => {
    const after = { articles: { seo_title: 'Baru' } };
    expect(build({}, after, true)).toEqual(['/articles']);
    expect(build({}, after, false)).toEqual([]);
  });
});
