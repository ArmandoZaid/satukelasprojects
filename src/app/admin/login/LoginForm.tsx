'use client';

import { useActionState } from 'react';
import { LogIn } from 'lucide-react';
import { loginAction, type LoginState } from './actions';

const initialState: LoginState = { error: '' };

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="space-y-5" aria-describedby={state.error ? 'login-error' : undefined}>
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <div id="login-error" role="alert" className="border-2 border-black bg-[#F86F64] p-3 text-sm font-bold">
          {state.error}
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-bold">Email admin</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="min-h-11 w-full rounded-[3px] border-2 border-black bg-white px-3 text-base text-black" />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-bold">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="min-h-11 w-full rounded-[3px] border-2 border-black bg-white px-3 text-base text-black" />
      </div>
      <button type="submit" disabled={pending} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 text-sm font-black text-black shadow-[3px_3px_0px_0px_#000] transition-colors hover:bg-[#F6BF75] disabled:cursor-not-allowed disabled:opacity-60">
        <LogIn aria-hidden="true" className="size-5" />
        {pending ? 'Memeriksa akses...' : 'Masuk ke Admin CMS'}
      </button>
    </form>
  );
}
