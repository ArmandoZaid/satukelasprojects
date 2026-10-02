'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getPortfolio, getSiteSettings } from '@/lib/data-service';
import { PortfolioItem, SiteSettings } from '@/types';
import { 
  Sparkles, 
  Play, 
  ArrowRight, 
  MessageSquare,
  Search,
  Filter
} from 'lucide-react';

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    getPortfolio().then(setPortfolio);
    getSiteSettings().then(setSettings);
  }, []);

  const categories = [
    { id: 'all', label: 'Semua Kategori' },
    { id: 'yearbook', label: 'Buku Tahunan (BTS)' },
    { id: 'video-profile', label: 'Video Profile' },
    { id: 'after-movie', label: 'After Movie' },
    { id: 'wisuda', label: 'Wisuda & Pelepasan' },
    { id: 'branding', label: 'Branding & Merch' },
  ];

  const filteredItems = portfolio.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.school_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-amber-500 selection:text-neutral-950 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        {/* Header */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
          <Badge variant="amber" className="mb-4 py-1 px-3">
            Showcase Karya
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-black text-white max-w-4xl mx-auto leading-tight mb-4">
            Galeri Portofolio Satukelas Projects
          </h1>
          <p className="text-neutral-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Kumpulan momen terbaik, buku tahunan interaktif AR, dan karya video sinematik yang telah kami persembahkan untuk berbagai sekolah di Indonesia.
          </p>
        </section>

        {/* Filter & Search Bar */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800">
            {/* Category tabs */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeCategory === cat.id
                      ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20'
                      : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari sekolah atau judul..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </section>

        {/* Portfolio Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 bg-neutral-900/30 rounded-3xl border border-neutral-800">
              <p className="text-neutral-400 text-sm">Tidak ada portofolio yang cocok dengan pencarian atau kategori ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-neutral-900/50 border border-neutral-800/80 overflow-hidden hover:border-neutral-700 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-800">
                    <img
                      src={item.cover_image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Badge AR / Year */}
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
                        Lihat Rincian Proyek
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
