'use server';

import { redirect } from 'next/navigation';
import { getSafeAdminRedirect } from '@/lib/auth-redirect';
import { signInAdmin } from '@/lib/auth';
import {
  checkLoginAttempt,
  clearFailedLogins,
  formatLoginRateLimitMessage,
  getLoginRateLimitKey,
  getRequestClientIp,
  recordFailedLogin,
} from '@/lib/rate-limit';

export type LoginState = {
  error: string;
};

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const next = getSafeAdminRedirect(String(formData.get('next') || ''));

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.' };
  }

  const rateLimitKey = getLoginRateLimitKey('admin', await getRequestClientIp(), email);
  const status = checkLoginAttempt(rateLimitKey);
  if (!status.allowed) {
    return { error: formatLoginRateLimitMessage(status.retryAfterMs) };
  }

  const result = await signInAdmin(email, password);
  if (!result.ok) {
    recordFailedLogin(rateLimitKey);
    return { error: result.message };
  }
  clearFailedLogins(rateLimitKey);
  redirect(next);
}
