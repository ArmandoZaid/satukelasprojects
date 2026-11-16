'use client';

import { useActionState, useState } from 'react';
import { BookOpen, School, Sparkles } from 'lucide-react';
import { loginMemberAction, type MemberLoginState } from './actions';

export type MemberLoginDemoAccount = {
  id: string;
  email: string;
  password: string;
  schoolName: string;
};

const initialState: MemberLoginState = { error: '' };

export function MemberLoginForm({
  next,
  demoAccounts = [],
}: {
  next: string;
  /** Diisi server component hanya di development atau bila NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true. */
  demoAccounts?: MemberLoginDemoAccount[];
}) {
  const [state, action, pending] = useActionState(loginMemberAction, initialState);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-3.5" aria-describedby={state.error ? 'member-login-error' : undefined}>
        <input type="hidden" name="next" value={next} />

        {state.error && (
          <div
            id="member-login-error"
            role="alert"
            className="rounded-[3px] border-2 border-black bg-[#F86F64] p-2.5 text-xs font-bold text-black shadow-[2px_2px_0px_#000]"
          >
            {state.error}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="member-email" className="block text-xs font-black text-black">
            Email Anggota Sekolah
          </label>
          <div className="relative">
            <input
              id="member-email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@satukelas.com"
              className="min-h-11 w-full rounded-[3px] border-2 border-black bg-white px-3 text-sm font-medium text-black placeholder:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-1"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="member-password" className="block text-xs font-black text-black">
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="member-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-11 w-full rounded-[3px] border-2 border-black bg-white px-3 text-sm font-medium text-black placeholder:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-1"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 text-sm font-black text-black shadow-[3px_3px_0px_#000] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#F6BF75] active:translate-x-0 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <BookOpen aria-hidden="true" className="size-4" />
          {pending ? 'Memverifikasi Anggota...' : 'Buka Buku Tahunan Saya'}
        </button>
      </form>

      {/* Kartu akun demo: data dikirim dari server hanya di development/test atau bila NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true */}
      {demoAccounts.length > 0 && (
        <section
          aria-label="Akun Simulasi Pengujian Demo"
          className="rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 shadow-[2px_2px_0px_#000]"
        >
          <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-neutral-800">
            <Sparkles aria-hidden="true" className="size-3.5 text-[#FD5392]" />
            <span>Akun Simulasi Demo (Uji Isolasi Sekolah)</span>
          </div>
          <p className="mt-0.5 text-[11px] font-medium text-neutral-600">
            Pilih salah satu akun demo untuk menguji pembatasan buku per sekolah:
          </p>
          <div className="mt-2.5 grid gap-1.5 sm:grid-cols-1">
            {demoAccounts.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => fillDemo(demo.email, demo.password)}
                className="flex min-h-11 items-center justify-between rounded-[3px] border-2 border-black bg-white px-2.5 py-1.5 text-left text-xs font-bold text-black shadow-[2px_2px_0px_#000] transition-colors hover:bg-[#F6BF75]"
              >
                <div className="flex items-center gap-2">
                  <School aria-hidden="true" className="size-3.5 shrink-0 text-[#4150B1]" />
                  <div>
                    <div className="font-black text-xs text-black">{demo.schoolName}</div>
                    <div className="text-[10px] font-medium text-neutral-600">{demo.email}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded-[2px] border border-black bg-[#FD5392]/20 px-1.5 py-0.5 text-[10px] font-black text-neutral-900">
                  Pilih
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
