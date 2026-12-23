'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getAdminSiteSettings, saveSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { Save, Phone, Sparkles, Palette, ExternalLink } from 'lucide-react';
import { InstagramIcon } from '@/components/ui/icons';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';

export default function AdminSettingsPage() {
  const [initialSettings, setInitialSettings] = useState<SiteSettings | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { success, error } = useAdminFeedback();

  useEffect(() => {
    let active = true;
    getAdminSiteSettings()
      .then((data) => {
        if (!active) return;
        setInitialSettings(data);
        setSettings(data);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        const message = err instanceof Error && err.message
          ? err.message
          : 'Pengaturan gagal dimuat.';
        setLoadError(message);
        error({
          title: 'Pengaturan gagal dimuat',
          message,
        });
      });
    return () => {
      active = false;
    };
  }, [error]);

  const getDirtyUpdates = (current: SiteSettings, baseline: SiteSettings): Partial<SiteSettings> => {
    const dirty: Partial<SiteSettings> = {};
    for (const key of Object.keys(current) as Array<keyof SiteSettings>) {
      if (current[key] !== baseline[key]) {
        (dirty as Record<string, unknown>)[key] = current[key];
      }
    }
    return dirty;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings || !initialSettings || saving) return;

    const dirtyUpdates = getDirtyUpdates(settings, initialSettings);
    if (Object.keys(dirtyUpdates).length === 0) {
      success({
        title: 'Tidak ada perubahan',
        message: 'Belum ada pengaturan yang diubah.',
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await saveSiteSettings(dirtyUpdates);
      if (!saved) throw new Error('Pengaturan gagal disimpan.');
      const synced = typeof saved === 'object' ? saved : settings;
      setSettings(synced);
      setInitialSettings(synced);
      success({
        title: 'Pengaturan diperbarui',
        message: 'Kontak, tampilan, dan metadata global sudah tersimpan.',
      });
    } catch (err) {
      error({
        title: 'Pengaturan gagal disimpan',
        message: err instanceof Error && err.message
          ? err.message
          : 'Periksa koneksi database lalu coba lagi.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <div role="alert" className="border-2 border-black bg-[#F86F64] p-5 font-bold text-black">
        {loadError}
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="py-20 text-center text-neutral-400">
        Memuat pengaturan...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block border border-black bg-[#FFBD12] px-2 py-0.5 text-xs font-black uppercase tracking-wider text-black">
            Konfigurasi Global
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Pengaturan Website & Kontak
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Konfigurasi nomor WhatsApp penerima order, sosial media resmi @satukelasprojects, dan headline beranda.
          </p>
        </div>

      </div>

      {/* Illustrated Hotline Guidance Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_15rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#00C6AE] text-black px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
              Hotline Terpusat
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Nomor WhatsApp Terhubung Otomatis ke Seluruh Website
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Nomor WhatsApp API yang Anda masukkan di bawah akan digunakan secara instan di semua tombol CTA, balon percakapan, dan rute kontak publik Satukelas Projects.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="open-gesture" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-600 mt-1">
              Layanan Pelanggan Satukelas
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identitas Logo & Branding */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-black pb-3">
            <h3 className="text-base font-black text-black flex items-center gap-2">
              <Palette className="size-4 text-[#FD5392]" />
              Identitas Logo & Branding Header
            </h3>
            <Link
              href="/admin/branding"
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#FD5392] hover:text-black underline underline-offset-4"
            >
              Kelola Seluruh Varian Logo di Pustaka Brand
              <ExternalLink className="size-3" />
            </Link>
          </div>

          <AdminImageInput
            label="Logo Aktif Website (PNG Transparan / WebP) *"
            value={settings.logo_url || '/brand/satukelas-logo-tight.png'}
            onChange={(url) => setSettings({ ...settings, logo_url: url })}
            helpText="Maksimal 3 MB. Logo ini langsung tampil di bilah navigasi utama dan footer website."
            aspectRatio="wide"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold text-black">
            <div className="space-y-1.5">
              <label>Alt Text Aksesibilitas Logo</label>
              <Input
                value={settings.logo_alt || 'Satukelas Projects'}
                onChange={(e) => setSettings({ ...settings, logo_alt: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label>Tinggi Logo di Header (px)</label>
              <Input
                type="number"
                min={28}
                max={60}
                value={settings.logo_height || 40}
                onChange={(e) => setSettings({ ...settings, logo_height: Number(e.target.value) || 40 })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label>Mode Tampilan Header</label>
              <select
                value={settings.logo_variant || 'logo_only'}
                onChange={(e) => setSettings({ ...settings, logo_variant: e.target.value as SiteSettings['logo_variant'] })}
                className="w-full h-10 px-3 text-xs font-medium rounded-[3px] border-2 border-black bg-white"
              >
                <option value="logo_only">Hanya Logo Grafis (Direkomendasikan)</option>
                <option value="logo_and_text">Logo Grafis + Teks Satukelas Projects</option>
              </select>
            </div>
          </div>
        </div>

        {/* Kontak & WhatsApp */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
          <h3 className="text-base font-black text-black border-b-2 border-black pb-3 flex items-center gap-2">
            <Phone className="size-4 text-[#FD5392]" />
            Kontak WhatsApp & Alamat Studio
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold text-black">
            <div className="space-y-1.5">
              <label>Nomor WhatsApp API (Format: 628... tanpa +)</label>
              <Input
                required
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label>Tampilan Nomor WhatsApp di Website</label>
              <Input
                value={settings.whatsapp_display}
                onChange={(e) => setSettings({ ...settings, whatsapp_display: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold text-black">
            <div className="space-y-1.5">
              <label>Email Resmi</label>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label>Kota Basis Operasional</label>
              <Input
                value={settings.city}
                onChange={(e) => setSettings({ ...settings, city: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs font-bold text-black">
            <label>Alamat Lengkap Workshop / Studio</label>
            <Input
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="border-2 border-black bg-white text-xs font-medium text-black"
            />
          </div>
        </div>

        {/* Sosial Media Satukelas */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
          <h3 className="text-base font-black text-black border-b-2 border-black pb-3 flex items-center gap-2">
            <InstagramIcon className="size-4 text-[#FD5392]" />
            Tautan Media Sosial (@satukelasprojects)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold text-black">
            <div className="space-y-1.5">
              <label>Instagram URL</label>
              <Input
                value={settings.instagram_url}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label>TikTok URL</label>
              <Input
                value={settings.tiktok_url}
                onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>

            <div className="space-y-1.5">
              <label>Threads URL</label>
              <Input
                value={settings.threads_url}
                onChange={(e) => setSettings({ ...settings, threads_url: e.target.value })}
                className="border-2 border-black bg-white text-xs font-medium text-black"
              />
            </div>
          </div>
        </div>

        {/* Konten Hero & Beranda (Decoupled to CMS Homepage) */}
        <div className="border-2 border-black bg-[#F8F6EF] rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-3">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <h3 className="text-base font-black text-black flex items-center gap-2">
              <Sparkles className="size-4 text-[#FD5392]" />
              Teks & Konten Hero Beranda
            </h3>
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#FFBD12] text-black px-2 py-0.5 border border-black rounded-[2px]">
              Dikelola di CMS Beranda
            </span>
          </div>

          <p className="text-xs font-medium text-neutral-800 leading-relaxed">
            Headline utama, sub-headline, badge, quote inspirasi, highlight teks, serta profil kru beranda dikelola secara terpusat melalui modul <strong>CMS Konten Beranda</strong> agar selalu sinkron dengan tampilan publik.
          </p>

          <div className="pt-2">
            <Link
              href="/admin/homepage"
              className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 text-black font-bold text-xs rounded-[3px] shadow-[2px_2px_0px_0px_#000] transition-transform active:translate-y-0.5"
            >
              <span>Buka Editor Konten Beranda</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* SEO Halaman Statis */}
        <div className="border-2 border-black bg-[#F8F6EF] rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-3">
          <div className="flex items-center justify-between border-b-2 border-black pb-3">
            <h3 className="text-base font-black text-black flex items-center gap-2">
              <Sparkles className="size-4 text-[#00C6AE]" />
              SEO 6 Halaman Statis (/about, /contact, /services, /portfolio, /articles, /ar-demo)
            </h3>
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#00C6AE] text-black px-2 py-0.5 border border-black rounded-[2px]">
              Editor Terpisah
            </span>
          </div>

          <p className="text-xs font-medium text-neutral-800 leading-relaxed">
            Judul SEO, deskripsi meta, canonical URL, gambar Open Graph, dan pengaturan <code>noindex</code> per halaman statis dikelola melalui modul <strong>SEO Halaman Statis</strong>.
          </p>

          <div className="pt-2">
            <Link
              href="/admin/seo"
              className="inline-flex min-h-11 items-center gap-2 px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 text-black font-bold text-xs rounded-[3px] shadow-[2px_2px_0px_0px_#000] transition-transform active:translate-y-0.5"
            >
              <span>Buka Editor SEO Halaman Statis</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </div>
        </div>

        <SeoFieldsEditor
          value={settings}
          onChange={setSettings}
          fallbackTitle={settings.site_name}
          fallbackDescription={settings.description}
        />

        <div className="flex justify-end">
          <Button
            type="submit"
            size="lg"
            disabled={saving}
            className="h-12 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-sm px-8 shadow-[3px_3px_0px_0px_#000]"
          >
            <Save className="size-4" />
            {saving ? 'Menyimpan...' : 'Simpan Seluruh Pengaturan'}
          </Button>
        </div>
      </form>
    </div>
  );
}
