'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  getAdminPortfolio,
  getAdminServices, 
  getLeads, 
  getAdminSiteSettings,
  getTestimonials,
  resetToDemoData 
} from '@/lib/data-service';
import { PortfolioItem, ServiceItem, Lead, SiteSettings, Testimonial } from '@/types';
import { type YearbookRecord } from '@/lib/yearbook-management';
import { type MemberRecord } from '@/lib/member-management';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { 
  Layers, 
  Briefcase, 
  Inbox, 
  Database, 
  Plus, 
  ArrowUpRight, 
  CheckCircle2, 
  RotateCcw, 
  BookOpen,
  Users,
  ShieldCheck,
  Eye,
  Lock,
  ExternalLink,
  MessageSquareQuote
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';

type SanitizedMember = Omit<MemberRecord, 'password_hash'>;

const ROLE_LABELS: Record<string, string> = {
  student: 'Siswa',
  committee: 'Panitia',
  school_admin: 'Admin Sekolah',
};

export default function AdminDashboardPage() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [yearbooks, setYearbooks] = useState<YearbookRecord[]>([]);
  const [members, setMembers] = useState<SanitizedMember[]>([]);
  const supabaseConnected = isSupabaseConfigured();

  const loadData = useCallback(() => {
    Promise.allSettled([
      getAdminPortfolio().then(setPortfolio),
      getAdminServices().then(setServices),
      getTestimonials().then(setTestimonials),
      getLeads().then(setLeads),
      getAdminSiteSettings().then(setSettings),
      fetch('/api/admin/yearbooks')
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setYearbooks(Array.isArray(data) ? data : []))
        .catch(() => setYearbooks([])),
      fetch('/api/admin/members')
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setMembers(Array.isArray(data) ? data : []))
        .catch(() => setMembers([])),
    ]);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReset = () => {
    if (confirm('Kembalikan semua data ke sampel awal Satukelas Projects?')) {
      resetToDemoData();
      loadData();
    }
  };

  const newLeads = leads.filter(l => l.status === 'new');
  const arProjectsCount = portfolio.filter(p => p.has_ar).length;
  const publishedYearbooks = yearbooks.filter((yb) => yb.isPublished);
  const draftYearbooks = yearbooks.filter((yb) => !yb.isPublished);
  const activeMembers = members.filter((m) => m.isActive);
  const uniqueMemberSchools = new Set(members.map((m) => m.schoolId)).size;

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
                Dashboard Kontrol Website & CMS
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-neutral-600 font-medium max-w-2xl leading-relaxed">
                Selamat datang di panel admin Satukelas Projects. Kelola portofolio sekolah, buku tahunan digital privat, akun member berotorisasi, dan pantau formulir penawaran masuk.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-9 gap-1.5 border-2 border-black bg-white hover:bg-neutral-100 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]"
              >
                <RotateCcw className="size-3.5" />
                Reset Sampel
              </Button>
              <Link href="/admin/portfolio">
                <Button
                  size="sm"
                  className="h-9 gap-1.5 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
                >
                  <Plus className="size-3.5" />
                  Portofolio
                </Button>
              </Link>
              <Link href="/admin/yearbooks">
                <Button
                  size="sm"
                  className="h-9 gap-1.5 border-2 border-black bg-[#4150B1] hover:bg-[#344092] text-xs font-black text-white shadow-[2px_2px_0px_0px_#000]"
                >
                  <BookOpen className="size-3.5" />
                  Buku Digital
                </Button>
              </Link>
              <Link href="/admin/members">
                <Button
                  size="sm"
                  className="h-9 gap-1.5 border-2 border-black bg-[#F6BF75] hover:bg-amber-300 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
                >
                  <Users className="size-3.5" />
                  Member Sekolah
                </Button>
              </Link>
              <Link href="/admin/testimonials">
                <Button
                  size="sm"
                  className="h-9 gap-1.5 border-2 border-black bg-[#00C6AE] hover:bg-[#00b39d] text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
                >
                  <MessageSquareQuote className="size-3.5" />
                  Testimoni ({testimonials.length})
                </Button>
              </Link>
            </div>
          </div>

          <div className="border-t-2 border-black lg:border-t-0 lg:border-l-2 lg:border-black bg-[#F8F6EF] p-5 sm:p-6 flex flex-col justify-between">
            <div className="relative border-2 border-black bg-white p-3 text-xs font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
              <p>
                &quot;Halo Tim Satukelas! Ada{' '}
                <span className="text-[#FD5392] font-black">{newLeads.length} pesan baru</span>,{' '}
                <span className="font-black">{portfolio.length} karya</span> portofolio,{' '}
                <span className="font-black text-[#4150B1]">{publishedYearbooks.length} buku digital</span> terbit, dan{' '}
                <span className="font-black text-[#8766AC]">{activeMembers.length} member aktif</span>.&quot;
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

      {/* Stats Cards: 6-Card Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Card 1: Portofolio */}
        <Link href="/admin/portfolio" className="group block focus:outline-none">
          <div className="h-full rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] group-hover:bg-[#FFF4F8] transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600">Portofolio</span>
              <div className="size-8 rounded-[3px] border-2 border-black bg-[#FD5392] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                <Layers className="size-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-black text-black">{portfolio.length}</span>
              <span className="border border-black bg-[#4150B1] text-white px-1.5 py-0.2 text-[9px] font-bold">
                {arProjectsCount} AR
              </span>
            </div>
          </div>
        </Link>

        {/* Card 2: Buku Digital (Yearbooks) */}
        <Link href="/admin/yearbooks" className="group block focus:outline-none">
          <div className="h-full rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] group-hover:bg-[#EEF2FF] transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600">Buku Digital</span>
              <div className="size-8 rounded-[3px] border-2 border-black bg-[#4150B1] flex items-center justify-center text-white shadow-[2px_2px_0px_0px_#000]">
                <BookOpen className="size-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-black">{yearbooks.length}</span>
              <span className="border border-black bg-[#00C6AE] text-black px-1.5 py-0.2 text-[9px] font-black">
                {publishedYearbooks.length} Terbit
              </span>
              {draftYearbooks.length > 0 && (
                <span className="border border-black bg-[#FFBD12] text-black px-1 py-0.2 text-[9px] font-bold">
                  {draftYearbooks.length} Draft
                </span>
              )}
            </div>
          </div>
        </Link>

        {/* Card 3: Member Sekolah */}
        <Link href="/admin/members" className="group block focus:outline-none">
          <div className="h-full rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] group-hover:bg-[#FFFBEB] transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600">Member Sekolah</span>
              <div className="size-8 rounded-[3px] border-2 border-black bg-[#F6BF75] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                <Users className="size-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-black">{members.length}</span>
              <span className="border border-black bg-[#00C6AE] text-black px-1.5 py-0.2 text-[9px] font-bold">
                {activeMembers.length} Aktif
              </span>
              {uniqueMemberSchools > 0 && (
                <span className="border border-black bg-white text-black px-1 py-0.2 text-[9px] font-bold">
                  {uniqueMemberSchools} Sek.
                </span>
              )}
            </div>
          </div>
        </Link>

        {/* Card 4: Layanan Kreatif */}
        <Link href="/admin/services" className="group block focus:outline-none">
          <div className="h-full rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] group-hover:bg-[#F5F3FF] transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600">Layanan</span>
              <div className="size-8 rounded-[3px] border-2 border-black bg-[#8766AC] flex items-center justify-center text-white shadow-[2px_2px_0px_0px_#000]">
                <Briefcase className="size-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-black text-black">{services.length}</span>
              <span className="text-[10px] font-bold text-neutral-600">Paket</span>
            </div>
          </div>
        </Link>

        {/* Card 5: Pesan Masuk (Leads) */}
        <Link href="/admin/leads" className="group block focus:outline-none">
          <div className="h-full rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] group-hover:bg-[#F0FDF4] transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600">Formulir Leads</span>
              <div className="size-8 rounded-[3px] border-2 border-black bg-[#00C6AE] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                <Inbox className="size-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-black text-black">{leads.length}</span>
              {newLeads.length > 0 ? (
                <span className="border border-black bg-[#FFBD12] text-black px-1.5 py-0.2 text-[9px] font-black uppercase">
                  {newLeads.length} Baru
                </span>
              ) : (
                <span className="text-[10px] font-bold text-neutral-500">Terkendali</span>
              )}
            </div>
          </div>
        </Link>

        {/* Card 6: Hotline & Database */}
        <Link href="/admin/setup-supabase" className="group block focus:outline-none">
          <div className="h-full rounded-[4px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_0px_#000] group-hover:bg-[#FEFCE8] transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-600">Status Database</span>
              <div className="size-8 rounded-[3px] border-2 border-black bg-[#FFBD12] flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                <Database className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className={`inline-block border border-black px-1.5 py-0.5 text-[9px] font-black ${
                supabaseConnected ? 'bg-[#00C6AE] text-black' : 'bg-neutral-200 text-black'
              }`}>
                {supabaseConnected ? 'Supabase Cloud' : 'JSON Lokal'}
              </span>
              <span className="mt-1 block text-[9px] font-bold text-neutral-500 truncate">
                {settings?.whatsapp_display || 'Hotline WA Aktif'}
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Two Column Layout: Recent Leads + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Recent Yearbooks & Members & Leads */}
        <div className="lg:col-span-8 space-y-8">
          {/* Section: Buku Tahunan Digital Terkini */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="size-5 text-[#4150B1]" />
                <h2 className="text-xl font-black text-black">Buku Tahunan Digital Terkini</h2>
              </div>
              <Link 
                href="/admin/yearbooks" 
                className="text-xs font-bold text-black hover:text-[#FD5392] flex items-center gap-1 underline underline-offset-4"
              >
                Kelola Semua ({yearbooks.length}) <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
              {yearbooks.length === 0 ? (
                <div className="p-8 text-center text-neutral-500 text-xs font-medium">
                  Belum ada buku tahunan digital yang dibuat.
                </div>
              ) : (
                <div className="divide-y-2 divide-black">
                  {yearbooks.slice(0, 3).map((yb) => (
                    <div 
                      key={yb.id} 
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F6EF] transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-black truncate">{yb.title}</span>
                          <span className="border border-black bg-white px-2 py-0.5 text-[10px] font-bold text-black">
                            {yb.schoolName}
                          </span>
                          <span className={`border border-black px-2 py-0.5 text-[10px] font-black uppercase ${
                            yb.isPublished ? 'bg-[#00C6AE] text-black' : 'bg-[#FFBD12] text-black'
                          }`}>
                            {yb.isPublished ? 'Terbit' : 'Draft'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-neutral-600 font-medium">
                          <span>Angkatan: <strong>{yb.cohort}</strong> ({yb.year})</span>
                          <span>&bull;</span>
                          <span>Halaman: <strong>{yb.pages?.length || 0} lembar</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Link href={`/yearbooks/${yb.slug}`} target="_blank">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 gap-1 border-2 border-black bg-white hover:bg-neutral-100 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]"
                          >
                            <Eye className="size-3.5" />
                            Reader
                          </Button>
                        </Link>
                        <Link href="/admin/yearbooks">
                          <Button 
                            size="sm" 
                            className="h-8 gap-1 border-2 border-black bg-[#4150B1] hover:bg-[#344092] text-xs font-bold text-white shadow-[2px_2px_0px_0px_#000]"
                          >
                            Kelola
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section: Akun Member Sekolah Terkini */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-5 text-[#8766AC]" />
                <h2 className="text-xl font-black text-black">Akun Member Sekolah Terkini</h2>
              </div>
              <Link 
                href="/admin/members" 
                className="text-xs font-bold text-black hover:text-[#FD5392] flex items-center gap-1 underline underline-offset-4"
              >
                Kelola Semua ({members.length}) <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
              {members.length === 0 ? (
                <div className="p-8 text-center text-neutral-500 text-xs font-medium">
                  Belum ada akun member sekolah yang terdaftar.
                </div>
              ) : (
                <div className="divide-y-2 divide-black">
                  {members.slice(0, 3).map((member) => (
                    <div 
                      key={member.id} 
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F6EF] transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-black">{member.name}</span>
                          <span className="border border-black bg-white px-2 py-0.5 text-[10px] font-bold text-black">
                            {member.schoolName}
                          </span>
                          <span className="border border-black bg-[#F8F6EF] px-1.5 py-0.5 text-[10px] font-bold text-neutral-700">
                            {ROLE_LABELS[member.role] || member.role}
                          </span>
                          <span className={`border border-black px-1.5 py-0.5 text-[10px] font-bold ${
                            member.isActive ? 'bg-[#00C6AE] text-black' : 'bg-[#F86F64] text-black'
                          }`}>
                            {member.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-600 font-mono">
                          {member.email} &bull; <span className="font-sans font-medium">{member.assignedYearbookIds?.length || 0} buku di-assign</span>
                        </p>
                      </div>

                      <div className="shrink-0">
                        <Link href="/admin/members">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 border-2 border-black bg-white hover:bg-neutral-100 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000]"
                          >
                            Atur Akses
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section: Konsultasi Klien Terbaru */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="size-5 text-[#00C6AE]" />
                <h2 className="text-xl font-black text-black">Konsultasi Klien Terbaru (Leads)</h2>
              </div>
              <Link href="/admin/leads" className="text-xs font-bold text-black hover:text-[#FD5392] flex items-center gap-1 underline underline-offset-4">
                Lihat Semua ({leads.length}) <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
              {leads.length === 0 ? (
                <div className="p-8 text-center text-neutral-500 text-xs font-medium">
                  Belum ada pesan konsultasi masuk dari website.
                </div>
              ) : (
                <div className="divide-y-2 divide-black">
                  {leads.slice(0, 3).map((lead) => (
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
                        <Button size="sm" className="h-8 border-2 border-black bg-[#00C6AE] hover:bg-[#00b39d] text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]">
                          Balas WA
                        </Button>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Security Status, Setup Checklist & Shortcuts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Multi-Tenant Security & System Status Box */}
          <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 border-b-2 border-black pb-3">
              <ShieldCheck className="size-5 text-emerald-600" />
              <h3 className="text-base font-black text-black">Keamanan & Otorisasi</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="text-black">Isolasi Sekolah:</strong>{' '}
                  <span className="text-neutral-600">Member hanya melihat buku sekolahnya sendiri.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="text-black">Assignment Eksplisit:</strong>{' '}
                  <span className="text-neutral-600">Hak baca wajib di-assign admin via tabel relasi.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="text-black">Uniform Denial (404):</strong>{' '}
                  <span className="text-neutral-600">Akses tanpa hak ditolak seragam tanpa bocor data.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="text-black">Aset Terproteksi:</strong>{' '}
                  <span className="text-neutral-600">Aset disajikan via proxy dengan header anti-cache.</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t-2 border-black">
              <Link href="/admin/members">
                <Button size="sm" variant="ghost" className="w-full text-xs font-black gap-2 border-2 border-black bg-[#F8F6EF] hover:bg-neutral-200 text-black shadow-[2px_2px_0px_0px_#000]">
                  <Users className="size-4" />
                  Review Seluruh Hak Akses
                </Button>
              </Link>
            </div>
          </div>

          {/* Quick Shortcuts Box */}
          <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000] p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-black text-black">Akses Cepat Platform</h3>
            
            <div className="space-y-2">
              <Link 
                href="/yearbooks" 
                target="_blank"
                className="flex items-center justify-between p-2.5 rounded-[3px] border-2 border-black bg-white hover:bg-[#EEF2FF] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="size-4 text-[#4150B1]" />
                  Katalog Buku Digital Privat
                </span>
                <ExternalLink className="size-3.5" />
              </Link>

              <Link 
                href="/yearbooks/login" 
                target="_blank"
                className="flex items-center justify-between p-2.5 rounded-[3px] border-2 border-black bg-white hover:bg-[#FFFBEB] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Lock className="size-4 text-[#FFBD12]" />
                  Halaman Login Member
                </span>
                <ExternalLink className="size-3.5" />
              </Link>

              <Link 
                href="/admin/setup-supabase"
                className="flex items-center justify-between p-2.5 rounded-[3px] border-2 border-black bg-white hover:bg-[#F0FDF4] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Database className="size-4 text-emerald-600" />
                  Setup Supabase Cloud
                </span>
                <ArrowUpRight className="size-3.5" />
              </Link>

              <Link 
                href="/" 
                target="_blank"
                className="flex items-center justify-between p-2.5 rounded-[3px] border-2 border-black bg-white hover:bg-[#FFF4F8] text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Layers className="size-4 text-[#FD5392]" />
                  Website Publik Satukelas
                </span>
                <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
