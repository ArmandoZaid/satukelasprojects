import { afterEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { config, proxy } from './proxy';
import robots from './app/robots';
import sitemap from './app/sitemap';

const KEY = 'a1b2c3d4e5f67890abcdef1234567890';
const ORIGINAL_KEY = process.env.INDEXNOW_KEY;

afterEach(() => {
  if (ORIGINAL_KEY === undefined) delete process.env.INDEXNOW_KEY;
  else process.env.INDEXNOW_KEY = ORIGINAL_KEY;
});

const call = (path: string) => proxy(new NextRequest(`https://yearbooksurabaya.com${path}`));
const passesThrough = (res: Response) => res.headers.get('x-middleware-next') === '1';

describe('proxy: IndexNow key file', () => {
  it('only matches root-level .txt paths', () => {
    expect(config.matcher).toEqual(['/:file([A-Za-z0-9-]+\.txt)']);
  });

  it('without INDEXNOW_KEY every .txt path passes through to normal routing (404 for unknown)', async () => {
    delete process.env.INDEXNOW_KEY;
    for (const path of [`/${KEY}.txt`, '/indexnow-key.txt', '/robots.txt', '/llms.txt']) {
      expect(passesThrough(await call(path))).toBe(true);
    }
  });

  it('with a key only /{key}.txt is answered; robots.txt, llms.txt and other paths pass through', async () => {
    process.env.INDEXNOW_KEY = KEY;
    const hit = await call(`/${KEY}.txt`);
    expect(passesThrough(hit)).toBe(false);
    expect(hit.status).toBe(200);
    expect(hit.headers.get('Cache-Control')).toBe('no-store');
    expect(hit.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(await hit.text()).toBe(KEY);

    for (const path of ['/indexnow-key.txt', '/robots.txt', '/llms.txt', `/${KEY.slice(1)}.txt`]) {
      expect(passesThrough(await call(path))).toBe(true);
    }
  });

  it('keeps robots.txt and sitemap.xml independent from INDEXNOW_KEY and never lists the key file', async () => {
    delete process.env.INDEXNOW_KEY;
    const robotsDisabled = robots();
    const sitemapDisabled = await sitemap();
    process.env.INDEXNOW_KEY = KEY;
    const robotsEnabled = robots();
    const sitemapEnabled = await sitemap();

    expect(robotsEnabled).toEqual(robotsDisabled);
    expect(sitemapEnabled).toEqual(sitemapDisabled);
    expect(JSON.stringify(robotsEnabled)).not.toContain(KEY);
    expect(sitemapEnabled.some((entry) => entry.url.includes(KEY))).toBe(false);
  });
});
