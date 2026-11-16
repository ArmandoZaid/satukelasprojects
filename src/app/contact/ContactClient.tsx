'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MapPin, MessageSquare, Phone, RefreshCw, Send } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { getServices, getSiteSettings, submitLead } from '@/lib/data-service';
import type { ServiceItem, SiteSettings } from '@/types';

const FALLBACK_WHATSAPP = '6281234567890';
const focusClass = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#4150B1]';
const controlClass = `min-h-11 w-full rounded-[3px] border-2 border-black bg-white px-4 py-2 text-sm font-medium text-black placeholder:text-neutral-600 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-600 ${focusClass}`;
const labelClass = 'block text-sm font-bold';

export default function ContactClient() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [dataStatus, setDataStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [activeTip, setActiveTip] = useState<number>(0);

  const briefTips = [
    {
      chip: '💡 Belum ada tema?',
      bubble: 'Santai saja! Ceritakan suasana sekolah yang ingin ditonjolkan, tim kreatif kami akan bantu susunkan moodboard konsep.',
      char: 'thoughtful' as const,
    },
    {
      chip: '💰 Bingung anggaran?',
      bubble: 'Cukup masukkan perkiraan jumlah siswa per angkatan. Kami akan buatkan simulasi harga berjenjang yang paling ekonomis.',
      char: 'wrist-device' as const,
    },
    {
      chip: '⏱️ Kapan waktu terbaik?',
      bubble: 'Idealnya 3 sampai 4 bulan sebelum kelulusan agar sesi pemotretan, desain layout, dan cetak fisik berjalan nyaman.',
      char: 'presenting' as const,
    },
  ];

  const [formData, setFormData] = useState({
    name: '', school_name: '', role: 'Ketua Panitia BTS', whatsapp: '', email: '',
    service_interest: 'buku-tahunan-sekolah-ar', estimated_graduates: '', budget_range: '', notes: '',
    website: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [siteSettings, serviceData] = await Promise.all([getSiteSettings(), getServices()]);
      setSettings(siteSettings);
      setServices(serviceData);
      if (serviceData.length > 0) setFormData((current) => ({
        ...current,
        service_interest: serviceData.some(({ slug }) => slug === current.service_interest)
          ? current.service_interest : serviceData[0].slug,
      }));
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
      await submitLead({ name: formData.name, school_name: formData.school_name, role: formData.role, whatsapp: formData.whatsapp, email: formData.email || undefined, service_interest: formData.service_interest, estimated_graduates: formData.estimated_graduates ? Number.parseInt(formData.estimated_graduates, 10) : undefined, budget_range: formData.budget_range, notes: formData.notes, website: formData.website });
      setSubmitStatus('success');
    } catch (error) {
      console.error('Gagal mengirim formulir', error);
      setSubmitStatus('error');
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black selection:bg-[#FD5392] selection:text-black">
      <Navbar />
      <main className="flex-1 pb-20 pt-28 sm:pb-24 sm:pt-32">
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid border-2 border-black lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 p-6 sm:p-10 lg:p-12">
              <p className="mb-5 text-sm font-bold">Kontak / Brief proyek</p>
              <h1 className="max-w-4xl text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-7xl">Mulai dari kebutuhan yang jelas.</h1>
            </div>
            <div className="flex flex-col justify-between border-t-2 border-black bg-[#F8F6EF] p-5 sm:p-6 lg:border-l-2 lg:border-t-0">
              <div>
                <span className="inline-block border border-black bg-[#FD5392] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-black">Brief Proyek Sekolah</span>
                <p className="mt-3 text-sm sm:text-base font-semibold leading-relaxed">
                  Kirim jenis proyek, asal sekolah, dan jadwal yang tersedia. Pembahasan dapat dilanjutkan melalui WhatsApp.
                </p>
              </div>
              <div className="mt-4 overflow-hidden border-t-2 border-black pt-3">
                <div className="flex items-end justify-center">
                  <CharacterPerson variant="open-gesture" className="h-auto w-full max-w-[15rem] translate-y-[2px]" />
                </div>
                <div className="border-t-2 border-black bg-white px-3 py-1.5 text-center text-xs font-bold">
                  Tim Satukelas Siap Membantu
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <aside className="min-w-0 space-y-5 lg:col-span-4">
              <div className="rounded-[4px] border-2 border-black bg-[#F6BF75] p-6 sm:p-7">
                <p className="text-sm font-bold">01 / Jalur langsung</p>
                <h2 className="mt-2 text-2xl font-bold">Informasi kontak</h2>
                {dataStatus === 'loading' && <div role="status" className="mt-5 flex items-center gap-2 font-semibold"><RefreshCw aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> Memuat informasi kontak...</div>}
                {dataStatus === 'error' && <div role="alert" className="mt-5 border-2 border-black bg-[#F86F64] p-4"><p className="font-semibold">Informasi terbaru gagal dimuat. WhatsApp cadangan tetap dapat digunakan.</p><button type="button" onClick={() => { setDataStatus('loading'); void loadData(); }} className={`mt-3 min-h-11 rounded-[3px] border-2 border-black bg-white px-4 py-2 text-sm font-bold hover:bg-[#FD5392] ${focusClass}`}>Muat ulang</button></div>}
                <div className="mt-6 divide-y-2 divide-black border-y-2 border-black text-sm font-medium">
                  <div className="flex items-start gap-3 py-4"><MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div><strong className="block font-bold">Basis kerja</strong><span>{settings?.city || 'Surabaya, Jawa Timur'}</span></div></div>
                  <div className="flex items-start gap-3 py-4"><Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div><strong className="block font-bold">WhatsApp</strong><a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 ${focusClass}`}>{settings?.whatsapp_display || 'Hubungi melalui WhatsApp'}</a></div></div>
                  {settings?.email && <div className="flex items-start gap-3 py-4"><Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0" /><div className="min-w-0"><strong className="block font-bold">Email</strong><a href={`mailto:${settings.email}`} className={`inline-flex min-h-11 max-w-full items-center break-all underline decoration-2 underline-offset-4 ${focusClass}`}>{settings.email}</a></div></div>}
                </div>
              </div>
              <div className="rounded-[4px] border-2 border-black bg-[#8766AC] p-6 text-white">
                <p className="text-sm font-bold">02 / Pesan cepat</p>
                <h2 className="mt-2 text-2xl font-bold">Lebih nyaman lewat chat?</h2>
                <p className="mt-3 text-sm font-medium leading-6">Pesan awal akan memuat nama sekolah dan layanan yang dipilih.</p>
                <a href={directWaUrl} target="_blank" rel="noopener noreferrer" className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-white px-4 py-3 text-sm font-bold text-black hover:bg-[#FD5392] ${focusClass}`}><MessageSquare aria-hidden="true" className="size-5" /> Buka WhatsApp</a>
              </div>

              <div className="rounded-[4px] border-2 border-black bg-[#F8F6EF] p-5 sm:p-6">
                <span className="border border-black bg-[#00C6AE] px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-black">Tips Panitia</span>
                <h3 className="mt-2 text-xl font-bold">Panduan Isi Brief</h3>
                <p className="mt-1 text-xs text-neutral-600 font-medium">Klik pertanyaan di bawah untuk panduan:</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {briefTips.map((tip, idx) => (
                    <button
                      key={tip.chip}
                      type="button"
                      onClick={() => setActiveTip(idx)}
                      className={`border-2 border-black px-2.5 py-1 text-xs font-bold transition-all ${
                        activeTip === idx
                          ? 'bg-[#FFBD12] text-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5'
                          : 'bg-white hover:bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {tip.chip}
                    </button>
                  ))}
                </div>
                <div className="mt-4 relative border-2 border-black bg-white p-3 text-xs sm:text-sm font-bold leading-relaxed shadow-[3px_3px_0px_0px_#000]">
                  <p>&quot;{briefTips[activeTip].bubble}&quot;</p>
                  <div className="absolute -bottom-2 left-6 size-3 rotate-45 border-b-2 border-r-2 border-black bg-white" />
                </div>
                <div className="mt-3 flex items-end justify-center overflow-hidden">
                  <div className="h-32 w-32">
                    <CharacterPerson variant={briefTips[activeTip].char} className="h-full w-full object-contain translate-y-[2px]" />
                  </div>
                </div>
              </div>
            </aside>

            <div className="min-w-0 lg:col-span-8">
              <div className="rounded-[4px] border-2 border-black bg-white p-5 sm:p-8">
                {submitStatus === 'success' ? (
                  <div role="status" className="py-8">
                    <span className="flex size-14 items-center justify-center rounded-[3px] border-2 border-black bg-[#FD5392]"><Check aria-hidden="true" className="size-7" strokeWidth={3} /></span>
                    <p className="mt-6 text-sm font-bold">Status / Terkirim</p>
                    <h2 className="mt-2 text-3xl font-bold">Permintaan berhasil dicatat.</h2>
                    <p className="mt-3 max-w-xl font-medium leading-7">Tim dapat menindaklanjuti melalui nomor WhatsApp yang Anda masukkan. Anda juga dapat membuka WhatsApp sekarang.</p>
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <a href={directWaUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 py-2.5 text-sm font-bold hover:bg-[#F6BF75] ${focusClass}`}><MessageSquare aria-hidden="true" className="size-5" /> Lanjut ke WhatsApp</a>
                      <button type="button" onClick={() => setSubmitStatus('idle')} className={`inline-flex min-h-11 items-center justify-center rounded-[3px] border-2 border-black bg-white px-5 py-2.5 text-sm font-bold hover:bg-[#F6BF75] ${focusClass}`}>Kirim brief lain</button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" aria-describedby={submitStatus === 'error' ? 'submit-error' : undefined}>
                    <div className="border-b-2 border-black pb-6">
                      <p className="text-sm font-bold">03 / Formulir konsultasi</p>
                      <h2 className="mt-2 text-3xl font-bold">Ceritakan garis besar proyek.</h2>
                      <p className="mt-3 font-medium text-neutral-700">Kolom bertanda bintang wajib diisi.</p>
                    </div>
                    {submitStatus === 'error' && <div id="submit-error" role="alert" className="border-2 border-black bg-[#F86F64] p-4 font-semibold">Formulir belum terkirim. Coba kembali atau lanjutkan melalui WhatsApp.</div>}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                      <label htmlFor="website">Website (jangan diisi)</label>
                      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Nama lengkap *" htmlFor="name"><input id="name" required autoComplete="name" placeholder="Nama Anda" className={controlClass} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></Field>
                      <Field label="Asal sekolah *" htmlFor="school-name"><input id="school-name" required placeholder="Nama sekolah" className={controlClass} value={formData.school_name} onChange={(e) => setFormData({ ...formData, school_name: e.target.value })} /></Field>
                      <Field label="Peran Anda *" htmlFor="role"><select id="role" className={controlClass} value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}><option>Ketua Panitia BTS</option><option>Anggota Panitia BTS</option><option>Pengurus OSIS / MPK</option><option>Guru Pembina / Kesiswaan</option><option>Komite Sekolah / Wali Murid</option><option>Lainnya</option></select></Field>
                      <Field label="Nomor WhatsApp aktif *" htmlFor="whatsapp"><input id="whatsapp" required type="tel" autoComplete="tel" inputMode="tel" placeholder="08xxxxxxxxxx" className={controlClass} value={formData.whatsapp} onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })} /></Field>
                      <Field label="Email" htmlFor="email"><input id="email" type="email" autoComplete="email" placeholder="email@sekolah.sch.id" className={controlClass} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></Field>
                      <Field label="Layanan yang diminati *" htmlFor="service"><select id="service" required className={controlClass} value={formData.service_interest} onChange={(e) => setFormData({ ...formData, service_interest: e.target.value })}>{services.length > 0 ? services.map((service) => <option key={service.id} value={service.slug}>{service.title}</option>) : <option value="buku-tahunan-sekolah-ar">Buku Tahunan Sekolah + AR</option>}</select></Field>
                      <Field label="Estimasi jumlah siswa" htmlFor="graduates"><input id="graduates" type="number" min="1" inputMode="numeric" placeholder="Jumlah peserta" className={controlClass} value={formData.estimated_graduates} onChange={(e) => setFormData({ ...formData, estimated_graduates: e.target.value })} /></Field>
                      <Field label="Kisaran anggaran" htmlFor="budget"><input id="budget" placeholder="Tulis kisaran jika sudah ada" className={controlClass} value={formData.budget_range} onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })} /></Field>
                    </div>
                    <Field label="Catatan atau kebutuhan khusus" htmlFor="notes"><textarea id="notes" rows={5} placeholder="Tema, jadwal, hasil akhir, atau pertanyaan yang ingin dibahas" className={`${controlClass} min-h-32 resize-y py-3`} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} /></Field>
                    <button type="submit" disabled={submitStatus === 'submitting'} className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 py-3 text-sm font-bold hover:bg-[#F6BF75] disabled:cursor-not-allowed disabled:bg-neutral-300 ${focusClass}`}><Send aria-hidden="true" className="size-4" /> {submitStatus === 'submitting' ? 'Mengirim formulir...' : 'Kirim formulir konsultasi'}</button>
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
  return <div className="min-w-0 space-y-2"><label htmlFor={htmlFor} className={labelClass}>{label}</label>{children}</div>;
}
