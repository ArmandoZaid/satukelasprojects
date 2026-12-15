import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { PUT } from './route';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(), configured: vi.fn(), client: vi.fn(),
  readLocal: vi.fn(), writeLocal: vi.fn(), from: vi.fn(), revalidatePath: vi.fn(),
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.client,
}));
vi.mock('@/lib/local-content-store', () => ({
  readLocalContent: mocks.readLocal, writeLocalContent: mocks.writeLocal,
}));

const catalog = {
  portfolio_categories: [{ id: 'custom', label: 'Custom' }],
  concept_categories: [{ id: 'retro', label: 'Retro' }],
  concepts: [{ id: 'c1', title: 'Konsep' }],
};
const existing = { hero_title: 'Lama', ...catalog };
const context = { params: Promise.resolve({ resource: 'homepage' }) };
const put = (data: unknown) => PUT(new NextRequest('http://localhost/api/admin/content/homepage', {
  method: 'PUT', body: JSON.stringify(data),
}), context);

function cloudStore() {
  const upsert = vi.fn().mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [{ id: 'default' }], error: null }) });
  mocks.from.mockReturnValue({
    select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: existing }, error: null }) }) }),
    upsert,
  });
  return upsert;
}

describe('homepage content API: about studio image', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.identity.mockResolvedValue({ email: 'admin@example.test', provider: 'local' });
    mocks.client.mockReturnValue({ from: mocks.from });
    mocks.readLocal.mockResolvedValue(existing);
    mocks.writeLocal.mockResolvedValue(undefined);
  });

  it('stores the about image in homepage_content.content (cloud) without dropping catalog fields', async () => {
    mocks.configured.mockReturnValue(true);
    const upsert = cloudStore();
    const response = await put({ hero_title: 'Lama', about_image_url: '/uploads/r2/media/foto.jpg', about_image_alt: 'Kru memotret', portfolio_categories: [] });
    expect(response.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({
      id: 'default',
      content: { ...existing, about_image_url: '/uploads/r2/media/foto.jpg', about_image_alt: 'Kru memotret' },
    }));
  });

  it('stores trimmed values locally while preserving catalog fields', async () => {
    mocks.configured.mockReturnValue(false);
    const response = await put({ about_image_url: ' /uploads/170-foto.jpg ', about_image_alt: ' Kru memotret ', concepts: [] });
    expect(response.status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledExactlyOnceWith('homepage', {
      ...existing, about_image_url: '/uploads/170-foto.jpg', about_image_alt: 'Kru memotret',
    });
  });

  it('clears back to defaults with empty values', async () => {
    mocks.configured.mockReturnValue(false);
    mocks.readLocal.mockResolvedValue({ ...existing, about_image_url: '/uploads/a.jpg', about_image_alt: 'A' });
    const response = await put({ about_image_url: '', about_image_alt: '' });
    expect(response.status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledWith('homepage', { ...existing, about_image_url: '', about_image_alt: '' });
  });

  it.each([
    { about_image_url: 'javascript:alert(1)', about_image_alt: 'x' },
    { about_image_url: 'data:image/png;base64,AAAA', about_image_alt: 'x' },
    { about_image_url: 'https://evil.example.com/foto.jpg', about_image_alt: 'x' },
    { about_image_url: '/uploads/a.jpg', about_image_alt: 'x'.repeat(201) },
    { about_image_url: '/uploads/a.jpg', about_image_alt: '' },
  ])('rejects invalid input %j before touching storage', async (payload) => {
    mocks.configured.mockReturnValue(true);
    const response = await put(payload);
    expect(response.status).toBe(400);
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.writeLocal).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('revalidates public pages (including /about) after a successful save', async () => {
    mocks.configured.mockReturnValue(false);
    const body = await (await put({ about_image_url: '/uploads/a.jpg', about_image_alt: 'A' })).json();
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
    expect(body).toMatchObject({ ok: true, revalidated: true });
  });

  it('rejects clearing the alt while the stored row keeps a custom image (local)', async () => {
    mocks.configured.mockReturnValue(false);
    mocks.readLocal.mockResolvedValue({ ...existing, about_image_url: '/uploads/a.jpg', about_image_alt: 'A' });
    const response = await put({ about_image_alt: '' });
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/alt/i);
    expect(mocks.writeLocal).not.toHaveBeenCalled();
  });

  it('rejects clearing the alt while the stored row keeps a custom image (cloud)', async () => {
    mocks.configured.mockReturnValue(true);
    const upsert = vi.fn();
    mocks.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle: vi.fn().mockResolvedValue({ data: { content: { ...existing, about_image_url: '/uploads/a.jpg', about_image_alt: 'A' } }, error: null }) }) }),
      upsert,
    });
    const response = await put({ about_image_alt: '' });
    expect(response.status).toBe(400);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('accepts a new image URL when the stored row already has alt text', async () => {
    mocks.configured.mockReturnValue(false);
    mocks.readLocal.mockResolvedValue({ ...existing, about_image_url: '/uploads/a.jpg', about_image_alt: 'A' });
    const response = await put({ about_image_url: '/uploads/b.jpg' });
    expect(response.status).toBe(200);
    expect(mocks.writeLocal).toHaveBeenCalledWith('homepage', { ...existing, about_image_url: '/uploads/b.jpg', about_image_alt: 'A' });
  });
});
