'use client';

import React, { useState, useRef, useId } from 'react';
import { Upload, Link2, X, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { getUploadValidationState } from './admin-image-input-state';

export interface AdminImageInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  id?: string;
  name?: string;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  disabled?: boolean;
  aspectRatio?: 'video' | 'square' | 'wide';
  /** Izinkan path relatif (`/uploads/...`) tanpa validasi native `type="url"`. */
  allowRelativePath?: boolean;
}

export function AdminImageInput({
  label,
  value,
  onChange,
  id: explicitId,
  name,
  placeholder = 'https://...',
  helpText,
  required = false,
  disabled = false,
  aspectRatio = 'video',
  allowRelativePath = false,
}: AdminImageInputProps) {
  const generatedId = useId();
  const inputId = explicitId || generatedId;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square'
      : aspectRatio === 'wide'
      ? 'aspect-[21/9]'
      : 'aspect-video';

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setImageLoadError(false);

    const validation = getUploadValidationState({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!validation.allowed) {
      setErrorMessage(validation.error || 'File tidak valid.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengunggah file.');
      }

      if (data.url) {
        onChange(data.url);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat upload.';
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    onChange('');
    setErrorMessage(null);
    setImageLoadError(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={mode === 'upload' ? `${inputId}-file` : inputId}
          className="block text-xs font-bold uppercase tracking-wider text-black"
        >
          {label} {required && <span className="text-[#F95A2B]">*</span>}
        </label>
        
        {/* Toggle Mode URL / Upload */}
        <div
          role="tablist"
          aria-label="Pilihan mode input gambar"
          className="inline-flex rounded border-2 border-black bg-white p-0.5 shadow-[2px_2px_0px_#000000]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => {
              setMode('url');
              setErrorMessage(null);
            }}
            disabled={disabled}
            className={`inline-flex min-h-11 items-center gap-1 px-2.5 py-1 text-xs font-bold transition-colors ${
              mode === 'url'
                ? 'bg-black text-white'
                : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>URL</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            onClick={() => {
              setMode('upload');
              setErrorMessage(null);
            }}
            disabled={disabled}
            className={`inline-flex min-h-11 items-center gap-1 px-2.5 py-1 text-xs font-bold transition-colors ${
              mode === 'upload'
                ? 'bg-[#FFBD12] text-black font-extrabold'
                : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload File</span>
          </button>
        </div>
      </div>

      {/* Input Mode Controls */}
      {mode === 'url' ? (
        <div className="relative">
          <input
            id={inputId}
            name={name}
            type={allowRelativePath ? 'text' : 'url'}
            {...(allowRelativePath ? { inputMode: 'url' as const, autoComplete: 'off', spellCheck: false } : {})}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setImageLoadError(false);
            }}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            className="min-h-11 w-full border-2 border-black bg-white px-3 py-2 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 disabled:bg-neutral-100 shadow-[2px_2px_0px_#000000]"
          />
        </div>
      ) : (
        <div className="space-y-2">
          {/* Form-associated hidden input to enforce native constraint validation when required */}
          {required && (
            <input
              type="text"
              name={name}
              value={value}
              required={required}
              tabIndex={-1}
              aria-hidden="true"
              className="sr-only"
              onChange={() => {}}
            />
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileSelect}
            disabled={disabled || isUploading}
            className="hidden"
            id={`${inputId}-file`}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isUploading}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 border-2 border-black bg-[#FFBD12] px-4 py-2 text-xs font-black uppercase tracking-wider text-black shadow-[3px_3px_0px_#000000] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#000000] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0px_#000000] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:shadow-none"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Pilih File Gambar (Maks 3 MB)</span>
                </>
              )}
            </button>

            {value && (
              <span className="text-xs text-neutral-600 font-medium truncate max-w-xs">
                Terpilih: {value.split('/').pop()}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Error Feedback */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2 border-2 border-black bg-[#FFEFEF] px-3 py-2 text-xs font-bold text-[#D0021B] shadow-[2px_2px_0px_#000000]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Helper info */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-neutral-600">
        <span>{helpText || 'Maksimal 3 MB per file. Format: JPG, PNG, WebP, GIF, SVG.'}</span>
        <span className="font-semibold text-black">Batas: 3 MB</span>
      </div>

      {/* Preview Section */}
      {value ? (
        <div className="mt-2 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Pratinjau Gambar:
          </div>
          <div className="relative inline-block max-w-full">
            <div
              className={`relative overflow-hidden border-2 border-black bg-neutral-100 shadow-[3px_3px_0px_#000000] max-w-md w-full ${aspectClass}`}
            >
              {!imageLoadError ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={value}
                  alt={`Pratinjau untuk ${label}`}
                  onError={() => setImageLoadError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-neutral-500 bg-[#F8F6EF]">
                  <ImageIcon className="h-8 w-8 mb-1 opacity-50" />
                  <span className="text-xs font-bold text-neutral-700">Gambar tidak dapat dimuat</span>
                  <span className="text-[10px] text-neutral-500 break-all">{value}</span>
                </div>
              )}
            </div>

            {/* Clear Button */}
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled || isUploading}
              aria-label={`Hapus ${label}`}
              className="absolute -right-2 -top-2 inline-flex size-11 items-center justify-center border-2 border-black bg-[#F95A2B] text-white shadow-[2px_2px_0px_#000000] transition-transform hover:scale-105 active:scale-95 disabled:bg-neutral-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
