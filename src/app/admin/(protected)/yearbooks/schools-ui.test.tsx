// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminYearbooksPage from './page';

const { feedback } = vi.hoisted(() => ({ feedback: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/components/admin/AdminFeedback', () => ({ useAdminFeedback: () => feedback }));
vi.mock('@/components/admin/YearbookPdfUpload', () => ({
  YearbookPdfUpload: ({ schoolId }: { schoolId: string }) => <div data-testid="pdf-upload">{schoolId}</div>,
}));

const school = { id: 'school-live', slug: 'sekolah-live', name: 'Sekolah Live', city: 'Malang' };
let catalog: typeof school[];
let rejectDelete: boolean;
let rejectList: boolean;
let requests: Array<{ url: string; method: string; body?: Record<string, unknown> }>;

beforeEach(() => {
  catalog = [{ ...school }];
  rejectDelete = false;
  rejectList = false;
  requests = [];
  feedback.success.mockClear();
  feedback.error.mockClear();
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method || 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    requests.push({ url, method, body });
    if (url === '/api/admin/yearbooks') return Response.json([]);
    if (method === 'GET') return rejectList ? Response.json({ error: 'Katalog tidak tersedia.' }, { status: 500 }) : Response.json(catalog);
    if (method === 'POST') {
      const created = { ...body, id: 'school-new', slug: 'school-new' };
      return Response.json(created, { status: 201 });
    }
    if (method === 'PUT') return Response.json({ success: true, data: { ...school, ...body } });
    if (method === 'DELETE') return rejectDelete
      ? Response.json({ error: 'Masih terdapat 1 buku tahunan digital terkait.' }, { status: 409 })
      : Response.json({ success: true });
    return Response.json({}, { status: 404 });
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

async function selectSchool() {
  await screen.findByRole('option', { name: school.name });
  fireEvent.change(screen.getByLabelText('Sekolah'), { target: { value: school.id } });
}

describe('dynamic admin school CRUD', () => {
  it('creates a school and automatically selects it for PDF-only uploading', async () => {
    render(<AdminYearbooksPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tambah sekolah' }));
    const name = screen.getByLabelText('Nama sekolah');
    expect(document.activeElement).toBe(name);
    fireEvent.change(name, { target: { value: 'SMA Baru' } });
    fireEvent.change(screen.getByLabelText('Kota'), { target: { value: 'Batu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan sekolah' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByTestId('pdf-upload').textContent).toBe('school-new');
    expect(requests.find((r) => r.method === 'POST')?.body).toMatchObject({ name: 'SMA Baru', city: 'Batu' });
    expect(feedback.success).toHaveBeenCalled();
  });

  it('edits the selected school and clears optional fields explicitly', async () => {
    render(<AdminYearbooksPage />);
    await selectSchool();
    fireEvent.click(screen.getByRole('button', { name: 'Edit sekolah' }));
    fireEvent.change(screen.getByLabelText('Nama sekolah'), { target: { value: 'Sekolah Revisi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan perubahan' }));
    await screen.findByRole('option', { name: 'Sekolah Revisi' });
    expect(requests.find((r) => r.method === 'PUT')?.body).toMatchObject({ name: 'Sekolah Revisi', established_year: null, address: null });
    expect(screen.getByTestId('pdf-upload').textContent).toBe(school.id);
  });

  it('confirms deletion and leaves a genuinely empty catalog after removing the last school', async () => {
    render(<AdminYearbooksPage />);
    await selectSchool();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus sekolah' }));
    expect(requests.some((r) => r.method === 'DELETE')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Ya, hapus sekolah' }));
    await screen.findByText('Belum ada sekolah. Tambahkan sekolah untuk mulai mengunggah PDF.');
    expect(screen.queryByTestId('pdf-upload')).toBeNull();
    expect(screen.queryByRole('option', { name: school.name })).toBeNull();
    expect(screen.queryByRole('option', { name: /Demo/ })).toBeNull();
  });

  it('keeps the school and displays the server error when related books block deletion', async () => {
    rejectDelete = true;
    render(<AdminYearbooksPage />);
    await selectSchool();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus sekolah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ya, hapus sekolah' }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Masih terdapat 1 buku tahunan digital terkait.');
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('option', { name: school.name })).toBeTruthy();
  });

  it('does not substitute default demo schools for an empty successful response', async () => {
    catalog = [];
    render(<AdminYearbooksPage />);
    await screen.findByText('Belum ada sekolah. Tambahkan sekolah untuk mulai mengunggah PDF.');
    expect(screen.queryByRole('option', { name: /Demo/ })).toBeNull();
  });

  it('shows a retry action when the school request fails instead of using static schools', async () => {
    rejectList = true;
    render(<AdminYearbooksPage />);
    await screen.findByText('Katalog tidak tersedia.');
    expect(screen.queryByRole('option', { name: /Demo/ })).toBeNull();
    rejectList = false;
    fireEvent.click(screen.getByRole('button', { name: 'Coba muat sekolah lagi' }));
    await screen.findByRole('option', { name: school.name });
  });

  it('keeps unsaved values in the dialog when the server rejects saving', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => init?.method === 'POST'
      ? Response.json({ error: 'Sekolah sudah terdaftar.' }, { status: 409 })
      : Response.json([])));
    render(<AdminYearbooksPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tambah sekolah' }));
    fireEvent.change(screen.getByLabelText('Nama sekolah'), { target: { value: 'SMA Duplikat' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan sekolah' }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Sekolah sudah terdaftar.');
    expect((screen.getByLabelText('Nama sekolah') as HTMLInputElement).value).toBe('SMA Duplikat');
    expect(feedback.success).not.toHaveBeenCalled();
  });

  it('keeps keyboard focus inside the school form', () => {
    render(<AdminYearbooksPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tambah sekolah' }));
    const last = screen.getByRole('button', { name: 'Simpan sekolah' });
    const first = screen.getByRole('button', { name: 'Tutup dialog sekolah' });
    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('closes with Escape and returns focus to the triggering button', async () => {
    render(<AdminYearbooksPage />);
    const trigger = screen.getByRole('button', { name: 'Tambah sekolah' });
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
});
