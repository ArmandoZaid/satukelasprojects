'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
  X,
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { AdminGalleryUploader } from '@/components/admin/AdminGalleryUploader';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';

export default function AdminPortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const { success, error } = useAdminFeedback();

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
    gallery_images: [] as string[],
    video_url: '',
    has_ar: true,
    featured: false,
    client_feedback: '',
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
    seo_canonical_url: '',
    seo_image: '',
    seo_no_index: false,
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
      gallery_images: ['https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format&fit=crop'],
      video_url: '',
      has_ar: true,
      featured: false,
      client_feedback: '',
      seo_title: '',
      seo_description: '',
      seo_keywords: '',
      seo_canonical_url: '',
      seo_image: '',
      seo_no_index: false,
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
      gallery_images: item.gallery_images && item.gallery_images.length > 0 
        ? [...item.gallery_images] 
        : [item.cover_image],
      video_url: item.video_url || '',
      has_ar: item.has_ar,
      featured: item.featured,
      client_feedback: item.client_feedback || '',
      seo_title: item.seo_title || '',
      seo_description: item.seo_description || '',
      seo_keywords: item.seo_keywords || '',
      seo_canonical_url: item.seo_canonical_url || '',
      seo_image: item.seo_image || '',
      seo_no_index: Boolean(item.seo_no_index),
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.cover_image.trim()) {
      error({
        title: 'Foto sampul wajib diisi',
        message: 'Silakan masukkan URL atau unggah file gambar sampul portofolio.',
      });
      return;
    }

    const generatedSlug = formData.slug.trim()
      ? formData.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
      : formData.title.toLowerCase().replace(/[^a-z0-9-]/g, '-');

    try {
      const isEditing = Boolean(editingItem);
      const galleryImages = formData.gallery_images && formData.gallery_images.length > 0
        ? formData.gallery_images
        : [formData.cover_image];

      const saved = editingItem
        ? await updatePortfolioItem(editingItem.id, {
            ...formData,
            slug: generatedSlug,
            gallery_images: galleryImages,
          })
        : Boolean(await addPortfolioItem({
            ...formData,
            slug: generatedSlug,
            gallery_images: galleryImages,
          }));
      if (!saved) throw new Error('Portofolio gagal disimpan.');

      setIsModalOpen(false);
      await loadItems();
      success({
        title: isEditing ? 'Portofolio diperbarui' : 'Portofolio ditambahkan',
        message: `Perubahan untuk "${formData.title}" sudah tersimpan.`,
      });
    } catch {
      error({
        title: 'Portofolio gagal disimpan',
        message: 'Periksa koneksi database lalu coba lagi.',
      });
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Yakin ingin menghapus portofolio "${title}"?`)) return;

    try {
      const deleted = await deletePortfolioItem(id);
      if (!deleted) throw new Error('Portofolio gagal dihapus.');
      await loadItems();
      success({
        title: 'Portofolio dihapus',
        message: `"${title}" sudah dihapus dari daftar.`,
      });
    } catch {
      error({
        title: 'Portofolio gagal dihapus',
        message: 'Periksa koneksi database lalu coba lagi.',
      });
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
          <div className="inline-block border border-black bg-[#FFBD12] px-2 py-0.5 text-xs font-black uppercase tracking-wider text-black">
            Galeri & Arsip
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black text-black">
            Manajemen Portofolio Proyek
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-medium mt-1">
            Tambah, perbarui konsep buku tahunan, status AR, dan video showreel sekolah.
          </p>
        </div>

        <Button
          onClick={openAddModal}
          className="h-10 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
        >
          <Plus className="size-4" />
          Tambah Portofolio Baru
        </Button>
      </div>

      {/* Illustrated Photo Curator Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_15rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#4150B1] text-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
              Standar Kurasi Visual
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Utamakan Foto Fisik dan Bukti Karya Nyata
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Sesuai pedoman portofolio Satukelas, etalase karya publik harus dipimpin oleh foto buku cetak fisik asli, tata letak editorial nyata, dan video profil sekolah. Pastikan foto cover memiliki resolusi tajam.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="photographer" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-600 mt-1">
              Tim Fotografi Satukelas
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-[4px] bg-white border-2 border-black shadow-[3px_3px_0px_0px_#000]">
        <div className="flex flex-wrap gap-2">
          {['all', 'yearbook', 'video-profile', 'after-movie', 'wisuda', 'branding'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-[3px] text-xs font-bold capitalize border-2 border-black transition-all ${
                categoryFilter === cat
                  ? 'bg-[#FD5392] text-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5'
                  : 'bg-white text-neutral-800 hover:bg-[#F8F6EF]'
              }`}
            >
              {cat === 'all' ? 'Semua' : cat.replace('-', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="size-4 text-black absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari judul / sekolah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-[3px] bg-white border-2 border-black text-xs font-medium text-black placeholder:text-neutral-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Items Table */}
      <div className="rounded-[4px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F6EF] text-black uppercase font-black border-b-2 border-black">
              <tr>
                <th className="p-4">Cover & Judul</th>
                <th className="p-4">Sekolah</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Fitur AR</th>
                <th className="p-4">Tahun</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black text-black">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500 font-bold">
                    Belum ada portofolio yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8F6EF]/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.cover_image}
                          alt={item.title}
                          className="w-14 h-10 object-cover rounded-[3px] bg-neutral-200 border-2 border-black shrink-0 shadow-[2px_2px_0px_0px_#000]"
                        />
                        <div className="min-w-0">
                          <span className="font-extrabold text-black block truncate max-w-[200px]">
                            {item.title}
                          </span>
                          <span className="text-[10px] text-neutral-600 font-mono font-bold">
                            /{item.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-black">
                      {item.school_name}
                    </td>
                    <td className="p-4">
                      <span className="border border-black bg-white px-2 py-0.5 text-[10px] font-bold uppercase">
                        {item.category.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.has_ar ? (
                        <span className="inline-flex items-center gap-1 border border-black bg-[#4150B1] text-white px-2 py-0.5 text-[10px] font-bold">
                          <Sparkles className="size-3" /> AR Aktif
                        </span>
                      ) : (
                        <span className="text-neutral-400 font-bold">-</span>
                      )}
                    </td>
                    <td className="p-4 font-mono font-bold">{item.year}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/portfolio/${item.slug}`} target="_blank">
                          <button className="p-1.5 rounded-[3px] border-2 border-black bg-white hover:bg-neutral-100 text-black shadow-[2px_2px_0px_0px_#000]" title="Lihat Publik">
                            <Eye className="size-4" />
                          </button>
                        </Link>
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-[3px] border-2 border-black bg-[#FFBD12] hover:bg-amber-300 text-black shadow-[2px_2px_0px_0px_#000]"
                          title="Edit Portofolio"
                        >
                          <Edit3 className="size-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="p-1.5 rounded-[3px] border-2 border-black bg-[#F86F64] hover:bg-red-400 text-black shadow-[2px_2px_0px_0px_#000]"
                          title="Hapus Portofolio"
                        >
                          <Trash2 className="size-4" />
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
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-[4px] shadow-[6px_6px_0px_0px_#000] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <h3 className="text-xl font-black text-black">
                {editingItem ? 'Edit Portofolio Proyek' : 'Tambah Portofolio Proyek Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-black hover:bg-neutral-100 p-1 border-2 border-black rounded-[3px]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs font-medium text-black">
              <div className="space-y-1.5">
                <label className="font-bold text-black">Judul Karya / Proyek *</label>
                <Input
                  required
                  placeholder="contoh: Yearbook 'Nostalgia Rekah' SMAN 5"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-black">Nama Sekolah *</label>
                  <Input
                    required
                    placeholder="contoh: SMA Negeri 5 Surabaya"
                    value={formData.school_name}
                    onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-black">Kategori *</label>
                  <select
                    className="flex h-11 w-full rounded-[3px] border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black focus:outline-none"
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
                  <label className="font-bold text-black">Tahun Produksi</label>
                  <Input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 2025 })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-black">URL Video Showreel (YouTube/Vimeo)</label>
                  <Input
                    placeholder="https://youtube.com/watch?v=..."
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    className="border-2 border-black bg-white text-xs"
                  />
                </div>
              </div>

              <AdminImageInput
                id="portfolio-cover"
                label="Gambar Cover (Foto Utama) *"
                required
                placeholder="https://images.unsplash.com/..."
                value={formData.cover_image}
                onChange={(url) => setFormData({ ...formData, cover_image: url })}
                helpText="Unggah file foto karya (maks 3 MB) atau masukkan URL gambar."
                aspectRatio="video"
              />

              <AdminGalleryUploader
                label="Galeri Foto Karya & Dokumentasi"
                images={formData.gallery_images}
                onChange={(imgs) => setFormData({ ...formData, gallery_images: imgs })}
                helpText="Unggah atau masukkan URL foto-foto isi buku, layout, dan behind the scenes (maks 3 MB per foto)."
              />

              <div className="space-y-1.5">
                <label className="font-bold text-black">Deskripsi Konsep Karya</label>
                <Textarea
                  rows={3}
                  placeholder="Ceritakan tema, keunikan layout, atau sesi photoshoot..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-black flex items-center justify-between">
                  <span>Kesan & Ulasan Panitia Sekolah (Opsional)</span>
                  <span className="text-[10px] text-neutral-500 font-normal">Ditampilkan sebagai ulasan klien di detail portofolio</span>
                </label>
                <Textarea
                  rows={2}
                  placeholder="contoh: 'Hasil cetak buku tebal dan warna sangat tajam. Fitur AR-nya bikin siswa dan ortu terpukau!' — Ketua Panitia"
                  value={formData.client_feedback}
                  onChange={(e) => setFormData({ ...formData, client_feedback: e.target.value })}
                  className="border-2 border-black bg-white text-xs"
                />
              </div>

              <SeoFieldsEditor
                value={formData}
                onChange={setFormData}
                fallbackTitle={formData.title || 'Judul portofolio'}
                fallbackDescription={formData.description || 'Deskripsi proyek'}
                fallbackImage={formData.cover_image}
              />

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-black">
                  <input
                    type="checkbox"
                    checked={formData.has_ar}
                    onChange={(e) => setFormData({ ...formData, has_ar: e.target.checked })}
                    className="size-4 accent-[#4150B1] rounded-[2px]"
                  />
                  <span>Memiliki Fitur Augmented Reality (AR)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-black">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="size-4 accent-[#FD5392] rounded-[2px]"
                  />
                  <span>Tampilkan di Beranda (Featured)</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t-2 border-black">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)} className="border-2 border-black font-bold">
                  Batal
                </Button>
                <Button type="submit" size="sm" className="border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black shadow-[2px_2px_0px_0px_#000]">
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
