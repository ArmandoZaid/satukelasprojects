'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  getPortfolio, 
  getServices, 
  getLeads, 
  getSiteSettings, 
  resetToDemoData 
} from '@/lib/data-service';
import { PortfolioItem, ServiceItem, Lead, SiteSettings } from '@/types';
import { 
  Layers, 
  Briefcase, 
  Inbox, 
  Settings, 
  Database, 
  Plus, 
  ArrowUpRight, 
  CheckCircle2, 
  Sparkles,
  RotateCcw,
  Smartphone
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';

export default function AdminDashboardPage() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const loadData = () => {
    getPortfolio().then(setPortfolio);
    getServices().then(setServices);
    getLeads().then(setLeads);
    getSiteSettings().then(setSettings);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReset = () => {
    if (confirm('Kembalikan semua data ke sampel awal Satukelas Projects?')) {
      resetToDemoData();
      loadData();
    }
  };

  const newLeads = leads.filter(l => l.status === 'new');
  const arProjectsCount = portfolio.filter(p => p.has_ar).length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner with Contra Character Guide */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000]">
        <div className="grid lg:grid-cols-[1fr_20rem] items-stretch">
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="inline-block border border-black bg-[#FFBD12] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black">
                Panel Kontrol Internal
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-black text-black">
                Dashboard Kontrol Website
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-neutral-600 font-medium max-w-2xl leading-relaxed">
                Selamat datang di panel admin Satukelas Projects. Kelola portofolio sekolah, tindaklanjuti formulir penawaran, dan konfigurasi hotline situs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-10 gap-1.5 border-2 border-black bg-white hover:bg-neutral-100 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]"
              >
                <RotateCcw className="size-3.5" />
                Reset Sampel Data
              </Button>
              <Link href="/admin/portfolio">
                <Button
                  size="sm"
                  className="h-10 gap-1.5 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
                >
                  <Plus className="size-4" />
                  Tambah Portofolio
                </Button>
              </Link>
            </div>
          </div>

          <div className="border-t-2 border-black lg:border-t-0 lg:border-l-2 lg:border-black bg-[#F8F6EF] p-5 sm:p-6 flex flex-col justify-between">
            <div className="relative border-2 border-black bg-white p-3 text-xs font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
              <p>
                "Halo Tim Satukelas! Ada <span className="text-[#FD5392] font-black">{newLeads.length} formulir baru</span> yang menunggu, dan <span className="font-black">{portfolio.length} proyek</span> tercatat di katalog."
              </p>
              <div className="absolute -bottom-2 left-6 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
            </div>
            <div className="mt-4 flex items-end justify-center overflow-hidden">
              <div className="h-32 w-32">
                <CharacterPerson variant="arms-crossed" className="h-full w-full object-contain translate-y-[2px]" />
              </div>
            </div>
            <div className="border-t-2 border-black bg-white px-3 py-1 text-center text-[10px] font-black uppercase tracking-wider text-black">
              Koordinator Tim Produksi
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[4px] border-2 border-black bg-white p-5 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-600">Total Portofolio</span>
            <div className="size-9 rounded-[3px] border-2 border-black bg-[#FD5392] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
              <Layers className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-black">{portfolio.length}</span>
            <span className="border border-black bg-[#4150B1] text-white px-1.5 py-0.5 text-[10px] font-bold">
              {arProjectsCount} dengan AR
            </span>
          </div>
        </div>

        <div className="rounded-[4px] border-2 border-black bg-white p-5 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-600">Layanan Aktif</span>
            <div className="size-9 rounded-[3px] border-2 border-black bg-[#8766AC] flex items-center justify-center text-white shadow-[2px_2px_0px_0px_#000]">
              <Briefcase className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-black">{services.length}</span>
            <span className="text-xs font-bold text-neutral-600">Paket Kreatif</span>
          </div>
        </div>

        <div className="rounded-[4px] border-2 border-black bg-white p-5 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-600">Pesan Masuk (Leads)</span>
            <div className="size-9 rounded-[3px] border-2 border-black bg-[#00C6AE] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
              <Inbox className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-black">{leads.length}</span>
            {newLeads.length > 0 && (
              <span className="border border-black bg-[#FFBD12] text-black px-2 py-0.5 text-[10px] font-black uppercase">
                {newLeads.length} Baru
              </span>
            )}
          </div>
        </div>

        <div className="rounded-[4px] border-2 border-black bg-white p-5 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-600">Nomor WhatsApp Aktif</span>
            <div className="size-9 rounded-[3px] border-2 border-black bg-[#F6BF75] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
              <Smartphone className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-bold text-black block truncate">
              {settings?.whatsapp_display || '+62 812-3456-7890'}
            </span>
            <span className="text-[10px] font-bold text-neutral-500">Tujuan Form Website</span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Leads + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Leads / Inquiries */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-black">Konsultasi Klien Terbaru</h2>
            <Link href="/admin/leads" className="text-xs font-bold text-black hover:text-[#FD5392] flex items-center gap-1 underline underline-offset-4">
              Lihat Semua <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
            {leads.length === 0 ? (
              <div className="p-8 text-center text-neutral-500 text-xs font-medium">
                Belum ada pesan konsultasi masuk dari website.
              </div>
            ) : (
              <div className="divide-y-2 divide-black">
                {leads.slice(0, 4).map((lead) => (
                  <div key={lead.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F6EF] transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-black">{lead.name}</span>
                        <span className="border border-black bg-white px-2 py-0.5 text-[10px] font-bold text-black">
                          {lead.school_name}
                        </span>
                        {lead.status === 'new' && (
                          <span className="border border-black bg-[#FFBD12] text-black px-2 py-0.5 text-[10px] font-black uppercase">
                            Baru
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-600 font-medium mt-1 line-clamp-1">
                        {lead.notes || 'Permintaan informasi biaya dan jadwal photoshoot.'}
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/${lead.whatsapp}?text=Halo%20kak%20${encodeURIComponent(lead.name)},%20saya%20dari%20tim%20Satukelas%20Projects%20menindaklanjuti%20pesan%20website.`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" className="h-9 border-2 border-black bg-[#00C6AE] hover:bg-[#00b39d] text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]">
                        Balas WA
                      </Button>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Setup Checklist & Shortcut */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xl font-black text-black">Panduan Setup Cepat</h2>
          
          <div className="p-6 rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000] space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-neutral-800">Website dan Dashboard lokal sudah terpasang rapi.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-neutral-800">Portofolio awal dan fitur AR siap diedit dan dipublikasikan.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles className="size-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-neutral-800">Langkah berikutnya: Pasang kredensial Supabase agar data tersimpan di Cloud PostgreSQL.</span>
              </div>
            </div>

            <div className="pt-2 border-t-2 border-black">
              <Link href="/admin/setup-supabase">
                <Button size="sm" className="w-full text-xs font-black gap-2 border-2 border-black bg-[#FFBD12] hover:bg-amber-300 text-black shadow-[2px_2px_0px_0px_#000]">
                  <Database className="size-4" />
                  Buka Panduan Supabase 1-Klik
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
