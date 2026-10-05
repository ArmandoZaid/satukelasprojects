import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readLocalContent, writeLocalContent } from './local-content-store';

let dataDirectory = '';

beforeEach(async () => {
  dataDirectory = await mkdtemp(join(tmpdir(), 'satukelas-content-'));
  process.env.SATUKELAS_LOCAL_DATA_DIR = dataDirectory;
});

afterEach(async () => {
  delete process.env.SATUKELAS_LOCAL_DATA_DIR;
  await rm(dataDirectory, { recursive: true, force: true });
});

describe('local content store', () => {
  it('returns fallback content when no persisted file exists', async () => {
    const fallback = [{ id: 'service-1', title: 'Fallback' }];

    await expect(readLocalContent('services', fallback)).resolves.toEqual(fallback);
  });

  it('persists content so server reads observe admin updates', async () => {
    const articles = [{ id: 'article-1', status: 'published', title: 'SEO Dinamis' }];

    await writeLocalContent('articles', articles);

    await expect(readLocalContent('articles', [])).resolves.toEqual(articles);
    await expect(readFile(join(dataDirectory, 'articles.json'), 'utf8')).resolves.toContain('SEO Dinamis');
  });

  it('falls back safely when persisted JSON is invalid', async () => {
    await writeFile(join(dataDirectory, 'settings.json'), '{invalid', 'utf8');

    await expect(readLocalContent('settings', { site_name: 'Satukelas Projects' })).resolves.toEqual({
      site_name: 'Satukelas Projects',
    });
  });
});
