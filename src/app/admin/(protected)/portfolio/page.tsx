'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  getAdminPortfolio,
  addPortfolioItem, 
  updatePortfolioItem, 
  deletePortfolioItem,
  setPortfolioItemHidden,
  getPortfolioCategories,
  addPortfolioCategory,
  deletePortfolioCategory,
  type PortfolioMutationResult,
} from '@/lib/data-service';
import { mergePortfolioCategories } from '@/lib/portfolio-category-merge';
import { buildPortfolioPatch } from '@/lib/portfolio-edit';
import { PortfolioItem, CategoryType, PortfolioCategory } from '@/types';
import { INITIAL_PORTFOLIO_CATEGORIES } from '@/lib/data/mock-data';
import {
  Plus,
  Search,
  Sparkles,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  RotateCcw,
  X,
  Tags,
} from 'lucide-react';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { SeoFieldsEditor } from '@/components/admin/SeoFieldsEditor';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { AdminGalleryUploader } from '@/components/admin/AdminGalleryUploader';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';

export default function AdminPortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [categories, setCategories] = useState<PortfolioCategory[]>(INITIAL_PORTFOLIO_CATEGORIES);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const { success, error } = useAdminFeedback();
  const [loadError, setLoadError] = useState<string | null>(null);
  // Baris yang sedang punya permintaan berjalan (sembunyikan/tampilkan, edit, hapus).
  // Ref mencegah klik ganda sebelum state ter-render; state dipakai untuk men-disable tombol.
  const pendingRef = useRef(new Set<string>());
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  // Category Manager State
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('');
  const [isAddingInlineCategory, setIsAddingInlineCategory] = useState(false);
  const [inlineCategoryLabel, setInlineCategoryLabel] = useState('');
  const [isSubmittingCategory, setIsSubmittingCategory] = useState(false);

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

  const LOAD_ERROR = 'Daftar portofolio gagal dimuat. Periksa sesi admin dan koneksi database, lalu muat ulang.';

  // Daftar admin memuat juga portofolio tersembunyi (lewat API admin server).
  const loadItems = async () => {
    try {
      setItems(await getAdminPortfolio());
      setLoadError(null);
    } catch {
      setLoadError(LOAD_ERROR);
    }
  };

  const beginRow = (id: string): boolean => {
    if (pendingRef.current.has(id)) return false;
    pendingRef.current.add(id);
    setPendingIds(new Set(pendingRef.current));
    return true;
  };

  const endRow = (id: string) => {
    pendingRef.current.delete(id);
    setPendingIds(new Set(pendingRef.current));
  };

  /** Notifikasi hasil mutasi: kegagalan revalidasi halaman publik tidak disamarkan sebagai sukses. */
  const notifyMutation = (result: Extract<PortfolioMutationResult, { ok: true }>, title: string, message: string) => {
    if (result.revalidationFailed) {
      error({
        title: `${title}, tetapi halaman publik belum diperbarui`,
        message: `${message} ${result.warning ?? ''}`.trim(),
      });
      return;
    }
    success({ title, message });
  };

  const loadCategories = async () => {
    try {
      const cats = await getPortfolioCategories();
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load portfolio categories', err);
    }
  };

  useEffect(() => {
    let active = true;
    void getAdminPortfolio()
      .then((data) => {
        if (active) {
          setItems(data);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (active) setLoadError(LOAD_ERROR);
      });
    void getPortfolioCategories()
      .then((cats) => {
        if (active) setCategories(cats);
      })
      .catch((err) => {
        console.error('Failed to load portfolio categories', err);
      });
    return () => {
      active = false;
    };
  }, []);

  // Kategori admin dihitung dari katalog admin (termasuk entri tersembunyi) dan
  // kategori entri yang sedang diedit, agar kategori tak terdaftar tidak hilang
  // dari filter, modal, maupun pilihan edit.
  const adminCategories = useMemo(
    () => mergePortfolioCategories(categories, isModalOpen ? [...items, { category: formData.category }] : items),
    [categories, items, isModalOpen, formData.category],
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of adminCategories) {
      map.set(cat.id, cat.label);
    }
    return map;
  }, [adminCategories]);

  const handleAddCategory = async (label: string, slug?: string) => {
    const trimmed = label.trim();
    if (!trimmed) {
      error({
        title: 'Nama kategori wajib diisi',
        message: 'Silakan masukkan nama kategori yang valid.',
      });
      return null;
    }

    setIsSubmittingCategory(true);
    try {
      const created = await addPortfolioCategory({
        label: trimmed,
        id: slug?.trim() || undefined,
      });
      await loadCategories();
      success({
        title: 'Kategori ditambahkan',
        message: `Kategori "${created.label}" berhasil ditambahkan.`,
      });
      return created;
    } catch (err: unknown) {
      error({
        title: 'Gagal menambah kategori',
        message: (err as Error)?.message || 'Terjadi kesalahan sistem.',
      });
      return null;
    } finally {
      setIsSubmittingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat: PortfolioCategory) => {
    if (cat.is_default) {
      error({
        title: 'Kategori bawaan',
        message: 'Kategori default sistem tidak dapat dihapus.',
      });
      return;
    }

    const count = items.filter((i) => i.category === cat.id).length;
    const confirmMsg = count > 0
      ? `Ada ${count} portofolio yang menggunakan kategori "${cat.label}". Yakin ingin menghapus kategori ini?`
      : `Hapus kategori "${cat.label}"?`;

    if (!confirm(confirmMsg)) return;

    try {
      const deleted = await deletePortfolioCategory(cat.id);
      if (!deleted) throw new Error('Kategori gagal dihapus.');
      if (categoryFilter === cat.id) setCategoryFilter('all');
      await loadCategories();
      success({
        title: 'Kategori dihapus',
        message: `Kategori "${cat.label}" sudah dihapus dari daftar.`,
      });
    } catch (err: unknown) {
      error({
        title: 'Gagal menghapus kategori',
        message: (err as Error)?.message || 'Terjadi kesalahan sistem.',
      });
    }
  };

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

    const galleryImages = formData.gallery_images && formData.gallery_images.length > 0
      ? formData.gallery_images
      : [formData.cover_image];
    const payload = { ...formData, slug: generatedSlug, gallery_images: galleryImages };
    const target = editingItem;

    if (target) {
      // Edit per-field: hanya field yang berubah dikirim; `is_hidden` tidak pernah ikut.
      const patch = buildPortfolioPatch(target, payload);
      if (Object.keys(patch).length === 0) {
        setIsModalOpen(false);
        return;
      }
      if (!beginRow(target.id)) return;
      try {
        const result = await updatePortfolioItem(target.id, patch);
        if (!result.ok) {
          error({ title: 'Portofolio gagal disimpan', message: result.error });
          return;
        }
        setIsModalOpen(false);
        await loadItems();
        notifyMutation(result, 'Portofolio diperbarui', `Perubahan untuk "${formData.title}" sudah tersimpan.`);
      } finally {
        endRow(target.id);
      }
      return;
    }

    const result = await addPortfolioItem(payload);
    if (!result.ok) {
      error({ title: 'Portofolio gagal disimpan', message: result.error });
      return;
    }
    setIsModalOpen(false);
    await loadItems();
    notifyMutation(result, 'Portofolio ditambahkan', `"${formData.title}" sudah tersimpan.`);
  };

  const handleDelete = async (item: PortfolioItem) => {
    if (pendingRef.current.has(item.id)) return;
    if (!confirm(`Yakin ingin menghapus portofolio "${item.title}"?`)) return;
    if (!beginRow(item.id)) return;
    try {
      const result = await deletePortfolioItem(item.id);
      if (!result.ok) {
        error({ title: 'Portofolio gagal dihapus', message: result.error });
        return;
      }
      await loadItems();
      notifyMutation(result, 'Portofolio dihapus', `"${item.title}" sudah dihapus dari daftar.`);
    } finally {
      endRow(item.id);
    }
  };

  const handleToggleHidden = async (item: PortfolioItem) => {
    if (!beginRow(item.id)) return;
    const hide = item.is_hidden !== true;
    try {
      const result = await setPortfolioItemHidden(item.id, hide);
      if (!result.ok) {
        error({ title: 'Status portofolio gagal diubah', message: result.error });
        return;
      }
      await loadItems();
      notifyMutation(
        result,
        hide ? 'Portofolio disembunyikan' : 'Portofolio ditampilkan kembali',
        hide
          ? `"${item.title}" tidak lagi tampil di situs publik. Data tetap tersimpan dan bisa ditampilkan kembali.`
          : `"${item.title}" kembali tampil di situs publik.`,
      );
    } finally {
      endRow(item.id);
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

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="h-10 gap-2 border-2 border-black bg-[#FFBD12] hover:bg-amber-300 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
          >
            <Tags className="size-4" />
            Kelola Kategori
          </Button>

          <Button
            onClick={openAddModal}
            className="h-10 gap-2 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]"
          >
            <Plus className="size-4" />
            Tambah Portofolio Baru
          </Button>
        </div>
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
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-[3px] text-xs font-bold capitalize border-2 border-black transition-all ${
              categoryFilter === 'all'
                ? 'bg-[#FD5392] text-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5'
                : 'bg-white text-neutral-800 hover:bg-[#F8F6EF]'
            }`}
          >
            Semua
          </button>
          {adminCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-[3px] text-xs font-bold border-2 border-black transition-all ${
                categoryFilter === cat.id
                  ? 'bg-[#FD5392] text-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5'
                  : 'bg-white text-neutral-800 hover:bg-[#F8F6EF]'
              }`}
            >
              {cat.label}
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

      {loadError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-[4px] border-2 border-black bg-[#F86F64] p-4 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000] sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <Button
            type="button"
            size="sm"
            onClick={() => void loadItems()}
            className="border-2 border-black bg-white text-xs font-black text-black hover:bg-neutral-100"
          >
            Muat ulang
          </Button>
        </div>
      )}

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
                    {loadError ? 'Daftar portofolio belum dapat ditampilkan.' : 'Belum ada portofolio yang cocok dengan pencarian.'}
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
                          <span
                            className="block truncate max-w-[240px] text-[10px] text-neutral-600 font-mono font-bold"
                            title={`/${item.slug}`}
                          >
                            /{item.slug}
                          </span>
                          {item.is_hidden && (
                            <div className="mt-1 flex">
                              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap border border-black bg-neutral-200 px-1.5 py-0.5 text-[10px] font-black uppercase leading-none text-neutral-800">
                                <EyeOff className="size-3" /> Disembunyikan
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-black">
                      {item.school_name}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex shrink-0 items-center whitespace-nowrap border border-black bg-white px-2 py-0.5 text-[10px] font-bold uppercase leading-none">
                        {categoryMap.get(item.category) || item.category.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.has_ar ? (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap border border-black bg-[#4150B1] text-white px-2 py-0.5 text-[10px] font-bold leading-none">
                          <Sparkles className="size-3" /> AR Aktif
                        </span>
                      ) : (
                        <span className="text-neutral-400 font-bold">-</span>
                      )}
                    </td>
                    <td className="p-4 font-mono font-bold">{item.year}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.is_hidden ? (
                          <span
                            role="img"
                            aria-label={`Detail publik tidak tersedia untuk ${item.title}`}
                            title="Detail publik tidak tersedia selama portofolio disembunyikan"
                            className="p-1.5 rounded-[3px] border-2 border-dashed border-neutral-400 bg-neutral-100 text-neutral-400 cursor-not-allowed"
                          >
                            <EyeOff className="size-4" />
                          </span>
                        ) : (
                          <Link
                            href={`/portfolio/${item.slug}`}
                            target="_blank"
                            aria-label={`Lihat publik ${item.title}`}
                            title="Lihat Halaman Publik"
                            className="p-1.5 rounded-[3px] border-2 border-black bg-white hover:bg-neutral-100 text-black shadow-[2px_2px_0px_0px_#000]"
                          >
                            <Eye className="size-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleToggleHidden(item)}
                          disabled={pendingIds.has(item.id)}
                          aria-busy={pendingIds.has(item.id)}
                          className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-[3px] border-2 border-black text-[10px] font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] disabled:cursor-wait disabled:opacity-50 ${
                            item.is_hidden ? 'bg-[#00C6AE] hover:bg-teal-300' : 'bg-white hover:bg-neutral-100'
                          }`}
                          title={item.is_hidden ? 'Tampilkan lagi di situs publik' : 'Sembunyikan dari situs publik'}
                          aria-label={item.is_hidden ? `Tampilkan lagi ${item.title}` : `Sembunyikan ${item.title}`}
                        >
                          {item.is_hidden ? <RotateCcw className="size-4" /> : <EyeOff className="size-4" />}
                          <span className="hidden xl:inline">{item.is_hidden ? 'Tampilkan lagi' : 'Sembunyikan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          disabled={pendingIds.has(item.id)}
                          className="p-1.5 rounded-[3px] border-2 border-black bg-[#FFBD12] hover:bg-amber-300 text-black shadow-[2px_2px_0px_0px_#000] disabled:cursor-wait disabled:opacity-50"
                          title="Edit Portofolio"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit3 className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          disabled={pendingIds.has(item.id)}
                          className="p-1.5 rounded-[3px] border-2 border-black bg-[#F86F64] hover:bg-red-400 text-black shadow-[2px_2px_0px_0px_#000] disabled:cursor-wait disabled:opacity-50"
                          title="Hapus Portofolio"
                          aria-label={`Hapus ${item.title}`}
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
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-black">Kategori *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingInlineCategory(!isAddingInlineCategory);
                        setInlineCategoryLabel('');
                      }}
                      className="text-[11px] font-black text-[#FD5392] hover:underline flex items-center gap-1"
                    >
                      <Plus className="size-3" />
                      {isAddingInlineCategory ? 'Pilih Dari List' : '+ Kategori Baru'}
                    </button>
                  </div>

                  {isAddingInlineCategory ? (
                    <div className="p-3 bg-[#F8F6EF] border-2 border-black rounded-[3px] space-y-2">
                      <div className="text-[11px] font-black text-black flex items-center justify-between">
                        <span>Tambah Kategori Baru Cepat:</span>
                        <span className="text-[10px] text-neutral-500 font-normal">Enter untuk simpan</span>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="contoh: Pentas Seni / Studio"
                          value={inlineCategoryLabel}
                          onChange={(e) => setInlineCategoryLabel(e.target.value)}
                          className="border-2 border-black bg-white text-xs h-9"
                          autoFocus
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (!inlineCategoryLabel.trim()) return;
                              const created = await handleAddCategory(inlineCategoryLabel);
                              if (created) {
                                setFormData({ ...formData, category: created.id });
                                setInlineCategoryLabel('');
                                setIsAddingInlineCategory(false);
                              }
                            }
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSubmittingCategory || !inlineCategoryLabel.trim()}
                          onClick={async () => {
                            if (!inlineCategoryLabel.trim()) return;
                            const created = await handleAddCategory(inlineCategoryLabel);
                            if (created) {
                              setFormData({ ...formData, category: created.id });
                              setInlineCategoryLabel('');
                              setIsAddingInlineCategory(false);
                            }
                          }}
                          className="border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-xs shrink-0 shadow-[2px_2px_0px_0px_#000]"
                        >
                          {isSubmittingCategory ? '...' : 'Pilih'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <select
                      className="flex h-11 w-full rounded-[3px] border-2 border-black bg-white px-3 py-2 text-xs font-bold text-black focus:outline-none"
                      value={formData.category}
                      onChange={(e) => {
                        if (e.target.value === '__add_new__') {
                          setIsAddingInlineCategory(true);
                        } else {
                          setFormData({ ...formData, category: e.target.value as CategoryType });
                        }
                      }}
                    >
                      {adminCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label} {cat.is_default ? '' : '(Kustom)'}
                        </option>
                      ))}
                      <option value="__add_new__">+ Tambah Kategori Baru...</option>
                    </select>
                  )}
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
                <Button type="submit" size="sm" disabled={Boolean(editingItem && pendingIds.has(editingItem.id))} className="border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black shadow-[2px_2px_0px_0px_#000]">
                  Simpan Portofolio
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Dedicated Category Manager Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-[4px] shadow-[6px_6px_0px_0px_#000] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <div>
                <div className="inline-block border border-black bg-[#FFBD12] px-2 py-0.5 text-[10px] font-black uppercase text-black">
                  Konfigurasi Dinamis
                </div>
                <h3 className="text-xl font-black text-black mt-1">
                  Kelola Kategori Portofolio
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsCategoryModalOpen(false);
                  setNewCategoryLabel('');
                  setNewCategorySlug('');
                }}
                className="text-black hover:bg-neutral-100 p-1 border-2 border-black rounded-[3px]"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Form Tambah Kategori */}
            <div className="p-4 bg-[#F8F6EF] border-2 border-black rounded-[4px] space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-black">
                + Tambah Kategori Baru
              </h4>
              <div className="space-y-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-black">Nama Kategori *</label>
                  <Input
                    placeholder="contoh: Pameran Seni, Festival Budaya..."
                    value={newCategoryLabel}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewCategoryLabel(val);
                      if (!newCategorySlug || newCategorySlug === newCategoryLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) {
                        setNewCategorySlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
                      }
                    }}
                    className="border-2 border-black bg-white text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-black">Kode / Slug Kategori (Otomatis)</label>
                  <Input
                    placeholder="contoh: pameran-seni"
                    value={newCategorySlug}
                    onChange={(e) => setNewCategorySlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    className="border-2 border-black bg-white text-xs font-mono h-9"
                  />
                </div>

                <Button
                  type="button"
                  disabled={isSubmittingCategory || !newCategoryLabel.trim()}
                  onClick={async () => {
                    if (!newCategoryLabel.trim()) return;
                    const res = await handleAddCategory(newCategoryLabel, newCategorySlug);
                    if (res) {
                      setNewCategoryLabel('');
                      setNewCategorySlug('');
                    }
                  }}
                  className="w-full h-9 border-2 border-black bg-[#FD5392] hover:bg-pink-400 text-black font-black text-xs shadow-[2px_2px_0px_0px_#000] mt-1"
                >
                  {isSubmittingCategory ? 'Menyimpan...' : 'Simpan Kategori Baru'}
                </Button>
              </div>
            </div>

            {/* List Kategori Terdaftar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-black">
                  Daftar Kategori Aktif ({adminCategories.length})
                </h4>
                <span className="text-[10px] text-neutral-500 font-medium">
                  Kategori bawaan dilindungi
                </span>
              </div>

              <div className="divide-y-2 divide-black border-2 border-black rounded-[4px] bg-white overflow-hidden max-h-64 overflow-y-auto">
                {adminCategories.map((cat) => {
                  const count = items.filter((i) => i.category === cat.id).length;
                  return (
                    <div key={cat.id} className="p-3 flex items-center justify-between hover:bg-[#F8F6EF]/50 transition-colors">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-black">{cat.label}</span>
                          {cat.is_default ? (
                            <span className="border border-black bg-[#FFBD12] text-black px-1.5 py-0.2 text-[9px] font-bold">
                              Bawaan
                            </span>
                          ) : (
                            <span className="border border-black bg-[#00C6AE] text-black px-1.5 py-0.2 text-[9px] font-bold">
                              Kustom
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                          slug: {cat.id} &bull; {count} portofolio
                        </div>
                      </div>

                      {!cat.is_default && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1 rounded-[3px] border border-black bg-[#F86F64] hover:bg-red-400 text-black transition-colors"
                          title="Hapus Kategori Kustom"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t-2 border-black">
              <Button
                type="button"
                onClick={() => {
                  setIsCategoryModalOpen(false);
                  setNewCategoryLabel('');
                  setNewCategorySlug('');
                }}
                className="border-2 border-black bg-white hover:bg-neutral-100 text-black font-bold text-xs"
              >
                Selesai
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
