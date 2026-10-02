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
      {/* Welcome & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Dashboard Kontrol Website
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Selamat datang di panel admin Satukelas Projects. Kelola portofolio, formulir penawaran, dan konfigurasi situs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleReset} className="text-xs text-neutral-400 gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Sampel Data
          </Button>
          <Link href="/admin/portfolio">
            <Button variant="default" size="sm" className="gap-1.5 text-xs">
              <Plus className="w-4 h-4" />
              Tambah Portofolio
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-neutral-800 bg-neutral-900/60 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400">Total Portofolio</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{portfolio.length}</span>
            <span className="text-[11px] text-amber-400 ml-2">({arProjectsCount} dengan AR)</span>
          </div>
        </Card>

        <Card className="border-neutral-800 bg-neutral-900/60 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400">Layanan Aktif</span>
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{services.length}</span>
            <span className="text-[11px] text-neutral-400 ml-2">Paket Kreatif</span>
          </div>
        </Card>

        <Card className="border-neutral-800 bg-neutral-900/60 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400">Pesan Masuk (Leads)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{leads.length}</span>
            {newLeads.length > 0 && (
              <Badge variant="amber" className="ml-2 py-0 text-[10px]">
                {newLeads.length} Baru
              </Badge>
            )}
          </div>
        </Card>

        <Card className="border-neutral-800 bg-neutral-900/60 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-400">Nomor WhatsApp Aktif</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-bold text-white block truncate">
              {settings?.whatsapp_display || '+62 812-3456-7890'}
            </span>
            <span className="text-[10px] text-neutral-500">Tujuan Form Website</span>
          </div>
        </Card>
      </div>

      {/* Two Column Layout: Recent Leads + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Leads / Inquiries */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Konsultasi Klien Terbaru</h3>
            <Link href="/admin/leads" className="text-xs text-amber-400 hover:underline flex items-center gap-1">
              Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 overflow-hidden">
            {leads.length === 0 ? (
              <div className="p-8 text-center text-neutral-400 text-xs">
                Belum ada pesan konsultasi masuk dari website.
              </div>
            ) : (
              <div className="divide-y divide-neutral-800">
                {leads.slice(0, 4).map((lead) => (
                  <div key={lead.id} className="p-4 flex items-center justify-between gap-4 hover:bg-neutral-900/60 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{lead.name}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {lead.school_name}
                        </Badge>
                        {lead.status === 'new' && (
                          <Badge variant="amber" className="text-[10px]">Baru</Badge>
                        )}
                      </div>
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-1">
                        {lead.notes || 'Permintaan informasi biaya dan jadwal photoshoot.'}
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/${lead.whatsapp}?text=Halo%20kak%20${encodeURIComponent(lead.name)},%20saya%20dari%20tim%20Satukelas%20Projects%20menindaklanjuti%20pesan%20website.`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" variant="default" className="text-xs h-8">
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
          <h3 className="text-lg font-bold text-white">Panduan Setup Cepat</h3>
          
          <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/40 space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-xs text-neutral-300">Website & Dashboard lokal sudah terpasang.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-xs text-neutral-300">Portofolio awal & fitur AR siap diedit.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs text-neutral-300">Langkah berikutnya: Pasang kredensial Supabase agar data tersimpan di Cloud PostgreSQL.</span>
              </div>
            </div>

            <div className="pt-2 border-t border-neutral-800">
              <Link href="/admin/setup-supabase">
                <Button variant="outline" size="sm" className="w-full text-xs gap-2 border-amber-500/40 text-amber-400">
                  <Database className="w-4 h-4" />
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
