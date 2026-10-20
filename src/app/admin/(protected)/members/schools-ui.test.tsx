// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import AdminMembersPage from './page';
const { feedback } = vi.hoisted(() => ({ feedback: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/components/admin/AdminFeedback', () => ({ useAdminFeedback: () => feedback }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('dynamic schools in member administration', () => {
  it('does not offer static schools or member creation when the catalog is empty', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json([])));
    render(<AdminMembersPage />);
    await screen.findByText('Belum ada sekolah. Tambahkan melalui halaman Buku Digital terlebih dahulu.');
    expect(screen.queryByRole('option', { name: /Demo/ })).toBeNull();
    expect((screen.getByRole('button', { name: /Tambah Member/i }) as HTMLButtonElement).disabled).toBe(true);
  });
  it('uses newly created schools in both the member filter and account form', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => Response.json(url === '/api/admin/schools' ? [{ id: 'school-dynamic', name: 'SMA Dinamis' }] : [])));
    render(<AdminMembersPage />);
    await screen.findByRole('option', { name: 'SMA Dinamis' });
    fireEvent.click(screen.getByRole('button', { name: /Tambah Member/i }));
    expect(screen.getAllByRole('option', { name: 'SMA Dinamis' })).toHaveLength(2);
    expect(screen.queryByRole('option', { name: /Demo/ })).toBeNull();
  });
});
