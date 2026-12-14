// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { adminHeaderLayout } from './admin-header-layout';
import { AdminHeader } from './AdminHeader';

vi.mock('@/lib/supabase/client', () => ({
  isSupabaseConfigured: () => false,
}));

vi.mock('@/app/admin/actions', () => ({
  logoutAction: vi.fn(),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('adminHeaderLayout', () => {
  it('menyusun aksi dalam grid dua kolom pada viewport sempit', () => {
    expect(adminHeaderLayout.actions).toContain('grid-cols-2');
    expect(adminHeaderLayout.status).toContain('col-span-2');
    expect(adminHeaderLayout.action).toContain('w-full');
  });
});

describe('AdminHeader legacy article cache cleanup', () => {
  it('clears legacy satukelas_articles from localStorage on mount and on logout submit', () => {
    localStorage.setItem('satukelas_articles', JSON.stringify([{ id: 'legacy-draft' }]));
    render(<AdminHeader email="admin@example.test" />);

    expect(localStorage.getItem('satukelas_articles')).toBeNull();

    localStorage.setItem('satukelas_articles', JSON.stringify([{ id: 'legacy-draft-2' }]));
    const logoutBtn = screen.getByRole('button', { name: /Keluar/i });
    fireEvent.submit(logoutBtn.closest('form')!);
    expect(localStorage.getItem('satukelas_articles')).toBeNull();
  });
});

describe('AdminHeader legacy portfolio cache cleanup', () => {
  it('removes cached portfolio rows (which may include hidden entries) on mount and after logout', () => {
    const hidden = JSON.stringify([{ id: 'rahasia', is_hidden: true }]);
    localStorage.setItem('satukelas_portfolio', hidden);
    render(<AdminHeader email="admin@example.test" />);
    expect(localStorage.getItem('satukelas_portfolio')).toBeNull();

    localStorage.setItem('satukelas_portfolio', hidden);
    fireEvent.submit(screen.getByRole('button', { name: /Keluar/i }).closest('form')!);
    expect(localStorage.getItem('satukelas_portfolio')).toBeNull();
    expect(localStorage.getItem('satukelas_articles')).toBeNull();
    expect(localStorage.length).toBe(0);
  });
});
