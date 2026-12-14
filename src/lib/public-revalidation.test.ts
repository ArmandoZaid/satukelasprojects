import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ revalidatePath: vi.fn(), admin: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.admin }));

import { revalidateAfterMutation, revalidateOnSuccess, revalidatePublicContent, withPrivateNoStore } from './public-revalidation';
import { POST } from '@/app/api/admin/revalidate/route';

beforeEach(() => vi.clearAllMocks());

describe('public content revalidation', () => {
  it('revalidates every public page from the root layout', () => {
    expect(revalidatePublicContent()).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('only revalidates after a successful mutation response', async () => {
    const ok = revalidateOnSuccess(async () => new Response(null, { status: 200 }));
    const failed = revalidateOnSuccess(async () => new Response(null, { status: 400 }));
    await failed();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
    await ok();
    expect(mocks.revalidatePath).toHaveBeenCalledTimes(1);
  });

  it('does not throw outside the Next runtime', () => {
    mocks.revalidatePath.mockImplementationOnce(() => { throw new Error('static generation store missing'); });
    vi.spyOn(console, 'warn').mockImplementationOnce(() => undefined);
    expect(revalidatePublicContent()).toBe(false);
  });

  it('rejects revalidation requests without an admin session', async () => {
    mocks.admin.mockResolvedValue(null);
    const response = await POST();
    expect(response.status).toBe(401);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();

    mocks.admin.mockResolvedValue({ email: 'admin@example.com' });
    expect((await POST()).status).toBe(200);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('admin revalidate endpoint reports failure honestly instead of ok:true', async () => {
    mocks.admin.mockResolvedValue({ email: 'admin@example.com' });
    mocks.revalidatePath.mockImplementationOnce(() => { throw new Error('store missing'); });
    vi.spyOn(console, 'warn').mockImplementationOnce(() => undefined);
    const response = await POST();
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ ok: false, revalidated: false, revalidationFailed: true });
  });

  it('revalidateAfterMutation annotates committed mutations with the real revalidation outcome', async () => {
    const handler = revalidateAfterMutation(async () => Response.json({ ok: true, item: { id: 'a' } }));
    expect(await (await handler()).json()).toEqual({ ok: true, item: { id: 'a' }, revalidated: true });

    mocks.revalidatePath.mockImplementationOnce(() => { throw new Error('store missing'); });
    vi.spyOn(console, 'warn').mockImplementationOnce(() => undefined);
    const failed = await handler();
    expect(failed.status).toBe(200);
    const body = await failed.json();
    expect(body).toMatchObject({ ok: true, item: { id: 'a' }, revalidated: false, revalidationFailed: true });
    expect(body.warning).toMatch(/gagal/i);
  });

  it('revalidateAfterMutation leaves failed mutations untouched and does not revalidate', async () => {
    const handler = revalidateAfterMutation(async () => Response.json({ error: 'x' }, { status: 404 }));
    const response = await handler();
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'x' });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('withPrivateNoStore marks every response private/no-store, including thrown errors', async () => {
    const ok = withPrivateNoStore(async () => Response.json({ ok: true }));
    expect((await ok()).headers.get('Cache-Control')).toBe('private, no-store');
    vi.spyOn(console, 'error').mockImplementationOnce(() => undefined);
    const thrown = await withPrivateNoStore(async () => { throw new Error('boom'); })();
    expect(thrown.status).toBe(500);
    expect(thrown.headers.get('Cache-Control')).toBe('private, no-store');
  });
});
