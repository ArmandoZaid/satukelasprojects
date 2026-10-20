import { BrowserContext } from '@playwright/test';
import { createHmac } from 'crypto';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

function loadEnvLocal(): Record<string, string> {
  const envPath = resolve(process.cwd(), '.env.local');
  const envVars: Record<string, string> = {};
  if (!existsSync(envPath)) return envVars;

  const content = readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      envVars[key] = val;
    }
  }
  return envVars;
}

const env = loadEnvLocal();

export function getAdminCookieValue(): string {
  const email = process.env.ADMIN_EMAIL || env.ADMIN_EMAIL;
  const secret = process.env.ADMIN_SESSION_SECRET || env.ADMIN_SESSION_SECRET || 'dev-secret-key-change-in-production';
  if (!email) throw new Error('ADMIN_EMAIL is not set in environment or .env.local');

  const expiresAt = Date.now() + 86400 * 1000;
  const payload = `${email}|${expiresAt}`;
  const signature = createHmac('sha256', secret).update(payload).digest('hex');
  return Buffer.from(`${payload}|${signature}`).toString('base64url');
}

export async function loginAsAdmin(context: BrowserContext, baseURL: string = 'http://localhost:3000') {
  const url = new URL(baseURL);
  const cookieValue = getAdminCookieValue();
  await context.addCookies([
    {
      name: 'satukelas_admin_session',
      value: cookieValue,
      domain: url.hostname,
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'Lax',
    },
  ]);
}
