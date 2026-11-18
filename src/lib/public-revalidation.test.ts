import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ revalidatePath: vi.fn(), admin: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.admin }));

import { revalidateOnSuccess, revalidatePublicContent } from './public-revalidation';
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
});
