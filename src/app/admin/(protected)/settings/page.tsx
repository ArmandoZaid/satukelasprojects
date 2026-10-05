'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getSiteSettings, saveSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { Save, CheckCircle2, Phone, MapPin, Sparkles } from 'lucide-react';
import { InstagramIcon } from '@/components/ui/icons';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    await saveSiteSettings(settings);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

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

        {savedNotice && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-[3px] bg-[#00C6AE] text-black text-xs font-black border-2 border-black shadow-[2px_2px_0px_0px_#000]">
            <CheckCircle2 className="size-4" />
            Pengaturan Berhasil Disimpan!
          </div>
        )}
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

        {/* Hero Copy & Inovasi */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
          <h3 className="text-base font-black text-black border-b-2 border-black pb-3 flex items-center gap-2">
            <Sparkles className="size-4 text-[#FD5392]" />
            Teks Hero Beranda
          </h3>

          <div className="space-y-1.5 text-xs font-bold text-black">
            <label>Headline Utama</label>
            <Input
              value={settings.hero_headline}
              onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
              className="border-2 border-black bg-white text-xs font-medium text-black"
            />
          </div>

          <div className="space-y-1.5 text-xs font-bold text-black">
            <label>Sub-headline / Deskripsi Singkat</label>
            <Textarea
              rows={3}
              value={settings.hero_subheadline}
              onChange={(e) => setSettings({ ...settings, hero_subheadline: e.target.value })}
              className="border-2 border-black bg-white text-xs font-medium text-black"
            />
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
            className="h-12 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-sm px-8 shadow-[3px_3px_0px_0px_#000]"
          >
            <Save className="size-4" />
            Simpan Seluruh Pengaturan
          </Button>
        </div>
      </form>
    </div>
  );
}
