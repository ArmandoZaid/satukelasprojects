'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getServices, saveServices } from '@/lib/data-service';
import { ServiceItem } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Edit3, Check, X, Sparkles, Plus, Trash2, ArrowUpRight } from 'lucide-react';

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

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
    await saveServices(updated);
    setServices(updated);
    setEditingService(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Manajemen Layanan & Paket
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Ubah deskripsi, estimasi harga mulai, dan daftar fasilitas layanan yang ditampilkan ke pengunjung.
          </p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => (
          <div
            key={service.id}
            className="p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="amber" className="text-[10px]">
                  {service.badge || 'Layanan Aktif'}
                </Badge>
                {service.starting_price && (
                  <span className="text-xs font-mono font-bold text-amber-400">
                    Mulai {formatCurrency(service.starting_price)}
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-white">{service.title}</h3>
              <p className="text-xs text-amber-500 font-medium">{service.tagline}</p>
              <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                {service.description}
              </p>

              <div className="pt-2 border-t border-neutral-800/80">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-1.5">
                  Fasilitas Utama:
                </span>
                <ul className="text-xs space-y-1 text-neutral-300">
                  {service.features.slice(0, 3).map((f, i) => (
                    <li key={i} className="flex items-center gap-1.5 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span className="truncate">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
              <Link href={`/services/${service.slug}`} target="_blank" className="text-xs text-neutral-400 hover:text-white flex items-center gap-1">
                Preview Halaman <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Button onClick={() => handleEdit(service)} variant="secondary" size="sm" className="gap-1.5 text-xs">
                <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                Edit Layanan
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h3 className="text-lg font-bold text-white">Edit Paket: {editingService.title}</h3>
              <button onClick={() => setEditingService(null)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Nama Layanan *</label>
                <Input
                  required
                  value={editingService.title}
                  onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Tagline Singkat</label>
                <Input
                  value={editingService.tagline}
                  onChange={(e) => setEditingService({ ...editingService, tagline: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Badge Label</label>
                  <Input
                    placeholder="contoh: Paling Populer & Inovatif"
                    value={editingService.badge || ''}
                    onChange={(e) => setEditingService({ ...editingService, badge: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Estimasi Biaya Mulai (Rp)</label>
                  <Input
                    type="number"
                    value={editingService.starting_price || 0}
                    onChange={(e) => setEditingService({ ...editingService, starting_price: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">URL Gambar Layanan</label>
                <Input
                  value={editingService.image_url}
                  onChange={(e) => setEditingService({ ...editingService, image_url: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Deskripsi Lengkap</label>
                <Textarea
                  rows={4}
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-800">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingService(null)}>
                  Batal
                </Button>
                <Button type="submit" variant="default" size="sm">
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
