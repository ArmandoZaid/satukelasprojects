import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

type LocalContentName = 'articles' | 'portfolio' | 'services' | 'settings' | 'homepage' | 'logos' | 'members' | 'yearbooks';

function getDataDirectory() {
  return process.env.SATUKELAS_LOCAL_DATA_DIR || join(process.cwd(), '.satukelas-data');
}

function getContentPath(name: LocalContentName) {
  return join(getDataDirectory(), `${name}.json`);
}

export async function readLocalContent<T>(name: LocalContentName, fallback: T): Promise<T> {
  try {
    const content = await readFile(getContentPath(name), 'utf8');
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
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
  await rename(temporaryPath, contentPath);
}
