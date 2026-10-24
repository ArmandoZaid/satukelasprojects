'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import { type ConceptCategory, type ConceptItem } from '@/components/home/impact-concept-data';
import { AdminImageInput } from './AdminImageInput';
import { ConceptCategoryManager, conceptCategoryEndpoint } from './ConceptCategoryManager';

const endpoint = '/api/admin/catalog/concepts';
const fieldClass = 'w-full border-2 border-black bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2';
const buttonBase = 'inline-flex items-center justify-center gap-1.5 border-2 border-black px-4 py-2 text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed';



async function loadCatalog<T>(url = endpoint): Promise<T[]> {
  const response = await fetch(url, { cache: 'no-store' });
  const data: unknown = await response.json();
  if (!response.ok) throw new Error((data as { error?: string }).error || 'Gagal memuat katalog konsep.');
  if (!Array.isArray(data)) throw new Error('Respons katalog tidak valid.');
  return data;
}

interface FormValues {
  id?: string;
  title: string;
  category: ConceptItem['category'];
  tagline: string;
  description: string;
  location: string;
  wardrobeGuide: string;
  badgeText: string;
  videoUrl: string;
  videoLabel: string;
  colorPalette: { hex: string; name: string }[];
  photos: { url: string; caption: string }[];
}

const emptyForm: FormValues = {
  title: '',
  category: 'editorial',
  tagline: '',
  description: '',
  location: '',
  wardrobeGuide: '',
  badgeText: '',
  videoUrl: '',
  videoLabel: '',
  colorPalette: [{ hex: '#000000', name: 'Hitam Utama' }],
  photos: [{ url: '', caption: '' }],
};

