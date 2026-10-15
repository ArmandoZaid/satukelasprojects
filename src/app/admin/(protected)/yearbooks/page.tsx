'use client';

import { useState, useEffect, useId, useMemo } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  Layers,
  School,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import { DEFAULT_SCHOOLS } from '@/lib/schools';
import type { YearbookRecord } from '@/lib/yearbook-management';
import type { YearbookPage } from '@/features/yearbooks/yearbook-data';

const PRESET_ACCENTS = [
  { name: 'Pink Neon', hex: '#FD5392' },
  { name: 'Royal Indigo', hex: '#4150B1' },
  { name: 'Warm Coral', hex: '#F86F64' },
  { name: 'Mustard Gold', hex: '#F6BF75' },
  { name: 'Mauve Lavender', hex: '#8766AC' },
  { name: 'Dusty Rose', hex: '#D77185' },
];

const PRESET_SECONDARIES = [
  { name: 'Royal Indigo', hex: '#4150B1' },
  { name: 'Pink Neon', hex: '#FD5392' },
  { name: 'Warm Coral', hex: '#F86F64' },
  { name: 'Ink Black', hex: '#111111' },
];

const PRESET_PAPERS = [
  { name: 'Krem Hangat', hex: '#FFF9F1' },
  { name: 'Kanvas Kuning', hex: '#F8F6EF' },
  { name: 'Putih Bersih', hex: '#FFFFFF' },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function AdminYearbooksPage() {
  const [yearbooks, setYearbooks] = useState<YearbookRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  // Modal Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingYearbook, setEditingYearbook] = useState<YearbookRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'theme' | 'pages'>('info');

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    schoolId: DEFAULT_SCHOOLS[0].id,
    schoolName: DEFAULT_SCHOOLS[0].name,
    cohort: '',
    year: new Date().getFullYear(),
    edition: '',
    description: '',
    coverImage: '',
    accent: '#FD5392',
    secondary: '#4150B1',
    paper: '#FFF9F1',
    ink: '#111111',
    tags: '',
    isPublished: true,
    pages: [] as YearbookPage[],
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Page State in Pages Tab
  const [newPageLayout, setNewPageLayout] = useState<YearbookPage['layout']>('photo-grid');
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageKicker, setNewPageKicker] = useState('');
  const [newPageSubtitle, setNewPageSubtitle] = useState('');

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<YearbookRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { success, error } = useAdminFeedback();
  const searchInputId = useId();
  const schoolFilterId = useId();
  const statusFilterId = useId();

  // Load Yearbooks
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const res = await fetch('/api/admin/yearbooks');
        if (!res.ok) throw new Error('Gagal memuat data buku tahunan.');
        const data = (await res.json()) as YearbookRecord[];
        if (isMounted) {
          setYearbooks(data);
        }
      } catch (err) {
        if (isMounted) {
          error({
            title: 'Gagal Memuat Buku',
            message: err instanceof Error ? err.message : 'Periksa koneksi lalu coba kembali.',
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [error]);

  // Filtered List
  const filteredYearbooks = useMemo(() => {
    return yearbooks.filter((yb) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        yb.title.toLowerCase().includes(q) ||
        yb.cohort.toLowerCase().includes(q) ||
        yb.slug.toLowerCase().includes(q) ||
        yb.schoolName.toLowerCase().includes(q);

      const matchesSchool = schoolFilter === 'all' || yb.schoolId === schoolFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && yb.isPublished) ||
        (statusFilter === 'draft' && !yb.isPublished);

      return matchesSearch && matchesSchool && matchesStatus;
    });
  }, [yearbooks, searchQuery, schoolFilter, statusFilter]);

  // Metrics
  const totalCount = yearbooks.length;
  const publishedCount = yearbooks.filter((yb) => yb.isPublished).length;
  const draftCount = totalCount - publishedCount;
  const totalSchools = new Set(yearbooks.map((yb) => yb.schoolId)).size;

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingYearbook(null);
    setActiveTab('info');
    setFormData({
      title: '',
      slug: '',
      schoolId: DEFAULT_SCHOOLS[0].id,
      schoolName: DEFAULT_SCHOOLS[0].name,
      cohort: `Angkatan ${new Date().getFullYear()}`,
      year: new Date().getFullYear(),
      edition: 'Edisi Standar',
      description: '',
      coverImage: '',
      accent: '#FD5392',
      secondary: '#4150B1',
      paper: '#FFF9F1',
      ink: '#111111',
      tags: 'Yearbook, Kenangan, SMA',
      isPublished: true,
      pages: [
        {
          number: 1,
          kind: 'front-cover',
          layout: 'cover',
          title: 'Cover Depan',
          kicker: 'Buku Tahunan Digital',
        },
        {
          number: 2,
          kind: 'message',
          layout: 'statement',
          title: 'Sambutan Kepala Sekolah & Ketua Panitia',
          kicker: 'Prakata',
          body: 'Kenangan terindah terukir bersama rekan-rekan angkatan.',
        },
        {
          number: 3,
          kind: 'gallery',
          layout: 'photo-grid',
          title: 'Momen Kilas Balik',
          kicker: 'Galeri Bersama',
        },
        {
          number: 4,
          kind: 'back-cover',
          layout: 'statement',
          title: 'Sampul Belakang',
          kicker: 'Satukelas Projects',
          body: 'Sampai jumpa di masa depan gemilang.',
        },
      ],
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (yb: YearbookRecord) => {
    setEditingYearbook(yb);
    setActiveTab('info');
    setFormData({
      title: yb.title,
      slug: yb.slug,
      schoolId: yb.schoolId,
      schoolName: yb.schoolName,
      cohort: yb.cohort,
      year: yb.year,
      edition: yb.edition || '',
      description: yb.description || '',
      coverImage: yb.coverImage || '',
      accent: yb.accent || '#FD5392',
      secondary: yb.secondary || '#4150B1',
      paper: yb.paper || '#FFF9F1',
      ink: yb.ink || '#111111',
      tags: Array.isArray(yb.tags) ? yb.tags.join(', ') : '',
      isPublished: yb.isPublished,
      pages: Array.isArray(yb.pages) ? [...yb.pages] : [],
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Handle Form Submit
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title.trim()) {
      setFormError('Judul buku tahunan wajib diisi.');
      return;
    }
    if (!formData.cohort.trim()) {
      setFormError('Angkatan / cohort wajib diisi.');
      return;
    }
    if (!formData.year || isNaN(formData.year)) {
      setFormError('Tahun terbit tidak valid.');
      return;
    }

    const finalSlug = formData.slug.trim() ? slugify(formData.slug) : slugify(formData.title);
    const parsedTags = formData.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      if (editingYearbook) {
        // PUT update
        const res = await fetch(`/api/admin/yearbooks/${editingYearbook.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolId: formData.schoolId,
            schoolName: formData.schoolName,
            slug: finalSlug,
            title: formData.title.trim(),
            cohort: formData.cohort.trim(),
            year: Number(formData.year),
            edition: formData.edition.trim(),
            description: formData.description.trim(),
            coverImage: formData.coverImage.trim() || undefined,
            accent: formData.accent,
            secondary: formData.secondary,
            paper: formData.paper,
            ink: formData.ink,
            tags: parsedTags,
            pages: formData.pages,
            isPublished: formData.isPublished,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal memperbarui buku tahunan.');

        setYearbooks((prev) =>
          prev.map((yb) => (yb.id === editingYearbook.id ? (data as YearbookRecord) : yb)),
        );
        success({
          title: 'Buku Diperbarui',
          message: `Buku tahunan "${data.title}" berhasil disimpan.`,
        });
      } else {
        // POST create
        const res = await fetch('/api/admin/yearbooks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            schoolId: formData.schoolId,
            schoolName: formData.schoolName,
            slug: finalSlug,
            title: formData.title.trim(),
            cohort: formData.cohort.trim(),
            year: Number(formData.year),
            edition: formData.edition.trim(),
            description: formData.description.trim(),
            coverImage: formData.coverImage.trim() || undefined,
            accent: formData.accent,
            secondary: formData.secondary,
            paper: formData.paper,
            ink: formData.ink,
            tags: parsedTags,
            pages: formData.pages,
            isPublished: formData.isPublished,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal menambahkan buku tahunan.');

        setYearbooks((prev) => [data as YearbookRecord, ...prev]);
        success({
          title: 'Buku Ditambahkan',
          message: `Buku tahunan "${data.title}" berhasil dibuat.`,
        });
      }

      setIsFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle Publish Status Directly
  const handleTogglePublish = async (yb: YearbookRecord) => {
    try {
      const nextStatus = !yb.isPublished;
      const res = await fetch(`/api/admin/yearbooks/${yb.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengubah status terbit.');

      setYearbooks((prev) =>
        prev.map((item) => (item.id === yb.id ? { ...item, isPublished: nextStatus } : item)),
      );
      success({
        title: nextStatus ? 'Buku Diterbitkan' : 'Buku Dijadikan Draf',
        message: nextStatus
          ? `Buku "${yb.title}" kini dapat diakses member terdaftar sekolah.`
          : `Akses pembaca untuk "${yb.title}" seketika ditarik (revoked).`,
      });
    } catch (err) {
      error({
        title: 'Gagal Mengubah Status',
        message: err instanceof Error ? err.message : 'Periksa koneksi lalu coba kembali.',
      });
    }
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/yearbooks/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus buku tahunan.');

      setYearbooks((prev) => prev.filter((yb) => yb.id !== deleteTarget.id));
      success({
        title: 'Buku Dihapus',
        message: `Buku "${deleteTarget.title}" dan seluruh assignment member terkait telah dicabut.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      error({
        title: 'Gagal Menghapus Buku',
        message: err instanceof Error ? err.message : 'Periksa koneksi lalu coba kembali.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Add Page in Tab Pages
  const handleAddPage = () => {
    if (!newPageTitle.trim()) return;
    const nextNumber = formData.pages.length + 1;
    const newPage: YearbookPage = {
      number: nextNumber,
      kind: newPageLayout === 'cover' ? 'front-cover' : 'gallery',
      layout: newPageLayout,
      title: newPageTitle.trim(),
      kicker: newPageKicker.trim() || `Lembar ${nextNumber}`,
      body: newPageSubtitle.trim() || undefined,
    };
    setFormData((prev) => ({
      ...prev,
      pages: [...prev.pages, newPage],
    }));
    setNewPageTitle('');
    setNewPageKicker('');
    setNewPageSubtitle('');
  };

  // Remove Page
  const handleRemovePage = (index: number) => {
    setFormData((prev) => {
      const updated = prev.pages.filter((_, idx) => idx !== index);
      // Re-number
      return {
        ...prev,
        pages: updated.map((p, idx) => ({ ...p, number: idx + 1 })),
      };
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b-2 border-black pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-block border-2 border-black bg-[#FD5392] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_#000]">
            Buku Digital
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-black sm:text-3xl">
            Kelola Buku Tahunan Digital & Terbitan
          </h1>
          <p className="mt-1 text-sm font-semibold text-neutral-700">
            Tambah, sunting metadata & tema, kelola halaman, dan atur status terbit buku tahunan digital mitra sekolah.
          </p>
        </div>
        <div>
          <Button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 border-2 border-black bg-[#FD5392] text-black shadow-[3px_3px_0px_#000] hover:bg-[#ff6fa4] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#000]"
          >
            <Plus className="size-4 stroke-[3]" />
            <span className="font-black">Tambah Buku Baru</span>
          </Button>
        </div>
      </div>

      {/* Illustrated Quick Guidance Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_14rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#FD5392] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
              SOP Publikasi & Keamanan Buku
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Kontrol Akses Terbit & Isolasi Sekolah
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Buku yang berstatus <strong>Draf</strong> seketika tidak dapat diakses pembaca (HTTP 404). Hanya buku berstatus <strong>Terbit</strong> yang dapat dibaca oleh member aktif sekolah terkait yang memiliki penugasan resmi.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="editor" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mt-1">
              Kurasi Tata Letak
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-neutral-600">Total Buku</div>
          <div className="mt-2 text-2xl font-black text-black sm:text-3xl">{totalCount}</div>
          <div className="mt-1 text-[11px] font-bold text-neutral-500">Semua entitas terdaftar</div>
        </div>
        <div className="rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#4150B1]">Terbit (Live)</div>
          <div className="mt-2 text-2xl font-black text-[#4150B1] sm:text-3xl">{publishedCount}</div>
          <div className="mt-1 text-[11px] font-bold text-neutral-500">Bisa dibaca member</div>
        </div>
        <div className="rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#F86F64]">Draf</div>
          <div className="mt-2 text-2xl font-black text-[#F86F64] sm:text-3xl">{draftCount}</div>
          <div className="mt-1 text-[11px] font-bold text-neutral-500">Akses tertutup (404)</div>
        </div>
        <div className="rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#8766AC]">Sekolah Tercover</div>
          <div className="mt-2 text-2xl font-black text-[#8766AC] sm:text-3xl">{totalSchools}</div>
          <div className="mt-1 text-[11px] font-bold text-neutral-500">Mitra aktif</div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-[3px] border-2 border-black bg-[#FFF9F1] p-4 shadow-[3px_3px_0px_#000]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
            <Input
              id={searchInputId}
              type="text"
              placeholder="Cari judul, angkatan, atau slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-2 border-black bg-white pl-9 text-xs font-semibold shadow-[2px_2px_0px_#000]"
            />
          </div>

          <div className="flex items-center gap-2">
            <School className="size-4 shrink-0 text-neutral-700" />
            <select
              id={schoolFilterId}
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="w-full rounded-[3px] border-2 border-black bg-white px-3 py-2 text-xs font-bold shadow-[2px_2px_0px_#000] focus:outline-none"
            >
              <option value="all">Semua Sekolah</option>
              {DEFAULT_SCHOOLS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="size-4 shrink-0 text-neutral-700" />
            <select
              id={statusFilterId}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
              className="w-full rounded-[3px] border-2 border-black bg-white px-3 py-2 text-xs font-bold shadow-[2px_2px_0px_#000] focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="published">Hanya Terbit</option>
              <option value="draft">Hanya Draf</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table View */}
      <div className="rounded-[3px] border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000]">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block size-8 animate-spin rounded-full border-4 border-black border-t-transparent" />
            <p className="mt-3 text-xs font-black uppercase tracking-wider text-neutral-600">
              Memuat data buku tahunan...
            </p>
          </div>
        ) : filteredYearbooks.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="mx-auto size-12 text-neutral-300" />
            <h3 className="mt-3 text-base font-black text-black">Buku Tidak Ditemukan</h3>
            <p className="mt-1 text-xs font-semibold text-neutral-600">
              Tidak ada buku tahunan yang sesuai dengan filter atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-black bg-neutral-100 font-black uppercase tracking-wider text-black">
                <tr>
                  <th className="px-4 py-3">Sampul & Judul</th>
                  <th className="px-4 py-3">Sekolah Mitra</th>
                  <th className="px-4 py-3">Angkatan / Tahun</th>
                  <th className="px-4 py-3">Lembar</th>
                  <th className="px-4 py-3">Palet Tema</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-neutral-200">
                {filteredYearbooks.map((yb) => (
                  <tr key={yb.id} className="transition-colors hover:bg-[#FFFDF9]">
                    {/* Sampul & Judul */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-14 w-11 shrink-0 flex-col justify-between overflow-hidden rounded-[2px] border-2 border-black p-1 text-[8px] font-black shadow-[2px_2px_0px_#000]"
                          style={{ backgroundColor: yb.accent, color: yb.ink }}
                        >
                          <span className="truncate">{yb.year}</span>
                          <span className="line-clamp-2 leading-tight">{yb.title}</span>
                        </div>
                        <div>
                          <div className="font-black text-black">{yb.title}</div>
                          <div className="font-mono text-[11px] font-semibold text-neutral-500">
                            /{yb.slug}
                          </div>
                          {yb.edition && (
                            <span className="mt-0.5 inline-block rounded-[2px] bg-neutral-100 px-1.5 py-0.2 text-[10px] font-bold text-neutral-700">
                              {yb.edition}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Sekolah Mitra */}
                    <td className="px-4 py-3.5 font-bold text-neutral-800">
                      <div className="flex items-center gap-1.5">
                        <School className="size-3.5 text-neutral-500" />
                        <span>{yb.schoolName}</span>
                      </div>
                    </td>

                    {/* Angkatan / Tahun */}
                    <td className="px-4 py-3.5">
                      <div className="font-black text-black">{yb.cohort}</div>
                      <div className="text-[11px] font-semibold text-neutral-600">Tahun {yb.year}</div>
                    </td>

                    {/* Lembar */}
                    <td className="px-4 py-3.5 font-bold text-neutral-800">
                      <div className="flex items-center gap-1">
                        <Layers className="size-3.5 text-neutral-500" />
                        <span>{yb.pages ? yb.pages.length : 0} lembar</span>
                      </div>
                    </td>

                    {/* Palet Tema */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <span
                          className="size-4 rounded-full border border-black shadow-[1px_1px_0px_#000]"
                          style={{ backgroundColor: yb.accent }}
                          title={`Accent: ${yb.accent}`}
                        />
                        <span
                          className="size-4 rounded-full border border-black shadow-[1px_1px_0px_#000]"
                          style={{ backgroundColor: yb.secondary }}
                          title={`Secondary: ${yb.secondary}`}
                        />
                        <span
                          className="size-4 rounded-full border border-black shadow-[1px_1px_0px_#000]"
                          style={{ backgroundColor: yb.paper }}
                          title={`Paper: ${yb.paper}`}
                        />
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => handleTogglePublish(yb)}
                        className={`inline-flex items-center gap-1 rounded-[3px] border-2 border-black px-2 py-0.5 text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_#000] transition-colors ${
                          yb.isPublished
                            ? 'bg-[#00F0FF] text-black hover:bg-[#70f7ff]'
                            : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                        }`}
                      >
                        {yb.isPublished ? (
                          <>
                            <CheckCircle2 className="size-3 text-black" />
                            <span>Terbit</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="size-3 text-neutral-600" />
                            <span>Draf</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/yearbooks/${yb.slug}`}
                          target="_blank"
                          title="Buka Reader"
                          className="flex size-7 items-center justify-center rounded-[3px] border-2 border-black bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-[#FFBD12] active:translate-x-[1px] active:translate-y-[1px]"
                        >
                          <Eye className="size-3.5" />
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(yb)}
                          title="Sunting Buku"
                          className="flex size-7 items-center justify-center rounded-[3px] border-2 border-black bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-[#4150B1] hover:text-white active:translate-x-[1px] active:translate-y-[1px]"
                        >
                          <Edit3 className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(yb)}
                          title="Hapus Buku"
                          className="flex size-7 items-center justify-center rounded-[3px] border-2 border-black bg-white text-[#F86F64] shadow-[2px_2px_0px_#000] hover:bg-[#F86F64] hover:text-white active:translate-x-[1px] active:translate-y-[1px]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form: Create / Edit Buku */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[4px] border-2 border-black bg-[#F8F6EF] p-6 shadow-[8px_8px_0px_0px_#000]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-[3px] border-2 border-black bg-[#FD5392] text-black shadow-[2px_2px_0px_#000]">
                  <BookOpen className="size-4" />
                </span>
                <div>
                  <h2 className="text-lg font-black text-black">
                    {editingYearbook ? 'Sunting Buku Tahunan' : 'Tambah Buku Tahunan Baru'}
                  </h2>
                  <p className="text-xs font-semibold text-neutral-600">
                    Konfigurasi metadata, tema sampul, dan lembar halaman digital.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="flex size-8 items-center justify-center rounded-[3px] border-2 border-black bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-[#F86F64] hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Form Error Banner */}
            {formError && (
              <div className="mt-4 flex items-center gap-2 rounded-[3px] border-2 border-black bg-[#F86F64] p-3 text-xs font-bold text-white shadow-[2px_2px_0px_#000]">
                <AlertTriangle className="size-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Tabs Navigation */}
            <div className="mt-4 flex gap-2 border-b-2 border-black pb-2">
              <button
                type="button"
                onClick={() => setActiveTab('info')}
                className={`rounded-[3px] border-2 border-black px-3 py-1.5 text-xs font-black uppercase transition-colors shadow-[2px_2px_0px_#000] ${
                  activeTab === 'info' ? 'bg-[#FD5392] text-black' : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                1. Informasi Buku
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('theme')}
                className={`rounded-[3px] border-2 border-black px-3 py-1.5 text-xs font-black uppercase transition-colors shadow-[2px_2px_0px_#000] ${
                  activeTab === 'theme' ? 'bg-[#FD5392] text-black' : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                2. Tema & Sampul
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pages')}
                className={`rounded-[3px] border-2 border-black px-3 py-1.5 text-xs font-black uppercase transition-colors shadow-[2px_2px_0px_#000] ${
                  activeTab === 'pages' ? 'bg-[#FD5392] text-black' : 'bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                3. Halaman ({formData.pages.length})
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="mt-5 space-y-5">
              {/* TAB 1: INFORMASI BUKU */}
              {activeTab === 'info' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-black text-black">Sekolah Mitra *</label>
                      <select
                        value={formData.schoolId}
                        onChange={(e) => {
                          const s = DEFAULT_SCHOOLS.find((item) => item.id === e.target.value);
                          setFormData((prev) => ({
                            ...prev,
                            schoolId: e.target.value,
                            schoolName: s ? s.name : prev.schoolName,
                          }));
                        }}
                        className="mt-1 w-full rounded-[3px] border-2 border-black bg-white p-2 text-xs font-bold shadow-[2px_2px_0px_#000] focus:outline-none"
                      >
                        {DEFAULT_SCHOOLS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-black text-black">Tahun Terbit *</label>
                      <Input
                        type="number"
                        value={formData.year}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, year: parseInt(e.target.value, 10) }))
                        }
                        className="mt-1 border-2 border-black bg-white text-xs font-bold shadow-[2px_2px_0px_#000]"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-black text-black">Judul Buku Tahunan *</label>
                      <Input
                        type="text"
                        placeholder="Contoh: Arunika 2026: Terbit di Timur"
                        value={formData.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            title: val,
                            slug: prev.slug === slugify(prev.title) || !prev.slug ? slugify(val) : prev.slug,
                          }));
                        }}
                        className="mt-1 border-2 border-black bg-white text-xs font-bold shadow-[2px_2px_0px_#000]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-black">Slug URL *</label>
                      <Input
                        type="text"
                        placeholder="arunika-2026"
                        value={formData.slug}
                        onChange={(e) => setFormData((prev) => ({ ...prev, slug: slugify(e.target.value) }))}
                        className="mt-1 font-mono text-xs font-bold border-2 border-black bg-white shadow-[2px_2px_0px_#000]"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-black text-black">Angkatan / Cohort *</label>
                      <Input
                        type="text"
                        placeholder="Contoh: Angkatan 2026"
                        value={formData.cohort}
                        onChange={(e) => setFormData((prev) => ({ ...prev, cohort: e.target.value }))}
                        className="mt-1 border-2 border-black bg-white text-xs font-bold shadow-[2px_2px_0px_#000]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-black">Edisi (Opsional)</label>
                      <Input
                        type="text"
                        placeholder="Contoh: Edisi Khusus Eksplorasi"
                        value={formData.edition}
                        onChange={(e) => setFormData((prev) => ({ ...prev, edition: e.target.value }))}
                        className="mt-1 border-2 border-black bg-white text-xs font-bold shadow-[2px_2px_0px_#000]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-black">Deskripsi Pengantar</label>
                    <textarea
                      rows={3}
                      placeholder="Tuliskan rangkuman atau pesan pengantar buku tahunan ini..."
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      className="mt-1 w-full rounded-[3px] border-2 border-black bg-white p-2.5 text-xs font-medium shadow-[2px_2px_0px_#000] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-black">Kategori / Tag (Pisahkan dengan koma)</label>
                    <Input
                      type="text"
                      placeholder="Yearbook, Kenangan, SMA, Rekam Visual"
                      value={formData.tags}
                      onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
                      className="mt-1 border-2 border-black bg-white text-xs font-medium shadow-[2px_2px_0px_#000]"
                    />
                  </div>

                  <div className="flex items-center gap-3 rounded-[3px] border-2 border-black bg-white p-3 shadow-[2px_2px_0px_#000]">
                    <input
                      type="checkbox"
                      id="isPublishedCheck"
                      checked={formData.isPublished}
                      onChange={(e) => setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))}
                      className="size-4 rounded-[2px] border-2 border-black text-[#FD5392] focus:ring-0"
                    />
                    <label htmlFor="isPublishedCheck" className="text-xs font-black text-black cursor-pointer">
                      Terbitkan buku digital (dapat langsung dibuka oleh member yang terdaftar dan memiliki akses)
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: TEMA & SAMPUL */}
              {activeTab === 'theme' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {/* Color Presets */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-black text-black">Warna Utama (Accent)</label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {PRESET_ACCENTS.map((p) => (
                            <button
                              key={p.hex}
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, accent: p.hex }))}
                              className={`flex items-center gap-1.5 rounded-[3px] border-2 border-black px-2 py-1 text-[11px] font-bold shadow-[2px_2px_0px_#000] ${
                                formData.accent === p.hex ? 'ring-2 ring-black font-black' : 'opacity-90'
                              }`}
                              style={{ backgroundColor: p.hex, color: p.hex === '#F6BF75' ? '#000' : '#FFF' }}
                            >
                              <span>{p.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-black">Warna Sekunder</label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {PRESET_SECONDARIES.map((p) => (
                            <button
                              key={p.hex}
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, secondary: p.hex }))}
                              className={`flex items-center gap-1.5 rounded-[3px] border-2 border-black px-2 py-1 text-[11px] font-bold shadow-[2px_2px_0px_#000] ${
                                formData.secondary === p.hex ? 'ring-2 ring-black font-black' : 'opacity-90'
                              }`}
                              style={{ backgroundColor: p.hex, color: '#FFF' }}
                            >
                              <span>{p.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-black">Warna Kertas Halaman</label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {PRESET_PAPERS.map((p) => (
                            <button
                              key={p.hex}
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, paper: p.hex }))}
                              className={`flex items-center gap-1.5 rounded-[3px] border-2 border-black px-2 py-1 text-[11px] font-bold text-black shadow-[2px_2px_0px_#000] ${
                                formData.paper === p.hex ? 'ring-2 ring-black font-black' : 'opacity-90'
                              }`}
                              style={{ backgroundColor: p.hex }}
                            >
                              <span>{p.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-black">Cover Image URL (Opsional)</label>
                        <Input
                          type="text"
                          placeholder="https://... atau /uploads/..."
                          value={formData.coverImage}
                          onChange={(e) => setFormData((prev) => ({ ...prev, coverImage: e.target.value }))}
                          className="mt-1 border-2 border-black bg-white text-xs font-medium shadow-[2px_2px_0px_#000]"
                        />
                      </div>
                    </div>

                    {/* Live Preview Sampul */}
                    <div>
                      <label className="block text-xs font-black text-black mb-2">Pratinjau Sampul Depan</label>
                      <div
                        className="relative aspect-[3/4] w-full max-w-[15rem] overflow-hidden rounded-[3px] border-2 border-black p-4 shadow-[4px_4px_0px_#000] transition-transform"
                        style={{ backgroundColor: formData.accent, color: formData.ink }}
                      >
                        <div
                          className="absolute inset-y-0 right-[15%] w-[25%] border-x-2 border-black"
                          style={{ backgroundColor: formData.secondary }}
                        />
                        <div className="absolute -right-[10%] top-[10%] size-[45%] rounded-full border-2 border-black bg-white" />
                        <div
                          className="absolute bottom-[10%] left-[8%] h-[18%] w-[55%] border-2 border-black"
                          style={{ backgroundColor: formData.paper }}
                        />

                        <div className="relative z-10 flex h-full flex-col justify-between">
                          <div className="flex justify-between border-b-2 border-black pb-2 text-[9px] font-black uppercase">
                            <span>{formData.cohort || 'Angkatan 2026'}</span>
                            <span>{formData.year || '2026'}</span>
                          </div>
                          <div className="my-auto">
                            <p className="text-[9px] font-black uppercase tracking-wider">Yearbook</p>
                            <h3 className="text-xl font-black leading-tight tracking-tight mt-1">
                              {formData.title || 'Judul Buku'}
                            </h3>
                          </div>
                          <div className="border-t-2 border-black pt-2 text-[9px] font-bold">
                            <p className="truncate">{formData.schoolName}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HALAMAN BUKU */}
              {activeTab === 'pages' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-black">
                      Susunan Lembar Cover-to-Cover ({formData.pages.length} Halaman)
                    </p>
                    <span className="text-[11px] font-semibold text-neutral-600">
                      Halaman akan disajikan dalam tampilan spread interaktif
                    </span>
                  </div>

                  {/* List Existing Pages */}
                  <div className="max-h-60 overflow-y-auto space-y-2 rounded-[3px] border-2 border-black bg-white p-3 shadow-[2px_2px_0px_#000]">
                    {formData.pages.length === 0 ? (
                      <p className="text-xs font-semibold text-neutral-500 text-center py-4">
                        Belum ada halaman. Tambahkan minimal cover depan dan isi di bawah.
                      </p>
                    ) : (
                      formData.pages.map((p, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-[2px] border border-black bg-[#FFF9F1] p-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="flex size-6 items-center justify-center rounded-[2px] border border-black bg-[#FD5392] font-black text-black text-[10px]">
                              {p.number}
                            </span>
                            <div>
                              <span className="font-black text-black">{p.title}</span>
                              <span className="ml-2 font-mono text-[10px] text-neutral-500">
                                [{p.layout}] {p.kicker}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemovePage(idx)}
                            className="rounded-[2px] border border-black bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#F86F64] hover:bg-[#F86F64] hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add New Page Box */}
                  <div className="rounded-[3px] border-2 border-black bg-[#FFF9F1] p-4 shadow-[2px_2px_0px_#000]">
                    <h4 className="text-xs font-black uppercase text-black mb-3">Tambah Lembar Halaman Baru</h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-bold text-black">Layout</label>
                        <select
                          value={newPageLayout}
                          onChange={(e) => setNewPageLayout(e.target.value as YearbookPage['layout'])}
                          className="mt-1 w-full rounded-[2px] border border-black bg-white p-1.5 text-xs font-bold"
                        >
                          <option value="cover">Cover</option>
                          <option value="statement">Sambutan / Statement</option>
                          <option value="contents">Daftar Isi</option>
                          <option value="portrait-grid">Portrait Siswa (Grid)</option>
                          <option value="photo-grid">Galeri Foto (Grid)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-black">Judul Halaman</label>
                        <Input
                          type="text"
                          placeholder="Momen Terbaik Angkatan"
                          value={newPageTitle}
                          onChange={(e) => setNewPageTitle(e.target.value)}
                          className="mt-1 border border-black bg-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-black">Kicker / Label Atas</label>
                        <Input
                          type="text"
                          placeholder="Galeri Foto"
                          value={newPageKicker}
                          onChange={(e) => setNewPageKicker(e.target.value)}
                          className="mt-1 border border-black bg-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex justify-end">
                      <Button
                        type="button"
                        onClick={handleAddPage}
                        className="border border-black bg-[#4150B1] text-xs font-black text-white hover:bg-[#344092]"
                      >
                        + Tambah Halaman Ini
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 border-t-2 border-black pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsFormOpen(false)}
                  className="border-2 border-black bg-white text-xs font-black text-black hover:bg-neutral-100"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="border-2 border-black bg-[#FD5392] text-xs font-black text-black shadow-[3px_3px_0px_#000] hover:bg-[#ff6fa4] active:translate-x-[1px] active:translate-y-[1px]"
                >
                  {isSubmitting ? 'Menyimpan...' : editingYearbook ? 'Simpan Perubahan' : 'Buat Buku Tahunan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Buku */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-[4px] border-2 border-black bg-white p-6 shadow-[8px_8px_0px_0px_#000]">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-[3px] border-2 border-black bg-[#F86F64] text-white shadow-[2px_2px_0px_#000]">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-black text-black">Hapus Buku Tahunan?</h3>
                <p className="text-xs font-semibold text-neutral-600">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>

            <div className="mt-4 rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 text-xs">
              <p className="font-bold text-black">
                Buku: <span className="font-black text-[#FD5392]">{deleteTarget.title}</span> ({deleteTarget.cohort})
              </p>
              <p className="mt-1 font-semibold text-neutral-700">Sekolah: {deleteTarget.schoolName}</p>
              <div className="mt-3 border-t border-neutral-300 pt-2 text-[11px] font-bold text-[#F86F64]">
                ⚠️ PENTING: Menghapus buku ini akan otomatis mencabut hak akses buku dari semua akun member sekolah terkait secara instan (real-time revocation).
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="border-2 border-black bg-white text-xs font-black text-black hover:bg-neutral-100"
              >
                Batal
              </Button>
              <Button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="border-2 border-black bg-[#F86F64] text-xs font-black text-white shadow-[3px_3px_0px_#000] hover:bg-[#e0564b]"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
