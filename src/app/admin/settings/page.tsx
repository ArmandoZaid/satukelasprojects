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
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Pengaturan Website & Kontak
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Konfigurasi nomor WhatsApp penerima order, sosial media resmi @satukelasprojects, dan headline beranda.
          </p>
        </div>

        {savedNotice && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 animate-fade-in">
            <CheckCircle2 className="w-4 h-4" />
            Pengaturan Berhasil Disimpan!
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Kontak & WhatsApp */}
        <Card className="border-neutral-800 bg-neutral-900/40 p-6 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-neutral-800 pb-3 flex items-center gap-2">
            <Phone className="w-4 h-4 text-amber-400" />
            Kontak WhatsApp & Alamat
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">Nomor WhatsApp API (Format: 628... tanpa +)</label>
              <Input
                required
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">Tampilan Nomor WhatsApp di Website</label>
              <Input
                value={settings.whatsapp_display}
                onChange={(e) => setSettings({ ...settings, whatsapp_display: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">Email Resmi</label>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">Kota Basis</label>
              <Input
                value={settings.city}
                onChange={(e) => setSettings({ ...settings, city: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-neutral-300">Alamat Lengkap Workshop / Studio</label>
            <Input
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            />
          </div>
        </Card>

        {/* Sosial Media Satukelas */}
        <Card className="border-neutral-800 bg-neutral-900/40 p-6 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-neutral-800 pb-3 flex items-center gap-2">
            <InstagramIcon className="w-4 h-4 text-amber-400" />
            Tautan Media Sosial (@satukelasprojects)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">Instagram URL</label>
              <Input
                value={settings.instagram_url}
                onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">TikTok URL</label>
              <Input
                value={settings.tiktok_url}
                onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-neutral-300">Threads URL</label>
              <Input
                value={settings.threads_url}
                onChange={(e) => setSettings({ ...settings, threads_url: e.target.value })}
              />
            </div>
          </div>
        </Card>

        {/* Hero Copy & Inovasi */}
        <Card className="border-neutral-800 bg-neutral-900/40 p-6 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-neutral-800 pb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Teks Hero Beranda
          </h3>

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-neutral-300">Headline Utama</label>
            <Input
              value={settings.hero_headline}
              onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
            />
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="font-semibold text-neutral-300">Sub-headline / Deskripsi Singkat</label>
            <Textarea
              rows={3}
              value={settings.hero_subheadline}
              onChange={(e) => setSettings({ ...settings, hero_subheadline: e.target.value })}
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="default" size="lg" className="gap-2">
            <Save className="w-4 h-4" />
            Simpan Seluruh Pengaturan
          </Button>
        </div>
      </form>
    </div>
  );
}
