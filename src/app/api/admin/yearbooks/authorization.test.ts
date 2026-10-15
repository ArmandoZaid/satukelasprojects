import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { getAdminIdentity, LOCAL_ADMIN_COOKIE, signSessionToken } from '@/lib/auth';
import { getYearbooks, getYearbookById, createYearbook, updateYearbook, deleteYearbook } from '@/lib/yearbook-management';
import { GET, POST } from './route';
import { GET as single, PUT, DELETE } from './[id]/route';

vi.mock('@/lib/auth', async (load) => ({
  ...await load<typeof import('@/lib/auth')>(),
  getAdminIdentity: vi.fn(),
}));
vi.mock('@/lib/yearbook-management', () => ({
  getYearbooks: vi.fn().mockResolvedValue([]),
  getYearbookById: vi.fn().mockResolvedValue({ id: 'book' }),
  createYearbook: vi.fn(), updateYearbook: vi.fn(), deleteYearbook: vi.fn(),
}));
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe('central yearbook admin authorization', () => {
  it('never lets a local cookie override a denied central admin identity', async () => {
    vi.stubEnv('ADMIN_EMAIL', 'admin@example.test');
    vi.stubEnv('ADMIN_SESSION_SECRET', 'test-only-secret-of-at-least-32-characters');
    vi.mocked(getAdminIdentity).mockResolvedValue(null);
    const cookie = `${LOCAL_ADMIN_COOKIE}=${signSessionToken({ email: 'admin@example.test' })}`;
    const request = (method: string) => new NextRequest('http://localhost/api/admin/yearbooks/book', {
      method, headers: { cookie }, ...(method === 'POST' || method === 'PUT' ? { body: '{}' } : {}),
    });
    const context = { params: Promise.resolve({ id: 'book' }) };
    for (const response of [
      await GET(request('GET')), await POST(request('POST')),
      await single(request('GET'), context), await PUT(request('PUT'), context),
      await DELETE(request('DELETE'), context),
    ]) expect(response.status).toBe(401);
    for (const query of [getYearbooks, getYearbookById, createYearbook, updateYearbook, deleteYearbook]) {
      expect(query).not.toHaveBeenCalled();
    }
  });
});
