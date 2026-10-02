'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
  getSiteSettings, 
  getServices, 
  getPortfolio, 
  getTestimonials 
} from '@/lib/data-service';
import { PARTNER_SCHOOLS } from '@/lib/data/mock-data';
import { PortfolioItem, ServiceItem, Testimonial, SiteSettings } from '@/types';
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  CheckCircle2, 
  Smartphone, 
  Star,
  ChevronRight,
  MessageSquare
} from 'lucide-react';

export default function HomePage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    getSiteSettings().then(setSettings);
    getServices().then(setServices);
    getPortfolio().then(setPortfolio);
    getTestimonials().then(setTestimonials);
  }, []);

  const waNumber = settings?.whatsapp_number || '6281234567890';
  const waUrl = `https://wa.me/${waNumber}?text=Halo%20Satukelas%20Projects,%20saya%20tertarik%20untuk%20konsultasi%20buku%20tahunan%20/%20video%20dokumentasi%20sekolah.`;

  const filteredPortfolio = activeCategory === 'all'
    ? portfolio.slice(0, 6)
    : portfolio.filter(p => p.category === activeCategory).slice(0, 6);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ==================================================== */}
        {/* HERO SECTION                                         */}
        {/* ==================================================== */}
        <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden border-b border-neutral-800/60">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-orange-600/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-amber-400/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs sm:text-sm font-semibold mb-8 shadow-inner">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Inovasi Yearbook AR Pertama & Terdepan di Jawa Timur</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-5xl mx-auto leading-[1.1] mb-6">
              Abadikan Jejak Masa Sekolah dengan{' '}
              <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 bg-clip-text text-transparent underline decoration-amber-500/30 decoration-wavy decoration-2">
                Sentuhan Sinematik
              </span>{' '}
              & Teknologi AR
            </h1>

            <p className="text-base sm:text-xl text-neutral-400 max-w-3xl mx-auto mb-10 leading-relaxed font-light">
              {settings?.hero_subheadline ||
                'Kami membantu panitia siswa dan pihak sekolah menghidupkan buku tahunan dengan Augmented Reality interaktif, memproduksi Video Profile bergengsi, serta Dokumentasi Wisuda berskala siaran langsung.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-14">
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button variant="default" size="lg" className="w-full gap-2 text-base">
                  <MessageSquare className="w-5 h-5" />
                  Konsultasi & Tanya Biaya
                </Button>
              </a>
              <Link href="/portfolio" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full gap-2 text-base border-neutral-700 hover:border-neutral-500">
                  Lihat Portofolio Kami
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 border-t border-neutral-800/60 text-left">
              <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
                <div className="text-2xl sm:text-3xl font-black text-amber-400">100%</div>
                <div className="text-xs text-neutral-400 mt-1 font-medium">Buku Bergaransi Kualitas Cetak</div>
              </div>
              <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
                <div className="text-2xl sm:text-3xl font-black text-white">AR Ready</div>
                <div className="text-xs text-neutral-400 mt-1 font-medium">Foto Bergerak di Smartphone</div>
              </div>
              <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
                <div className="text-2xl sm:text-3xl font-black text-white">4K Cinema</div>
                <div className="text-xs text-neutral-400 mt-1 font-medium">Peralatan Sinema & Pilot Drone</div>
              </div>
              <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/60">
                <div className="text-2xl sm:text-3xl font-black text-amber-400">Indonesia</div>
                <div className="text-xs text-neutral-400 mt-1 font-medium">Melayani Antarkota & Provinsi</div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* SPOTLIGHT: AUGMENTED REALITY (AR) YEARBOOK           */}
        {/* ==================================================== */}
        <section className="py-20 md:py-28 relative overflow-hidden bg-gradient-to-b from-neutral-950 via-neutral-900/40 to-neutral-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 relative">
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl blur-2xl opacity-20" />
                  
                  <div className="relative rounded-3xl border border-neutral-700/80 bg-neutral-900 overflow-hidden shadow-2xl p-4">
                    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-800">
                      <img
                        src="https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop"
                        alt="Yearbook AR Demo"
                        className="w-full h-full object-cover"
                      />
                      
                      <div className="absolute inset-0 bg-neutral-950/40 flex flex-col items-center justify-center p-6 backdrop-blur-[2px]">
                        <div className="relative p-6 rounded-2xl border-2 border-dashed border-amber-400 bg-neutral-950/80 shadow-2xl text-center max-w-xs animate-pulse">
                          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
                            <Smartphone className="w-6 h-6 text-amber-400" />
                          </div>
                          <p className="text-xs uppercase font-bold tracking-wider text-amber-300">
                            AR Scanning Activated
                          </p>
                          <p className="text-sm font-semibold text-white mt-1">
                            Arahkan HP ke foto di buku, video kenangan langsung memutar!
                          </p>
                          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-neutral-950 text-xs font-bold">
                            <Play className="w-3 h-3 fill-current" /> Play Memory Video
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                      <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" /> Tanpa Harus Download App Berat
                      </span>
                      <span>Teknologi WebAR / Filter</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <Badge variant="amber" className="gap-1.5 py-1 px-3">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Fitur Unggulan Eksklusif
                </Badge>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                  Jangan Biarkan Kenangan Sekolahmu Hanya Diam Membisu di Kertas.
                </h2>

                <p className="text-neutral-400 leading-relaxed text-base sm:text-lg">
                  Dengan fitur <strong className="text-amber-400">Augmented Reality (AR) Satukelas Projects</strong>, 
                  buku tahunan angkatanmu berubah jadi portal waktu. Cukup scan foto kelas, foto wali kelas, 
                  atau lembar pesan kesan menggunakan kamera HP, dan video kenangan suara serta tawa teman-temanmu 
                  akan berputar seketika di atas kertas!
                </p>

                <div className="space-y-3.5 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Video Pesan Wali Kelas & Siswa Bergerak</h4>
                      <p className="text-xs text-neutral-400">Setiap halaman kelas bisa menampung video rekaman asli suara dan keceriaan siswa.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Mudah Digunakan Tanpa Ribet</h4>
                      <p className="text-xs text-neutral-400">Siswa maupun orang tua tinggal mengarahkan kamera HP, otomatis terbuka tanpa instalasi software rumit.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Kualitas Cetak Hardcover Premium Anti Luntur</h4>
                      <p className="text-xs text-neutral-400">Dijahit benang tebal, finishing laminasi mewah, dan tinta tahan puluhan tahun.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="default" size="lg" className="gap-2">
                      <Smartphone className="w-4 h-4" />
                      Minta Sample Buku AR & Demo
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* LAYANAN KAMI (SERVICES GRID)                         */}
        {/* ==================================================== */}
        <section className="py-20 border-t border-neutral-800/60 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
              <Badge variant="outline" className="border-neutral-700 text-neutral-300">
                Solusi Kreatif Sekolah
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                Layanan Produksi Visual Terlengkap
              </h2>
              <p className="text-neutral-400 text-sm sm:text-base">
                Mulai dari penciptaan buku tahunan berkesan, promosi institusi, hingga siaran wisuda yang khidmat, 
                kami siap mendampingi sekolah Anda dari konsep hingga eksekusi final.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <Card key={service.id} className="group relative overflow-hidden flex flex-col justify-between hover:border-amber-500/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300">
                  <div className="space-y-4">
                    <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-neutral-800">
                      <img
                        src={service.image_url}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {service.badge && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="amber" className="bg-neutral-950/80 backdrop-blur-md">
                            {service.badge}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <CardHeader className="p-0">
                      <CardTitle className="text-xl group-hover:text-amber-400 transition-colors">
                        {service.title}
                      </CardTitle>
                      <CardDescription className="text-xs text-amber-500/80 font-medium">
                        {service.tagline}
                      </CardDescription>
                    </CardHeader>

                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed line-clamp-3">
                      {service.description}
                    </p>

                    <div className="pt-2 space-y-2">
                      {service.features.slice(0, 3).map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-neutral-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <CardFooter className="p-0 pt-6 mt-6 border-t border-neutral-800/80 flex items-center justify-between">
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 group-hover:underline"
                    >
                      Pelajari Rincian Paket
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={`https://wa.me/${waNumber}?text=Halo,%20saya%20tertarik%20tanya%20layanan%20${encodeURIComponent(service.title)}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-neutral-400 hover:text-white"
                    >
                      Tanya Tim WA
                    </a>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* PORTOFOLIO SHOWCASE (INTERACTIVE TABS)               */}
        {/* ==================================================== */}
        <section className="py-20 bg-neutral-900/30 border-t border-neutral-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div className="space-y-3">
                <Badge variant="amber">Karya Nyata Kami</Badge>
                <h2 className="text-3xl sm:text-4xl font-black text-white">
                  Portofolio & Rekam Jejak
                </h2>
                <p className="text-neutral-400 text-sm max-w-xl">
                  Intip berbagai karya buku tahunan, produksi film pendek profil sekolah, 
                  dan dokumentasi after movie pensi yang telah kami selesaikan.
                </p>
              </div>

              {/* Category Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'yearbook', label: 'Buku Tahunan' },
                  { id: 'video-profile', label: 'Video Profile' },
                  { id: 'after-movie', label: 'After Movie' },
                  { id: 'wisuda', label: 'Wisuda' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      activeCategory === cat.id
                        ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20'
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Portfolio Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPortfolio.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-neutral-900/60 border border-neutral-800/80 overflow-hidden hover:border-neutral-700 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-800">
                    <img
                      src={item.cover_image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {item.has_ar && (
                        <Badge variant="amber" className="bg-neutral-950/80 backdrop-blur-md">
                          <Sparkles className="w-3 h-3 mr-1" /> Fitur AR
                        </Badge>
                      )}
                      <Badge variant="secondary" className="bg-neutral-950/80 backdrop-blur-md">
                        {item.year}
                      </Badge>
                    </div>

                    {item.video_url && (
                      <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-amber-400 text-neutral-950 flex items-center justify-center shadow-lg">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        {item.school_name}
                      </span>
                      <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors mt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-neutral-400 mt-2 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-neutral-800 flex items-center justify-between">
                      <Link
                        href={`/portfolio/${item.slug}`}
                        className="text-xs font-bold text-white group-hover:text-amber-400 flex items-center gap-1 transition-colors"
                      >
                        Lihat Proyek
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest">
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-12">
              <Link href="/portfolio">
                <Button variant="outline" size="lg" className="border-neutral-700 hover:border-neutral-500">
                  Jelajahi Seluruh Portofolio
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* ALUR KERJA (HOW WE WORK)                             */}
        {/* ==================================================== */}
        <section className="py-20 border-t border-neutral-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
              <Badge variant="outline">Transparan & Terstruktur</Badge>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                Bagaimana Kami Bekerja Bersama Anda
              </h2>
              <p className="text-neutral-400 text-sm sm:text-base">
                Kami memahami kepanitiaan sekolah punya jadwal padat. Satukelas Projects 
                merancang alur yang jelas agar panitia, guru, dan siswa merasa tenang dari awal sampai buku jadi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Temu Konsep & Moodboard',
                  desc: 'Brainstorming tema buku atau video, menentukan palet warna, lokasi sesi foto, dan pembagian timeline panitia.',
                },
                {
                  step: '02',
                  title: 'Sesi Foto & Syuting Seru',
                  desc: 'Eksekusi photoshoot kelas, foto individu, dan syuting video dengan arahan fotografer ramah dan kreatif.',
                },
                {
                  step: '03',
                  title: 'Editing & Integrasi AR',
                  desc: 'Proses layout desain majalah, color grading, proofing cetak bersama panitia, serta penanaman barcode video AR.',
                },
                {
                  step: '04',
                  title: 'Cetak Mewah & Distribusi',
                  desc: 'Pencetakan berstandar pabrik, quality control per buku, packing box eksklusif, dan pengiriman aman ke sekolah.',
                },
              ].map((step, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-neutral-900/50 border border-neutral-800 relative group hover:border-amber-500/40 transition-all"
                >
                  <div className="text-4xl font-black text-amber-500/30 group-hover:text-amber-400/60 transition-colors font-mono mb-4">
                    {step.step}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* LOGO SEKOLAH MITRA & TESTIMONIALS                    */}
        {/* ==================================================== */}
        <section className="py-20 bg-neutral-900/20 border-t border-neutral-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <p className="text-xs uppercase font-bold tracking-widest text-neutral-400 mb-6">
                Dipercaya oleh Siswa, OSIS, & Lembaga Sekolah di Jawa Timur & Indonesia
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 opacity-80">
                {PARTNER_SCHOOLS.map((school, i) => (
                  <div
                    key={i}
                    className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs sm:text-sm font-semibold text-neutral-300"
                  >
                    {school}
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between relative"
                >
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-4">
                      {[...Array(t.rating)].map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-neutral-300 italic leading-relaxed">
                      "{t.quote}"
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-6 mt-6 border-t border-neutral-800">
                    <img
                      src={t.avatar}
                      alt={t.author}
                      className="w-10 h-10 rounded-full object-cover border border-amber-500/40"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white">{t.author}</h4>
                      <p className="text-[11px] text-amber-400/90">{t.role}</p>
                      <p className="text-[10px] text-neutral-500">{t.school}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* CALL TO ACTION (CTA)                                 */}
        {/* ==================================================== */}
        <section className="py-20 md:py-28 relative overflow-hidden border-t border-neutral-800/80">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 pointer-events-none" />
          
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
            <Badge variant="amber" className="px-3.5 py-1 text-xs">
              Mulai Rencanakan Buku Angkatanmu
            </Badge>

            <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight">
              Ingin Buku Tahunan Sekolahmu Lebih Keren & Punya Fitur AR?
            </h2>

            <p className="text-sm sm:text-base text-neutral-300 max-w-2xl mx-auto leading-relaxed">
              Jadwalkan presentasi gratis dari tim Satukelas Projects ke sekolahmu atau 
              dapatkan katalog paket lengkap beserta sample fisik buku tahunan kami.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button variant="default" size="lg" className="w-full gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Chat WhatsApp Sekarang
                </Button>
              </a>
              <Link href="/contact" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full">
                  Kirim Form Permintaan Penawaran
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

