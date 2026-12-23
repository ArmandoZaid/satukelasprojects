import { copyFile, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

type LocalContentName = 'articles' | 'portfolio' | 'services' | 'settings' | 'homepage' | 'page_seo' | 'logos' | 'members' | 'yearbooks' | 'testimonials' | 'schools' | 'portfolio_categories' | 'ar_trackers' | 'ar_objects' | 'leads';

function getDataDirectory() {
  return process.env.SATUKELAS_LOCAL_DATA_DIR || join(process.cwd(), '.satukelas-data');
}

function getContentPath(name: LocalContentName) {
  return join(getDataDirectory(), `${name}.json`);
}

async function atomicRename(source: string, destination: string, retries = 5, delayMs = 25): Promise<void> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      await rename(source, destination);
      return;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if ((code === 'EPERM' || code === 'EBUSY' || code === 'EACCES') && attempt < retries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
        continue;
      }
      if (attempt === retries - 1) {
        try {
          await copyFile(source, destination);
          await unlink(source);
          return;
        } catch {
          throw err;
        }
      }
      throw err;
    }
  }
}

export async function readLocalContent<T>(name: LocalContentName, fallback: T): Promise<T> {
  try {
    const content = await readFile(getContentPath(name), 'utf8');
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

/**
 * Seperti `readLocalContent`, tetapi hanya berkas yang belum ada yang dianggap
 * kosong (`undefined`). Berkas korup atau gagal dibaca melempar error.
 */
export async function readLocalContentStrict(name: LocalContentName): Promise<unknown> {
  let content: string;
  try {
    content = await readFile(getContentPath(name), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
  return JSON.parse(content);
}

export async function hasLocalContent(name: LocalContentName): Promise<boolean> {
  try {
    await readFile(getContentPath(name), 'utf8');
    return true;
  } catch {
    return false;
  }
}

export async function writeLocalContent<T>(name: LocalContentName, content: T): Promise<void> {
  const contentPath = getContentPath(name);
  const temporaryPath = `${contentPath}.${process.pid}.${Date.now()}.tmp`;
  await mkdir(dirname(contentPath), { recursive: true });
  await writeFile(temporaryPath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
  await atomicRename(temporaryPath, contentPath);
}
