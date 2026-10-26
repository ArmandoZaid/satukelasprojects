'use client';

import React, { useId, useRef, useState } from 'react';
import { AlertCircle, Link2, Loader2, Upload, X } from 'lucide-react';
import type { ArUploadKind } from '@/lib/ar-upload';

export interface AdminArAssetInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  kind?: ArUploadKind;
  id?: string;
  name?: string;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  disabled?: boolean;
}

const acceptForKind: Record<ArUploadKind, string> = {
  mind: '.mind',
  model: '.glb,.gltf',
  video: '.mp4,.webm',
  audio: '.mp3,.wav,.ogg,.m4a',
};

export function AdminArAssetInput({
  label,
  value = '',
  onChange,
  kind,
  id: explicitId,
  name,
  placeholder = 'https://...',
  helpText,
  required = false,
  disabled = false,
}: AdminArAssetInputProps) {
  const generatedId = useId();
  const inputId = explicitId || generatedId;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const safeValue = value ?? '';

  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file) return;

    setErrorMessage(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/admin/ar/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengunggah file asset AR.');
      }

      if (data.url) {
        onChange(data.url);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat upload asset AR.';
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    onChange('');
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor={mode === 'upload' ? `${inputId}-file` : inputId}
          className="block text-xs font-bold uppercase tracking-wider text-black"
        >
          {label} {required && <span className="text-[#F95A2B]">*</span>}
        </label>

        <div
          role="tablist"
          aria-label={`Pilihan mode input ${label}`}
          className="inline-flex rounded border-2 border-black bg-white p-0.5 shadow-[2px_2px_0px_#000000]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            disabled={disabled || isUploading}
            onClick={() => setMode('url')}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition-colors ${
              mode === 'url' ? 'bg-[#00E5FF] text-black' : 'text-gray-600 hover:text-black'
            }`}
          >
            <Link2 className="h-3 w-3" />
            URL
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            disabled={disabled || isUploading}
            onClick={() => setMode('upload')}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition-colors ${
              mode === 'upload' ? 'bg-[#00E5FF] text-black' : 'text-gray-600 hover:text-black'
            }`}
          >
            <Upload className="h-3 w-3" />
            Upload
          </button>
        </div>
      </div>

      {mode === 'url' && (
        <div className="relative">
          <input
            id={inputId}
            name={name}
            type="text"
            value={safeValue}
            onChange={(e) => {
              setErrorMessage(null);
              onChange(e.target.value);
            }}
            placeholder={placeholder}
            required={required}
            disabled={disabled || isUploading}
            className="w-full rounded border-2 border-black bg-white px-3 py-2 text-sm text-black shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-[#00E5FF] disabled:bg-gray-100"
          />
          {safeValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={`Hapus ${label}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
      {mode === 'upload' && (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            id={`${inputId}-file`}
            type="file"
            accept={kind ? acceptForKind[kind] : '.mind,.glb,.gltf,.mp4,.webm,.mp3,.wav,.ogg,.m4a'}
            onChange={handleFileSelect}
            disabled={disabled || isUploading}
            className="sr-only"
          />
          <div
            onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-2 rounded border-2 border-dashed border-black bg-white p-4 text-center cursor-pointer shadow-[2px_2px_0px_#000000] transition-colors hover:bg-gray-50 ${
              disabled || isUploading ? 'cursor-not-allowed opacity-60' : ''
            }`}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-[#00E5FF]" />
                <span className="text-xs font-bold text-gray-700">Mengunggah dan memverifikasi asset...</span>
              </>
            ) : (
              <>
                <Upload className="h-6 w-6 text-gray-500" />
                <div className="text-xs font-bold text-black">
                  Klik untuk memilih file {kind ? `(${acceptForKind[kind]})` : 'AR'}
                </div>
                <div className="text-[11px] text-gray-500">Maksimal 10MB (MIND), 30MB (GLB/GLTF), 50MB (Video), 15MB (Audio)</div>
              </>
            )}
          </div>
          {safeValue && (
            <div className="flex items-center justify-between rounded border-2 border-black bg-gray-50 px-3 py-1.5 text-xs">
              <span className="truncate font-mono text-gray-700">{safeValue}</span>
              <button
                type="button"
                onClick={handleClear}
                aria-label={`Hapus file terunggah`}
                className="ml-2 text-gray-500 hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <p className="flex items-center gap-1 text-xs font-bold text-[#F95A2B]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}

      {helpText && !errorMessage && <p className="text-[11px] text-gray-600">{helpText}</p>}
    </div>
  );
}
