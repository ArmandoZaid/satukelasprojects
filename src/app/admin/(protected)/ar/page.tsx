'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { AdminArAssetInput } from '@/components/admin/AdminArAssetInput';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import type { ArTracker, ArObject3D, ArObjectType } from '@/types';
import {
  getArTrackersClient,
  createArTrackerClient,
  updateArTrackerClient,
  deleteArTrackerClient,
  getArObjectsClient,
  createArObjectClient,
  updateArObjectClient,
  deleteArObjectClient,
} from '@/lib/data-service';
import {
  ScanLine,
  Box,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle2,
  XCircle,
  Layers,
  X,
  Search,
  Download,
  Filter,
} from 'lucide-react';

export default function AdminArPage() {
  const { success, error } = useAdminFeedback();

  // State
  const [activeTab, setActiveTab] = useState<'trackers' | 'objects'>('trackers');
  const [trackers, setTrackers] = useState<ArTracker[]>([]);
  const [objects, setObjects] = useState<ArObject3D[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackerFilter, setSelectedTrackerFilter] = useState<string>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');

  // Modals
  const [editingTracker, setEditingTracker] = useState<Partial<ArTracker> | null>(null);
  const [isNewTracker, setIsNewTracker] = useState(false);

  const [editingObject, setEditingObject] = useState<Partial<ArObject3D> | null>(null);
  const [isNewObject, setIsNewObject] = useState(false);

  const [previewingTarget, setPreviewingTarget] = useState<ArTracker | null>(null);

  // Load data
  const loadData = useCallback(() => {
    Promise.all([getArTrackersClient(), getArObjectsClient()])
      .then(([tList, oList]) => {
        setTrackers(tList);
        setObjects(oList);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        error({
          title: 'Gagal memuat data AR',
          message: 'Tidak dapat mengambil konfigurasi AR dari server. Menampilkan data lokal.',
        });
      });
  }, [error]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Statistics
  const stats = useMemo(() => {
    return {
      totalTrackers: trackers.length,
      activeTrackers: trackers.filter((t) => t.is_active).length,
      totalObjects: objects.length,
      activeObjects: objects.filter((o) => o.is_active).length,
      videos: objects.filter((o) => o.type === 'video').length,
      models: objects.filter((o) => o.type === '3d_model').length,
      meshes: objects.filter((o) => o.type === 'interactive_mesh').length,
    };
  }, [trackers, objects]);

  // Filtered lists
  const filteredTrackers = useMemo(() => {
    return trackers.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.school_name && t.school_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesSearch;
    });
  }, [trackers, searchQuery]);

  const filteredObjects = useMemo(() => {
    return objects.filter((o) => {
      const matchesSearch =
        o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (o.description && o.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesTracker = selectedTrackerFilter === 'all' || o.tracker_id === selectedTrackerFilter;
      const matchesType = selectedTypeFilter === 'all' || o.type === selectedTypeFilter;
      return matchesSearch && matchesTracker && matchesType;
    });
  }, [objects, searchQuery, selectedTrackerFilter, selectedTypeFilter]);

  // Tracker Handlers
  const handleAddNewTracker = () => {
    setIsNewTracker(true);
    setEditingTracker({
      name: '',
      school_name: '',
      description: '',
      target_index: trackers.length,
      image_url: '/ar/card.png',
      mind_file_url: '/ar/card.mind',
      aspect_ratio: 1.6,
      is_active: true,
    });
  };

  const handleEditTracker = (tracker: ArTracker) => {
    setIsNewTracker(false);
    setEditingTracker({ ...tracker });
  };

  const handleDeleteTracker = async (tracker: ArTracker) => {
    const boundCount = objects.filter((o) => o.tracker_id === tracker.id).length;
    const confirmMsg =
      boundCount > 0
        ? `Yakin ingin menghapus tracker "${tracker.name}"? PERINGATAN: ${boundCount} objek AR yang terikat pada tracker ini juga akan terhapus otomatis.`
        : `Yakin ingin menghapus tracker "${tracker.name}"?`;

    if (!confirm(confirmMsg)) return;

    try {
      const res = await deleteArTrackerClient(tracker.id);
      if (res) {
        success({
          title: 'Tracker berhasil dihapus',
          message: `Target tracker "${tracker.name}" telah dihapus.`,
        });
        await loadData();
      } else {
        throw new Error('Gagal menghapus tracker');
      }
    } catch {
      error({
        title: 'Gagal menghapus tracker',
        message: 'Terjadi kesalahan saat menghapus tracker. Silakan coba lagi.',
      });
    }
  };

  const handleSaveTracker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTracker) return;

    if (!editingTracker.name?.trim()) {
      error({ title: 'Validasi Gagal', message: 'Nama tracker wajib diisi.' });
      return;
    }
    if (!editingTracker.image_url?.trim()) {
      error({ title: 'Validasi Gagal', message: 'URL gambar target wajib diisi.' });
      return;
    }
    if (!editingTracker.mind_file_url?.trim()) {
      error({ title: 'Validasi Gagal', message: 'URL file mind tracker wajib diisi.' });
      return;
    }

    try {
      if (isNewTracker) {
        await createArTrackerClient(editingTracker);
        success({
          title: 'Tracker berhasil dibuat',
          message: `Target marker "${editingTracker.name}" telah ditambahkan.`,
        });
      } else if (editingTracker.id) {
        await updateArTrackerClient(editingTracker.id, editingTracker);
        success({
          title: 'Tracker berhasil diperbarui',
          message: `Perubahan tracker "${editingTracker.name}" disimpan.`,
        });
      }
      setEditingTracker(null);
      await loadData();
    } catch {
      error({
        title: 'Gagal menyimpan tracker',
        message: 'Periksa formulir lalu coba lagi.',
      });
    }
  };

  // Object Handlers
  const handleAddNewObject = (defaultTrackerId?: string) => {
    if (trackers.length === 0) {
      error({
        title: 'Tidak dapat menambah objek',
        message: 'Silakan buat minimal 1 target tracker terlebih dahulu.',
      });
      return;
    }

    setIsNewObject(true);
    setEditingObject({
      tracker_id: defaultTrackerId || trackers[0]?.id || '',
      name: '',
      type: 'video',
      asset_url: '/ar/sample-video.mp4',
      thumbnail_url: '',
      scale: [1, 0.625, 1],
      position: [0, 0, 0.05],
      rotation: [0, 0, 0],
      auto_rotate: false,
      rotation_speed: 1.0,
      has_audio: true,
      audio_url: '',
      loop: true,
      is_active: true,
      description: '',
    });
  };

  const handleEditObject = (obj: ArObject3D) => {
    setIsNewObject(false);
    setEditingObject({ ...obj });
  };

  const handleDeleteObject = async (obj: ArObject3D) => {
    if (!confirm(`Yakin ingin menghapus objek AR "${obj.name}"?`)) return;

    try {
      const res = await deleteArObjectClient(obj.id);
      if (res) {
        success({
          title: 'Objek AR berhasil dihapus',
          message: `Objek "${obj.name}" telah dihapus dari proyeksi tracker.`,
        });
        await loadData();
      } else {
        throw new Error('Gagal menghapus objek AR');
      }
    } catch {
      error({
        title: 'Gagal menghapus objek AR',
        message: 'Terjadi kesalahan saat menghapus objek. Silakan coba lagi.',
      });
    }
  };

  const handleSaveObject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingObject) return;

    if (!editingObject.tracker_id) {
      error({ title: 'Validasi Gagal', message: 'Target tracker wajib dipilih.' });
      return;
    }
    if (!editingObject.name?.trim()) {
      error({ title: 'Validasi Gagal', message: 'Nama objek AR wajib diisi.' });
      return;
    }
    if (!editingObject.asset_url?.trim()) {
      error({ title: 'Validasi Gagal', message: 'URL aset (video/model/mesh) wajib diisi.' });
      return;
    }

    try {
      if (isNewObject) {
        await createArObjectClient(editingObject);
        success({
          title: 'Objek AR berhasil dibuat',
          message: `Objek "${editingObject.name}" berhasil ditautkan ke tracker.`,
        });
      } else if (editingObject.id) {
        await updateArObjectClient(editingObject.id, editingObject);
        success({
          title: 'Objek AR berhasil diperbarui',
          message: `Perubahan objek "${editingObject.name}" disimpan.`,
        });
      }
      setEditingObject(null);
      await loadData();
    } catch {
      error({
        title: 'Gagal menyimpan objek AR',
        message: 'Periksa kembali formulir lalu coba lagi.',
      });
    }
  };

  const getTrackerName = (trackerId: string) => {
    const t = trackers.find((item) => item.id === trackerId);
    return t ? t.name : trackerId;
  };

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="relative overflow-hidden rounded-[3px] border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 border border-black bg-[#FFBD12] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black">
              <ScanLine className="size-3.5" />
              Modul WebAR & 3D Interactive
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">
              Manajemen Target Tracker & Objek 3D AR
            </h1>
            <p className="max-w-2xl text-sm font-medium text-neutral-600 leading-relaxed">
              Kelola data marker target MindAR (.mind &amp; kartu foto), serta objek proyeksi AR (video overlay, model 3D .glb, dan elemen interaktif) untuk buku tahunan digital.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/ar-demo"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-[3px] border-2 border-black bg-[#4150B1] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000000] hover:bg-[#344092] transition-colors"
            >
              <ExternalLink className="size-4" />
              Buka Demo WebAR
            </Link>
            {activeTab === 'trackers' ? (
              <Button
                onClick={handleAddNewTracker}
                className="inline-flex items-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000000] hover:bg-[#e04580]"
              >
                <Plus className="size-4" />
                Tambah Tracker Baru
              </Button>
            ) : (
              <Button
                onClick={() => handleAddNewObject()}
                className="inline-flex items-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-[2px_2px_0px_0px_#000000] hover:bg-[#e04580]"
              >
                <Plus className="size-4" />
                Tambah Objek AR
              </Button>
            )}
          </div>
        </div>

        {/* STATS BAR */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          <div className="border-2 border-black bg-[#FFF4F8] p-3 text-center shadow-[2px_2px_0px_0px_#000000]">
            <div className="text-[10px] font-black uppercase text-neutral-600">Total Trackers</div>
            <div className="text-xl font-black text-black">{stats.totalTrackers}</div>
            <div className="text-[10px] font-bold text-[#00C48C]">{stats.activeTrackers} Aktif</div>
          </div>
          <div className="border-2 border-black bg-[#F4F6FF] p-3 text-center shadow-[2px_2px_0px_0px_#000000]">
            <div className="text-[10px] font-black uppercase text-neutral-600">Total Objek AR</div>
            <div className="text-xl font-black text-[#4150B1]">{stats.totalObjects}</div>
            <div className="text-[10px] font-bold text-[#00C48C]">{stats.activeObjects} Aktif</div>
          </div>
          <div className="border-2 border-black bg-[#FFFDF0] p-3 text-center shadow-[2px_2px_0px_0px_#000000]">
            <div className="text-[10px] font-black uppercase text-neutral-600">Video Overlay</div>
            <div className="text-xl font-black text-[#FFBD12]">{stats.videos}</div>
            <div className="text-[10px] font-bold text-neutral-500">.mp4</div>
          </div>
          <div className="border-2 border-black bg-[#F5FFF9] p-3 text-center shadow-[2px_2px_0px_0px_#000000]">
            <div className="text-[10px] font-black uppercase text-neutral-600">Model 3D</div>
            <div className="text-xl font-black text-[#00C48C]">{stats.models}</div>
            <div className="text-[10px] font-bold text-neutral-500">.glb / .gltf</div>
          </div>
          <div className="col-span-2 sm:col-span-4 lg:col-span-1 border-2 border-black bg-[#FBF7FF] p-3 text-center shadow-[2px_2px_0px_0px_#000000]">
            <div className="text-[10px] font-black uppercase text-neutral-600">Interactive Mesh</div>
            <div className="text-xl font-black text-[#8766AC]">{stats.meshes}</div>
            <div className="text-[10px] font-bold text-neutral-500">Procedural 3D</div>
          </div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex border-b-2 border-black">
        <button
          type="button"
          onClick={() => setActiveTab('trackers')}
          className={`flex items-center gap-2 border-t-2 border-x-2 border-black px-6 py-3 text-xs font-black uppercase tracking-wider transition-all -mb-[2px] ${
            activeTab === 'trackers'
              ? 'bg-[#FD5392] text-white shadow-[2px_-2px_0px_0px_#000000]'
              : 'bg-neutral-100 text-black hover:bg-white'
          }`}
        >
          <ScanLine className="size-4" />
          Object Tracker Markers ({trackers.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('objects')}
          className={`flex items-center gap-2 border-t-2 border-x-2 border-black px-6 py-3 text-xs font-black uppercase tracking-wider transition-all -mb-[2px] ${
            activeTab === 'objects'
              ? 'bg-[#4150B1] text-white shadow-[2px_-2px_0px_0px_#000000]'
              : 'bg-neutral-100 text-black hover:bg-white'
          }`}
        >
          <Box className="size-4" />
          Objek 3D &amp; Proyeksi Media ({objects.length})
        </button>
      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="flex flex-col gap-3 rounded-[3px] border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_#000000] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'trackers'
                ? 'Cari nama tracker, nama sekolah, deskripsi...'
                : 'Cari nama objek proyeksi AR, deskripsi...'
            }
            className="pl-9 text-xs"
          />
        </div>

        {activeTab === 'objects' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-600">
              <Filter className="size-3.5" />
              Filter Tracker:
            </div>
            <select
              value={selectedTrackerFilter}
              onChange={(e) => setSelectedTrackerFilter(e.target.value)}
              className="rounded-[3px] border-2 border-black bg-white px-2.5 py-1.5 text-xs font-bold shadow-[2px_2px_0px_0px_#000000]"
            >
              <option value="all">Semua Tracker</option>
              {trackers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="rounded-[3px] border-2 border-black bg-white px-2.5 py-1.5 text-xs font-bold shadow-[2px_2px_0px_0px_#000000]"
            >
              <option value="all">Semua Tipe</option>
              <option value="video">Video MP4</option>
              <option value="3d_model">Model 3D GLB</option>
              <option value="interactive_mesh">Interactive Mesh</option>
            </select>
          </div>
        )}
      </div>

      {/* CONTENT: TAB 1 (TRACKERS) */}
      {activeTab === 'trackers' && (
        <div className="space-y-4">
          {loading ? (
            <div className="border-2 border-black bg-white p-12 text-center shadow-[4px_4px_0px_0px_#000000]">
              <div className="text-sm font-bold uppercase tracking-wider text-neutral-500 animate-pulse">
                Memuat Data Object Trackers...
              </div>
            </div>
          ) : filteredTrackers.length === 0 ? (
            <div className="border-2 border-black bg-white p-12 text-center shadow-[4px_4px_0px_0px_#000000]">
              <ScanLine className="mx-auto size-12 text-neutral-300" />
              <h3 className="mt-4 text-base font-black uppercase">Belum ada Object Tracker</h3>
              <p className="mt-1 text-xs text-neutral-500">
                {searchQuery ? 'Tidak ada tracker yang cocok dengan kata kunci pencarian.' : 'Mulai dengan menambahkan tracker kartu target pertama Anda.'}
              </p>
              <Button onClick={handleAddNewTracker} className="mt-4 rounded-[3px] border-2 border-black bg-[#FD5392] text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000000]">
                Tambah Tracker Sekarang
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTrackers.map((tracker) => {
                const boundObjects = objects.filter((o) => o.tracker_id === tracker.id);
                return (
                  <div
                    key={tracker.id}
                    className="flex flex-col justify-between rounded-[3px] border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-block border border-black bg-[#FFBD12] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                          Target #{tracker.target_index}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {tracker.is_active ? (
                            <span className="inline-flex items-center gap-1 border border-black bg-[#D4F7DC] px-2 py-0.5 text-[10px] font-black uppercase text-[#00875A]">
                              <CheckCircle2 className="size-3" />
                              Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 border border-black bg-neutral-200 px-2 py-0.5 text-[10px] font-black uppercase text-neutral-600">
                              <XCircle className="size-3" />
                              Nonaktif
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Image Preview & Details */}
                      <div className="mt-3 flex gap-3.5">
                        <div className="relative size-20 shrink-0 overflow-hidden border-2 border-black bg-neutral-100 shadow-[2px_2px_0px_0px_#000000]">
                          <Image
                            src={tracker.image_url}
                            alt={tracker.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>

                        <div className="space-y-1">
                          <h4 className="text-sm font-black leading-tight text-black line-clamp-2">
                            {tracker.name}
                          </h4>
                          {tracker.school_name && (
                            <div className="text-[11px] font-bold text-[#4150B1] line-clamp-1">
                              {tracker.school_name}
                            </div>
                          )}
                          <div className="text-[10px] font-medium text-neutral-500">
                            Rasio: {tracker.aspect_ratio || 1.6}
                          </div>
                        </div>
                      </div>

                      {tracker.description && (
                        <p className="mt-3 text-xs text-neutral-600 line-clamp-2">
                          {tracker.description}
                        </p>
                      )}

                      {/* Mind File Info */}
                      <div className="mt-3 rounded-[3px] border border-black bg-neutral-50 p-2 text-[10px] font-mono text-neutral-600 flex items-center justify-between">
                        <span className="truncate max-w-[190px]">{tracker.mind_file_url}</span>
                        <span className="shrink-0 font-bold uppercase text-[#FD5392]">MIND</span>
                      </div>

                      {/* Bound Objects Summary */}
                      <div className="mt-3 flex items-center justify-between border-t border-dashed border-neutral-300 pt-2 text-[11px] font-bold text-neutral-600">
                        <span className="flex items-center gap-1">
                          <Box className="size-3.5 text-[#4150B1]" />
                          Objek Proyeksi AR:
                        </span>
                        <span className="rounded-[2px] bg-[#4150B1] px-1.5 py-0.2 text-[10px] font-black text-white">
                          {boundObjects.length} Objek
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2 border-t-2 border-black pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewingTarget(tracker)}
                        className="flex-1 rounded-[3px] border border-black text-[11px] font-black uppercase shadow-[1px_1px_0px_0px_#000000]"
                      >
                        <Eye className="mr-1 size-3.5" />
                        Preview
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddNewObject(tracker.id)}
                        className="rounded-[3px] border border-black bg-[#FFF4F8] text-[11px] font-black uppercase text-[#FD5392] shadow-[1px_1px_0px_0px_#000000] hover:bg-[#FFE3EE]"
                        title="Tambah Objek untuk Tracker Ini"
                      >
                        <Plus className="size-3.5" />
                        Objek
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditTracker(tracker)}
                        className="rounded-[3px] border border-black text-[11px] font-black uppercase shadow-[1px_1px_0px_0px_#000000]"
                        title="Edit Tracker"
                      >
                        <Edit3 className="size-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteTracker(tracker)}
                        className="rounded-[3px] border border-black text-[11px] font-black uppercase text-red-600 shadow-[1px_1px_0px_0px_#000000] hover:bg-red-50"
                        title="Hapus Tracker"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CONTENT: TAB 2 (OBJECTS) */}
      {activeTab === 'objects' && (
        <div className="space-y-4">
          {loading ? (
            <div className="border-2 border-black bg-white p-12 text-center shadow-[4px_4px_0px_0px_#000000]">
              <div className="text-sm font-bold uppercase tracking-wider text-neutral-500 animate-pulse">
                Memuat Objek AR...
              </div>
            </div>
          ) : filteredObjects.length === 0 ? (
            <div className="border-2 border-black bg-white p-12 text-center shadow-[4px_4px_0px_0px_#000000]">
              <Box className="mx-auto size-12 text-neutral-300" />
              <h3 className="mt-4 text-base font-black uppercase">Belum ada Objek Proyeksi AR</h3>
              <p className="mt-1 text-xs text-neutral-500">
                {searchQuery || selectedTrackerFilter !== 'all' || selectedTypeFilter !== 'all'
                  ? 'Tidak ada objek AR yang cocok dengan filter yang dipilih.'
                  : 'Mulai dengan menambahkan video overlay atau model 3D pertama Anda.'}
              </p>
              <Button onClick={() => handleAddNewObject()} className="mt-4 rounded-[3px] border-2 border-black bg-[#4150B1] text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000000]">
                Tambah Objek AR Sekarang
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredObjects.map((obj) => {
                return (
                  <div
                    key={obj.id}
                    className="flex flex-col justify-between rounded-[3px] border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-block border border-black px-2 py-0.5 text-[10px] font-black uppercase text-black ${
                            obj.type === 'video'
                              ? 'bg-[#FFBD12]'
                              : obj.type === '3d_model'
                              ? 'bg-[#00E599]'
                              : 'bg-[#D77185] text-white'
                          }`}
                        >
                          {obj.type === 'video' ? 'Video MP4' : obj.type === '3d_model' ? 'Model 3D GLB' : 'Mesh Hologram'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {obj.is_active ? (
                            <span className="inline-flex items-center gap-1 border border-black bg-[#D4F7DC] px-2 py-0.5 text-[10px] font-black uppercase text-[#00875A]">
                              <CheckCircle2 className="size-3" />
                              Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 border border-black bg-neutral-200 px-2 py-0.5 text-[10px] font-black uppercase text-neutral-600">
                              <XCircle className="size-3" />
                              Nonaktif
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Header & Bound Tracker */}
                      <div className="mt-3">
                        <h4 className="text-sm font-black leading-tight text-black line-clamp-1">
                          {obj.name}
                        </h4>
                        <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-[#4150B1]">
                          <ScanLine className="size-3" />
                          <span>Tracker: {getTrackerName(obj.tracker_id)}</span>
                        </div>
                      </div>

                      {/* Asset & Settings Details */}
                      <div className="mt-3 space-y-1.5 rounded-[3px] border border-black bg-neutral-50 p-2.5 text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 font-bold">Aset URL:</span>
                          <span className="font-mono text-[10px] truncate max-w-[170px]" title={obj.asset_url}>
                            {obj.asset_url}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 font-bold">Skala:</span>
                          <span className="font-mono text-[10px]">
                            [{obj.scale.join(', ')}]
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 font-bold">Posisi:</span>
                          <span className="font-mono text-[10px]">
                            [{obj.position.join(', ')}]
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 font-bold">Rotasi:</span>
                          <span className="font-mono text-[10px]">
                            [{obj.rotation.join(', ')}°]
                          </span>
                        </div>
                      </div>

                      {/* Feature Chips */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {obj.auto_rotate && (
                          <span className="border border-black bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase text-black">
                            Auto Rotate ({obj.rotation_speed || 1}x)
                          </span>
                        )}
                        {obj.has_audio && (
                          <span className="border border-black bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase text-black">
                            Audio Aktif
                          </span>
                        )}
                        {obj.loop && (
                          <span className="border border-black bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase text-black">
                            Loop Playback
                          </span>
                        )}
                      </div>

                      {obj.description && (
                        <p className="mt-2.5 text-xs text-neutral-600 line-clamp-2">
                          {obj.description}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2 border-t-2 border-black pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditObject(obj)}
                        className="flex-1 rounded-[3px] border border-black text-[11px] font-black uppercase shadow-[1px_1px_0px_0px_#000000]"
                      >
                        <Edit3 className="mr-1 size-3.5" />
                        Edit Objek
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteObject(obj)}
                        className="rounded-[3px] border border-black text-[11px] font-black uppercase text-red-600 shadow-[1px_1px_0px_0px_#000000] hover:bg-red-50"
                        title="Hapus Objek"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL: ADD / EDIT TRACKER */}
      {editingTracker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[3px] border-2 border-black bg-white p-6 shadow-[8px_8px_0px_0px_#000000]">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2">
                <ScanLine className="size-5 text-[#FD5392]" />
                <h3 className="text-base font-black uppercase">
                  {isNewTracker ? 'Tambah Object Tracker Baru' : 'Edit Object Tracker'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTracker(null)}
                className="rounded-[3px] border border-black p-1 hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTracker} className="mt-4 space-y-4">
              <div>
                <label htmlFor="tracker_name" className="text-xs font-black uppercase">
                  Nama Tracker Marker <span className="text-red-500">*</span>
                </label>
                <Input
                  id="tracker_name"
                  value={editingTracker.name || ''}
                  onChange={(e) => setEditingTracker({ ...editingTracker, name: e.target.value })}
                  placeholder="e.g. Cover Album BTS Angkatan 2025"
                  className="mt-1 text-xs"
                  required
                />
              </div>

              <div>
                <label htmlFor="tracker_school" className="text-xs font-black uppercase">Nama Sekolah / Instansi (Opsional)</label>
                <Input
                  id="tracker_school"
                  value={editingTracker.school_name || ''}
                  onChange={(e) => setEditingTracker({ ...editingTracker, school_name: e.target.value })}
                  placeholder="e.g. SMA Negeri 1 Surabaya"
                  className="mt-1 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="tracker_index" className="text-xs font-black uppercase">Target Index</label>
                  <Input
                    id="tracker_index"
                    type="number"
                    min={0}
                    value={editingTracker.target_index ?? 0}
                    onChange={(e) =>
                      setEditingTracker({ ...editingTracker, target_index: parseInt(e.target.value, 10) || 0 })
                    }
                    className="mt-1 text-xs"
                    required
                  />
                  <span className="text-[10px] text-neutral-500">Urutan index target MindAR (0, 1, 2...)</span>
                </div>

                <div>
                  <label htmlFor="tracker_aspect" className="text-xs font-black uppercase">Aspect Ratio (W/H)</label>
                  <Input
                    id="tracker_aspect"
                    type="number"
                    step="0.05"
                    min={0.1}
                    value={editingTracker.aspect_ratio ?? 1.6}
                    onChange={(e) =>
                      setEditingTracker({ ...editingTracker, aspect_ratio: parseFloat(e.target.value) || 1.6 })
                    }
                    className="mt-1 text-xs"
                    required
                  />
                  <span className="text-[10px] text-neutral-500">1.6 untuk kartu 16:10, 1.4 untuk buku</span>
                </div>
              </div>

              {/* Image Marker URL */}
              <div>
                <AdminImageInput
                  label="Gambar Target Marker (.png / .jpg)"
                  value={editingTracker.image_url || ''}
                  onChange={(url) => setEditingTracker({ ...editingTracker, image_url: url })}
                  placeholder="/ar/card.png atau https://..."
                  required
                  helpText="Gambar foto fisik yang akan diarahkan oleh kamera pengguna."
                />
                <button
                  type="button"
                  onClick={() => setEditingTracker({ ...editingTracker, image_url: '/ar/card.png' })}
                  className="mt-1 text-[10px] font-bold text-[#4150B1] underline"
                >
                  Gunakan kartu default (/ar/card.png)
                </button>
              </div>

              {/* Mind File URL */}
              <div>
                <AdminArAssetInput
                  label="URL File MindAR (.mind)"
                  value={editingTracker.mind_file_url || ''}
                  onChange={(url) => setEditingTracker({ ...editingTracker, mind_file_url: url })}
                  kind="mind"
                  placeholder="/ar/card.mind"
                  required
                  helpText="File binary hasil compile MindAR Image Compiler."
                />
                <button
                  type="button"
                  onClick={() => setEditingTracker({ ...editingTracker, mind_file_url: '/ar/card.mind' })}
                  className="mt-1 text-[10px] font-bold text-[#4150B1] underline"
                >
                  Gunakan preset (/ar/card.mind)
                </button>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-black uppercase">Deskripsi / Catatan Target</label>
                <Textarea
                  value={editingTracker.description || ''}
                  onChange={(e) => setEditingTracker({ ...editingTracker, description: e.target.value })}
                  placeholder="Catatan penempatan target atau informasi sesi foto..."
                  className="mt-1 text-xs"
                  rows={2}
                />
              </div>

              {/* Status Switch */}
              <div className="flex items-center gap-2 border-2 border-black bg-neutral-50 p-3">
                <input
                  type="checkbox"
                  id="tracker_active"
                  checked={editingTracker.is_active ?? true}
                  onChange={(e) => setEditingTracker({ ...editingTracker, is_active: e.target.checked })}
                  className="size-4 rounded border-black accent-[#FD5392]"
                />
                <label htmlFor="tracker_active" className="text-xs font-black uppercase cursor-pointer">
                  Aktifkan Tracker Ini di WebAR Live
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t-2 border-black pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingTracker(null)}
                  className="rounded-[3px] border border-black text-xs font-black uppercase"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="rounded-[3px] border-2 border-black bg-[#FD5392] text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000000]"
                >
                  Simpan Tracker
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT OBJECT */}
      {editingObject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[3px] border-2 border-black bg-white p-6 shadow-[8px_8px_0px_0px_#000000]">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2">
                <Box className="size-5 text-[#4150B1]" />
                <h3 className="text-base font-black uppercase">
                  {isNewObject ? 'Tambah Objek Proyeksi AR Baru' : 'Edit Objek Proyeksi AR'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingObject(null)}
                className="rounded-[3px] border border-black p-1 hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveObject} className="mt-4 space-y-4">
              <div>
                <label htmlFor="obj_tracker_id" className="text-xs font-black uppercase">
                  Target Tracker Marker Terikat <span className="text-red-500">*</span>
                </label>
                <select
                  id="obj_tracker_id"
                  value={editingObject.tracker_id || ''}
                  onChange={(e) => setEditingObject({ ...editingObject, tracker_id: e.target.value })}
                  className="mt-1 w-full rounded-[3px] border-2 border-black bg-white p-2 text-xs font-bold shadow-[2px_2px_0px_0px_#000000]"
                  required
                >
                  {trackers.map((t) => (
                    <option key={t.id} value={t.id}>
                      Target #{t.target_index}: {t.name} {t.school_name ? `(${t.school_name})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="obj_name" className="text-xs font-black uppercase">
                    Nama Objek <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="obj_name"
                    value={editingObject.name || ''}
                    onChange={(e) => setEditingObject({ ...editingObject, name: e.target.value })}
                    placeholder="e.g. Video Aftermovie 2025"
                    className="mt-1 text-xs"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="obj_type" className="text-xs font-black uppercase">
                    Tipe Objek <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="obj_type"
                    value={editingObject.type || 'video'}
                    onChange={(e) =>
                      setEditingObject({
                        ...editingObject,
                        type: e.target.value as ArObjectType,
                        asset_url:
                          e.target.value === 'video'
                            ? '/ar/sample-video.mp4'
                            : e.target.value === '3d_model'
                            ? '/ar/models/graduation-badge.glb'
                            : 'diamond-holo',
                      })
                    }
                    className="mt-1 w-full rounded-[3px] border-2 border-black bg-white p-2 text-xs font-bold shadow-[2px_2px_0px_0px_#000000]"
                    required
                  >
                    <option value="video">Video Overlay (.mp4)</option>
                    <option value="3d_model">Model 3D (.glb / .gltf)</option>
                    <option value="interactive_mesh">Interactive Mesh (Hologram)</option>
                  </select>
                </div>
              </div>

              {/* Asset URL */}
              <div>
                {editingObject.type === 'interactive_mesh' ? (
                  <div>
                    <label className="text-xs font-black uppercase">
                      URL Aset / File Objek <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={editingObject.asset_url || ''}
                      onChange={(e) => setEditingObject({ ...editingObject, asset_url: e.target.value })}
                      placeholder="diamond-holo"
                      className="mt-1 text-xs font-mono"
                      required
                    />
                    <div className="mt-1 text-[10px] text-neutral-500">
                      Preset nama geometri prosedural Three.js.
                    </div>
                  </div>
                ) : (
                  <div>
                    <AdminArAssetInput
                      label="URL Aset / File Objek"
                      value={editingObject.asset_url || ''}
                      onChange={(url) => setEditingObject({ ...editingObject, asset_url: url })}
                      kind={editingObject.type === 'video' ? 'video' : 'model'}
                      placeholder={
                        editingObject.type === 'video'
                          ? '/ar/sample-video.mp4 atau https://...'
                          : '/ar/models/badge.glb atau https://...'
                      }
                      required
                      helpText={
                        editingObject.type === 'video'
                          ? 'Format H.264/MP4 untuk kompatibilitas WebAR & Safari.'
                          : 'Format GLB binary Three.js.'
                      }
                    />
                    <div className="mt-1 flex items-center justify-between text-[10px] text-neutral-500">
                      <span>
                        {editingObject.type === 'video'
                          ? 'Format H.264/MP4 untuk kompatibilitas WebAR & Safari.'
                          : 'Format GLB binary Three.js.'}
                      </span>
                      {editingObject.type === 'video' && (
                        <button
                          type="button"
                          onClick={() => setEditingObject({ ...editingObject, asset_url: '/ar/sample-video.mp4' })}
                          className="font-bold text-[#4150B1] underline"
                        >
                          Gunakan sample video (/ar/sample-video.mp4)
                        </button>
                      )}
                      {editingObject.type === '3d_model' && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingObject({ ...editingObject, asset_url: '/ar/models/graduation-badge.glb' })
                          }
                          className="font-bold text-[#4150B1] underline"
                        >
                          Gunakan sample model (/ar/models/graduation-badge.glb)
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* TRANSFORM PARAMETERS (SCALE, POSITION, ROTATION) */}
              <div className="space-y-3 rounded-[3px] border-2 border-black bg-neutral-50 p-3.5">
                <div className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                  <Layers className="size-3.5 text-[#FD5392]" />
                  Parameter Transformasi 3D (X, Y, Z)
                </div>

                {/* Scale */}
                <div>
                  <span className="text-[11px] font-bold text-neutral-700">Skala [Scale X, Y, Z]</span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    <Input
                      type="number"
                      step="0.05"
                      value={editingObject.scale?.[0] ?? 1}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        const s = editingObject.scale || [1, 1, 1];
                        setEditingObject({ ...editingObject, scale: [val, s[1], s[2]] });
                      }}
                      placeholder="X"
                      className="text-xs"
                    />
                    <Input
                      type="number"
                      step="0.05"
                      value={editingObject.scale?.[1] ?? 1}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        const s = editingObject.scale || [1, 1, 1];
                        setEditingObject({ ...editingObject, scale: [s[0], val, s[2]] });
                      }}
                      placeholder="Y"
                      className="text-xs"
                    />
                    <Input
                      type="number"
                      step="0.05"
                      value={editingObject.scale?.[2] ?? 1}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1;
                        const s = editingObject.scale || [1, 1, 1];
                        setEditingObject({ ...editingObject, scale: [s[0], s[1], val] });
                      }}
                      placeholder="Z"
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* Position */}
                <div>
                  <span className="text-[11px] font-bold text-neutral-700">Posisi [Pos X, Y, Z]</span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    <Input
                      type="number"
                      step="0.05"
                      value={editingObject.position?.[0] ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const p = editingObject.position || [0, 0, 0.05];
                        setEditingObject({ ...editingObject, position: [val, p[1], p[2]] });
                      }}
                      placeholder="X"
                      className="text-xs"
                    />
                    <Input
                      type="number"
                      step="0.05"
                      value={editingObject.position?.[1] ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const p = editingObject.position || [0, 0, 0.05];
                        setEditingObject({ ...editingObject, position: [p[0], val, p[2]] });
                      }}
                      placeholder="Y"
                      className="text-xs"
                    />
                    <Input
                      type="number"
                      step="0.05"
                      value={editingObject.position?.[2] ?? 0.05}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0.05;
                        const p = editingObject.position || [0, 0, 0.05];
                        setEditingObject({ ...editingObject, position: [p[0], p[1], val] });
                      }}
                      placeholder="Z"
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* Rotation */}
                <div>
                  <span className="text-[11px] font-bold text-neutral-700">Rotasi Derajat [Rot X, Y, Z]</span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    <Input
                      type="number"
                      value={editingObject.rotation?.[0] ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const r = editingObject.rotation || [0, 0, 0];
                        setEditingObject({ ...editingObject, rotation: [val, r[1], r[2]] });
                      }}
                      placeholder="X°"
                      className="text-xs"
                    />
                    <Input
                      type="number"
                      value={editingObject.rotation?.[1] ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const r = editingObject.rotation || [0, 0, 0];
                        setEditingObject({ ...editingObject, rotation: [r[0], val, r[2]] });
                      }}
                      placeholder="Y°"
                      className="text-xs"
                    />
                    <Input
                      type="number"
                      value={editingObject.rotation?.[2] ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        const r = editingObject.rotation || [0, 0, 0];
                        setEditingObject({ ...editingObject, rotation: [r[0], r[1], val] });
                      }}
                      placeholder="Z°"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* OPTIONS: AUTO ROTATE, AUDIO, LOOP, ACTIVE */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 border-2 border-black bg-white p-2.5">
                  <input
                    type="checkbox"
                    id="obj_autorotate"
                    checked={editingObject.auto_rotate ?? false}
                    onChange={(e) => setEditingObject({ ...editingObject, auto_rotate: e.target.checked })}
                    className="size-4 rounded border-black accent-[#4150B1]"
                  />
                  <label htmlFor="obj_autorotate" className="text-xs font-bold uppercase cursor-pointer">
                    Auto-Rotate 3D
                  </label>
                </div>

                <div className="flex items-center gap-2 border-2 border-black bg-white p-2.5">
                  <input
                    type="checkbox"
                    id="obj_audio"
                    checked={editingObject.has_audio ?? true}
                    onChange={(e) => setEditingObject({ ...editingObject, has_audio: e.target.checked })}
                    className="size-4 rounded border-black accent-[#4150B1]"
                  />
                  <label htmlFor="obj_audio" className="text-xs font-bold uppercase cursor-pointer">
                    Audio Aktif
                  </label>
                </div>

                <div className="flex items-center gap-2 border-2 border-black bg-white p-2.5">
                  <input
                    type="checkbox"
                    id="obj_loop"
                    checked={editingObject.loop ?? true}
                    onChange={(e) => setEditingObject({ ...editingObject, loop: e.target.checked })}
                    className="size-4 rounded border-black accent-[#4150B1]"
                  />
                  <label htmlFor="obj_loop" className="text-xs font-bold uppercase cursor-pointer">
                    Loop Playback
                  </label>
                </div>

                <div className="flex items-center gap-2 border-2 border-black bg-white p-2.5">
                  <input
                    type="checkbox"
                    id="obj_active"
                    checked={editingObject.is_active ?? true}
                    onChange={(e) => setEditingObject({ ...editingObject, is_active: e.target.checked })}
                    className="size-4 rounded border-black accent-[#4150B1]"
                  />
                  <label htmlFor="obj_active" className="text-xs font-bold uppercase cursor-pointer">
                    Status Aktif
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-black uppercase">Deskripsi / Catatan Objek</label>
                <Textarea
                  value={editingObject.description || ''}
                  onChange={(e) => setEditingObject({ ...editingObject, description: e.target.value })}
                  placeholder="Catatan mengenai objek AR atau aset..."
                  className="mt-1 text-xs"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 border-t-2 border-black pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingObject(null)}
                  className="rounded-[3px] border border-black text-xs font-black uppercase"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="rounded-[3px] border-2 border-black bg-[#4150B1] text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000000]"
                >
                  Simpan Objek AR
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TARGET MARKER PREVIEW MODAL */}
      {previewingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[3px] border-2 border-black bg-white p-6 shadow-[8px_8px_0px_0px_#000000]">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2">
                <ScanLine className="size-5 text-[#FD5392]" />
                <h3 className="text-base font-black uppercase">Kartu Target Foto AR</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingTarget(null)}
                className="rounded-[3px] border border-black p-1 hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-center">
              <div className="relative mx-auto h-56 w-full overflow-hidden rounded-[3px] border-2 border-black bg-neutral-100 shadow-[3px_3px_0px_0px_#000000]">
                <Image
                  src={previewingTarget.image_url}
                  alt={previewingTarget.name}
                  fill
                  sizes="400px"
                  className="object-contain p-2"
                  unoptimized
                />
              </div>

              <div>
                <h4 className="text-sm font-black text-black">{previewingTarget.name}</h4>
                {previewingTarget.school_name && (
                  <p className="text-xs font-bold text-[#4150B1]">{previewingTarget.school_name}</p>
                )}
                <p className="mt-1 text-[11px] text-neutral-500">
                  Target #{previewingTarget.target_index} • Mind: {previewingTarget.mind_file_url}
                </p>
              </div>

              <div className="flex justify-center gap-2 pt-2">
                <a
                  href={previewingTarget.image_url}
                  download={`satukelas-marker-${previewingTarget.id}.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-[3px] border-2 border-black bg-[#FFBD12] px-4 py-2 text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000000] hover:bg-[#eab308]"
                >
                  <Download className="size-4" />
                  Unduh Gambar Target
                </a>
                <Button
                  variant="outline"
                  onClick={() => setPreviewingTarget(null)}
                  className="rounded-[3px] border-2 border-black text-xs font-black uppercase"
                >
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
