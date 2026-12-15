'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  Sparkles,
  Smartphone,
  Eye,
  Layers,
  Users,
  MessageSquare,
  RotateCcw,
  Camera,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { DEFAULT_HOMEPAGE_SEO } from '@/lib/seo';
import { PartnersEditor } from '@/components/admin/PartnersEditor';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { getHomepageContent, saveHomepageContent } from '@/lib/data-service';
import { INITIAL_HOMEPAGE_CONTENT } from '@/lib/data/mock-data';
import { ABOUT_IMAGE_ALT_MAX_LENGTH, DEFAULT_ABOUT_STUDIO_IMAGE } from '@/lib/about-studio-image';
import type { HomePageContent } from '@/types';

export default function AdminHomepagePage() {
  const [content, setContent] = useState<HomePageContent>(INITIAL_HOMEPAGE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { success, error } = useAdminFeedback();

  useEffect(() => {
    let mounted = true;
    getHomepageContent()
      .then((data) => {
        if (mounted) {
          setContent(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.about_image_url?.trim() && !content.about_image_alt?.trim()) {
      error({
        title: 'Teks Alt Foto Studio Wajib Diisi',
        message: 'Isi teks alt untuk foto "Catatan dari studio" atau kembalikan ke foto bawaan.',
      });
      return;
    }
    setSaving(true);

    try {
      const ok = await saveHomepageContent(content);
      if (ok) {
        success({
          title: 'Konten Berhasil Disimpan',
          message: 'Seluruh teks, visibilitas section, dan media homepage telah diperbarui.',
        });
      } else {
        throw new Error('Konten homepage gagal disimpan. Periksa koneksi atau sesi admin, lalu coba lagi.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui homepage.';
      error({
        title: 'Gagal Menyimpan Konten',
        message: msg,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = () => {
    if (confirm('Apakah Anda yakin ingin mengatur ulang form ke template default awal?')) {
      setContent(INITIAL_HOMEPAGE_CONTENT);
    }
  };

  if (loading) {
    return (
      <div className="border-2 border-black bg-[#F6BF75] p-6 font-bold shadow-[4px_4px_0px_#000000]">
        Memuat konfigurasi konten homepage...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block border border-black bg-[#FD5392] px-2 py-0.5 text-xs font-black uppercase tracking-wider text-black">
            CMS Homepage Dinamis
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Kelola Konten & Tampilan Beranda
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Ubah seluruh teks headline, tombol CTA, media buku & AR, visibilitas bagian, hingga kru editorial beranda.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleResetToDefault}
            className="border-2 border-black bg-white font-bold text-xs"
          >
            <RotateCcw className="size-3.5 mr-1" />
            Reset Default
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="border-2 border-black bg-[#FFBD12] hover:bg-yellow-400 text-black font-black text-xs shadow-[2px_2px_0px_#000000]"
          >
            <Save className="size-3.5 mr-1" />
            {saving ? 'Menyimpan...' : 'Simpan Konten'}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Hero Section */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-5">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <Sparkles className="size-5 text-[#FD5392]" />
              1. Hero Section (Header Beranda)
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              Teks & Media Utama
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Badge / Tagline Atas
              </label>
              <Input
                value={content.hero_badge}
                onChange={(e) => setContent({ ...content, hero_badge: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Produksi visual untuk kebutuhan sekolah"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Headline Utama
              </label>
              <Input
                value={content.hero_title}
                onChange={(e) => setContent({ ...content, hero_title: e.target.value })}
                className="border-2 border-black bg-white text-xs font-bold"
                placeholder="Kenangan sekolah disusun jadi"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Teks Highlight (Aksen Pink)
              </label>
              <Input
                value={content.hero_title_highlight}
                onChange={(e) => setContent({ ...content, hero_title_highlight: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="cerita."
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Sub-Headline / Paragraf Pengantar
              </label>
              <Textarea
                rows={3}
                value={content.hero_subtitle}
                onChange={(e) => setContent({ ...content, hero_subtitle: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            {/* CTAs */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Label Tombol WhatsApp
              </label>
              <Input
                value={content.hero_whatsapp_label}
                onChange={(e) => setContent({ ...content, hero_whatsapp_label: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Tanya via WhatsApp"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Label Tombol Portofolio
              </label>
              <Input
                value={content.hero_portfolio_label}
                onChange={(e) => setContent({ ...content, hero_portfolio_label: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Lihat portofolio"
              />
            </div>
          </div>

          {/* Gambar Hero Buku dengan Universal Media Uploader 3 MB */}
          <div className="border-t-2 border-black pt-4">
            <AdminImageInput
              id="hero-book-image"
              label="Visual Buku Hero (Cover Pratinjau)"
              value={content.hero_book_image}
              onChange={(url) => setContent({ ...content, hero_book_image: url })}
              placeholder="https://images.unsplash.com/..."
              helpText="Unggah foto buku tahunan (maksimal 3 MB) atau masukkan tautan URL gambar."
              aspectRatio="video"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t-2 border-black pt-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Badge Kutipan Hero
              </label>
              <Input
                value={content.hero_quote_badge}
                onChange={(e) => setContent({ ...content, hero_quote_badge: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Konsultasi Konsep"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Teks Kutipan Hero
              </label>
              <Input
                value={content.hero_quote_text}
                onChange={(e) => setContent({ ...content, hero_quote_text: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Catatan Footer Hero
              </label>
              <Input
                value={content.hero_footer_note}
                onChange={(e) => setContent({ ...content, hero_footer_note: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Format editorial untuk menyimpan foto, pesan, dan cerita angkatan."
              />
            </div>
          </div>
        </div>

        {/* Section 2: Visibilitas & Pengendalian Tampilan Section */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-4">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <Eye className="size-5 text-[#00C6AE]" />
              2. Pengendalian Visibilitas Section Beranda
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              Aktif / Nonaktif
            </span>
          </div>

          <p className="text-xs text-neutral-600 font-medium">
            Centang untuk menampilkan atau sembunyikan section terkait pada halaman publik beranda:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { key: 'marquee_enabled', label: 'Pita Ticker Marquee Berjalan' },
              { key: 'ar_section_enabled', label: 'Spotlight Augmented Reality (AR)' },
            ].map(({ key, label }) => {
              const checked = Boolean(content[key as keyof HomePageContent]);
              return (
                <label
                  key={key}
                  className={`flex items-center gap-3 p-3 border-2 border-black cursor-pointer transition-colors ${
                    checked ? 'bg-[#F8F6EF] shadow-[2px_2px_0px_#000000]' : 'bg-white opacity-70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setContent({ ...content, [key]: e.target.checked })
                    }
                    className="size-4 accent-[#FD5392]"
                  />
                  <span className="text-xs font-bold text-black">{label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Section 3: AR Spotlight */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-5">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <Smartphone className="size-5 text-[#8766AC]" />
              3. Bagian Augmented Reality (AR Yearbook)
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              Inovasi Satukelas
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Badge AR
              </label>
              <Input
                value={content.ar_badge}
                onChange={(e) => setContent({ ...content, ar_badge: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Fitur buku tahunan AR"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Headline AR
              </label>
              <Input
                value={content.ar_title}
                onChange={(e) => setContent({ ...content, ar_title: e.target.value })}
                className="border-2 border-black bg-white text-xs font-bold"
                placeholder="Halaman cetak dapat terhubung ke media digital."
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Deskripsi Fitur AR
              </label>
              <Textarea
                rows={3}
                value={content.ar_subtitle}
                onChange={(e) => setContent({ ...content, ar_subtitle: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Poin Fitur 1 (Judul)
              </label>
              <Input
                value={content.ar_feature_1_title}
                onChange={(e) => setContent({ ...content, ar_feature_1_title: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Dipindai lewat ponsel"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Poin Fitur 1 (Deskripsi)
              </label>
              <Input
                value={content.ar_feature_1_desc}
                onChange={(e) => setContent({ ...content, ar_feature_1_desc: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Poin Fitur 2 (Judul)
              </label>
              <Input
                value={content.ar_feature_2_title}
                onChange={(e) => setContent({ ...content, ar_feature_2_title: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Media disusun per proyek"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Poin Fitur 2 (Deskripsi)
              </label>
              <Input
                value={content.ar_feature_2_desc}
                onChange={(e) => setContent({ ...content, ar_feature_2_desc: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Label Tombol Demo AR
              </label>
              <Input
                value={content.ar_cta_label}
                onChange={(e) => setContent({ ...content, ar_cta_label: e.target.value })}
                className="border-2 border-black bg-white text-xs"
                placeholder="Tanyakan demo AR"
              />
            </div>
          </div>

          {/* Gambar Pratinjau Scan AR dengan Media Uploader 3 MB */}
          <div className="border-t-2 border-black pt-4">
            <AdminImageInput
              id="ar-scan-image"
              label="Visual Scan Augmented Reality"
              value={content.ar_scan_image}
              onChange={(url) => setContent({ ...content, ar_scan_image: url })}
              placeholder="https://images.unsplash.com/..."
              helpText="Unggah visual mockup atau foto demo AR (maksimal 3 MB) atau masukkan URL."
              aspectRatio="video"
            />
          </div>
        </div>

        {/* Section 4: Kru & Persona Editorial */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-5">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <Users className="size-5 text-[#F86F64]" />
              4. Persona Kru Editorial Satukelas
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              Tiga Pilar Produksi
            </span>
          </div>

          <div className="space-y-4">
            {content.hero_crew_profiles.map((crew, idx) => (
              <div
                key={crew.id || idx}
                className="border-2 border-black bg-[#F8F6EF] p-4 space-y-3 shadow-[2px_2px_0px_#000000]"
              >
                <div className="font-bold text-xs uppercase tracking-wider text-[#8766AC]">
                  Kru #{idx + 1}: {crew.title} ({crew.roleBadge})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-black">Judul / Peran</label>
                    <Input
                      value={crew.title}
                      onChange={(e) => {
                        const next = [...content.hero_crew_profiles];
                        next[idx] = { ...crew, title: e.target.value };
                        setContent({ ...content, hero_crew_profiles: next });
                      }}
                      className="border-2 border-black bg-white text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-black">Badge Peran</label>
                    <Input
                      value={crew.roleBadge}
                      onChange={(e) => {
                        const next = [...content.hero_crew_profiles];
                        next[idx] = { ...crew, roleBadge: e.target.value };
                        setContent({ ...content, hero_crew_profiles: next });
                      }}
                      className="border-2 border-black bg-white text-xs"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-black">Kutipan Kru</label>
                    <Input
                      value={crew.quote}
                      onChange={(e) => {
                        const next = [...content.hero_crew_profiles];
                        next[idx] = { ...crew, quote: e.target.value };
                        setContent({ ...content, hero_crew_profiles: next });
                      }}
                      className="border-2 border-black bg-white text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Bagian Layanan & Portofolio Teks */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-5">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <Layers className="size-5 text-[#4150B1]" />
              5. Teks Bagian Layanan & Portofolio
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              Header Bagian
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">Badge Layanan</label>
              <Input
                value={content.services_badge}
                onChange={(e) => setContent({ ...content, services_badge: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">Judul Bagian Layanan</label>
              <Input
                value={content.services_title}
                onChange={(e) => setContent({ ...content, services_title: e.target.value })}
                className="border-2 border-black bg-white text-xs font-bold"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">Deskripsi Bagian Layanan</label>
              <Input
                value={content.services_subtitle}
                onChange={(e) => setContent({ ...content, services_subtitle: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">Badge Portofolio</label>
              <Input
                value={content.portfolio_badge}
                onChange={(e) => setContent({ ...content, portfolio_badge: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">Judul Bagian Portofolio</label>
              <Input
                value={content.portfolio_title}
                onChange={(e) => setContent({ ...content, portfolio_title: e.target.value })}
                className="border-2 border-black bg-white text-xs font-bold"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">Label Tombol Semua Portofolio</label>
              <Input
                value={content.portfolio_cta_label}
                onChange={(e) => setContent({ ...content, portfolio_cta_label: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 6: CTA Bottom & Topik Konsultasi */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-5">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <MessageSquare className="size-5 text-[#FFBD12]" />
              6. Ajakan Bertindak (CTA) & Konsultasi WhatsApp
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              Bagian Penutup
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Headline CTA Penutup
              </label>
              <Input
                value={content.consultation_title}
                onChange={(e) => setContent({ ...content, consultation_title: e.target.value })}
                className="border-2 border-black bg-white text-xs font-bold"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Sub-Headline CTA Penutup
              </label>
              <Textarea
                rows={2}
                value={content.consultation_subtitle}
                onChange={(e) => setContent({ ...content, consultation_subtitle: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Label Tombol Formulir Kontak
              </label>
              <Input
                value={content.consultation_form_label}
                onChange={(e) => setContent({ ...content, consultation_form_label: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-black">
                Label Status Konsultasi
              </label>
              <Input
                value={content.consultation_status_label}
                onChange={(e) => setContent({ ...content, consultation_status_label: e.target.value })}
                className="border-2 border-black bg-white text-xs"
              />
            </div>
          </div>
        </div>

        <PartnersEditor
          value={content.partners}
          onChange={(partners) => setContent({ ...content, partners })}
        />

        {/* Foto bagian "Catatan dari studio" di halaman /about */}
        <div className="border-2 border-black bg-white rounded-[4px] shadow-[4px_4px_0px_0px_#000] p-6 space-y-5">
          <div className="border-b-2 border-black pb-3 flex items-center justify-between gap-3">
            <h2 className="text-base font-black text-black flex items-center gap-2">
              <Camera className="size-5 text-[#00C6AE]" />
              Halaman Tentang Kami: Catatan dari Studio
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#F8F6EF] border border-black px-2 py-0.5">
              /about
            </span>
          </div>

          <AdminImageInput
            id="about-studio-image"
            label="Foto Catatan dari Studio"
            value={content.about_image_url ?? ''}
            onChange={(url) => setContent({ ...content, about_image_url: url, ...(url ? {} : { about_image_alt: '' }) })}
            placeholder="/uploads/..."
            allowRelativePath
            helpText="Unggah foto (maks 3 MB). Hanya media unggahan Satukelas yang diterima. Kosongkan untuk memakai foto bawaan."
            aspectRatio="video"
          />

          <div className="space-y-1.5">
            <label htmlFor="about-studio-image-alt" className="text-xs font-bold uppercase tracking-wider text-black">
              Teks alt foto studio
            </label>
            <Input
              id="about-studio-image-alt"
              value={content.about_image_alt ?? ''}
              maxLength={ABOUT_IMAGE_ALT_MAX_LENGTH}
              onChange={(e) => setContent({ ...content, about_image_alt: e.target.value })}
              className="border-2 border-black bg-white text-xs"
              placeholder={DEFAULT_ABOUT_STUDIO_IMAGE.alt}
            />
            <p className="text-[11px] text-neutral-600">
              Jelaskan isi foto untuk pembaca layar. Wajib bila foto diganti, maksimal {ABOUT_IMAGE_ALT_MAX_LENGTH} karakter.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black pt-4">
            <p className="text-xs text-neutral-600">
              {content.about_image_url?.trim()
                ? 'Halaman /about memakai foto kustom di atas setelah disimpan.'
                : `Halaman /about memakai foto bawaan (${DEFAULT_ABOUT_STUDIO_IMAGE.src}).`}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setContent({ ...content, about_image_url: '', about_image_alt: '' })}
              className="border-2 border-black bg-white font-bold text-xs"
            >
              <RotateCcw className="size-3.5 mr-1" />
              Kembalikan foto bawaan
            </Button>
          </div>
        </div>

        {/* Section 7: SEO & Sharing Media */}
        <SeoFieldsEditor
          value={content}
          onChange={setContent}
          fallbackTitle={DEFAULT_HOMEPAGE_SEO.title}
          fallbackDescription={DEFAULT_HOMEPAGE_SEO.description}
          fallbackImage={DEFAULT_HOMEPAGE_SEO.image}
        />

        {/* Bottom Save Action */}
        <div className="flex justify-end gap-3 border-t-2 border-black pt-4">
          <Button
            type="submit"
            disabled={saving}
            size="lg"
            className="h-12 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-sm px-8 shadow-[3px_3px_0px_0px_#000]"
          >
            <Save className="size-4" />
            {saving ? 'Menyimpan Perubahan...' : 'Simpan Semua Perubahan Homepage'}
          </Button>
        </div>
      </form>
    </div>
  );
}
