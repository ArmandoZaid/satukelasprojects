import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { createServerSupabaseClient, isServerSupabaseConfigured } from './supabase/server';

export const LOCAL_ADMIN_COOKIE = 'satukelas_admin_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 8;

type AdminIdentity = {
  email: string;
  provider: 'local' | 'supabase';
};

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || '';
}

function signLocalSession(email: string, expiresAt: number) {
  const payload = `${email}|${expiresAt}`;
  const signature = createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return Buffer.from(`${payload}|${signature}`).toString('base64url');
}

function verifyLocalSession(value: string): AdminIdentity | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  try {
    const [email, expiresAtRaw, signature] = Buffer.from(value, 'base64url').toString('utf8').split('|');
    const expiresAt = Number(expiresAtRaw);
    if (!email || !signature || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;

    const configuredEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    if (!configuredEmail || email.toLowerCase() !== configuredEmail) return null;

    const expected = createHmac('sha256', secret).update(`${email}|${expiresAt}`).digest('hex');
    if (signature.length !== expected.length) return null;
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    return { email, provider: 'local' };
  } catch {
    return null;
  }
}

function safeSecretEqual(value: string, expected: string) {
  const valueHash = createHash('sha256').update(value).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(valueHash, expectedHash);
}

export function isLocalAdminConfigured() {
  return Boolean(
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_PASSWORD &&
    process.env.ADMIN_SESSION_SECRET
  );
}

export function signSessionToken(payload: { email: string; expiresAt?: number }): string {
  const expiresAt = payload.expiresAt ?? Date.now() + SESSION_DURATION_SECONDS * 1000;
  return signLocalSession(payload.email, expiresAt);
}

export function verifySessionToken(token?: string | null): AdminIdentity | null {
  if (!token) return null;
  return verifyLocalSession(token);
}

function getSupabaseAdminIdentity(user: {
  email?: string;
  app_metadata?: Record<string, unknown>;
} | null | undefined): AdminIdentity | null {
  if (!user?.email || user.app_metadata?.role === 'member') return null;

  if (user.app_metadata?.role === 'admin') {
    return { email: user.email, provider: 'supabase' };
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const allowlist = process.env.ADMIN_ALLOWLIST
    ? process.env.ADMIN_ALLOWLIST.split(',').map((email) => email.trim().toLowerCase())
    : [];
  const userEmail = user.email.toLowerCase();

  if ((adminEmail && userEmail === adminEmail) || allowlist.includes(userEmail)) {
    return { email: user.email, provider: 'supabase' };
  }
  return null;
}

export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  if (isServerSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.auth.getUser();
        if (!error && data?.user?.email) {
          return getSupabaseAdminIdentity(data.user);
        }
      }
    } catch {
      // Supabase auth failed (e.g. invalid/expired refresh token or network error)
    }
  }

  if (!isLocalAdminConfigured()) return null;
  const cookieStore = await cookies();
  const session = cookieStore.get(LOCAL_ADMIN_COOKIE)?.value;
  return session ? verifyLocalSession(session) : null;
}

export async function signInAdmin(email: string, password: string) {
  let supabaseHadAttempt = false;
  if (isServerSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        supabaseHadAttempt = true;
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error) {
          if (getSupabaseAdminIdentity(data?.user)) return { ok: true } as const;
          return { ok: false, message: 'Email atau password tidak sesuai.' } as const;
        }
      }
    } catch {
      // Supabase signIn failed; fall through to local credentials if configured
    }
  }

  const configuredEmail = process.env.ADMIN_EMAIL || '';
  const configuredPassword = process.env.ADMIN_PASSWORD || '';
  if (!isLocalAdminConfigured()) {
    if (supabaseHadAttempt) {
      return { ok: false, message: 'Email atau password tidak sesuai.' } as const;
    }
    return {
      ok: false,
      message: 'Login admin belum dikonfigurasi. Isi Supabase atau kredensial lokal di .env.local.',
    } as const;
  }

  if (!safeSecretEqual(email.toLowerCase(), configuredEmail.toLowerCase()) || !safeSecretEqual(password, configuredPassword)) {
    return { ok: false, message: 'Email atau password tidak sesuai.' } as const;
  }

  const expiresAt = Date.now() + SESSION_DURATION_SECONDS * 1000;
  const cookieStore = await cookies();
  cookieStore.set(LOCAL_ADMIN_COOKIE, signLocalSession(configuredEmail, expiresAt), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
  return { ok: true } as const;
}

export async function signOutAdmin() {
  if (isServerSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      await supabase?.auth.signOut();
    } catch {
      // Ignore Supabase sign out failure
    }
  }
  const cookieStore = await cookies();
  cookieStore.delete(LOCAL_ADMIN_COOKIE);
}
