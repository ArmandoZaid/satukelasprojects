import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AdminFeedbackProvider } from '@/components/admin/AdminFeedback';
import { YearbookPdfUpload } from './YearbookPdfUpload';
import type { YearbookRecord } from '@/lib/yearbook-management';

describe('YearbookPdfUpload component', () => {
  const defaultProps = {
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    onUploadSuccess: vi.fn(),
  };

  it('renders upload form with file input and no manual metadata or theme fields', () => {
    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <YearbookPdfUpload {...defaultProps} />
      </AdminFeedbackProvider>
    );

    expect(markup).toContain('type="file"');
    expect(markup).toContain('accept=".pdf,application/pdf"');
    expect(markup).toContain('Sekolah Demo Cakrawala');
    expect(markup).toContain('Maksimal 50 MB');
    expect(markup).toContain('Unggah PDF Buku Tahunan');

    // Confirm strict absence of manual metadata/editor inputs
    const forbiddenFields = [
      'slug',
      'cohort',
      'edition',
      'description',
      'coverImage',
      'Palet Tema',
      'accent',
      'paper',
      'ink',
      'Tambah Halaman',
      'JSON',
    ];
    for (const field of forbiddenFields) {
      expect(markup).not.toContain(field);
    }
  });

  it('renders replacement mode banner and cancel button when replacementTarget is provided', () => {
    const targetBook: YearbookRecord = {
      id: 'yb-123',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      slug: 'buku-2024',
      title: 'Buku Angkatan 2024',
      cohort: 'Angkatan 2024',
      year: 2024,
      edition: 'PDF',
      description: '',
      accent: '#FD5392',
      secondary: '#4150B1',
      paper: '#FFF9F1',
      ink: '#111111',
      featured: false,
      tags: [],
      pages: [],
      isPublished: true,
      createdAt: '2026-10-15T00:00:00Z',
    };

    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <YearbookPdfUpload
          {...defaultProps}
          replacementTarget={targetBook}
          onCancelReplacement={vi.fn()}
        />
      </AdminFeedbackProvider>
    );

    expect(markup).toContain('Mengganti PDF untuk:');
    expect(markup).toContain('Buku Angkatan 2024');
    expect(markup).toContain('Batal Ganti');
    expect(markup).toContain('Unggah &amp; Ganti PDF');
  });

  it('renders optional cover upload input specifying 3 MB limit matching MAX_UPLOAD_IMAGE_BYTES', () => {
    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <YearbookPdfUpload {...defaultProps} />
      </AdminFeedbackProvider>
    );

    expect(markup).toContain('Sampul Buku Digital');
    expect(markup).toContain('maks 3 MB');
    expect(markup).toContain('accept="image/jpeg,image/png,image/webp"');
  });

  it('initializes title input with replacementTarget title in replacement mode', () => {
    const targetBook: YearbookRecord = {
      id: 'yb-456',
      schoolId: 'school-cakrawala',
      schoolName: 'Sekolah Demo Cakrawala',
      slug: 'buku-2025',
      title: 'Buku Angkatan 2025 Emas',
      cohort: 'Angkatan 2025',
      year: 2025,
      edition: 'PDF',
      description: '',
      accent: '#FD5392',
      secondary: '#4150B1',
      paper: '#FFF9F1',
      ink: '#111111',
      featured: false,
      tags: [],
      pages: [],
      isPublished: true,
      createdAt: '2026-10-15T00:00:00Z',
    };

    const markup = renderToStaticMarkup(
      <AdminFeedbackProvider>
        <YearbookPdfUpload
          {...defaultProps}
          replacementTarget={targetBook}
          onCancelReplacement={vi.fn()}
        />
      </AdminFeedbackProvider>
    );

    expect(markup).toContain('value="Buku Angkatan 2025 Emas"');
  });
});
