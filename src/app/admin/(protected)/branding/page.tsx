'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Palette,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  ExternalLink,
  Eye,
  Star,
  Sliders,
  X,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import {
  getLogos,
  createLogo,
  updateLogo,
  deleteLogo,
  setActiveLogo,
  getAdminSiteSettings,
  saveSiteSettings,
} from '@/lib/data-service';
import type { LogoAsset, SiteSettings } from '@/types';

type LogoForm = {
  name: string;
  image_url: string;
  type: 'primary' | 'secondary' | 'symbol' | 'monochrome';
  is_active: boolean;
  alt_text: string;
  notes: string;
  width?: number;
  height?: number;
};

const emptyForm: LogoForm = {
  name: '',
  image_url: '',
  type: 'primary',
  is_active: false,
  alt_text: 'Satukelas Projects',
  notes: '',
  width: 800,
  height: 400,
};

export default function AdminBrandingPage() {
  const [logos, setLogos] = useState<LogoAsset[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<'all' | LogoAsset['type']>('all');
  const [previewDark, setPreviewDark] = useState(false);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLogo, setEditingLogo] = useState<LogoAsset | null>(null);
  const [formData, setFormData] = useState<LogoForm>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation
  const [deletingLogo, setDeletingLogo] = useState<LogoAsset | null>(null);

  // Header display settings state
  const [headerHeight, setHeaderHeight] = useState(40);
  const [headerVariant, setHeaderVariant] = useState<'logo_only' | 'logo_and_text'>('logo_only');
  const [savingDisplay, setSavingDisplay] = useState(false);

  const { success, error } = useAdminFeedback();

  const applyServerSettings = (next: SiteSettings) => {
    setSettings(next);
    if (next.logo_height) setHeaderHeight(next.logo_height);
    if (next.logo_variant) setHeaderVariant(next.logo_variant);
  };

  const loadData = async () => {
    try {
      const [fetchedLogos, fetchedSettings] = await Promise.all([
        getLogos(),
        getAdminSiteSettings(),
      ]);
      setLogos(fetchedLogos);
      applyServerSettings(fetchedSettings);
    } catch {
      error({
        title: 'Gagal memuat data branding',
        message: 'Terjadi kendala saat membaca data logo. Silakan segarkan halaman.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(loadData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeLogo = useMemo(() => {
    return logos.find((l) => l.is_active) || logos[0] || null;
  }, [logos]);

  const filteredLogos = useMemo(() => {
    if (selectedFilter === 'all') return logos;
    return logos.filter((l) => l.type === selectedFilter);
  }, [logos, selectedFilter]);

  const openCreateModal = () => {
    setEditingLogo(null);
    setFormData({
      ...emptyForm,
      is_active: logos.length === 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: LogoAsset) => {
    setEditingLogo(item);
    setFormData({
      name: item.name,
      image_url: item.image_url,
      type: item.type,
      is_active: item.is_active,
      alt_text: item.alt_text,
      notes: item.notes || '',
      width: item.width,
      height: item.height,
    });
    setIsModalOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      error({ title: 'Nama logo wajib diisi', message: 'Tuliskan nama atau label untuk aset logo ini.' });
      return;
    }
    if (!formData.image_url.trim()) {
      error({ title: 'File gambar wajib diunggah', message: 'Unggah file gambar logo atau masukkan URL logo.' });
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingLogo) {
        const ok = await updateLogo(editingLogo.id, {
          name: formData.name.trim(),
          image_url: formData.image_url.trim(),
          type: formData.type,
          is_active: formData.is_active,
          alt_text: formData.alt_text.trim() || 'Satukelas Projects',
          notes: formData.notes.trim(),
          width: formData.width,
          height: formData.height,
        });
        if (!ok) throw new Error('Gagal memperbarui logo');
        success({
          title: 'Logo berhasil diperbarui',
          message: `Perubahan pada "${formData.name}" telah disimpan.`,
        });
      } else {
        const created = await createLogo({
          name: formData.name.trim(),
          image_url: formData.image_url.trim(),
          type: formData.type,
          is_active: formData.is_active,
          alt_text: formData.alt_text.trim() || 'Satukelas Projects',
          notes: formData.notes.trim(),
          width: formData.width,
          height: formData.height,
        });
        if (!created) throw new Error('Gagal menambahkan logo');
        success({
          title: 'Logo baru ditambahkan',
          message: `Aset "${formData.name}" berhasil ditambahkan ke pustaka branding.`,
        });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      error({
        title: 'Operasi gagal disimpan',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa kembali input data atau koneksi database Anda.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetActive = async (item: LogoAsset) => {
    try {
      const ok = await setActiveLogo(item.id);
      if (!ok) throw new Error('Gagal mengaktifkan logo');
      success({
        title: 'Logo aktif diperbarui',
        message: `"${item.name}" sekarang aktif sebagai identitas utama website.`,
      });
      await loadData();
    } catch (err) {
      error({
        title: 'Gagal mengaktifkan logo',
        message: err instanceof Error && err.message
          ? err.message
          : 'Tidak dapat memperbarui status logo aktif.',
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingLogo) return;
    try {
      const ok = await deleteLogo(deletingLogo.id);
      if (!ok) throw new Error('Gagal menghapus logo');
      success({
        title: 'Logo dihapus',
        message: `Aset "${deletingLogo.name}" berhasil dihapus dari pustaka branding.`,
      });
      setDeletingLogo(null);
      await loadData();
    } catch (err) {
      error({
        title: 'Gagal menghapus logo',
        message: err instanceof Error && err.message
          ? err.message
          : 'Terjadi kendala saat menghapus aset logo.',
      });
    }
  };

  const handleSaveDisplaySettings = async () => {
    if (!settings) return;
    // Kirim hanya field tampilan header yang berbeda dari state server terakhir,
    // agar field lain (kontak/SEO) yang diubah dari tab lain tidak tertimpa.
    // logo_url/logo_alt hanya ditulis lewat aksi eksplisit "aktifkan logo" (setActiveLogo).
    const displayUpdates: Partial<SiteSettings> = {};
    if (headerHeight !== (settings.logo_height ?? 40)) displayUpdates.logo_height = headerHeight;
    if (headerVariant !== (settings.logo_variant ?? 'logo_only')) displayUpdates.logo_variant = headerVariant;

    if (Object.keys(displayUpdates).length === 0) {
      success({
        title: 'Tidak ada perubahan',
        message: 'Pengaturan tampilan header sudah sesuai dengan yang tersimpan.',
      });
      return;
    }

    try {
      setSavingDisplay(true);
      const saved = await saveSiteSettings(displayUpdates);
      if (!saved) throw new Error('Gagal menyimpan pengaturan');
      if (typeof saved === 'object') {
        applyServerSettings(saved);
      } else {
        setSettings({ ...settings, ...displayUpdates });
      }
      success({
        title: 'Pengaturan header disimpan',
        message: `Ukuran logo (${typeof saved === 'object' && saved.logo_height ? saved.logo_height : headerHeight}px) dan mode tampilan header berhasil diperbarui.`,
      });
    } catch (err) {
      error({
        title: 'Gagal menyimpan pengaturan',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa koneksi database lalu coba kembali.',
      });
    } finally {
      setSavingDisplay(false);
    }
  };

  const getTypeBadge = (type: LogoAsset['type']) => {
    switch (type) {
      case 'primary':
        return <span className="border border-black bg-[#FD5392] px-2 py-0.5 text-[11px] font-black text-black">Utama (Primary)</span>;
      case 'secondary':
        return <span className="border border-black bg-[#8766AC] px-2 py-0.5 text-[11px] font-black text-white">Sekunder</span>;
      case 'symbol':
        return <span className="border border-black bg-[#00C6AE] px-2 py-0.5 text-[11px] font-black text-black">Simbol / Ikon</span>;
      case 'monochrome':
        return <span className="border border-black bg-[#F6BF75] px-2 py-0.5 text-[11px] font-black text-black">Monokrom</span>;
    }
  };

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 border border-black bg-[#FFBD12] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black">
            <Palette className="size-3.5" />
            Identitas Visual & Brand
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Kelola Logo & Branding Satukelas
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Pusat manajemen aset logo resmi, simbol badge, favicon, serta proporsi tampilan pada navigasi publik.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-[3px] border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#F8F6EF]"
          >
            <Eye className="size-4" />
            Lihat Website
            <ExternalLink className="size-3 text-neutral-500" />
          </Link>
          <Button
            onClick={openCreateModal}
            className="rounded-[3px] border-2 border-black bg-[#FD5392] px-4 py-2 text-xs font-black text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#fc3c85]"
          >
            <Plus className="size-4 mr-1.5" />
            Tambah Logo Baru
          </Button>
        </div>
      </div>

      {/* Illustrated Guidance Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_14rem] items-center">
          <div className="p-5 sm:p-6 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 border border-black bg-white px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-black">
              <ShieldCheck className="size-3.5 text-[#00C6AE]" />
              Sistem Logo Terintegrasi
            </div>
            <h2 className="text-lg sm:text-xl font-black text-black">
              Logo Aktif Otomatis Menyesuaikan Navbar & Footer Publik
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed font-medium">
              Aset yang ditandai sebagai <strong>Aktif</strong> akan langsung terpasang di bilah navigasi utama, footer dokumen resmi, serta metadata situs tanpa perlu melakukan coding ulang. Anda dapat mengunggah file gambar PNG transparan hingga 3 MB atau tautan CDN eksternal.
            </p>
          </div>
          <div className="flex justify-center sm:justify-end items-end pr-6 pt-2 select-none pointer-events-none">
            <CharacterPerson
              variant="presenting"
              className="h-36 sm:h-44 w-auto drop-shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Active Logo Live Preview & Display Config */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Live Showcase */}
        <div className="lg:col-span-7 rounded-[4px] border-2 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <div className="flex items-center gap-2">
              <Star className="size-5 text-[#FD5392] fill-[#FD5392]" />
              <h3 className="font-black text-base text-black">Preview Logo Aktif Saat Ini</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-neutral-600">Latar:</span>
              <button
                type="button"
                onClick={() => setPreviewDark(false)}
                className={`border border-black px-2 py-0.5 text-[10px] font-black ${
                  !previewDark ? 'bg-[#FFBD12] text-black' : 'bg-white text-neutral-600'
                }`}
              >
                Terang
              </button>
              <button
                type="button"
                onClick={() => setPreviewDark(true)}
                className={`border border-black px-2 py-0.5 text-[10px] font-black ${
                  previewDark ? 'bg-black text-white' : 'bg-white text-neutral-600'
                }`}
              >
                Gelap
              </button>
            </div>
          </div>

          {activeLogo ? (
            <div className="space-y-4">
              <div
                className={`relative flex min-h-[160px] items-center justify-center rounded-[3px] border-2 border-black p-6 transition-colors ${
                  previewDark ? 'bg-neutral-900 text-white' : 'bg-[#F8F6EF] text-black'
                }`}
                style={{
                  backgroundImage: previewDark
                    ? 'radial-gradient(#333 1px, transparent 1px)'
                    : 'radial-gradient(#ddd 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              >
                <div className="flex items-center gap-3">
                  <Image
                    src={activeLogo.image_url}
                    alt={activeLogo.alt_text}
                    width={220}
                    height={headerHeight}
                    unoptimized
                    className="w-auto object-contain transition-all duration-150"
                    style={{ height: `${headerHeight}px` }}
                  />
                  {headerVariant === 'logo_and_text' && (
                    <div className="leading-tight">
                      <span className={`block font-black text-lg ${previewDark ? 'text-white' : 'text-black'}`}>
                        Satukelas
                      </span>
                      <span className={`block font-bold text-xs ${previewDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                        Projects
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#F8F6EF] border border-black p-3 rounded-[2px]">
                <div>
                  <span className="text-neutral-500 font-bold block">Nama Aset:</span>
                  <span className="font-black text-black">{activeLogo.name}</span>
                </div>
                <div>
                  <span className="text-neutral-500 font-bold block">Tipe & Status:</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {getTypeBadge(activeLogo.type)}
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#00897B]">
                      <CheckCircle2 className="size-3" /> Aktif
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-neutral-500 font-bold block">Alt Text (Aksesibilitas):</span>
                  <span className="font-semibold text-neutral-800">{activeLogo.alt_text}</span>
                </div>
                <div>
                  <span className="text-neutral-500 font-bold block">File Target:</span>
                  <span className="font-mono text-[11px] text-neutral-700 truncate block">
                    {activeLogo.image_url}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-neutral-500 font-bold">
              Belum ada logo yang aktif. Tambahkan logo baru di bawah.
            </div>
          )}
        </div>

        {/* Right Column: Header Display Controls */}
        <div className="lg:col-span-5 rounded-[4px] border-2 border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-black pb-3">
            <Sliders className="size-5 text-black" />
            <h3 className="font-black text-base text-black">Konfigurasi Tampilan Header</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-black uppercase text-black block mb-1">
                Tinggi Logo di Navbar ({headerHeight} px)
              </label>
              <input
                type="range"
                min="28"
                max="60"
                step="2"
                value={headerHeight}
                onChange={(e) => setHeaderHeight(Number(e.target.value))}
                className="w-full accent-[#FD5392] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-bold text-neutral-500 mt-1">
                <span>Minimal (28px)</span>
                <span>Standar (40px)</span>
                <span>Maksimal (60px)</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-black uppercase text-black block mb-1.5">
                Mode Tampilan di Navbar
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 border-2 border-black p-2.5 rounded-[3px] cursor-pointer hover:bg-[#F8F6EF] transition-colors">
                  <input
                    type="radio"
                    name="headerVariant"
                    value="logo_only"
                    checked={headerVariant === 'logo_only'}
                    onChange={() => setHeaderVariant('logo_only')}
                    className="accent-[#FD5392] size-4"
                  />
                  <div>
                    <span className="text-xs font-black text-black block">Hanya Logo Grafis (Direkomendasikan)</span>
                    <span className="text-[11px] text-neutral-600 block">Menampilkan artwork logo penuh tanpa duplikasi teks samping.</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 border-2 border-black p-2.5 rounded-[3px] cursor-pointer hover:bg-[#F8F6EF] transition-colors">
                  <input
                    type="radio"
                    name="headerVariant"
                    value="logo_and_text"
                    checked={headerVariant === 'logo_and_text'}
                    onChange={() => setHeaderVariant('logo_and_text')}
                    className="accent-[#FD5392] size-4"
                  />
                  <div>
                    <span className="text-xs font-black text-black block">Logo Grafis + Teks &quot;Satukelas Projects&quot;</span>
                    <span className="text-[11px] text-neutral-600 block">Cocok bila menggunakan varian simbol emblem tunggal.</span>
                  </div>
                </label>
              </div>
            </div>

            <Button
              type="button"
              disabled={savingDisplay}
              onClick={handleSaveDisplaySettings}
              className="w-full rounded-[3px] border-2 border-black bg-[#FFBD12] text-black font-black text-xs py-2.5 shadow-[3px_3px_0px_0px_#000] hover:bg-[#eab308]"
            >
              {savingDisplay ? 'Menyimpan...' : 'Simpan Pengaturan Header'}
            </Button>
          </div>
        </div>
      </div>

      {/* Collection Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-black pb-3">
          <div>
            <h2 className="text-xl font-black text-black">Daftar Koleksi Logo Brand</h2>
            <p className="text-xs text-neutral-600 font-medium">
              Semua varian logo yang tersimpan. Klik &quot;Jadikan Aktif&quot; untuk mengganti logo situs secara instan.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'primary', 'secondary', 'symbol', 'monochrome'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedFilter(filter)}
                className={`border border-black px-2.5 py-1 text-xs font-bold rounded-[2px] transition-colors ${
                  selectedFilter === filter
                    ? 'bg-black text-white shadow-[2px_2px_0px_0px_#FD5392]'
                    : 'bg-white text-black hover:bg-[#F8F6EF]'
                }`}
              >
                {filter === 'all' && 'Semua'}
                {filter === 'primary' && 'Utama'}
                {filter === 'secondary' && 'Sekunder'}
                {filter === 'symbol' && 'Simbol'}
                {filter === 'monochrome' && 'Monokrom'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm font-bold text-neutral-500">
            Memuat data logo...
          </div>
        ) : filteredLogos.length === 0 ? (
          <div className="rounded-[4px] border-2 border-dashed border-black bg-white p-12 text-center">
            <Palette className="mx-auto size-10 text-neutral-400 mb-2" />
            <h3 className="font-black text-base text-black">Belum Ada Aset Logo</h3>
            <p className="text-xs text-neutral-600 mt-1 mb-4">
              Tambahkan logo pertama Anda untuk ditampilkan pada web.
            </p>
            <Button
              onClick={openCreateModal}
              className="rounded-[3px] border-2 border-black bg-[#FD5392] px-4 py-2 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
            >
              <Plus className="size-4 mr-1" />
              Tambah Logo Sekarang
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredLogos.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] transition-transform hover:-translate-y-0.5 ${
                  item.is_active ? 'ring-2 ring-[#FD5392]' : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Top Bar inside Card */}
                  <div className="flex items-center justify-between gap-2">
                    {getTypeBadge(item.type)}
                    {item.is_active ? (
                      <span className="inline-flex items-center gap-1 border border-black bg-[#00C6AE] px-2 py-0.5 text-[10px] font-black text-black">
                        <CheckCircle2 className="size-3" />
                        Aktif
                      </span>
                    ) : (
                      <span className="border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                        Arsip
                      </span>
                    )}
                  </div>

                  {/* Thumbnail Canvas */}
                  <div
                    className="relative flex h-36 items-center justify-center rounded-[3px] border-2 border-black bg-[#F8F6EF] p-4 overflow-hidden"
                    style={{
                      backgroundImage: 'radial-gradient(#d1cfc7 1px, transparent 1px)',
                      backgroundSize: '12px 12px',
                    }}
                  >
                    <Image
                      src={item.image_url}
                      alt={item.alt_text}
                      width={180}
                      height={90}
                      unoptimized
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  {/* Info */}
                  <div>
                    <h4 className="font-black text-sm text-black leading-snug line-clamp-1">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-neutral-600 font-medium line-clamp-2 mt-1">
                      {item.notes || `Alt text: "${item.alt_text}"`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3 border-t border-neutral-200 flex items-center justify-between gap-2">
                  {!item.is_active ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSetActive(item)}
                      className="flex-1 rounded-[3px] border border-black bg-[#00C6AE] text-[11px] font-black text-black hover:bg-[#00b09b]"
                    >
                      <Star className="size-3 mr-1" />
                      Jadikan Aktif
                    </Button>
                  ) : (
                    <div className="flex-1 text-[11px] font-black text-[#00897B] flex items-center gap-1">
                      <Sparkles className="size-3" /> Digunakan di web
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(item)}
                      aria-label={`Edit ${item.name}`}
                      className="size-8 p-0 rounded-[3px] border border-black bg-white hover:bg-[#FFBD12]"
                    >
                      <Edit3 className="size-3.5 text-black" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingLogo(item)}
                      aria-label={`Hapus ${item.name}`}
                      disabled={item.is_active && logos.length === 1}
                      className="size-8 p-0 rounded-[3px] border border-black bg-white hover:bg-[#F95A2B] hover:text-white"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL DIALOG */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm overflow-y-auto"
        >
          <div className="relative w-full max-w-xl rounded-[4px] border-2 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Palette className="size-5 text-[#FD5392]" />
                <h3 className="text-lg font-black text-black">
                  {editingLogo ? 'Edit Aset Logo' : 'Tambah Logo Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="size-8 flex items-center justify-center rounded-[3px] border border-black hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-black block mb-1">
                  Nama Aset Logo *
                </label>
                <Input
                  required
                  placeholder="Misal: Logo Utama Horizontal 2026"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-[3px] border-2 border-black"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-black uppercase text-black block mb-1">
                    Kategori / Tipe Logo *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as LogoForm['type'] })}
                    className="w-full h-10 px-3 text-xs font-bold rounded-[3px] border-2 border-black bg-white"
                  >
                    <option value="primary">Utama (Primary) - Navbar/Header</option>
                    <option value="secondary">Sekunder - Resolusi Penuh / Cetak</option>
                    <option value="symbol">Simbol - Ikon Kamera / Badge</option>
                    <option value="monochrome">Monokrom - Satu Warna</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-black block mb-1">
                    Alt Text (Aksesibilitas) *
                  </label>
                  <Input
                    required
                    placeholder="Satukelas Projects"
                    value={formData.alt_text}
                    onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                    className="rounded-[3px] border-2 border-black text-xs"
                  />
                </div>
              </div>

              {/* Media Uploader Dual Input */}
              <AdminImageInput
                label="File Citra Logo (PNG Transparan / WebP / SVG) *"
                value={formData.image_url}
                onChange={(url) => setFormData({ ...formData, image_url: url })}
                helpText="Maksimal 3 MB. Disarankan format PNG transparan dengan kontur tajam."
                aspectRatio="wide"
              />

              <div>
                <label className="text-xs font-black uppercase text-black block mb-1">
                  Catatan Penggunaan (Opsional)
                </label>
                <Textarea
                  rows={2}
                  placeholder="Contoh: Digunakan untuk bilah navigasi dan kop surat resmi."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="rounded-[3px] border-2 border-black text-xs"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2.5 p-3 rounded-[3px] border-2 border-black bg-[#F8F6EF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="size-4 accent-[#FD5392] rounded"
                  />
                  <div>
                    <span className="text-xs font-black text-black block">
                      Jadikan logo aktif utama saat ini
                    </span>
                    <span className="text-[11px] text-neutral-600 block">
                      Logo ini langsung menggantikan logo di Navbar dan footer publik.
                    </span>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-[3px] border-2 border-black text-xs font-bold"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-[3px] border-2 border-black bg-[#FD5392] text-black font-black text-xs px-5 shadow-[3px_3px_0px_0px_#000] hover:bg-[#fc3c85]"
                >
                  {isSubmitting ? 'Menyimpan...' : editingLogo ? 'Simpan Perubahan' : 'Tambahkan Logo'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingLogo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-[4px] border-2 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] space-y-4">
            <div className="flex items-center gap-2 text-[#F95A2B]">
              <Trash2 className="size-6" />
              <h3 className="text-lg font-black text-black">Hapus Aset Logo?</h3>
            </div>
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed font-medium">
              Apakah Anda yakin ingin menghapus <strong>&quot;{deletingLogo.name}&quot;</strong> dari pustaka?
              {deletingLogo.is_active && (
                <span className="block mt-2 text-red-600 font-bold">
                  Perhatian: Logo ini sedang aktif di website. Sistem akan otomatis mengalihkan status aktif ke logo lain yang tersedia.
                </span>
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeletingLogo(null)}
                className="rounded-[3px] border-2 border-black text-xs font-bold"
              >
                Batal
              </Button>
              <Button
                type="button"
                onClick={handleDelete}
                className="rounded-[3px] border-2 border-black bg-[#F95A2B] text-white font-black text-xs px-4 shadow-[2px_2px_0px_0px_#000] hover:bg-red-600"
              >
                Ya, Hapus Logo
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
