'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { 
  Images, 
  Upload, 
  Link2, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Plus, 
  AlertCircle 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getUploadValidationState } from './admin-image-input-state';
import { addGalleryImage, removeGalleryImage, moveGalleryImage } from './gallery-state';

export interface AdminGalleryUploaderProps {
  label?: string;
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  helpText?: string;
}

export function AdminGalleryUploader({
  label = 'Galeri Foto Proyek',
  images = [],
  onChange,
  maxImages = 20,
  helpText = 'Unggah foto-foto dokumentasi hasil cetak atau sesi foto (maks 3 MB per foto), atau masukkan URL gambar.',
}: AdminGalleryUploaderProps) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);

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

    if (images.length >= maxImages) {
      setErrorMessage(`Batas maksimum ${maxImages} foto galeri telah tercapai.`);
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
        onChange(addGalleryImage(images, data.url));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat upload.';
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMessage('Masukkan URL gambar yang valid.');
      return;
    }

    if (images.length >= maxImages) {
      setErrorMessage(`Batas maksimum ${maxImages} foto galeri telah tercapai.`);
      return;
    }

    onChange(addGalleryImage(images, trimmed));
    setUrlInput('');
  };

  const handleRemove = (index: number) => {
    onChange(removeGalleryImage(images, index));
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    onChange(moveGalleryImage(images, fromIndex, toIndex));
  };

  return (
    <div className="space-y-3 rounded-[3px] border-2 border-black bg-[#F8F6EF] p-4 shadow-[2px_2px_0px_0px_#000]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-black pb-2">
        <div className="flex items-center gap-2">
          <Images className="size-4 text-[#8766AC]" />
          <div>
            <span className="font-black text-black uppercase text-xs tracking-wider">
              {label}
            </span>
            <span className="ml-2 inline-flex items-center rounded-[2px] border border-black bg-white px-1.5 py-0.2 text-[10px] font-mono font-bold text-black">
              {images.length} / {maxImages} Foto
            </span>
          </div>
        </div>

        {/* Toggle Mode URL / Upload */}
        <div
          role="tablist"
          aria-label="Pilihan mode tambah galeri"
          className="inline-flex rounded border-2 border-black bg-white p-0.5 shadow-[1px_1px_0px_#000]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'upload'}
            onClick={() => {
              setMode('upload');
              setErrorMessage(null);
            }}
            className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded transition-colors ${
              mode === 'upload'
                ? 'bg-[#00C6AE] text-black border border-black font-black'
                : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
            }`}
          >
            <Upload className="size-3" />
            Upload File
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => {
              setMode('url');
              setErrorMessage(null);
            }}
            className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded transition-colors ${
              mode === 'url'
                ? 'bg-[#FFBD12] text-black border border-black font-black'
                : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
            }`}
          >
            <Link2 className="size-3" />
            URL Gambar
          </button>
        </div>
      </div>

      {helpText && (
        <p className="text-[11px] font-medium text-neutral-600">
          {helpText}
        </p>
      )}

      {/* Input Action Controls */}
      <div className="bg-white p-3 rounded-[3px] border-2 border-black space-y-2">
        {mode === 'upload' ? (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileSelect}
              disabled={isUploading || images.length >= maxImages}
              className="hidden"
              id="gallery-file-input"
            />
            <label
              htmlFor="gallery-file-input"
              className={`flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed border-black rounded-[3px] text-xs font-bold cursor-pointer transition-colors ${
                isUploading || images.length >= maxImages
                  ? 'bg-neutral-100 opacity-60 cursor-not-allowed text-neutral-500'
                  : 'bg-[#F8F6EF] hover:bg-neutral-100 text-black'
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-4 animate-spin text-black" />
                  Mengunggah gambar...
                </>
              ) : (
                <>
                  <Upload className="size-4 text-black" />
                  Pilih file foto dari perangkat (JPEG, PNG, WebP maks 3 MB)
                </>
              )}
            </label>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Input
              type="url"
              placeholder="https://images.unsplash.com/photo-..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              disabled={images.length >= maxImages}
              className="border-2 border-black bg-white text-xs h-9 flex-1"
            />
            <Button
              type="button"
              onClick={handleAddUrl}
              disabled={images.length >= maxImages || !urlInput.trim()}
              size="sm"
              className="gap-1 border-2 border-black bg-[#FFBD12] hover:bg-amber-300 text-black font-black text-xs h-9 px-3 shadow-[1px_1px_0px_0px_#000]"
            >
              <Plus className="size-3.5" />
              Tambah Foto
            </Button>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold bg-red-50 p-2 border border-red-300 rounded-[2px]">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Gallery Image Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {images.map((imgUrl, idx) => (
            <div
              key={`${imgUrl}-${idx}`}
              className="group relative rounded-[3px] border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000] overflow-hidden flex flex-col justify-between"
            >
              {/* Image Preview */}
              <div className="relative aspect-video w-full bg-neutral-100 border-b-2 border-black overflow-hidden">
                <Image
                  src={imgUrl}
                  alt={`Galeri ${idx + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
                <span className="absolute top-1 left-1 rounded-[2px] border border-black bg-white/90 px-1 py-0.2 font-mono text-[9px] font-black text-black">
                  #{idx + 1}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="p-1.5 bg-neutral-50 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, idx - 1)}
                    disabled={idx === 0}
                    title="Geser ke kiri"
                    className="p-1 border border-black rounded-[2px] bg-white hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="size-3 text-black" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, idx + 1)}
                    disabled={idx === images.length - 1}
                    title="Geser ke kanan"
                    className="p-1 border border-black rounded-[2px] bg-white hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="size-3 text-black" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  title="Hapus foto dari galeri"
                  className="p-1 border border-black rounded-[2px] bg-red-50 hover:bg-red-200 text-red-700"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-6 text-center border-2 border-dashed border-neutral-300 rounded-[3px] bg-white space-y-1">
          <p className="text-xs font-bold text-neutral-700">Belum ada foto galeri.</p>
          <p className="text-[11px] text-neutral-500">
            Foto yang ditambahkan akan tampil di slider dan album detail proyek.
          </p>
        </div>
      )}
    </div>
  );
}
