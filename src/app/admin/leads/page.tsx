'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getLeads, updateLeadStatus, deleteLead } from '@/lib/data-service';
import { Lead } from '@/types';
import { 
  Inbox, 
  MessageSquare, 
  Trash2, 
  School, 
  User, 
  Calendar, 
  CheckCircle, 
  Clock,
  Filter
} from 'lucide-react';

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const loadLeads = () => {
    getLeads().then(setLeads);
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleStatusChange = async (id: string, status: Lead['status']) => {
    await updateLeadStatus(id, status);
    loadLeads();
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Hapus formulir pesan dari ${name}?`)) {
      await deleteLead(id);
      loadLeads();
    }
  };

  const filteredLeads = statusFilter === 'all'
    ? leads
    : leads.filter(l => l.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Kotak Masuk Konsultasi Klien (Leads)
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Data calon klien sekolah yang mengisi formulir penawaran di website. Langsung hubungi via WhatsApp.
          </p>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2 p-3 rounded-2xl bg-neutral-900/60 border border-neutral-800">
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
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === tab.id
                ? 'bg-amber-400 text-neutral-950'
                : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leads List */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 text-xs">
            Belum ada formulir konsultasi untuk status ini.
          </div>
        ) : (
          <div className="divide-y divide-neutral-800">
            {filteredLeads.map((lead) => {
              const waReplyText = `Halo Kak ${lead.name} (${lead.role} di ${lead.school_name}), saya dari Satukelas Projects Surabaya ingin menindaklanjuti permintaan konsultasi mengenai ${lead.service_interest}. Apakah ada waktu luang untuk kami jelaskan paketnya?`;
              const waLink = `https://wa.me/${lead.whatsapp}?text=${encodeURIComponent(waReplyText)}`;

              return (
                <div key={lead.id} className="p-6 space-y-4 hover:bg-neutral-900/60 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-white">{lead.name}</span>
                          <span className="text-xs text-neutral-400">({lead.role})</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-amber-400 mt-0.5">
                          <School className="w-3.5 h-3.5" />
                          <span className="font-semibold">{lead.school_name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Status Selector */}
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as Lead['status'])}
                        className="h-8 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 px-2.5 focus:outline-none focus:border-amber-400"
                      >
                        <option value="new">Status: Baru Masuk</option>
                        <option value="contacted">Status: Sudah Dihubungi</option>
                        <option value="negotiation">Status: Negosiasi</option>
                        <option value="closed">Status: Deal / Closed</option>
                      </select>

                      {/* WhatsApp Button */}
                      <a href={waLink} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="default" className="text-xs gap-1.5 h-8">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Follow-up WhatsApp
                        </Button>
                      </a>

                      <button
                        onClick={() => handleDelete(lead.id, lead.name)}
                        className="p-2 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Lead Info Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-neutral-950 border border-neutral-800/80 text-xs">
                    <div>
                      <span className="text-neutral-500 block">Layanan Diminati:</span>
                      <span className="font-semibold text-neutral-200 capitalize">
                        {lead.service_interest.replace(/-/g, ' ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Estimasi Siswa:</span>
                      <span className="font-semibold text-neutral-200">
                        {lead.estimated_graduates ? `${lead.estimated_graduates} Siswa` : 'Belum ditentukan'}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block">Waktu Pengisian:</span>
                      <span className="font-semibold text-neutral-200 font-mono">
                        {lead.created_at}
                      </span>
                    </div>
                  </div>

                  {/* Message / Notes */}
                  {lead.notes && (
                    <div className="text-xs text-neutral-300 bg-neutral-900/80 p-3 rounded-xl border border-neutral-800/60 leading-relaxed">
                      <span className="text-neutral-500 font-semibold block mb-0.5">Catatan Klien:</span>
                      "{lead.notes}"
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
