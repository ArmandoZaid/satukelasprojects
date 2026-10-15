'use server';

import { redirect } from 'next/navigation';
import { getSafeYearbookRedirect } from '@/lib/auth-redirect';
import {
  authenticateMemberCredentials,
  setMemberSessionCookie,
  clearMemberSessionCookie,
} from '@/lib/member-auth';

export type MemberLoginState = {
  error: string;
};

export async function loginMemberAction(
  _prevState: MemberLoginState,
  formData: FormData,
): Promise<MemberLoginState> {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const next = getSafeYearbookRedirect(String(formData.get('next') || ''));

  if (!email || !password) {
    return { error: 'Email dan kata sandi wajib diisi.' };
  }

  const result = await authenticateMemberCredentials(email, password);
  if (!result.success || !result.member) {
    return { error: result.error || 'Autentikasi gagal. Silakan coba lagi.' };
  }

  try {
    await setMemberSessionCookie(result.member);
  } catch {
    return { error: 'Layanan login sementara tidak tersedia. Silakan hubungi administrator.' };
  }
  redirect(next);
}

export async function logoutMemberAction(): Promise<void> {
  await clearMemberSessionCookie();
  redirect('/yearbooks/login');
}
