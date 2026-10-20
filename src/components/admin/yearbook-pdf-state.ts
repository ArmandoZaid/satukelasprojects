import type { YearbookRecord } from '@/lib/yearbook-management';
import { MAX_YEARBOOK_PDF_BYTES } from '@/lib/yearbook-pdf-shared';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePdfFile(file?: File | { name: string; size: number; type?: string } | null): FileValidationResult {
  if (!file) {
    return { valid: false, error: 'Silakan pilih file PDF buku tahunan.' };
  }

  const name = typeof file.name === 'string' ? file.name : '';
  if (!name.toLowerCase().endsWith('.pdf')) {
    return { valid: false, error: 'File harus berformat PDF (.pdf).' };
  }

  if (file.type && file.type !== 'application/pdf' && file.type !== 'application/x-pdf') {
    return { valid: false, error: 'Tipe file tidak valid. Pastikan file adalah dokumen PDF.' };
  }

  if (!file.size || file.size <= 0) {
    return { valid: false, error: 'File PDF kosong atau tidak terbaca.' };
  }

  if (file.size > MAX_YEARBOOK_PDF_BYTES) {
    return {
      valid: false,
      error: 'Ukuran file melebihi batas maksimal 50 MB.',
    };
  }

  return { valid: true };
}

export function filterYearbooksBySchool(yearbooks: YearbookRecord[], schoolId: string): YearbookRecord[] {
  if (!schoolId) return [];
  return yearbooks.filter((yb) => yb.schoolId === schoolId);
}

export function isPdfYearbook(yearbook: YearbookRecord): boolean {
  return Boolean(yearbook.pdf && yearbook.pdf.url);
}

export function getYearbookSourceType(yearbook: YearbookRecord): 'pdf' | 'legacy' {
  return isPdfYearbook(yearbook) ? 'pdf' : 'legacy';
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  if (exponent === 0) return `${bytes} B`;
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(1)} ${units[exponent]}`;
}

export function buildPdfUploadFormData(params: {
  schoolId: string;
  file: File;
  yearbookId?: string;
  title?: string;
  cover?: File;
}): FormData {
  const formData = new FormData();
  formData.append('schoolId', params.schoolId);
  formData.append('file', params.file);
  if (params.yearbookId) {
    formData.append('yearbookId', params.yearbookId);
  }
  if (params.title && params.title.trim()) {
    formData.append('title', params.title.trim());
  }
  if (params.cover) {
    formData.append('cover', params.cover);
  }
  return formData;
}

export async function uploadYearbookPdf(params: {
  schoolId: string;
  file: File;
  yearbookId?: string;
  title?: string;
  cover?: File;
  fetchFn?: typeof fetch;
}): Promise<YearbookRecord> {
  const fetcher = params.fetchFn || fetch;
  const formData = buildPdfUploadFormData({
    schoolId: params.schoolId,
    file: params.file,
    yearbookId: params.yearbookId,
    title: params.title,
    cover: params.cover,
  });

  const res = await fetcher('/api/admin/yearbooks/pdf', {
    method: 'POST',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengunggah file PDF buku tahunan.');
  }

  return data as YearbookRecord;
}

export async function toggleYearbookPublishStatus(params: {
  id: string;
  nextStatus: boolean;
  fetchFn?: typeof fetch;
}): Promise<YearbookRecord> {
  const fetcher = params.fetchFn || fetch;
  const res = await fetcher(`/api/admin/yearbooks/${params.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isPublished: params.nextStatus }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengubah status publikasi buku tahunan.');
  }

  return data as YearbookRecord;
}

export async function deleteYearbookRecord(params: {
  id: string;
  fetchFn?: typeof fetch;
}): Promise<void> {
  const fetcher = params.fetchFn || fetch;
  const res = await fetcher(`/api/admin/yearbooks/${params.id}`, {
    method: 'DELETE',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Gagal menghapus buku tahunan.');
  }
}

export async function uploadYearbookCover(params: {
  id: string;
  file: File;
  fetchFn?: typeof fetch;
}): Promise<YearbookRecord> {
  const fetcher = params.fetchFn || fetch;
  const formData = new FormData();
  formData.append('cover', params.file);

  const res = await fetcher(`/api/admin/yearbooks/${params.id}/cover`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengunggah sampul buku tahunan.');
  }

  return data as YearbookRecord;
}

export async function deleteYearbookCover(params: {
  id: string;
  fetchFn?: typeof fetch;
}): Promise<YearbookRecord> {
  const fetcher = params.fetchFn || fetch;
  const res = await fetcher(`/api/admin/yearbooks/${params.id}/cover`, {
    method: 'DELETE',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Gagal menghapus sampul buku tahunan.');
  }

  return data as YearbookRecord;
}

export async function updateYearbookTitle(params: {
  id: string;
  title: string;
  fetchFn?: typeof fetch;
}): Promise<YearbookRecord> {
  const fetcher = params.fetchFn || fetch;
  const res = await fetcher(`/api/admin/yearbooks/${params.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: params.title.trim() }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Gagal memperbarui judul buku tahunan.');
  }

  return data as YearbookRecord;
}
