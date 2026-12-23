// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextRequest } from 'next/server';
import type { Testimonial } from '@/types';

const mocks = vi.hoisted(() => ({
  identity: vi.fn(),
  configured: vi.fn(),
  adminClient: vi.fn(),
  browserClient: vi.fn(),
  revalidatePath: vi.fn(),
  after: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>();
  return { ...actual, after: mocks.after };
});
vi.mock('@/lib/auth', () => ({ getAdminIdentity: mocks.identity }));
vi.mock('@/lib/supabase/server', () => ({
  isServerSupabaseConfigured: mocks.configured,
  createAdminServiceClient: mocks.adminClient,
}));
vi.mock('@/lib/supabase/client', () => ({
  isSupabaseConfigured: () => true,
  createClient: mocks.browserClient,
}));
vi.mock('@/components/admin/AdminFeedback', () => ({
  useAdminFeedback: () => ({ success: mocks.success, error: mocks.error }),
}));
vi.mock('@/components/admin/AdminImageInput', () => ({ AdminImageInput: () => null }));
vi.mock('@/components/visual/CharacterPerson', () => ({ CharacterPerson: () => null }));

// NOTE: Intentionally NOT mocking `@/lib/data-service` or `@/lib/testimonials-admin`
// so the real Admin UI -> data-service -> /api/admin/testimonials -> testimonials-admin -> IndexNow path is exercised end-to-end.
import AdminTestimonialsPage from './page';
import * as testimonialsCollectionRoute from '@/app/api/admin/testimonials/route';
import * as testimonialsSingleRoute from '@/app/api/admin/testimonials/[id]/route';
import { INDEXNOW_ENDPOINT, resetIndexNowDedupeCache } from '@/lib/indexnow';

const TEST_KEY = 'cafebabe1234567890abcdef12345678';
const ORIGINAL_KEY = process.env.INDEXNOW_KEY;
const ORIGINAL_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

const SEED_TESTIMONIAL: Testimonial = {
  id: 'test-cloud-1',
  author: 'Nabila Azzahra',
  role: 'Ketua Panitia BTS',
  school: 'SMAN 5 Surabaya',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop',
  rating: 5,
  quote: 'Hasil buku tahunan sangat rapi dan memuaskan.',
  year: 2025,
};

function createFakeTestimonialsCloudDb(initial: Testimonial[]) {
  let rows = initial.map((row) => ({ ...row }));

  const from = vi.fn((table: string) => {
    if (table !== 'testimonials') throw new Error(`Unexpected table: ${table}`);
    return {
      select: () => {
        let eqId: string | undefined;
        const chain = {
          order: () => chain,
          eq: (_col: string, val: string) => {
            eqId = val;
            return chain;
          },
          maybeSingle: async () => {
            const hit = rows.find((r) => r.id === eqId) ?? null;
            return { data: hit ? { ...hit } : null, error: null };
          },
          then: (resolve: (v: unknown) => unknown, reject: (r: unknown) => unknown) =>
            Promise.resolve({ data: rows.map((r) => ({ ...r })), error: null }).then(resolve, reject),
        };
        return chain;
      },
      insert: (row: Testimonial) => ({
        select: async () => {
          rows = [{ ...row }, ...rows];
          return { data: [{ id: row.id }], error: null };
        },
      }),
      update: (patch: Partial<Testimonial>) => ({
        eq: (_col: string, id: string) => ({
          select: async () => {
            const idx = rows.findIndex((r) => r.id === id);
            if (idx === -1) return { data: [], error: null };
            rows[idx] = { ...rows[idx], ...patch };
            return { data: [{ id }], error: null };
          },
        }),
      }),
      delete: () => ({
        eq: (_col: string, id: string) => ({
          select: async () => {
            const exists = rows.some((r) => r.id === id);
            rows = rows.filter((r) => r.id !== id);
            return { data: exists ? [{ id }] : [], error: null };
          },
        }),
      }),
    };
  });

  return {
    get rows() {
      return rows;
    },
    client: { from },
  };
}

describe('AdminTestimonialsPage real cloud-mode UI -> server route -> IndexNow integration', () => {
  let scheduledTasks: Array<() => Promise<unknown>>;
  let indexNowRequests: Array<{ url: string; body: Record<string, unknown> }>;
  let apiCalls: Array<{ method: string; path: string }>;
  let db: ReturnType<typeof createFakeTestimonialsCloudDb>;

  async function flushScheduledIndexNow() {
    while (scheduledTasks.length > 0) {
      const task = scheduledTasks.shift()!;
      await task();
    }
  }

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    if (ORIGINAL_KEY === undefined) delete process.env.INDEXNOW_KEY;
    else process.env.INDEXNOW_KEY = ORIGINAL_KEY;
    if (ORIGINAL_SITE_URL === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = ORIGINAL_SITE_URL;
  });

  beforeEach(() => {
    vi.clearAllMocks();
    resetIndexNowDedupeCache();
    process.env.INDEXNOW_KEY = TEST_KEY;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://yearbooksurabaya.com';

    scheduledTasks = [];
    indexNowRequests = [];
    apiCalls = [];

    mocks.after.mockImplementation((fn: () => Promise<unknown>) => {
      scheduledTasks.push(fn);
    });
    mocks.identity.mockResolvedValue({ email: 'admin@yearbooksurabaya.com', provider: 'supabase' });
    mocks.configured.mockReturnValue(true);

    // Proves browser-side Supabase client is NEVER used to bypass server routes.
    mocks.browserClient.mockImplementation(() => {
      throw new Error('Browser Supabase client must not be used for admin testimonial mutations');
    });

    db = createFakeTestimonialsCloudDb([SEED_TESTIMONIAL]);
    mocks.adminClient.mockReturnValue(db.client);

    // Wire browser fetch directly into the real Next.js Route Handlers and mock only the outbound IndexNow endpoint.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        const method = (init?.method ?? 'GET').toUpperCase();

        if (url === INDEXNOW_ENDPOINT) {
          indexNowRequests.push({
            url,
            body: JSON.parse(String(init?.body ?? '{}')),
          });
          return new Response(null, { status: 200 });
        }

        if (url === '/api/admin/revalidate') {
          throw new Error('Legacy /api/admin/revalidate bypass must not be called for testimonials');
        }

        apiCalls.push({ method, path: url });

        const req = new NextRequest(`http://localhost${url}`, {
          method,
          headers: init?.headers,
          body: init?.body,
        });

        if (url === '/api/admin/testimonials') {
          if (method === 'GET') return testimonialsCollectionRoute.GET(req);
          if (method === 'POST') return testimonialsCollectionRoute.POST(req);
        }

        const singleMatch = url.match(/^\/api\/admin\/testimonials\/([^/?#]+)$/);
        if (singleMatch) {
          const id = decodeURIComponent(singleMatch[1]);
          const ctx = { params: Promise.resolve({ id }) };
          if (method === 'GET') return testimonialsSingleRoute.GET(req, ctx);
          if (method === 'PUT') return testimonialsSingleRoute.PUT(req, ctx);
          if (method === 'DELETE') return testimonialsSingleRoute.DELETE(req, ctx);
        }

        throw new Error(`Unexpected fetch URL in test: ${method} ${url}`);
      }),
    );
  });

  it('routes create, no-op edit, real edit, and delete through /api/admin/testimonials with service_role persistence and IndexNow notifications', async () => {
    render(<AdminTestimonialsPage />);

    // Initial load uses GET /api/admin/testimonials (not browser Supabase client)
    await screen.findByText('Nabila Azzahra');
    expect(apiCalls).toEqual([{ method: 'GET', path: '/api/admin/testimonials' }]);
    expect(mocks.browserClient).not.toHaveBeenCalled();

    // 1. Create a new testimonial through the actual UI form -> POST /api/admin/testimonials -> IndexNow notified
    fireEvent.click(screen.getByRole('button', { name: /Tambah Testimoni/i }));
    fireEvent.change(screen.getByPlaceholderText(/Sarah Amelia/i), { target: { value: 'Rizky Pratama' } });
    fireEvent.change(screen.getByPlaceholderText(/Ketua Panitia BTS/i), { target: { value: 'Ketua OSIS' } });
    fireEvent.change(screen.getByPlaceholderText(/SMAN 1 Surabaya/i), { target: { value: 'SMAN 2 Surabaya' } });
    fireEvent.change(screen.getByPlaceholderText(/Tulis ulasan otentik/i), {
      target: { value: 'Tim sangat kooperatif dari pemotretan sampai cetak.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Terbitkan Testimoni/i }));

    await screen.findByText('Rizky Pratama');
    await flushScheduledIndexNow();

    expect(apiCalls.some((c) => c.method === 'POST' && c.path === '/api/admin/testimonials')).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
    expect(db.rows.some((r) => r.author === 'Rizky Pratama')).toBe(true);
    expect(indexNowRequests).toHaveLength(1);
    expect(indexNowRequests[0].body).toEqual({
      host: 'yearbooksurabaya.com',
      key: TEST_KEY,
      keyLocation: `https://yearbooksurabaya.com/${TEST_KEY}.txt`,
      urlList: ['https://yearbooksurabaya.com/'],
    });

    // 2. No-op edit on existing testimonial -> PUT /api/admin/testimonials/test-cloud-1 -> IndexNow suppressed
    indexNowRequests = [];
    resetIndexNowDedupeCache();
    const editButtons = screen.getAllByRole('button', { name: /^Edit$/i });
    // Second card is Nabila Azzahra (seed) after prepending Rizky Pratama
    fireEvent.click(editButtons[1]);
    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));

    await waitFor(() => {
      expect(apiCalls.some((c) => c.method === 'PUT' && c.path === '/api/admin/testimonials/test-cloud-1')).toBe(true);
    });
    await flushScheduledIndexNow();
    expect(indexNowRequests).toHaveLength(0);

    // 3. Real edit -> PUT /api/admin/testimonials/test-cloud-1 -> IndexNow notified
    const editButtonsAfter = screen.getAllByRole('button', { name: /^Edit$/i });
    fireEvent.click(editButtonsAfter[1]);
    fireEvent.change(screen.getByPlaceholderText(/Tulis ulasan otentik/i), {
      target: { value: 'Hasil cetak dan AR sangat memukau seluruh angkatan.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));

    await screen.findByText(/Hasil cetak dan AR sangat memukau seluruh angkatan/i);
    await flushScheduledIndexNow();
    expect(indexNowRequests).toHaveLength(1);
    expect(indexNowRequests[0].body.urlList).toEqual(['https://yearbooksurabaya.com/']);

    // 4. Delete testimonial -> DELETE /api/admin/testimonials/test-cloud-1 -> IndexNow notified
    indexNowRequests = [];
    resetIndexNowDedupeCache();
    const deleteButtons = screen.getAllByRole('button', { name: /^Hapus$/i });
    fireEvent.click(deleteButtons[1]);
    fireEvent.click(screen.getByRole('button', { name: /Ya, Hapus/i }));

    await waitFor(() => {
      expect(screen.queryByText('Nabila Azzahra')).toBeNull();
    });
    await flushScheduledIndexNow();
    expect(apiCalls.some((c) => c.method === 'DELETE' && c.path === '/api/admin/testimonials/test-cloud-1')).toBe(true);
    expect(db.rows.some((r) => r.id === 'test-cloud-1')).toBe(false);
    expect(indexNowRequests).toHaveLength(1);
    expect(indexNowRequests[0].body.urlList).toEqual(['https://yearbooksurabaya.com/']);
    expect(mocks.browserClient).not.toHaveBeenCalled();
  });

  it('rejects unauthenticated UI mutation cleanly without writing or notifying IndexNow', async () => {
    render(<AdminTestimonialsPage />);
    await screen.findByText('Nabila Azzahra');

    // Expire admin session before submitting
    mocks.identity.mockResolvedValue(null);

    fireEvent.click(screen.getByRole('button', { name: /Tambah Testimoni/i }));
    fireEvent.change(screen.getByPlaceholderText(/Sarah Amelia/i), { target: { value: 'Unauthorized User' } });
    fireEvent.change(screen.getByPlaceholderText(/Ketua Panitia BTS/i), { target: { value: 'Panitia' } });
    fireEvent.change(screen.getByPlaceholderText(/SMAN 1 Surabaya/i), { target: { value: 'SMAN 9' } });
    fireEvent.change(screen.getByPlaceholderText(/Tulis ulasan otentik/i), { target: { value: 'Tes gagal auth.' } });
    fireEvent.click(screen.getByRole('button', { name: /Terbitkan Testimoni/i }));

    await waitFor(() => {
      expect(mocks.error).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Kesalahan Sistem',
          message: expect.stringMatching(/Sesi admin tidak valid/i),
        }),
      );
    });
    await flushScheduledIndexNow();
    expect(db.rows).toHaveLength(1);
    expect(indexNowRequests).toHaveLength(0);
    expect(mocks.browserClient).not.toHaveBeenCalled();
  });
});
