'use server';

import { redirect } from 'next/navigation';
import { getSafeAdminRedirect } from '@/lib/auth-redirect';
import { signInAdmin } from '@/lib/auth';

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

  const result = await signInAdmin(email, password);
  if (!result.ok) return { error: result.message };
  redirect(next);
}