export function ConceptsManager() {
  const [items, setItems] = useState<ConceptItem[] | null>(null);
  const [categories, setCategories] = useState<ConceptCategory[]>([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ConceptItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<ConceptItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [data, categoryData] = await Promise.all([loadCatalog<ConceptItem>(), loadCatalog<ConceptCategory>(conceptCategoryEndpoint)]);
        if (active) {
          setItems(data);
          setCategories(categoryData);
          setLoadError('');
        }
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : 'Gagal memuat katalog konsep.');
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);

  const reloadCatalog = async () => {
    const data = await loadCatalog<ConceptItem>();
    setItems(data);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (item: ConceptItem) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingItem(null);
  };

  const handleDelete = async () => {
    if (!itemToDelete || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemToDelete.id }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'Gagal menghapus konsep.');
      }
      setItemToDelete(null);
      await reloadCatalog();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = items?.filter((item) =>
    item.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
    (category === 'all' || item.category === category)
  );

  return (
    <div className="space-y-6 text-black">
      <header className="flex flex-wrap items-center justify-between gap-4 border-2 border-black bg-white p-5 shadow-[4px_4px_0_#000]">
        <div>
          <h1 className="text-2xl font-black">Katalog konsep</h1>
          <p className="mt-1 text-sm text-neutral-600">Kelola tema, foto, palet warna, dan panduan pemotretan.</p>
        </div>
        <div className="flex flex-wrap gap-3">
        <button type="button" aria-expanded={categoriesOpen} aria-controls="concept-category-manager" disabled={items === null || Boolean(loadError)} onClick={() => setCategoriesOpen(!categoriesOpen)} className={`${buttonBase} min-h-11 bg-white focus-visible:outline-2 focus-visible:outline-offset-2`}>Kelola kategori</button>
        <button
          type="button"
          onClick={handleOpenAdd}
          disabled={items === null || Boolean(loadError) || categories.length === 0}
          className={`${buttonBase} bg-[#FFBD12] text-black shadow-[3px_3px_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#000]`}
        >
          <Plus className="size-4" />
          <span>Tambah konsep</span>
        </button>
        </div>
      </header>

      {categoriesOpen && items && <ConceptCategoryManager categories={categories} concepts={items} onChange={(next) => {
        setCategories(next);
        if (category !== 'all' && !next.some((entry) => entry.id === category)) setCategory('all');
      }} />}

      <div className="grid gap-4 sm:grid-cols-[1fr_16rem]">
        <label className="space-y-2 text-sm font-bold">Cari konsep
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari berdasarkan judul..."
            className={fieldClass}
          />
        </label>
        <label className="space-y-2 text-sm font-bold">Filter kategori
          <select value={category} onChange={(event) => setCategory(event.target.value)} className={fieldClass}>
            <option value="all">Semua Tema</option>
            {categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
          </select>
        </label>
      </div>

      {loadError ? (
        <div className="border-2 border-black bg-[#FFEFEF] p-6 shadow-[4px_4px_0_#000]">
          <p role="alert" className="font-bold text-[#D0021B]">{loadError}</p>
          <button
            type="button"
            onClick={() => { setLoadError(''); setAttempt((value) => value + 1); }}
            className={`mt-4 ${buttonBase} bg-[#FD5392] text-black shadow-[3px_3px_0_#000]`}
          >
            Coba lagi
          </button>
        </div>
      ) : items === null ? (
        <p role="status" className="font-bold">Memuat katalog konsep...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered?.map((item) => (
            <article key={item.id} className="flex flex-col justify-between border-2 border-black bg-white p-5 shadow-[3px_3px_0_#000]">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="border border-black bg-[#FFBD12] px-2 py-0.5 text-xs font-black uppercase tracking-wider">
                    {categories.find((entry) => entry.id === item.category)?.label || item.categoryLabel}
                  </span>
                  {item.badgeText && (
                    <span className="border border-black bg-[#F8F6EF] px-2 py-0.5 text-xs font-bold text-neutral-800">
                      {item.badgeText}
                    </span>
                  )}
                </div>
                <h2 className="break-words text-xl font-black">{item.title}</h2>
                <p className="text-xs font-bold text-[#FD5392]">{item.tagline}</p>
                <p className="line-clamp-2 text-sm text-neutral-700">{item.description}</p>
                
                <div className="pt-2 text-xs text-neutral-600">
                  <span className="font-bold text-black">{item.photos.length} Foto</span> •{' '}
                  <span className="font-bold text-black">{item.colorPalette.length} Warna</span>
                  {item.videoUrl && <span> • Ada Video</span>}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t-2 border-black pt-4">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(item)}
                  aria-label={`Edit ${item.title}`}
                  className={`${buttonBase} bg-white text-black shadow-[2px_2px_0_#000] hover:bg-neutral-100`}
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setItemToDelete(item)}
                  aria-label={`Hapus ${item.title}`}
                  className={`${buttonBase} bg-[#FFEFEF] text-[#D0021B] shadow-[2px_2px_0_#000] hover:bg-[#FFDADA]`}
                >
                  <Trash2 className="size-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
          {filtered?.length === 0 && (
            <p role="status" className="col-span-full border-2 border-black bg-white p-6 font-bold">
              {items.length === 0 ? 'Belum ada konsep. Tambahkan konsep pertama.' : 'Tidak ada konsep yang cocok.'}
            </p>
          )}
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {formOpen && (
        <ConceptFormModal
          key={editingItem?.id || 'new'}
          editingItem={editingItem}
          categories={categories}
          onClose={handleCloseForm}
          onSuccess={async () => {
            handleCloseForm();
            await reloadCatalog();
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div role="dialog" aria-labelledby="delete-dialog-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border-2 border-black bg-white p-6 shadow-[6px_6px_0_#000]">
            <h3 id="delete-dialog-title" className="text-xl font-black text-black">
              Konfirmasi Hapus Konsep
            </h3>
            <p className="mt-3 text-sm text-neutral-700">
              Apakah Anda yakin ingin menghapus konsep <strong className="font-bold text-black">&quot;{itemToDelete.title}&quot;</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>

            {deleteError && (
              <div role="alert" className="mt-4 flex items-center gap-2 border-2 border-black bg-[#FFEFEF] p-3 text-xs font-bold text-[#D0021B]">
                <AlertCircle className="size-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className={`${buttonBase} bg-white text-black shadow-[2px_2px_0_#000] hover:bg-neutral-100`}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className={`${buttonBase} bg-[#D0021B] text-white shadow-[2px_2px_0_#000] hover:bg-[#b00217]`}
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ConceptFormModalProps {
  editingItem: ConceptItem | null;
  categories: ConceptCategory[];
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

function ConceptFormModal({ editingItem, categories, onClose, onSuccess }: ConceptFormModalProps) {
  const [formData, setFormData] = useState<FormValues>(() => {
    if (editingItem) {
      return {
        id: editingItem.id,
        title: editingItem.title,
        category: editingItem.category,
        tagline: editingItem.tagline,
        description: editingItem.description,
        location: editingItem.location,
        wardrobeGuide: editingItem.wardrobeGuide,
        badgeText: editingItem.badgeText || '',
        videoUrl: editingItem.videoUrl || '',
        videoLabel: editingItem.videoLabel || '',
        colorPalette: editingItem.colorPalette.length > 0 ? [...editingItem.colorPalette] : [{ hex: '#000000', name: 'Hitam Utama' }],
        photos: editingItem.photos.length > 0 ? [...editingItem.photos] : [{ url: '', caption: '' }],
      };
    }
    return { ...emptyForm, category: categories[0]?.id || '' };
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Validate requirements
    if (!formData.title.trim() || !formData.tagline.trim() || !formData.description.trim() || !formData.location.trim() || !formData.wardrobeGuide.trim()) {
      setFormError('Harap lengkapi judul, tagline, deskripsi, lokasi, dan panduan wardrobe.');
      return;
    }

    if (formData.colorPalette.length < 1 || formData.colorPalette.length > 8) {
      setFormError('Palet warna harus memiliki 1 hingga 8 warna.');
      return;
    }

    const validPhotos = formData.photos.filter((p) => p.url.trim().length > 0);
    if (validPhotos.length < 1) {
      setFormError('Setidaknya harus memiliki 1 foto dengan URL yang valid.');
      return;
    }

    for (const p of validPhotos) {
      if (!p.caption.trim()) {
        setFormError('Setiap foto wajib memiliki keterangan.');
        return;
      }
    }

    if (!categories.some((entry) => entry.id === formData.category)) {
      setFormError('Pilih kategori tersimpan yang tersedia.');
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const isEdit = Boolean(formData.id);
    const id = formData.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `concept-${Date.now()}`);

    const payload: ConceptItem = {
      id,
      title: formData.title.trim(),
      category: formData.category,
      categoryLabel: categories.find((entry) => entry.id === formData.category)!.label,
      tagline: formData.tagline.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      wardrobeGuide: formData.wardrobeGuide.trim(),
      badgeText: formData.badgeText.trim() || 'Konsep Unggulan',
      videoUrl: formData.videoUrl.trim() || undefined,
      videoLabel: formData.videoLabel.trim() || undefined,
      colorPalette: formData.colorPalette.map((c) => ({ hex: c.hex.trim(), name: c.name.trim() })),
      photos: validPhotos.map((p) => ({ url: p.url.trim(), caption: p.caption.trim() })),
    };

    try {
      const response = await fetch(endpoint, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || `Gagal ${isEdit ? 'memperbarui' : 'menyimpan'} konsep.`);
      }

      await onSuccess();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.');
      setSubmitting(false);
    }
  };

  const handlePaletteChange = (index: number, key: 'hex' | 'name', value: string) => {
    setFormData((prev) => {
      const nextPalette = [...prev.colorPalette];
      nextPalette[index] = { ...nextPalette[index], [key]: value };
      return { ...prev, colorPalette: nextPalette };
    });
  };

  const handleAddPalette = () => {
    if (formData.colorPalette.length >= 8) return;
    setFormData((prev) => ({
      ...prev,
      colorPalette: [...prev.colorPalette, { hex: '#FFBD12', name: 'Aksen Warna' }],
    }));
  };

  const handleRemovePalette = (index: number) => {
    if (formData.colorPalette.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      colorPalette: prev.colorPalette.filter((_, i) => i !== index),
    }));
  };

  const handlePhotoChange = (index: number, key: 'url' | 'caption', value: string) => {
    setFormData((prev) => {
      const nextPhotos = [...prev.photos];
      nextPhotos[index] = { ...nextPhotos[index], [key]: value };
      return { ...prev, photos: nextPhotos };
    });
  };

  const handleAddPhoto = () => {
    setFormData((prev) => ({
      ...prev,
      photos: [...prev.photos, { url: '', caption: '' }],
    }));
  };

  const handleRemovePhoto = (index: number) => {
    if (formData.photos.length <= 1) return;
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  return (
    <div role="dialog" aria-labelledby="form-dialog-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="my-8 max-h-[90vh] w-full max-w-2xl overflow-y-auto border-2 border-black bg-white p-6 shadow-[8px_8px_0_#000]">
        <div className="flex items-center justify-between border-b-2 border-black pb-4">
          <h2 id="form-dialog-title" className="text-xl font-black text-black">
            {editingItem ? 'Edit Konsep' : 'Tambah Konsep Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="border-2 border-black p-1 transition-transform hover:scale-105"
          >
            <X className="size-5" />
          </button>
        </div>

        {formError && (
          <div role="alert" className="mt-4 flex items-center gap-2 border-2 border-black bg-[#FFEFEF] p-3 text-xs font-bold text-[#D0021B]">
            <AlertCircle className="size-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Judul konsep <span className="text-[#F95A2B]">*</span>
              <input
                type="text"
                aria-label="Judul konsep"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className={fieldClass}
                placeholder="misal: The High-School Editorial"
              />
            </label>
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Kategori <span className="text-[#F95A2B]">*</span>
              <select
                aria-label="Kategori"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ConceptItem['category'] })}
                className={fieldClass}
              >
                {!categories.some((entry) => entry.id === formData.category) && <option value="">Pilih kategori</option>}
                {categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs font-bold uppercase tracking-wider">
            Tagline <span className="text-[#F95A2B]">*</span>
            <input
              type="text"
              aria-label="Tagline"
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              required
              className={fieldClass}
              placeholder="Tagline singkat yang memikat"
            />
          </label>

          <label className="block space-y-1 text-xs font-bold uppercase tracking-wider">
            Deskripsi <span className="text-[#F95A2B]">*</span>
            <textarea
              aria-label="Deskripsi"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={3}
              className={fieldClass}
              placeholder="Jelaskan karakteristik visual, mood, dan filosofi konsep ini..."
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Rekomendasi set atau lokasi <span className="text-[#F95A2B]">*</span>
              <input
                type="text"
                aria-label="Rekomendasi set atau lokasi"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
                className={fieldClass}
                placeholder="Studio indoor, Rooftop, Lapangan basket..."
              />
            </label>
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Panduan wardrobe <span className="text-[#F95A2B]">*</span>
              <input
                type="text"
                aria-label="Panduan wardrobe"
                value={formData.wardrobeGuide}
                onChange={(e) => setFormData({ ...formData, wardrobeGuide: e.target.value })}
                required
                className={fieldClass}
                placeholder="Seragam modifikasi, jaket varsity, earth tone..."
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Badge teks
              <input
                type="text"
                aria-label="Badge teks"
                value={formData.badgeText}
                onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                className={fieldClass}
                placeholder="Paling Diminati / Baru"
              />
            </label>
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Video URL
              <input
                type="text"
                aria-label="Video URL"
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                className={fieldClass}
                placeholder="https://... atau /videos/..."
              />
            </label>
            <label className="space-y-1 text-xs font-bold uppercase tracking-wider">
              Video Label
              <input
                type="text"
                aria-label="Video Label"
                value={formData.videoLabel}
                onChange={(e) => setFormData({ ...formData, videoLabel: e.target.value })}
                className={fieldClass}
                placeholder="misal: 4K Cinematic"
              />
            </label>
          </div>

          {/* Color Palette Section (1..8) */}
          <div className="border-2 border-black bg-[#F8F6EF] p-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <span className="text-xs font-black uppercase tracking-wider">
                Palet Warna Moodboard ({formData.colorPalette.length}/8) <span className="text-[#F95A2B]">*</span>
              </span>
              <button
                type="button"
                onClick={handleAddPalette}
                disabled={formData.colorPalette.length >= 8}
                className={`${buttonBase} bg-white text-black shadow-[2px_2px_0_#000] hover:bg-neutral-100 disabled:opacity-40`}
              >
                + Tambah Warna
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {formData.colorPalette.map((palette, pIdx) => (
                <div key={pIdx} className="flex items-center gap-2">
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <label className="text-[11px] font-bold">
                      Nama warna {pIdx + 1}
                      <input
                        type="text"
                        aria-label={`Nama warna ${pIdx + 1}`}
                        value={palette.name}
                        onChange={(e) => handlePaletteChange(pIdx, 'name', e.target.value)}
                        placeholder="Nama warna"
                        className={fieldClass}
                      />
                    </label>
                    <div>
                      <span id={`label-hex-${pIdx}`} className="block text-[11px] font-bold">Kode hex {pIdx + 1}</span>
                      <div className="mt-1 flex items-center gap-1">
                        <input
                          type="color"
                          aria-label={`Pilih palet warna ${pIdx + 1}`}
                          value={palette.hex.startsWith('#') && palette.hex.length === 7 ? palette.hex : '#000000'}
                          onChange={(e) => handlePaletteChange(pIdx, 'hex', e.target.value)}
                          className="h-9 w-9 cursor-pointer border-2 border-black p-0.5"
                          title="Pilih warna"
                        />
                        <input
                          type="text"
                          aria-labelledby={`label-hex-${pIdx}`}
                          value={palette.hex}
                          onChange={(e) => handlePaletteChange(pIdx, 'hex', e.target.value)}
                          placeholder="#RRGGBB"
                          className={fieldClass}
                        />
                      </div>
                    </div>
                  </div>
                  {formData.colorPalette.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePalette(pIdx)}
                      aria-label={`Hapus warna ${pIdx + 1}`}
                      className="mt-4 border-2 border-black bg-[#FFEFEF] p-2 text-[#D0021B] shadow-[2px_2px_0_#000] hover:bg-[#FFDADA]"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Photos / Gallery Section */}
          <div className="border-2 border-black bg-[#F8F6EF] p-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <span className="text-xs font-black uppercase tracking-wider">
                Galeri Foto Konsep ({formData.photos.length}) <span className="text-[#F95A2B]">*</span>
              </span>
              <button
                type="button"
                onClick={handleAddPhoto}
                className={`${buttonBase} bg-white text-black shadow-[2px_2px_0_#000] hover:bg-neutral-100`}
              >
                + Tambah Foto
              </button>
            </div>

            <div className="mt-3 space-y-4">
              {formData.photos.map((photo, phIdx) => (
                <div key={phIdx} className="border border-black bg-white p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">Foto #{phIdx + 1}</span>
                    {formData.photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(phIdx)}
                        aria-label={`Hapus foto ${phIdx + 1}`}
                        className="border border-black bg-[#FFEFEF] px-2 py-0.5 text-xs font-bold text-[#D0021B]"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>

                  <AdminImageInput
                    id={`photo-url-${phIdx + 1}`}
                    label={`URL foto ${phIdx + 1}`}
                    value={photo.url}
                    onChange={(url) => handlePhotoChange(phIdx, 'url', url)}
                    placeholder="https://... atau /images/..."
                  />

                  <label className="block space-y-1 text-xs font-bold uppercase tracking-wider">
                    Keterangan foto {phIdx + 1} <span className="text-[#F95A2B]">*</span>
                    <input
                      type="text"
                      aria-label={`Keterangan foto ${phIdx + 1}`}
                      value={photo.caption}
                      onChange={(e) => handlePhotoChange(phIdx, 'caption', e.target.value)}
                      required
                      placeholder="misal: Pose Formal Angkatan di Set Utama"
                      className={fieldClass}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t-2 border-black pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className={`${buttonBase} bg-white text-black shadow-[2px_2px_0_#000] hover:bg-neutral-100`}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`${buttonBase} bg-[#FFBD12] text-black shadow-[3px_3px_0_#000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#000]`}
            >
              {submitting ? 'Menyimpan...' : 'Simpan konsep'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

