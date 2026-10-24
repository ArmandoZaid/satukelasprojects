'use client';

import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { PartnerItem } from '@/types';
import { AdminImageInput } from './AdminImageInput';
import { Input } from '@/components/ui/input';

export function PartnersEditor({ value, onChange }: { value: PartnerItem[]; onChange: (partners: PartnerItem[]) => void }) {
  const update = (index: number, field: keyof PartnerItem, text: string) => {
    onChange(value.map((partner, position) => position === index ? { ...partner, [field]: text } : partner));
  };
  const move = (index: number, offset: number) => {
    const next = [...value];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  };
  const control = 'inline-flex min-h-11 min-w-11 items-center justify-center border-2 border-black bg-white px-3 text-sm font-bold hover:bg-[#F6BF75] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#4150B1] disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <section aria-labelledby="partners-editor-title" className="space-y-5 border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] sm:p-6">
      <div className="border-b-2 border-black pb-4">
        <h2 id="partners-editor-title" className="text-base font-black">Daftar Mitra — Homepage & Tentang</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-700">Satu daftar untuk kedua halaman publik. Masukkan hanya mitra yang sudah dikonfirmasi dan logo yang memiliki izin publikasi. Sekolah di Buku Digital dan logo Branding tidak otomatis masuk ke daftar ini.</p>
      </div>
      {value.length === 0 && <p className="bg-[#F8F6EF] p-4 text-sm font-medium">Belum ada mitra. Halaman publik akan menampilkan keterangan bahwa daftar belum dipublikasikan.</p>}
      {value.map((partner, index) => (
        <fieldset key={partner.id} className="min-w-0 space-y-4 border-2 border-black p-4 sm:p-5">
          <legend className="px-2 text-sm font-black">Mitra {index + 1}</legend>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Naikkan mitra ${index + 1}`} className={control}><ArrowUp aria-hidden="true" className="size-4" /></button>
            <button type="button" disabled={index === value.length - 1} onClick={() => move(index, 1)} aria-label={`Turunkan mitra ${index + 1}`} className={control}><ArrowDown aria-hidden="true" className="size-4" /></button>
            <button type="button" onClick={() => onChange(value.filter((_, position) => position !== index))} aria-label={`Hapus mitra ${index + 1}`} className={control}><Trash2 aria-hidden="true" className="mr-2 size-4" />Hapus</button>
          </div>
          <div className="space-y-2">
            <label htmlFor={`partner-name-${partner.id}`} className="block text-sm font-bold">Nama mitra {index + 1}</label>
            <Input id={`partner-name-${partner.id}`} required maxLength={160} value={partner.name} onChange={(event) => update(index, 'name', event.target.value)} className="border-2 border-black" />
          </div>
          <div className="space-y-2">
            <label htmlFor={`partner-description-${partner.id}`} className="block text-sm font-bold">Keterangan mitra {index + 1} (opsional)</label>
            <Input id={`partner-description-${partner.id}`} maxLength={240} value={partner.description} onChange={(event) => update(index, 'description', event.target.value)} className="border-2 border-black" />
          </div>
          <AdminImageInput id={`partner-logo-${partner.id}`} label={`Logo mitra ${index + 1} (opsional)`} value={partner.logo_url} onChange={(url) => update(index, 'logo_url', url)} aspectRatio="wide" helpText="Logo ditampilkan utuh tanpa crop. Tanpa logo, nama mitra tetap ditampilkan." />
          <div className="space-y-2">
            <label htmlFor={`partner-site-${partner.id}`} className="block text-sm font-bold">Situs mitra {index + 1} (opsional)</label>
            <Input id={`partner-site-${partner.id}`} type="url" placeholder="https://" value={partner.website_url} onChange={(event) => update(index, 'website_url', event.target.value)} className="border-2 border-black" />
          </div>
        </fieldset>
      ))}
      <button type="button" disabled={value.length >= 100} onClick={() => onChange([...value, { id: `partner-${crypto.randomUUID()}`, name: '', description: '', logo_url: '', website_url: '' }])} className={`${control} gap-2 bg-[#FD5392]`}><Plus aria-hidden="true" className="size-4" />Tambah mitra</button>
      <p className="text-xs font-medium text-neutral-700">Urutan di atas menjadi urutan tampil. Gunakan tombol Simpan Konten untuk menerbitkan perubahan.</p>
    </section>
  );
}
