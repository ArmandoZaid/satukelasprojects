'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getSiteSettings, getServices, submitLead } from '@/lib/data-service';
import { SiteSettings, ServiceItem } from '@/types';
import { 
  MapPin, 
  Phone, 
  Mail, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  Sparkles,
  Clock
} from 'lucide-react';
import { InstagramIcon } from '@/components/ui/icons';

export default function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    school_name: '',
    role: 'Ketua Panitia BTS',
    whatsapp: '',
    email: '',
    service_interest: 'buku-tahunan-sekolah-ar',
    estimated_graduates: '',
    budget_range: '',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSiteSettings().then(setSettings);
    getServices().then(setServices);
  }, []);

  const waNumber = settings?.whatsapp_number || '6281234567890';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await submitLead({
        name: formData.name,
        school_name: formData.school_name,
        role: formData.role,
        whatsapp: formData.whatsapp,
        email: formData.email,
        service_interest: formData.service_interest,
        estimated_graduates: formData.estimated_graduates ? parseInt(formData.estimated_graduates) : undefined,
        budget_range: formData.budget_range,
        notes: formData.notes,
      });

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('Gagal mengirim data. Silakan hubungi langsung via WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  const directWaText = `Halo Satukelas Projects, saya ${formData.name || 'Calon Klien'} dari ${formData.school_name || 'Sekolah'} ingin konsultasi mengenai ${formData.service_interest}.`;
  const directWaUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(directWaText)}`;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        {/* Header */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
          <Badge variant="amber" className="mb-4 py-1 px-3">
            Konsultasi & Penawaran
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-black text-white max-w-4xl mx-auto leading-tight mb-4">
            Mulai Cerita Baru Bersama Satukelas Projects
          </h1>
          <p className="text-neutral-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Punya ide tema buku tahunan atau butuh tim video dokumentasi profesional? Isi form di bawah atau chat WhatsApp tim kami secara langsung.
          </p>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Info Column */}
            <div className="lg:col-span-5 space-y-8">
              <div className="p-8 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-6">
                <h3 className="text-xl font-bold text-white">Informasi Kantor & Kontak</h3>
                
                <div className="space-y-4 text-sm text-neutral-300">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white">Workshop & Studio</strong>
                      <span>{settings?.address || 'Jl. Ahmad Yani No. 88, Wonokromo'}, {settings?.city || 'Surabaya, Jawa Timur'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white">Official WhatsApp / Call</strong>
                      <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">
                        {settings?.whatsapp_display || '+62 812-3456-7890'}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white">Email Resmi</strong>
                      <span>{settings?.email || 'satukelasprojects@gmail.com'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-white">Jam Operasional Tim</strong>
                      <span>Senin - Sabtu: 09.00 - 18.00 WIB (Respon Cepat)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-800">
                  <span className="text-xs uppercase font-bold tracking-wider text-neutral-400 block mb-3">
                    Ikuti Kami di Sosial Media
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={settings?.instagram_url || 'https://instagram.com/satukelasprojects'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-neutral-800 text-xs font-semibold hover:bg-neutral-700 flex items-center gap-1.5"
                    >
                      <InstagramIcon className="w-3.5 h-3.5 text-amber-400" />
                      Instagram
                    </a>
                    <a
                      href={settings?.tiktok_url || 'https://tiktok.com/@satukelasprojects'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-neutral-800 text-xs font-semibold hover:bg-neutral-700"
                    >
                      TikTok
                    </a>
                    <a
                      href={settings?.threads_url || 'https://threads.net/@satukelasprojects'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-neutral-800 text-xs font-semibold hover:bg-neutral-700"
                    >
                      Threads
                    </a>
                  </div>
                </div>
              </div>

              {/* Direct Quick WhatsApp Box */}
              <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">Butuh Respon Cepat?</h4>
                  <p className="text-xs text-neutral-400">Langsung konsultasi dengan tim representatif kami.</p>
                </div>
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="default" size="sm" className="gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    Chat WA
                  </Button>
                </a>
              </div>
            </div>

            {/* Form Column */}
            <div className="lg:col-span-7">
              <Card className="border-neutral-800 bg-neutral-900/60 p-6 sm:p-8">
                {submitted ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Permintaan Terkirim!</h3>
                    <p className="text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                      Terima kasih! Data sekolah Anda telah tersimpan di sistem kami. Tim Satukelas Projects akan segera menghubungi via WhatsApp.
                    </p>
                    <div className="pt-4">
                      <a href={directWaUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="default" className="gap-2">
                          <MessageSquare className="w-4 h-4" />
                          Lanjutkan Chat ke WhatsApp Sekarang
                        </Button>
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <CardHeader className="p-0 mb-4">
                      <CardTitle className="text-xl">Formulir Konsultasi Proyek</CardTitle>
                      <p className="text-xs text-neutral-400">
                        Isi form ringkas ini untuk membantu kami menyiapkan estimasi proposal dan contoh sample buku tahunan yang sesuai.
                      </p>
                    </CardHeader>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-neutral-300">Nama Lengkap *</label>
                        <Input
                          required
                          placeholder="contoh: Kevin Chandra"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-neutral-300">Asal Sekolah *</label>
                        <Input
                          required
                          placeholder="contoh: SMA Negeri 5 Surabaya"
                          value={formData.school_name}
                          onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-neutral-300">Peran Anda *</label>
                        <select
                          className="flex h-11 w-full rounded-xl border border-neutral-800 bg-neutral-900/80 px-4 py-2 text-sm text-neutral-100 focus-visible:border-amber-500 focus-visible:outline-none"
                          value={formData.role}
                          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        >
                          <option value="Ketua Panitia BTS">Ketua Panitia BTS</option>
                          <option value="Anggota Panitia BTS">Anggota Panitia BTS</option>
                          <option value="Pengurus OSIS / MPK">Pengurus OSIS / MPK</option>
                          <option value="Guru Pembina / Kesiswaan">Guru Pembina / Kesiswaan</option>
                          <option value="Komite Sekolah / Wali Murid">Komite Sekolah / Wali Murid</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-neutral-300">Nomor WhatsApp Aktif *</label>
                        <Input
                          required
                          type="tel"
                          placeholder="contoh: 081234567890"
                          value={formData.whatsapp}
                          onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-neutral-300">Layanan yang Diminati *</label>
                        <select
                          className="flex h-11 w-full rounded-xl border border-neutral-800 bg-neutral-900/80 px-4 py-2 text-sm text-neutral-100 focus-visible:border-amber-500 focus-visible:outline-none"
                          value={formData.service_interest}
                          onChange={(e) => setFormData({ ...formData, service_interest: e.target.value })}
                        >
                          <option value="buku-tahunan-sekolah-ar">Buku Tahunan Sekolah (BTS) + AR</option>
                          <option value="video-profile-sekolah">Video Profile Sekolah (PPDB & Akreditasi)</option>
                          <option value="after-movie-event-sekolah">After Movie & Dokumentasi Pensi</option>
                          <option value="wisuda-livestreaming">Dokumentasi Wisuda & Live Streaming</option>
                          <option value="school-branding-merchandise">School Branding & Merchandise</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-neutral-300">Estimasi Jumlah Siswa / Angkatan</label>
                        <Input
                          type="number"
                          placeholder="contoh: 300"
                          value={formData.estimated_graduates}
                          onChange={(e) => setFormData({ ...formData, estimated_graduates: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-neutral-300">Catatan atau Ide Tambahan</label>
                      <Textarea
                        placeholder="Ceritakan rencana tema, waktu pelaksanaan, atau pertanyaan khusus Anda..."
                        rows={3}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      />
                    </div>

                    <Button type="submit" disabled={loading} variant="default" className="w-full gap-2">
                      <Send className="w-4 h-4" />
                      {loading ? 'Mengirim Data...' : 'Kirim Formulir Konsultasi'}
                    </Button>
                  </form>
                )}
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
