'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MapPin, MessageSquare, Phone, RefreshCw, Send } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getServices, getSiteSettings, submitLead } from '@/lib/data-service';
import type { ServiceItem, SiteSettings } from '@/types';

const FALLBACK_WHATSAPP = '6281234567890';
const selectClass = 'min-h-11 w-full rounded-xl border-2 border-black bg-white px-4 py-2 text-sm font-semibold text-black shadow-[3px_3px_0_#000] focus-visible:bg-[#FFF8D8] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black';
const labelClass = 'block text-xs font-black uppercase tracking-[0.05em]';

export default function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [dataStatus, setDataStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({
    name: '', school_name: '', role: 'Ketua Panitia BTS', whatsapp: '', email: '',
    service_interest: 'buku-tahunan-sekolah-ar', estimated_graduates: '', budget_range: '', notes: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [siteSettings, serviceData] = await Promise.all([getSiteSettings(), getServices()]);
      setSettings(siteSettings);
      setServices(serviceData);
      if (serviceData.length > 0) setFormData((current) => ({ ...current, service_interest: current.service_interest || serviceData[0].slug }));
      setDataStatus('ready');
    } catch (error) {
      console.error('Gagal memuat informasi kontak', error);
      setDataStatus('error');
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  const waNumber = settings?.whatsapp_number || FALLBACK_WHATSAPP;
  const directWaText = `Halo Satukelas Projects, saya ${formData.name || 'calon klien'} dari ${formData.school_name || 'sekolah'} ingin konsultasi mengenai ${formData.service_interest}.`;
  const directWaUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(directWaText)}`;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitStatus('submitting');
    try {
      await submitLead({ name: formData.name, school_name: formData.school_name, role: formData.role, whatsapp: formData.whatsapp, email: formData.email || undefined, service_interest: formData.service_interest, estimated_graduates: formData.estimated_graduates ? Number.parseInt(formData.estimated_graduates, 10) : undefined, budget_range: formData.budget_range, notes: formData.notes });
      setSubmitStatus('success');
    } catch (error) {
      console.error('Gagal mengirim formulir', error);
      setSubmitStatus('error');
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FDFBF7] text-black selection:bg-[#FACC15] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 border-b-2 border-black pb-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
            <div><Badge variant="amber" className="mb-5 -rotate-1">Kontak dan brief</Badge><h1 className="max-w-5xl text-4xl font-black leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-7xl">Mulai dari<span className="mt-2 block w-fit bg-[#FACC15] px-2 py-1">kebutuhan yang jelas.</span></h1></div>
            <p className="border-l-4 border-black pl-4 text-base font-semibold leading-7 sm:text-lg">Kirim jenis proyek, asal sekolah, dan jadwal yang tersedia. Tim dapat melanjutkan pembahasan melalui WhatsApp.</p>
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <aside className="space-y-7 lg:col-span-4">
              <div className="border-2 border-black bg-[#86EFAC] p-6 shadow-[6px_6px_0_#000] sm:p-7">
                <h2 className="text-2xl font-black">Jalur kontak</h2>
                {dataStatus === 'loading' && <div role="status" className="mt-5 flex items-center gap-2 font-bold"><RefreshCw aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> Memuat informasi kontak...</div>}
                {dataStatus === 'error' && <div role="alert" className="mt-5 border-2 border-black bg-[#FB923C] p-4"><p className="font-bold">Informasi terbaru gagal dimuat. WhatsApp cadangan tetap dapat digunakan.</p><button type="button" onClick={() => { setDataStatus('loading'); void loadData(); }} className="mt-3 min-h-11 border-2 border-black bg-white px-4 py-2 text-sm font-black uppercase shadow-[3px_3px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">Muat ulang</button></div>}
                <div className="mt-6 space-y-5 text-sm font-semibold">
                  <div className="flex items-start gap-3"><MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div><strong className="block font-black">Basis kerja</strong><span>{settings?.city || 'Surabaya, Jawa Timur'}</span></div></div>
                  <div className="flex items-start gap-3"><Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div><strong className="block font-black">WhatsApp</strong><a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">{settings?.whatsapp_display || 'Hubungi melalui WhatsApp'}</a></div></div>
                  {settings?.email && <div className="flex items-start gap-3"><Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div className="min-w-0"><strong className="block font-black">Email</strong><a href={`mailto:${settings.email}`} className="inline-flex min-h-11 items-center break-all underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black">{settings.email}</a></div></div>}
                </div>
              </div>
              <div className="rotate-1 border-2 border-black bg-[#FACC15] p-6 shadow-[6px_6px_0_#000]"><h2 className="text-xl font-black">Lebih nyaman lewat chat?</h2><p className="mt-3 text-sm font-medium leading-6">Gunakan pesan awal yang sudah memuat nama sekolah dan layanan yang dipilih.</p><a href={directWaUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-white px-4 py-3 text-sm font-black uppercase shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><MessageSquare aria-hidden="true" className="size-5" /> Buka WhatsApp</a></div>
            </aside>

            <div className="lg:col-span-8">
              <div className="border-2 border-black bg-white p-6 shadow-[7px_7px_0_#000] sm:p-8">
                {submitStatus === 'success' ? (
                  <div role="status" className="py-8 text-center"><span className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-black bg-[#86EFAC] shadow-[4px_4px_0_#000]"><Check aria-hidden="true" className="size-8" strokeWidth={3} /></span><h2 className="mt-6 text-3xl font-black">Permintaan berhasil dicatat.</h2><p className="mx-auto mt-3 max-w-xl font-medium leading-7">Tim dapat menindaklanjuti melalui nomor WhatsApp yang Anda masukkan. Anda juga dapat membuka WhatsApp sekarang.</p><div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><a href={directWaUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#FACC15] px-5 py-2.5 text-xs font-black uppercase tracking-[0.06em] shadow-[4px_4px_0_#000] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black"><MessageSquare aria-hidden="true" className="size-5" /> Lanjut ke WhatsApp</a><Button type="button" variant="outline" onClick={() => setSubmitStatus('idle')}>Kirim brief lain</Button></div></div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" aria-describedby={submitStatus === 'error' ? 'submit-error' : undefined}>
                    <div><p className="text-xs font-black uppercase tracking-[0.06em]">Formulir konsultasi</p><h2 className="mt-2 text-3xl font-black">Ceritakan garis besar proyek.</h2><p className="mt-3 font-medium text-neutral-700">Kolom bertanda bintang wajib diisi.</p></div>
                    {submitStatus === 'error' && <div id="submit-error" role="alert" className="border-2 border-black bg-[#FB923C] p-4 font-bold shadow-[3px_3px_0_#000]">Formulir belum terkirim. Coba kembali atau lanjutkan melalui WhatsApp.</div>}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Nama lengkap *" htmlFor="name"><Input id="name" required autoComplete="name" placeholder="Nama Anda" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></Field>
                      <Field label="Asal sekolah *" htmlFor="school-name"><Input id="school-name" required placeholder="Nama sekolah" value={formData.school_name} onChange={(e) => setFormData({ ...formData, school_name: e.target.value })} /></Field>
                      <Field label="Peran Anda *" htmlFor="role"><select id="role" className={selectClass} value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}><option>Ketua Panitia BTS</option><option>Anggota Panitia BTS</option><option>Pengurus OSIS / MPK</option><option>Guru Pembina / Kesiswaan</option><option>Komite Sekolah / Wali Murid</option><option>Lainnya</option></select></Field>
                      <Field label="Nomor WhatsApp aktif *" htmlFor="whatsapp"><Input id="whatsapp" required type="tel" autoComplete="tel" inputMode="tel" placeholder="08xxxxxxxxxx" value={formData.whatsapp} onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })} /></Field>
                      <Field label="Email" htmlFor="email"><Input id="email" type="email" autoComplete="email" placeholder="email@sekolah.sch.id" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></Field>
                      <Field label="Layanan yang diminati *" htmlFor="service"><select id="service" required className={selectClass} value={formData.service_interest} onChange={(e) => setFormData({ ...formData, service_interest: e.target.value })}>{services.length > 0 ? services.map((service) => <option key={service.id} value={service.slug}>{service.title}</option>) : <option value="buku-tahunan-sekolah-ar">Buku Tahunan Sekolah + AR</option>}</select></Field>
                      <Field label="Estimasi jumlah siswa" htmlFor="graduates"><Input id="graduates" type="number" min="1" inputMode="numeric" placeholder="Jumlah peserta" value={formData.estimated_graduates} onChange={(e) => setFormData({ ...formData, estimated_graduates: e.target.value })} /></Field>
                      <Field label="Kisaran anggaran" htmlFor="budget"><Input id="budget" placeholder="Tulis kisaran jika sudah ada" value={formData.budget_range} onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })} /></Field>
                    </div>
                    <Field label="Catatan atau kebutuhan khusus" htmlFor="notes"><Textarea id="notes" placeholder="Tema, jadwal, hasil akhir, atau pertanyaan yang ingin dibahas" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} /></Field>
                    <Button type="submit" disabled={submitStatus === 'submitting'} className="w-full gap-2"><Send aria-hidden="true" className="size-4" /> {submitStatus === 'submitting' ? 'Mengirim formulir...' : 'Kirim formulir konsultasi'}</Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return <div className="space-y-2"><label htmlFor={htmlFor} className={labelClass}>{label}</label>{children}</div>;
}
