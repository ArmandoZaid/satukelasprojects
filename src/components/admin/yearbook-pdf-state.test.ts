import { describe, expect, it, vi } from 'vitest';
import {
  validatePdfFile,
  filterYearbooksBySchool,
  isPdfYearbook,
  formatFileSize,
  buildPdfUploadFormData,
  getYearbookSourceType,
  uploadYearbookPdf,
  toggleYearbookPublishStatus,
  deleteYearbookRecord,
} from './yearbook-pdf-state';
import type { YearbookRecord } from '@/lib/yearbook-management';

describe('yearbook-pdf-state helpers', () => {
  describe('validatePdfFile', () => {
    it('approves valid PDF file under 50MB', () => {
      const file = new File(['%PDF-1.4 dummy content'], 'buku-2024.pdf', { type: 'application/pdf' });
      const result = validatePdfFile(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('rejects non-pdf extension', () => {
      const file = new File(['test'], 'photo.png', { type: 'image/png' });
      const result = validatePdfFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('PDF');
    });

    it('rejects empty file', () => {
      const file = new File([], 'empty.pdf', { type: 'application/pdf' });
      const result = validatePdfFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('kosong');
    });

    it('rejects file larger than 50MB', () => {
      const largeFile = {
        name: 'huge.pdf',
        size: 50 * 1024 * 1024 + 1,
        type: 'application/pdf',
      } as unknown as File;
      const result = validatePdfFile(largeFile);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('50 MB');
    });

    it('accepts valid PDF with empty mime type when extension is .pdf', () => {
      const file = new File(['content'], 'document.PDF', { type: '' });
      const result = validatePdfFile(file);
      expect(result.valid).toBe(true);
    });
  });

  describe('filterYearbooksBySchool', () => {
    const mockBooks: YearbookRecord[] = [
      {
        id: 'yb-1',
        schoolId: 'school-cakrawala',
        schoolName: 'Sekolah Demo Cakrawala',
        slug: 'cakrawala-2024',
        title: 'Buku 2024',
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
        pdf: {
          url: '/api/yearbooks/yb-1/pdf',
          filename: 'yb-1.pdf',
          originalName: 'buku-2024.pdf',
          pageCount: 64,
          size: 15000000,
        },
        isPublished: true,
        createdAt: '2026-10-15T00:00:00Z',
      },
      {
        id: 'yb-2',
        schoolId: 'school-arunika',
        schoolName: 'Sekolah Demo Arunika',
        slug: 'arunika-2024',
        title: 'Buku Arunika',
        cohort: 'Angkatan 2024',
        year: 2024,
        edition: 'Legacy',
        description: '',
        accent: '#FD5392',
        secondary: '#4150B1',
        paper: '#FFF9F1',
        ink: '#111111',
        featured: false,
        tags: [],
        pages: [],
        isPublished: false,
        createdAt: '2026-10-15T00:00:00Z',
      },
    ];

    it('returns only yearbooks belonging to the selected school', () => {
      const result = filterYearbooksBySchool(mockBooks, 'school-cakrawala');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('yb-1');
    });

    it('returns empty array when schoolId is empty', () => {
      expect(filterYearbooksBySchool(mockBooks, '')).toEqual([]);
    });

    it('returns empty array when no books match', () => {
      expect(filterYearbooksBySchool(mockBooks, 'school-nonexistent')).toEqual([]);
    });
  });

  describe('isPdfYearbook and getYearbookSourceType', () => {
    const pdfBook: YearbookRecord = {
      id: 'yb-1',
      schoolId: 'school-1',
      schoolName: 'School 1',
      slug: 'slug-1',
      title: 'PDF Book',
      cohort: '2024',
      year: 2024,
      edition: 'PDF',
      description: '',
      accent: '',
      secondary: '',
      paper: '',
      ink: '',
      featured: false,
      tags: [],
      pages: [],
      pdf: {
        url: '/pdf/1',
        filename: '1.pdf',
        originalName: '1.pdf',
        pageCount: 10,
        size: 1000,
      },
      isPublished: true,
      createdAt: '',
    };

    const legacyBook: YearbookRecord = {
      ...pdfBook,
      id: 'yb-2',
      pdf: undefined,
    };

    it('identifies PDF books', () => {
      expect(isPdfYearbook(pdfBook)).toBe(true);
      expect(getYearbookSourceType(pdfBook)).toBe('pdf');
    });

    it('identifies Legacy books', () => {
      expect(isPdfYearbook(legacyBook)).toBe(false);
      expect(getYearbookSourceType(legacyBook)).toBe('legacy');
    });
  });

  describe('formatFileSize', () => {
    it('formats bytes into KB and MB properly', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(1024)).toBe('1.0 KB');
      expect(formatFileSize(15.5 * 1024 * 1024)).toBe('15.5 MB');
    });
  });

  describe('buildPdfUploadFormData', () => {
    it('builds FormData with schoolId and file', () => {
      const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      const formData = buildPdfUploadFormData({
        schoolId: 'school-123',
        file,
      });
      expect(formData.get('schoolId')).toBe('school-123');
      expect(formData.get('file')).toBe(file);
      expect(formData.get('yearbookId')).toBeNull();
    });

    it('includes yearbookId when replacing', () => {
      const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      const formData = buildPdfUploadFormData({
        schoolId: 'school-123',
        file,
        yearbookId: 'yb-target',
      });
      expect(formData.get('schoolId')).toBe('school-123');
      expect(formData.get('file')).toBe(file);
      expect(formData.get('yearbookId')).toBe('yb-target');
    });
  });

  describe('uploadYearbookPdf', () => {
    it('submits multipart form and returns created yearbook record on success', async () => {
      const file = new File(['%PDF content'], 'buku.pdf', { type: 'application/pdf' });
      const mockResult: Partial<YearbookRecord> = {
        id: 'yb-created',
        title: 'Buku',
        schoolId: 'school-cakrawala',
      };

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => mockResult,
      });

      const result = await uploadYearbookPdf({
        schoolId: 'school-cakrawala',
        file,
        fetchFn: fetchMock as unknown as typeof fetch,
      });

      expect(result).toEqual(mockResult);
      expect(fetchMock).toHaveBeenCalledWith('/api/admin/yearbooks/pdf', expect.objectContaining({
        method: 'POST',
      }));
    });

    it('throws error with message on failure response', async () => {
      const file = new File(['%PDF content'], 'buku.pdf', { type: 'application/pdf' });
      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: 'PDF terlalu besar. Batas unggahan 50 MB.' }),
      });

      await expect(
        uploadYearbookPdf({
          schoolId: 'school-cakrawala',
          file,
          fetchFn: fetchMock as unknown as typeof fetch,
        })
      ).rejects.toThrow('PDF terlalu besar. Batas unggahan 50 MB.');
    });
  });

  describe('toggleYearbookPublishStatus', () => {
    it('sends PUT request with isPublished payload', async () => {
      const mockResult: Partial<YearbookRecord> = {
        id: 'yb-1',
        isPublished: true,
      };

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockResult,
      });

      const result = await toggleYearbookPublishStatus({
        id: 'yb-1',
        nextStatus: true,
        fetchFn: fetchMock as unknown as typeof fetch,
      });

      expect(result).toEqual(mockResult);
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/yearbooks/yb-1',
        expect.objectContaining({
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isPublished: true }),
        })
      );
    });

    it('throws on PUT failure', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Gagal mengubah status.' }),
      });

      await expect(
        toggleYearbookPublishStatus({
          id: 'yb-1',
          nextStatus: false,
          fetchFn: fetchMock as unknown as typeof fetch,
        })
      ).rejects.toThrow('Gagal mengubah status.');
    });
  });

  describe('deleteYearbookRecord', () => {
    it('sends DELETE request and succeeds', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      });

      await expect(
        deleteYearbookRecord({
          id: 'yb-delete-me',
          fetchFn: fetchMock as unknown as typeof fetch,
        })
      ).resolves.toBeUndefined();

      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/yearbooks/yb-delete-me',
        expect.objectContaining({ method: 'DELETE' })
      );
    });

    it('throws on DELETE failure', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Buku tahunan tidak ditemukan.' }),
      });

      await expect(
        deleteYearbookRecord({
          id: 'yb-missing',
          fetchFn: fetchMock as unknown as typeof fetch,
        })
      ).rejects.toThrow('Buku tahunan tidak ditemukan.');
    });
  });
});
