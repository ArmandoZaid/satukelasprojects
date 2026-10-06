'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getServices, saveServices } from '@/lib/data-service';
import { ServiceItem } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Edit3, X, ArrowUpRight } from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const { success, error } = useAdminFeedback();

  const loadServices = () => {
    getServices().then(setServices);
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleEdit = (service: ServiceItem) => {
    setEditingService({ ...service });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;

    const updated = services.map(s => s.id === editingService.id ? editingService : s);
    try {
      const saved = await saveServices(updated);
      if (!saved) throw new Error('Layanan gagal disimpan.');
      setServices(updated);
      setEditingService(null);
      success({
        title: 'Layanan diperbarui',
        message: `Perubahan untuk "${editingService.title}" sudah tersimpan.`,
      });
    } catch {
      error({
        title: 'Layanan gagal disimpan',
        message: 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block border border-black bg-[#8766AC] text-white px-2 py-0.5 text-xs font-black uppercase tracking-wider">
            Katalog Layanan
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Manajemen Layanan & Paket
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Ubah deskripsi, estimasi harga mulai, dan daftar fasilitas layanan yang ditampilkan ke pengunjung.
          </p>
        </div>
      </div>

      {/* Illustrated Editor Tip Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_15rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#8766AC] text-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
              Spesifikasi Cetak & AR
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Transparansi Spesifikasi Memudahkan Keputusan Panitia
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Jelaskan spesifikasi fisik (hardcover, jahit benang, gramatur kertas) serta integrasi AR secara eksplisit. Transparansi fasilitas memberikan nilai pembeda dibanding vendor konvensional.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="editor" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-600 mt-1">
              Tim Desain & Layout
            </span>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => (
          <div
            key={service.id}
            className="p-6 rounded-[4px] bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000] space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="border border-black bg-[#FFBD12] text-black px-2 py-0.5 text-[10px] font-black uppercase">
                  {service.badge || 'Layanan Aktif'}
                </span>
                {service.starting_price && (
                  <span className="border border-black bg-[#00C6AE] text-black px-2 py-0.5 text-xs font-mono font-extrabold shadow-[2px_2px_0px_0px_#000]">
                    Mulai {formatCurrency(service.starting_price)}
                  </span>
                )}
              </div>

              <h3 className="text-xl font-black text-black">{service.title}</h3>
              <p className="text-xs text-[#FD5392] font-black tracking-wide">{service.tagline}</p>
              <p className="text-xs text-neutral-600 font-medium line-clamp-3 leading-relaxed">
                {service.description}
              </p>

              <div className="pt-3 border-t-2 border-black">
                <span className="text-[10px] uppercase font-black tracking-wider text-black block mb-2">
                  Fasilitas Utama:
                </span>
                <ul className="text-xs space-y-1.5 font-semibold text-neutral-800">
                  {service.features.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center gap-2 truncate">
                      <span className="size-2 rounded-[1px] border border-black bg-[#00C6AE] shrink-0" />
                      <span className="truncate">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-black flex items-center justify-between">
              <Link href={`/services/${service.slug}`} target="_blank" className="text-xs font-bold text-black hover:text-[#FD5392] flex items-center gap-1 underline underline-offset-4">
                Preview Halaman <ArrowUpRight className="size-3.5" />
              </Link>
              <Button
                onClick={() => handleEdit(service)}
                size="sm"
                className="gap-1.5 text-xs font-black border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black shadow-[2px_2px_0px_0px_#000]"
              >
                <Edit3 className="size-3.5 text-black" />
                Edit Layanan
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-[4px] shadow-[6px_6px_0px_0px_#000] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <h3 className="text-xl font-black text-black">Edit Paket: {editingService.title}</h3>
              <button
                onClick={() => setEditingService(null)}
                className="text-black hover:bg-neutral-100 p-1 border-2 border-black rounded-[3px]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs font-medium text-black">
              <div className="space-y-1.5">
                <label className="font-bold text-black">Nama Layanan *</label>
                <Input
                  required
                  value={editingService.title}
                  onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-black">Tagline Singkat</label>
                <Input
                  value={editingService.tagline}
                  onChange={(e) => setEditingService({ ...editingService, tagline: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-black">Badge Label</label>
                  <Input
                    placeholder="contoh: Paling Populer & Inovatif"
                    value={editingService.badge || ''}
                    onChange={(e) => setEditingService({ ...editingService, badge: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-black">Estimasi Biaya Mulai (Rp)</label>
                  <Input
                    type="number"
                    value={editingService.starting_price || 0}
                    onChange={(e) => setEditingService({ ...editingService, starting_price: parseInt(e.target.value) || 0 })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>
              </div>

              <AdminImageInput
                id="service-image"
                label="Gambar Layanan"
                value={editingService.image_url || ''}
                onChange={(url) => setEditingService({ ...editingService, image_url: url })}
                placeholder="https://images.unsplash.com/..."
                helpText="Unggah icon/foto layanan (maks 3 MB) atau masukkan URL gambar."
                aspectRatio="video"
              />

              <div className="space-y-1.5">
                <label className="font-bold text-black">Deskripsi Lengkap</label>
                <Textarea
                  rows={4}
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              <SeoFieldsEditor
                value={editingService}
                onChange={setEditingService}
                fallbackTitle={editingService.title}
                fallbackDescription={editingService.description}
                fallbackImage={editingService.image_url}
              />

              <div className="flex justify-end gap-3 pt-4 border-t-2 border-black">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingService(null)} className="border-2 border-black font-bold">
                  Batal
                </Button>
                <Button type="submit" size="sm" className="border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black shadow-[2px_2px_0px_0px_#000]">
                  Simpan Perubahan
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
