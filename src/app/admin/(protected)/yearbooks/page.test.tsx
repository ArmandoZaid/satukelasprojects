import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AdminFeedbackProvider } from '@/components/admin/AdminFeedback';
import AdminYearbooksPage from './page';
import { DEFAULT_SCHOOLS } from '@/lib/schools-shared';

describe('admin yearbook school context', () => {
  it('starts without a selected school and keeps uploading behind that explicit choice', () => {
    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <AdminYearbooksPage />
      </AdminFeedbackProvider>
    );

    expect(markup).toContain('Pilih sekolah');
    expect(markup).toMatch(/<option value="" selected="">Pilih sekolah<\/option>/);
    expect(markup).toContain('Pilih sekolah untuk mengunggah dan mengelola PDF buku tahunan.');
    expect(markup).not.toContain('type="file"');

    for (const removed of [
      'Tambah Buku Baru',
      'Total Buku',
      'Palet Tema',
      'Semua Sekolah',
      'Sunting Buku',
      'metadata &amp; tema',
      'metadata & tema',
    ]) {
      expect(markup).not.toContain(removed);
    }
  });

  it('waits for the persisted catalog instead of rendering static default schools', () => {
    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <AdminYearbooksPage />
      </AdminFeedbackProvider>
    );

    expect(markup).toContain('Memuat daftar sekolah...');
    for (const school of DEFAULT_SCHOOLS) {
      expect(markup).not.toContain(school.name);
    }
  });

  it('does not link to non-existent admin reader slug routes', () => {
    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <AdminYearbooksPage />
      </AdminFeedbackProvider>
    );

    // Reader routes are member-only authenticated under /yearbooks/[slug]
    expect(markup).not.toContain('href="/yearbooks/');
  });
});
