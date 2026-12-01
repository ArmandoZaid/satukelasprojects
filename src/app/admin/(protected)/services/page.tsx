'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  addServiceItem, 
  updateServiceItem, 
  deleteServiceItem 
} from '@/lib/data-service';
import { getAdminServicesWithDefaults } from '@/lib/admin-services-client';
import { ServiceItem } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Edit3, X, ArrowUpRight, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [defaultStartingPrice, setDefaultStartingPrice] = useState(0);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);
  const { success, error } = useAdminFeedback();

  const loadServices = useCallback(async () => {
    try {
      const { services: loadedServices, defaults } = await getAdminServicesWithDefaults();
      setServices(loadedServices);
      setDefaultStartingPrice(defaults.starting_price);
    } catch (err) {
      error({
        title: 'Gagal memuat layanan',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa sesi admin dan koneksi database lalu coba lagi.',
      });
    }
  }, [error]);

  useEffect(() => {
    void Promise.resolve().then(loadServices);
  }, [loadServices]);

  const handleAddNew = () => {
    setIsNewService(true);
    setEditingService({
      id: '',
      title: '',
      slug: '',
      tagline: '',
      description: '',
      icon_name: 'BookOpen',
      features: ['Konsultasi & Konsep Desain Buku', 'Sesi Foto & Dokumentasi Studio/Outdoor', 'Cetak Berkualitas Tinggi'],
      badge: 'Paket Baru',
      image_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop',
      starting_price: defaultStartingPrice,
      featured: false,
      seo_title: '',
      seo_description: '',
      seo_keywords: '',
      seo_canonical_url: '',
      seo_image: '',
      seo_no_index: false,
    });
  };

  const handleEdit = (service: ServiceItem) => {
    setIsNewService(false);
    setEditingService({
      ...service,
      features: service.features && service.features.length > 0 ? [...service.features] : [''],
    });
  };

  const handleDelete = async (service: ServiceItem) => {
    if (!confirm(`Yakin ingin menghapus paket layanan "${service.title}"?`)) return;
    try {
      await deleteServiceItem(service.id);
      await loadServices();
      success({
        title: 'Layanan dihapus',
        message: `Paket "${service.title}" berhasil dihapus dari katalog.`,
      });
    } catch (err) {
      error({
        title: 'Layanan gagal dihapus',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  const handleFeatureChange = (index: number, val: string) => {
    if (!editingService) return;
    const newFeatures = [...editingService.features];
    newFeatures[index] = val;
    setEditingService({ ...editingService, features: newFeatures });
  };

  const handleAddFeature = () => {
    if (!editingService) return;
    setEditingService({
      ...editingService,
      features: [...editingService.features, ''],
    });
  };

  const handleRemoveFeature = (index: number) => {
    if (!editingService) return;
    const newFeatures = editingService.features.filter((_, i) => i !== index);
    setEditingService({
      ...editingService,
      features: newFeatures.length > 0 ? newFeatures : [''],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;

    if (!editingService.title.trim()) {
      error({
        title: 'Nama layanan wajib diisi',
        message: 'Silakan isi nama layanan atau paket sebelum menyimpan.',
      });
      return;
    }

    const cleanedFeatures = editingService.features
      .map(f => f.trim())
      .filter(Boolean);

    const generatedSlug = editingService.slug?.trim()
      ? editingService.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
      : editingService.title.toLowerCase().replace(/[^a-z0-9-]/g, '-');

    const serviceToSave: ServiceItem = {
      ...editingService,
      slug: generatedSlug,
      features: cleanedFeatures.length > 0 ? cleanedFeatures : ['Konsultasi & Konsep Desain'],
    };

    try {
      if (isNewService) {
        await addServiceItem(serviceToSave);
      } else {
        await updateServiceItem(serviceToSave.id, serviceToSave);
      }

      await loadServices();
      setEditingService(null);
      success({
        title: isNewService ? 'Layanan berhasil dibuat' : 'Layanan diperbarui',
        message: `Paket "${serviceToSave.title}" sudah tersimpan di sistem.`,
      });
    } catch (err) {
      error({
        title: 'Layanan gagal disimpan',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa koneksi database lalu coba lagi.',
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
        <Button
          onClick={handleAddNew}
          className="self-start sm:self-auto gap-2 border-2 border-black bg-[#00C6AE] hover:bg-[#00B09B] text-black font-black text-xs shadow-[3px_3px_0px_0px_#000]"
        >
          <Plus className="size-4 text-black" />
          Tambah Paket Layanan
        </Button>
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
                {service.starting_price ? (
                  <span className="border border-black bg-[#00C6AE] text-black px-2 py-0.5 text-xs font-mono font-extrabold shadow-[2px_2px_0px_0px_#000]">
                    Mulai {formatCurrency(service.starting_price)}
                  </span>
                ) : null}
              </div>

              <h3 className="text-xl font-black text-black">{service.title}</h3>
              <p className="text-xs text-[#FD5392] font-black tracking-wide">{service.tagline}</p>
              <p className="text-xs text-neutral-600 font-medium line-clamp-3 leading-relaxed">
                {service.description}
              </p>

              <div className="pt-3 border-t-2 border-black">
                <span className="text-[10px] uppercase font-black tracking-wider text-black block mb-2">
                  Fasilitas Utama ({service.features?.length || 0}):
                </span>
                <ul className="text-xs space-y-1.5 font-semibold text-neutral-800">
                  {(service.features || []).slice(0, 4).map((f, i) => (
                    <li key={i} className="flex items-center gap-2 truncate">
                      <span className="size-2 rounded-[1px] border border-black bg-[#00C6AE] shrink-0" />
                      <span className="truncate">{f}</span>
                    </li>
                  ))}
                  {(service.features?.length || 0) > 4 && (
                    <li className="text-[11px] font-bold text-neutral-500 italic">
                      +{service.features.length - 4} fasilitas lainnya
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-black flex items-center justify-between gap-2">
              <Link href={`/services/${service.slug}`} target="_blank" className="text-xs font-bold text-black hover:text-[#FD5392] flex items-center gap-1 underline underline-offset-4">
                Preview <ArrowUpRight className="size-3.5" />
              </Link>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => handleDelete(service)}
                  size="sm"
                  variant="outline"
                  className="gap-1 text-xs font-bold border-2 border-black text-red-600 hover:bg-red-50 hover:text-red-700 shadow-[2px_2px_0px_0px_#000]"
                  title="Hapus Layanan"
                >
                  <Trash2 className="size-3.5" />
                  Hapus
                </Button>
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
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-[4px] shadow-[6px_6px_0px_0px_#000] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <div>
                <span className="border border-black bg-[#FFBD12] text-black px-2 py-0.5 text-[10px] font-black uppercase">
                  {isNewService ? 'Tambah Layanan Baru' : 'Edit Paket'}
                </span>
                <h3 className="text-xl font-black text-black mt-1">
                  {isNewService ? 'Buat Paket Layanan Baru' : `Edit: ${editingService.title}`}
                </h3>
              </div>
              <button
                onClick={() => setEditingService(null)}
                className="text-black hover:bg-neutral-100 p-1 border-2 border-black rounded-[3px]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs font-medium text-black">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-black">Nama Layanan / Paket *</label>
                  <Input
                    required
                    placeholder="contoh: Yearbook Standard & Cetak"
                    value={editingService.title}
                    onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-black">Slug URL</label>
                  <Input
                    placeholder="otomatis dari nama jika kosong"
                    value={editingService.slug}
                    onChange={(e) => setEditingService({ ...editingService, slug: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-black">Tagline Singkat</label>
                  <Input
                    placeholder="contoh: Solusi buku tahunan lengkap hemat budget"
                    value={editingService.tagline}
                    onChange={(e) => setEditingService({ ...editingService, tagline: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-black">Badge Label</label>
                  <Input
                    placeholder="contoh: Paling Populer & Inovatif"
                    value={editingService.badge || ''}
                    onChange={(e) => setEditingService({ ...editingService, badge: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>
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
                  rows={3}
                  placeholder="Penjelasan detail tentang keunggulan dan alur paket ini..."
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              {/* Dynamic Features List Editor */}
              <div className="space-y-2 rounded-[3px] border-2 border-black bg-[#F8F6EF] p-4 shadow-[2px_2px_0px_0px_#000]">
                <div className="flex items-center justify-between border-b-2 border-black pb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-[#00C6AE]" />
                    <span className="font-black text-black uppercase text-[11px] tracking-wider">
                      Daftar Fasilitas & Benefit Layanan
                    </span>
                  </div>
                  <Button
                    type="button"
                    onClick={handleAddFeature}
                    size="sm"
                    className="gap-1 border-2 border-black bg-[#FFBD12] hover:bg-amber-300 text-black font-black text-[10px] h-7 px-2.5 shadow-[1px_1px_0px_0px_#000]"
                  >
                    <Plus className="size-3" />
                    Tambah Fasilitas
                  </Button>
                </div>

                <div className="space-y-2 mt-3">
                  {editingService.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[2px] border border-black bg-white font-mono font-black text-[11px] text-black">
                        {idx + 1}
                      </span>
                      <Input
                        value={feature}
                        onChange={(e) => handleFeatureChange(idx, e.target.value)}
                        placeholder={`Fasilitas ke-${idx + 1} (contoh: Hardcover jahit benang doff)...`}
                        className="border-2 border-black bg-white text-xs h-9 flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        disabled={editingService.features.length <= 1}
                        className="inline-flex size-9 shrink-0 items-center justify-center rounded-[2px] border-2 border-black bg-white hover:bg-red-50 text-neutral-600 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Hapus baris fasilitas ini"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-neutral-600 font-medium">
                  Fasilitas ini akan ditampilkan sebagai poin ceklis pada halaman perbandingan layanan.
                </p>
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
                  {isNewService ? 'Buat Layanan' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}