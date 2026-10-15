import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getMembersRoute, POST as createMemberRoute } from './route';
import {
  GET as getMemberByIdRoute,
  PUT as updateMemberRoute,
  DELETE as deleteMemberRoute,
} from './[id]/route';

describe('Admin Members API Routes', () => {
  it('rejects unauthorized requests with 401', async () => {
    const unauthReq = new NextRequest('http://localhost:3000/api/admin/members', {
      method: 'GET',
    });
    const res = await getMembersRoute(unauthReq);
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toBeDefined();

    const postReq = new NextRequest('http://localhost:3000/api/admin/members', {
      method: 'POST',
      body: JSON.stringify({ name: 'Test' }),
    });
    const postRes = await createMemberRoute(postReq);
    expect(postRes.status).toBe(401);
  });

  it('rejects unauthorized single member routes with 401', async () => {
    const unauthReq = new NextRequest('http://localhost:3000/api/admin/members/test-id', {
      method: 'GET',
    });
    const res = await getMemberByIdRoute(unauthReq, { params: Promise.resolve({ id: 'test-id' }) });
    expect(res.status).toBe(401);

    const putReq = new NextRequest('http://localhost:3000/api/admin/members/test-id', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Updated' }),
    });
    const putRes = await updateMemberRoute(putReq, { params: Promise.resolve({ id: 'test-id' }) });
    expect(putRes.status).toBe(401);

    const delReq = new NextRequest('http://localhost:3000/api/admin/members/test-id', {
      method: 'DELETE',
    });
    const delRes = await deleteMemberRoute(delReq, { params: Promise.resolve({ id: 'test-id' }) });
    expect(delRes.status).toBe(401);
  });
});
