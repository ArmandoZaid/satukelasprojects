'use client';

import { useId, useState, useRef, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { Upload, FileUp, AlertCircle, RefreshCw, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import type { YearbookRecord } from '@/lib/yearbook-management';
import {
  validatePdfFile,
  formatFileSize,
  uploadYearbookPdf,
} from './yearbook-pdf-state';
import { MAX_UPLOAD_IMAGE_BYTES } from '@/lib/media-upload';

const MAX_COVER_IMAGE_BYTES = MAX_UPLOAD_IMAGE_BYTES;
const ALLOWED_COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export interface YearbookPdfUploadProps {
  schoolId: string;
  schoolName: string;
  replacementTarget?: YearbookRecord | null;
  onCancelReplacement?: () => void;
  onUploadSuccess: (yearbook: YearbookRecord) => void;
}

export function YearbookPdfUpload({
  schoolId,
  schoolName,
  replacementTarget,
  onCancelReplacement,
  onUploadSuccess,
}: YearbookPdfUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [bookTitle, setBookTitle] = useState<string>(replacementTarget?.title || '');
  const [selectedCover, setSelectedCover] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();
  const titleInputId = useId();
  const coverInputId = useId();
  const { success, error: feedbackError } = useAdminFeedback();

  const isReplacing = Boolean(replacementTarget);

  useEffect(() => {
    return () => {
      if (coverPreviewUrl) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
    };
  }, [coverPreviewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValidationError('');
    const files = e.target.files;
    if (!files || files.length === 0) {
      setSelectedFile(null);
      return;
    }

    const file = files[0];
    const validation = validatePdfFile(file);
    if (!validation.valid) {
      setValidationError(validation.error || 'File tidak valid.');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setSelectedFile(file);

    // Auto-fill book title if currently empty and not in replacing mode
    if (!bookTitle.trim() && !isReplacing) {
      const derived = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
      setBookTitle(derived || 'Buku Tahunan');
    }
  };

  const handleCoverChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValidationError('');
    const files = e.target.files;
    if (!files || files.length === 0) {
      handleClearCover();
      return;
    }

    const file = files[0];
    if (!ALLOWED_COVER_TYPES.includes(file.type.toLowerCase())) {
      setValidationError('Sampul harus berupa file gambar JPG, PNG, atau WebP.');
      handleClearCover();
      return;
    }

    if (file.size > MAX_COVER_IMAGE_BYTES) {
      setValidationError('Ukuran file sampul melebihi batas 3 MB.');
      handleClearCover();
      return;
    }

    if (coverPreviewUrl) {
      URL.revokeObjectURL(coverPreviewUrl);
    }

    setSelectedCover(file);
    setCoverPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearCover = () => {
    if (coverPreviewUrl) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setSelectedCover(null);
    setCoverPreviewUrl(null);
    if (coverInputRef.current) {
      coverInputRef.current.value = '';
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setValidationError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!selectedFile) {
      setValidationError('Silakan pilih file PDF buku tahunan terlebih dahulu.');
      return;
    }

    const validation = validatePdfFile(selectedFile);
    if (!validation.valid) {
      setValidationError(validation.error || 'File tidak valid.');
      return;
    }

    setIsUploading(true);
    try {
      const createdOrUpdated = await uploadYearbookPdf({
        schoolId,
        file: selectedFile,
        yearbookId: replacementTarget ? replacementTarget.id : undefined,
        title: bookTitle.trim() || undefined,
        cover: selectedCover || undefined,
      });

      success({
        title: isReplacing ? 'PDF Berhasil Diganti' : 'PDF Berhasil Diunggah',
        message: isReplacing
          ? `File PDF untuk buku "${createdOrUpdated.title}" berhasil diperbarui.`
          : `Buku tahunan "${createdOrUpdated.title}" berhasil ditambahkan.`,
      });

      handleClearFile();
      handleClearCover();
      setBookTitle('');
      if (onCancelReplacement) {
        onCancelReplacement();
      }
      onUploadSuccess(createdOrUpdated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah PDF.';
      setValidationError(message);
      feedbackError({
        title: 'Gagal Mengunggah PDF',
        message,
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-w-0 rounded-[3px] border-2 border-black bg-white p-4 sm:p-6 shadow-[3px_3px_0px_#000]">
      {isReplacing && replacementTarget && (
        <div className="mb-5 rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <span className="inline-block border border-black bg-[#FD5392] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
                Mode Ganti PDF
              </span>
              <p className="mt-1 text-sm font-bold text-black break-words">
                Mengganti PDF untuk: <span className="font-black text-[#FD5392]">{replacementTarget.title}</span>
              </p>
              <p className="text-xs font-medium text-neutral-600">
                Akses akun member dan penugasan kelas yang sudah ada tetap aman dan dipertahankan.
              </p>
            </div>
            {onCancelReplacement && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onCancelReplacement}
                disabled={isUploading}
                className="self-start sm:self-auto min-h-11 shrink-0 border-2 border-black text-xs font-black"
              >
                <X className="mr-1 size-4" />
                Batal Ganti
              </Button>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Input Nama Buku */}
        <div>
          <label htmlFor={titleInputId} className="block text-sm font-black text-black">
            Nama Buku / Judul Buku Tahunan <span className="text-xs font-bold text-neutral-500">(Opsional)</span>
          </label>
          <p className="mt-1 text-xs font-medium text-neutral-600">
            Kustomisasi nama buku. Jika dikosongkan, nama buku otomatis disesuaikan dari nama file PDF.
          </p>
          <input
            id={titleInputId}
            type="text"
            value={bookTitle}
            onChange={(e) => setBookTitle(e.target.value)}
            disabled={isUploading}
            placeholder={isReplacing ? replacementTarget?.title : `Contoh: Buku Tahunan ${schoolName} 2026`}
            maxLength={300}
            className="mt-2 block w-full rounded-[3px] border-2 border-black bg-[#FFF9F1] px-3 py-2 text-xs font-bold text-black placeholder:font-medium placeholder:text-neutral-500 focus-visible:outline-4 focus-visible:outline-black disabled:opacity-50"
          />
        </div>

        {/* Input File PDF */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <label htmlFor={fileInputId} className="block text-sm font-black text-black">
              {isReplacing ? 'Pilih Dokumen PDF Pengganti' : 'Dokumen PDF Buku Tahunan'} <span className="text-red-500">*</span>
            </label>
            <span className="text-xs font-bold text-neutral-600">
              Sekolah: <span className="text-black">{schoolName}</span>
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-neutral-600">
            Unggah dokumen PDF siap baca (Maksimal 50 MB, 1–1000 halaman).
          </p>

          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={isUploading}
            className="mt-3 block w-full text-xs font-semibold file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-[3px] file:border-2 file:border-black file:bg-[#FFF9F1] file:px-4 file:py-2 file:text-xs file:font-black file:text-black hover:file:bg-[#F8F6EF] focus-visible:outline-4 focus-visible:outline-black disabled:opacity-50"
          />
        </div>

        {selectedFile && (
          <div className="flex items-center justify-between rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 text-xs">
            <div className="min-w-0 pr-2">
              <p className="font-black text-black truncate">{selectedFile.name}</p>
              <p className="font-semibold text-neutral-600">{formatFileSize(selectedFile.size)}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearFile}
              disabled={isUploading}
              className="h-9 min-h-[36px] px-2 text-xs font-bold text-neutral-700 hover:text-black"
            >
              Hapus
            </Button>
          </div>
        )}

        {/* Input Sampul Buku Custom (Opsional) */}
        <div>
          <label htmlFor={coverInputId} className="block text-sm font-black text-black">
            Sampul Buku Digital <span className="text-xs font-bold text-neutral-500">(Opsional)</span>
          </label>
          <p className="mt-1 text-xs font-medium text-neutral-600">
            Unggah gambar sampul (JPG, PNG, atau WebP, maks 3 MB). Jika dikosongkan, menggunakan sampul default Neo-Brutalism.
          </p>

          <input
            ref={coverInputRef}
            id={coverInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleCoverChange}
            disabled={isUploading}
            className="mt-2 block w-full text-xs font-semibold file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-[3px] file:border-2 file:border-black file:bg-[#FFF9F1] file:px-4 file:py-2 file:text-xs file:font-black file:text-black hover:file:bg-[#F8F6EF] focus-visible:outline-4 focus-visible:outline-black disabled:opacity-50"
          />
        </div>

        {selectedCover && coverPreviewUrl && (
          <div className="flex items-center justify-between rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 text-xs">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPreviewUrl}
                alt="Preview Sampul"
                className="size-14 rounded-[2px] border-2 border-black object-cover shrink-0 shadow-[2px_2px_0px_#000]"
              />
              <div className="min-w-0">
                <p className="font-black text-black truncate">{selectedCover.name}</p>
                <p className="font-semibold text-neutral-600">{formatFileSize(selectedCover.size)}</p>
                <span className="inline-block mt-0.5 border border-black bg-[#8766AC] px-1.5 py-0.2 text-[9px] font-black uppercase text-white">
                  Sampul Kustom
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearCover}
              disabled={isUploading}
              className="h-9 min-h-[36px] px-2 text-xs font-bold text-red-600 hover:text-red-700"
            >
              <Trash2 className="size-4 mr-1" />
              Hapus
            </Button>
          </div>
        )}

        <div className="rounded-[3px] border-2 border-dashed border-neutral-300 bg-neutral-50 p-3 text-xs text-neutral-600">
          <p className="font-bold text-black">Ketentuan Upload Buku Digital:</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5 font-medium">
            <li>File PDF wajib (.pdf, 1–1000 halaman, maks 50 MB)</li>
            <li>Nama buku dapat diubah bebas atau otomatis mendeteksi nama file</li>
            <li>Sampul buku opsional (JPG/PNG/WebP, maks 3 MB); dapat diganti atau dihapus kapan saja</li>
          </ul>
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-[3px] border-2 border-black bg-[#F86F64] p-3 text-xs font-black text-black flex items-start gap-2 shadow-[2px_2px_0px_#000]"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span className="break-words">{validationError}</span>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
          {isReplacing && onCancelReplacement && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancelReplacement}
              disabled={isUploading}
              className="min-h-11 w-full sm:w-auto border-2 border-black text-xs font-black"
            >
              Batal
            </Button>
          )}

          <Button
            type="submit"
            disabled={isUploading || !selectedFile}
            className="min-h-11 w-full sm:w-auto border-2 border-black bg-[#FD5392] px-6 text-sm font-black text-black shadow-[3px_3px_0px_#000] hover:bg-[#ff6fa4] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#000] disabled:opacity-50"
          >
            {isUploading ? (
              <span className="flex items-center gap-2">
                <RefreshCw className="size-4 animate-spin" />
                <span>Mengunggah &amp; Memproses PDF...</span>
              </span>
            ) : isReplacing ? (
              <span className="flex items-center gap-2">
                <FileUp className="size-4" />
                <span>Unggah &amp; Ganti PDF</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Upload className="size-4" />
                <span>Unggah PDF Buku Tahunan</span>
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
