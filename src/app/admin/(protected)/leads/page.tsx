'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { getLeads, updateLeadStatus, deleteLead } from '@/lib/data-service';
import { Lead } from '@/types';
import {
  MessageSquare,
  Trash2,
  School,
  User,
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const { success, error } = useAdminFeedback();

  const loadLeads = useCallback(async () => {
    try {
      setLeads(await getLeads());
      setLoadError('');
      setLoadState('ready');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal mengambil data formulir konsultasi.');
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadLeads);
  }, [loadLeads]);

  const retryLoad = () => {
    setLoadState('loading');
    void loadLeads();
  };

  const handleStatusChange = async (id: string, status: Lead['status']) => {
    try {
      const updated = await updateLeadStatus(id, status);
      if (!updated) throw new Error('Status gagal diperbarui.');
      await loadLeads();
      success({
        title: 'Status calon klien diperbarui',
        message: 'Perubahan pipeline sudah tersimpan.',
      });
    } catch {
      error({
        title: 'Status gagal diperbarui',
        message: 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus formulir pesan dari ${name}?`)) return;

    try {
      const deleted = await deleteLead(id);
      if (!deleted) throw new Error('Formulir gagal dihapus.');
      await loadLeads();
      success({
        title: 'Formulir konsultasi dihapus',
        message: `Pesan dari ${name} sudah dihapus.`,
      });
    } catch {
      error({
        title: 'Formulir gagal dihapus',
        message: 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  const filteredLeads = statusFilter === 'all'
    ? leads
    : leads.filter(l => l.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block border border-black bg-[#FFBD12] px-2 py-0.5 text-xs font-black uppercase tracking-wider text-black">
            Inbound Leads
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Kotak Masuk Konsultasi Klien
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Data calon klien sekolah yang mengisi formulir penawaran di website. Hubungi langsung melalui WhatsApp.
          </p>
        </div>
      </div>

      {/* Illustrated Quick Guidance Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_14rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#00C6AE] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
              SOP Follow-up Cepat
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Respon Cepat Meningkatkan Peluang Kerjasama
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Balas pesan WhatsApp calon panitia dalam jam kerja. Selalu sebutkan nama sekolah, estimasi siswa, dan tawarkan pengiriman portofolio fisik atau sesi temu konsep.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="wrist-device" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mt-1">
              Ketepatan Waktu Respon
            </span>
          </div>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2 p-3 rounded-[4px] bg-white border-2 border-black shadow-[3px_3px_0px_0px_#000]">
        {[
          { id: 'all', label: 'Semua Status' },
          { id: 'new', label: 'Baru Masuk' },
          { id: 'contacted', label: 'Sudah Dihubungi' },
          { id: 'negotiation', label: 'Negosiasi/Meeting' },
          { id: 'closed', label: 'Deal Selesai' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-[3px] text-xs font-bold border-2 border-black transition-all ${
              statusFilter === tab.id
                ? 'bg-[#FFBD12] text-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5'
                : 'bg-white text-neutral-800 hover:bg-[#F8F6EF]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leads List */}
      <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
        {loadState === 'loading' ? (
          <div role="status" className="p-12 text-center text-neutral-500 text-xs font-bold">
            Memuat formulir konsultasi...
          </div>
        ) : loadState === 'error' ? (
          <div role="alert" className="p-8 sm:p-12 text-center space-y-3">
            <p className="text-sm font-black text-black">Formulir konsultasi gagal dimuat.</p>
            <p className="text-xs font-medium text-neutral-700">{loadError}</p>
            <Button size="sm" onClick={retryLoad} className="border-2 border-black bg-[#FFBD12] hover:bg-[#f5b000] text-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
              Coba lagi
            </Button>
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 text-xs font-bold">
            Belum ada formulir konsultasi yang masuk.
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 text-xs font-bold">
            Belum ada formulir konsultasi untuk status ini.
          </div>
        ) : (
          <div className="divide-y-2 divide-black">
            {filteredLeads.map((lead) => {
              const waReplyText = `Halo Kak ${lead.name} (${lead.role} di ${lead.school_name}), saya dari Satukelas Projects Surabaya ingin menindaklanjuti permintaan konsultasi mengenai ${lead.service_interest}. Apakah ada waktu luang untuk kami jelaskan paketnya?`;
              const waLink = `https://wa.me/${lead.whatsapp}?text=${encodeURIComponent(waReplyText)}`;

              return (
                <div key={lead.id} className="p-6 space-y-4 hover:bg-[#F8F6EF]/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-[3px] border-2 border-black bg-[#FFBD12] text-black flex items-center justify-center font-bold shadow-[2px_2px_0px_0px_#000]">
                        <User className="size-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-black">{lead.name}</span>
                          <span className="text-xs text-neutral-600 font-semibold">({lead.role})</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-black mt-0.5">
                          <School className="size-3.5 text-[#FD5392]" />
                          <span>{lead.school_name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Status Selector */}
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as Lead['status'])}
                        className="h-9 rounded-[3px] bg-white border-2 border-black text-xs font-bold text-black px-2.5 shadow-[2px_2px_0px_0px_#000] focus:outline-none"
                      >
                        <option value="new">Status: Baru Masuk</option>
                        <option value="contacted">Status: Sudah Dihubungi</option>
                        <option value="negotiation">Status: Negosiasi</option>
                        <option value="closed">Status: Deal / Closed</option>
                      </select>

                      {/* WhatsApp Button */}
                      <a href={waLink} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="h-9 gap-1.5 border-2 border-black bg-[#00C6AE] hover:bg-[#00b39d] text-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
                          <MessageSquare className="size-3.5" />
                          Follow-up WhatsApp
                        </Button>
                      </a>

                      <button
                        onClick={() => handleDelete(lead.id, lead.name)}
                        className="p-2 rounded-[3px] border-2 border-black bg-[#F86F64] hover:bg-red-400 text-black shadow-[2px_2px_0px_0px_#000] transition-colors"
                        title="Hapus Formulir"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Lead Info Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-[3px] bg-[#F8F6EF] border-2 border-black text-xs font-medium">
                    <div>
                      <span className="text-neutral-500 font-bold block">Layanan Diminati:</span>
                      <span className="font-extrabold text-black capitalize">
                        {lead.service_interest.replace(/-/g, ' ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 font-bold block">Estimasi Siswa:</span>
                      <span className="font-extrabold text-black">
                        {lead.estimated_graduates ? `${lead.estimated_graduates} Siswa` : 'Belum ditentukan'}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 font-bold block">Waktu Pengisian:</span>
                      <span className="font-extrabold text-black font-mono">
                        {formatLeadDate(lead.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Message / Notes */}
                  {lead.notes && (
                    <div className="text-xs text-neutral-800 bg-white p-3.5 rounded-[3px] border-2 border-black shadow-[2px_2px_0px_0px_#000] leading-relaxed">
                      <span className="text-neutral-500 font-bold block mb-0.5">Catatan Calon Klien:</span>
                      &ldquo;{lead.notes}&rdquo;
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function formatLeadDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
}
