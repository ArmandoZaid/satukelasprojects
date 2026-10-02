'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSiteSettings } from '@/lib/data-service';
import { SiteSettings } from '@/types';
import { 
  Camera, 
  Sparkles, 
  MapPin, 
  Target, 
  Eye, 
  Heart, 
  ShieldCheck, 
  MessageSquare,
  Users,
  CheckCircle2
} from 'lucide-react';

export default function AboutPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  const waNumber = settings?.whatsapp_number || '6281234567890';
  const waUrl = `https://wa.me/${waNumber}?text=Halo%20Satukelas%20Projects,%20saya%20ingin%20tahu%20lebih%20banyak%20tentang%20layanan%20kalian.`;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        {/* Header */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
          <Badge variant="amber" className="mb-4 py-1 px-3">
            Mengenal Satukelas Projects
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-black text-white max-w-4xl mx-auto leading-tight mb-6">
            Mendedikasikan Kreativitas untuk{' '}
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Menghidupkan Sejarah
            </span>{' '}
            Masa Muda
          </h1>
          <p className="text-neutral-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Berdiri sejak 2024 di Kota Pahlawan, Surabaya. Kami percaya bahwa masa-masa sekolah adalah babak paling berharga dalam hidup setiap insan.
          </p>
        </section>

        {/* Story Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl aspect-[4/3]">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop"
                  alt="Satukelas Creative Team"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-neutral-950/80 backdrop-blur-md border border-neutral-800 text-xs">
                  <span className="text-amber-400 font-bold block mb-0.5">Surabaya, Est. 2024</span>
                  <span className="text-neutral-300">Tim kreatif muda, fotografer, videografer sinema, & tim teknologi AR.</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-2xl sm:text-4xl font-black text-white">
                Bukan Sekadar Cetak Buku, Tapi Menjaga Kenangan Tetap Bernyawa
              </h2>
              <p className="text-neutral-300 leading-relaxed text-sm sm:text-base">
                Seringkali buku tahunan hanya dibuka seminggu setelah kelulusan, lalu berakhir tersimpan di lemari berdebu. 
                <strong> Satukelas Projects</strong> lahir untuk mematahkan tradisi membosankan tersebut.
              </p>
              <p className="text-neutral-400 leading-relaxed text-sm sm:text-base">
                Dengan mengintegrasikan <strong>Augmented Reality (AR)</strong> dan pendekatan sinematografi film pendek, 
                kami menyulap buku kenangan dan video wisuda menjadi karya seni interaktif yang akan selalu relevan dan mengharukan bahkan 10 hingga 20 tahun mendatang.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-800">
                <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
                  <span className="text-2xl font-black text-amber-400">100%</span>
                  <p className="text-xs text-neutral-400 mt-1">Desain Custom Sesuai Karakter Sekolah</p>
                </div>
                <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
                  <span className="text-2xl font-black text-white">All-in-One</span>
                  <p className="text-xs text-neutral-400 mt-1">Foto, Desain, Cetak, AR, Video, hingga Wisuda</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-neutral-900/40 border border-neutral-800 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white">Visi Kami</h3>
              <p className="text-neutral-400 leading-relaxed text-sm sm:text-base">
                Menjadi partner produksi kreatif dan teknologi kenangan sekolah nomor satu di Indonesia yang menggabungkan estetika desain berkelas tinggi dengan teknologi digital masa depan.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-neutral-900/40 border border-neutral-800 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white">Misi Kami</h3>
              <ul className="space-y-2 text-sm text-neutral-400">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Memberikan pengalaman photoshoot yang menyenangkan dan bebas canggung bagi seluruh siswa.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Mengembangkan teknologi AR yang mudah diakses tanpa harus menginstal aplikasi rumit.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>Menjaga standar kualitas bahan cetak hardcover dan keawetan warna jangka panjang.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* CTA section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-12 border-t border-neutral-800">
          <h2 className="text-3xl font-black text-white mb-4">Ingin Kenal Lebih Dekat atau Mau Bertemu Langsung?</h2>
          <p className="text-neutral-400 mb-8 max-w-xl mx-auto text-sm">
            Tim Satukelas Projects siap datang ke sekolah Anda di area Surabaya, Sidoarjo, Gresik, maupun kota lainnya untuk membawa sample fisik buku dan presentasi konsep.
          </p>
          <a href={waUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="default" size="lg" className="gap-2">
              <MessageSquare className="w-5 h-5" />
              Hubungi Kami via WhatsApp
            </Button>
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}
