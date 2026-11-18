import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { getMembers, getMemberById, hashMemberPassword, verifyMemberPassword } from './member-management';
import {
  MEMBER_SESSION_COOKIE,
  MEMBER_SESSION_DURATION_SECONDS,
  type MemberSessionData,
} from './member-auth-shared';
import { DEMO_MEMBERS, type DemoMemberAccount } from './member-demo-accounts';

export {
  MEMBER_SESSION_COOKIE,
  MEMBER_SESSION_DURATION_SECONDS,
  type MemberSessionData,
  type DemoMemberAccount,
  DEMO_MEMBERS,
};

export const INVALID_MEMBER_CREDENTIALS_MESSAGE =
  'Email atau kata sandi tidak sesuai. Silakan periksa kembali atau hubungi koordinator buku tahunan sekolah Anda.';
export const INACTIVE_MEMBER_MESSAGE =
  'Akun Anda dinonaktifkan. Hubungi koordinator buku tahunan sekolah Anda.';

let timingDummyHash: Promise<string> | null = null;
function getTimingDummyHash(): Promise<string> {
  timingDummyHash ??= hashMemberPassword('satukelas-timing-dummy');
  return timingDummyHash;
}

function getMemberSecret(): string {
  const secret = process.env.MEMBER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error('Konfigurasi sesi member belum tersedia. Hubungi administrator.');
  }
  return secret;
}

/**
 * Signs a member session payload into a tamper-proof token: <base64url(payload)>.<hex(signature)>
 */
export async function signMemberSessionToken(payload: MemberSessionData): Promise<string> {
  const secret = getMemberSecret();
  const payloadEncoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', secret).update(payloadEncoded).digest('hex');
  return `${payloadEncoded}.${signature}`;
}

/**
 * Verifies a member session token, returning the payload if valid and not expired, or null otherwise.
 */
export async function verifyMemberSessionToken(token?: string | null): Promise<MemberSessionData | null> {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadEncoded, signature] = parts;
  if (!payloadEncoded || !signature) return null;

  try {
    const secret = getMemberSecret();
    const expected = createHmac('sha256', secret).update(payloadEncoded).digest('hex');

    if (signature.length !== expected.length) return null;

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (!timingSafeEqual(sigBuf, expBuf)) return null;

    const raw = Buffer.from(payloadEncoded, 'base64url').toString('utf8');
    const data = JSON.parse(raw) as MemberSessionData;

    if (!data.memberId || !data.schoolId || !data.email || !data.expiresAt) {
      return null;
    }

    if (typeof data.expiresAt !== 'number' || data.expiresAt <= Date.now()) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

/**
 * Authenticates a member by email and password against the current member store.
 */
export async function authenticateMemberCredentials(
  email: string,
  password: string,
): Promise<{ success: boolean; member?: MemberSessionData; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const storedMembers = await getMembers();
    const stored = storedMembers.find((m) => m.email.toLowerCase() === normalizedEmail);

    // Pesan kredensial salah sengaja sama untuk email tak terdaftar dan kata sandi salah
    // agar tidak bisa dipakai menebak email member (enumerasi). Untuk email tak terdaftar
    // tetap jalankan verifikasi hash tiruan supaya waktu respons tidak membedakannya.
    const isValid = stored
      ? await verifyMemberPassword(password, stored.password_hash)
      : await verifyMemberPassword(password, await getTimingDummyHash()).then(() => false);

    if (!stored || !isValid) {
      return { success: false, error: INVALID_MEMBER_CREDENTIALS_MESSAGE };
    }

    // Status nonaktif hanya diungkap setelah kata sandi terbukti benar.
    if (!stored.isActive) {
      return { success: false, error: INACTIVE_MEMBER_MESSAGE };
    }

    const memberSession: MemberSessionData = {
      memberId: stored.id,
      email: stored.email,
      name: stored.name,
      schoolId: stored.schoolId,
      schoolName: stored.schoolName,
      role: stored.role,
      assignedYearbookIds: stored.assignedYearbookIds || [],
      expiresAt: Date.now() + MEMBER_SESSION_DURATION_SECONDS * 1000,
    };

    return {
      success: true,
      member: memberSession,
    };
  } catch {
    return {
      success: false,
      error: 'Layanan login sementara tidak tersedia. Silakan coba lagi nanti.',
    };
  }
}

/**
 * Reads the current member session from incoming request cookies (Server Component / Action).
 * Performs live verification against store to guarantee real-time revocation.
 */
export async function getMemberSession(): Promise<MemberSessionData | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(MEMBER_SESSION_COOKIE)?.value;
    const session = await verifyMemberSessionToken(token);
    if (!session) return null;

    // Live validation against database/store to immediately reflect deletions, deactivations, and assignment changes
    const liveMember = await getMemberById(session.memberId);
    if (!liveMember || !liveMember.isActive) {
      return null;
    }

    // Refresh assignments & details from live member store
    return {
      ...session,
      schoolId: liveMember.schoolId,
      schoolName: liveMember.schoolName,
      name: liveMember.name,
      role: liveMember.role,
      assignedYearbookIds: liveMember.assignedYearbookIds || [],
    };
  } catch {
    return null;
  }
}

/**
 * Sets the member session cookie in response (Server Action / Route Handler).
 */
export async function setMemberSessionCookie(member: MemberSessionData): Promise<void> {
  const token = await signMemberSessionToken(member);
  const cookieStore = await cookies();

  cookieStore.set(MEMBER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MEMBER_SESSION_DURATION_SECONDS,
    path: '/',
  });
}

/**
 * Clears the member session cookie in response.
 */
export async function clearMemberSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(MEMBER_SESSION_COOKIE);
}
