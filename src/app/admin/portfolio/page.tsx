'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { 
  getPortfolio, 
  addPortfolioItem, 
  updatePortfolioItem, 
  deletePortfolioItem 
} from '@/lib/data-service';
import { PortfolioItem, CategoryType } from '@/types';
import { 
  Plus, 
  Search, 
  Sparkles, 
  Trash2, 
  Edit3, 
  Eye, 
  ExternalLink, 
  Check, 
  X,
  Play
} from 'lucide-react';

export default function AdminPortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    school_name: '',
    category: 'yearbook' as CategoryType,
    year: new Date().getFullYear(),
    description: '',
    cover_image: '',
    video_url: '',
    has_ar: true,
    featured: false,
    client_feedback: '',
  });

  const loadItems = () => {
    getPortfolio().then(setItems);
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      slug: '',
      school_name: '',
      category: 'yearbook',
      year: new Date().getFullYear(),
      description: '',
      cover_image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop',
      video_url: '',
      has_ar: true,
      featured: false,
      client_feedback: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: PortfolioItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      slug: item.slug,
      school_name: item.school_name,
      category: item.category,
      year: item.year,
      description: item.description,
      cover_image: item.cover_image,
      video_url: item.video_url || '',
      has_ar: item.has_ar,
      featured: item.featured,
      client_feedback: item.client_feedback || '',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const generatedSlug = formData.slug.trim() 
      ? formData.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
      : formData.title.toLowerCase().replace(/[^a-z0-9-]/g, '-');

    if (editingItem) {
      await updatePortfolioItem(editingItem.id, {
        ...formData,
        slug: generatedSlug,
      });
    } else {
      await addPortfolioItem({
        ...formData,
        slug: generatedSlug,
        gallery_images: [formData.cover_image],
      });
    }

    setIsModalOpen(false);
    loadItems();
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Yakin ingin menghapus portofolio "${title}"?`)) {
      await deletePortfolioItem(id);
      loadItems();
    }
  };

  const filteredItems = items.filter(item => {
    const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesSearch = 
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.school_name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Manajemen Portofolio Proyek
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Tambah, perbarui konsep buku tahunan, status AR, dan video showreel sekolah.
          </p>
        </div>

        <Button onClick={openAddModal} variant="default" className="gap-2 text-xs">
          <Plus className="w-4 h-4" />
          Tambah Portofolio Baru
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800">
        <div className="flex flex-wrap gap-2">
          {['all', 'yearbook', 'video-profile', 'after-movie', 'wisuda', 'branding'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                categoryFilter === cat
                  ? 'bg-amber-400 text-neutral-950'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'Semua' : cat.replace('-', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari judul / sekolah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Items Table */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-900/80 text-neutral-400 uppercase font-semibold border-b border-neutral-800">
              <tr>
                <th className="p-4">Cover & Judul</th>
                <th className="p-4">Sekolah</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Fitur AR</th>
                <th className="p-4">Tahun</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80 text-neutral-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    Belum ada portofolio yang cocok.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-900/60 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.cover_image}
                          alt={item.title}
                          className="w-12 h-9 object-cover rounded-lg bg-neutral-800 border border-neutral-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-white block truncate max-w-[200px]">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-mono">
                            /{item.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-neutral-300">
                      {item.school_name}
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="capitalize text-[10px]">
                        {item.category.replace('-', ' ')}
                      </Badge>
                    </td>
                    <td className="p-4">
                      {item.has_ar ? (
                        <Badge variant="amber" className="text-[10px] gap-1">
                          <Sparkles className="w-3 h-3" /> AR Aktif
                        </Badge>
                      ) : (
                        <span className="text-neutral-500">—</span>
                      )}
                    </td>
                    <td className="p-4 font-mono">{item.year}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/portfolio/${item.slug}`} target="_blank">
                          <button className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800">
                            <Eye className="w-4 h-4" />
                          </button>
                        </Link>
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg text-amber-400 hover:bg-neutral-800"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-neutral-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h3 className="text-lg font-bold text-white">
                {editingItem ? 'Edit Portofolio Proyek' : 'Tambah Portofolio Proyek Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Judul Karya / Proyek *</label>
                <Input
                  required
                  placeholder="contoh: Yearbook 'Nostalgia Rekah' SMAN 5"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Nama Sekolah *</label>
                  <Input
                    required
                    placeholder="contoh: SMA Negeri 5 Surabaya"
                    value={formData.school_name}
                    onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Kategori *</label>
                  <select
                    className="flex h-11 w-full rounded-xl border border-neutral-800 bg-neutral-900/80 px-4 py-2 text-xs text-neutral-100 focus-visible:border-amber-500 focus-visible:outline-none"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as CategoryType })}
                  >
                    <option value="yearbook">Buku Tahunan (Yearbook)</option>
                    <option value="video-profile">Video Profile Sekolah</option>
                    <option value="after-movie">After Movie & Pensi</option>
                    <option value="wisuda">Dokumentasi Wisuda</option>
                    <option value="branding">School Branding & Merch</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">Tahun Produksi</label>
                  <Input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 2025 })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-neutral-300">URL Video Showreel (YouTube/Vimeo)</label>
                  <Input
                    placeholder="https://youtube.com/watch?v=..."
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">URL Gambar Cover (Foto Utama) *</label>
                <Input
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={formData.cover_image}
                  onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-300">Deskripsi Konsep Karya</label>
                <Textarea
                  rows={3}
                  placeholder="Ceritakan tema, keunikan layout, atau sesi photoshoot..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-neutral-200">
                  <input
                    type="checkbox"
                    checked={formData.has_ar}
                    onChange={(e) => setFormData({ ...formData, has_ar: e.target.checked })}
                    className="w-4 h-4 accent-amber-400 rounded"
                  />
                  <span>Memiliki Fitur Augmented Reality (AR)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-neutral-200">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 accent-amber-400 rounded"
                  />
                  <span>Tampilkan di Beranda (Featured)</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-800">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" variant="default" size="sm">
                  Simpan Portofolio
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
