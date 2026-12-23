'use client';

import React, { useState, useEffect, useMemo, useTransition, useCallback } from 'react';
import Image from 'next/image';
import {
  MessageSquareQuote,
  Plus,
  Search,
  Star,
  Trash2,
  Edit3,
  AlertTriangle,
  X,
  CheckCircle2,
  Quote,
  School,
  ShieldCheck,
} from 'lucide-react';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { AdminImageInput } from '@/components/admin/AdminImageInput';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import {
  getAdminTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '@/lib/data-service';
import type { Testimonial } from '@/types';

interface TestimonialFormData {
  author: string;
  role: string;
  school: string;
  avatar: string;
  rating: number;
  quote: string;
  year: number;
}

const EMPTY_FORM: TestimonialFormData = {
  author: '',
  role: '',
  school: '',
  avatar: '',
  rating: 5,
  quote: '',
  year: new Date().getFullYear(),
};

export default function AdminTestimonialsPage() {
  const { success, error } = useAdminFeedback();
  const [isPending, startTransition] = useTransition();

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRatingFilter, setSelectedRatingFilter] = useState<number | 'all'>('all');

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TestimonialFormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof TestimonialFormData, string>>>({});

  // Delete Confirmation State
  const [itemToDelete, setItemToDelete] = useState<Testimonial | null>(null);

  // Load Testimonials
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAdminTestimonials();
      setTestimonials(data);
    } catch {
      error({ title: 'Gagal Memuat', message: 'Gagal memuat daftar testimoni.' });
    } finally {
      setIsLoading(false);
    }
  }, [error]);

  useEffect(() => {
    let ignore = false;
    getAdminTestimonials()
      .then((data) => {
        if (!ignore) {
          setTestimonials(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          error({ title: 'Gagal Memuat', message: 'Gagal memuat daftar testimoni.' });
          setIsLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, [error]);

  // Filtered List
  const filteredTestimonials = useMemo(() => {
    return testimonials.filter((item) => {
      const matchSearch =
        item.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.school.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.quote.toLowerCase().includes(searchQuery.toLowerCase());

      const matchRating =
        selectedRatingFilter === 'all' || item.rating === selectedRatingFilter;

      return matchSearch && matchRating;
    });
  }, [testimonials, searchQuery, selectedRatingFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = testimonials.length;
    if (total === 0) return { total: 0, avgRating: 0, schoolsCount: 0 };
    const sumRating = testimonials.reduce((acc, curr) => acc + curr.rating, 0);
    const uniqueSchools = new Set(testimonials.map((t) => t.school.toLowerCase().trim()));
    return {
      total,
      avgRating: (sumRating / total).toFixed(1),
      schoolsCount: uniqueSchools.size,
    };
  }, [testimonials]);

  // Handle Open Create Modal
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      ...EMPTY_FORM,
      year: new Date().getFullYear(),
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Handle Open Edit Modal
  const handleOpenEdit = (item: Testimonial) => {
    setEditingId(item.id);
    setFormData({
      author: item.author,
      role: item.role,
      school: item.school,
      avatar: item.avatar,
      rating: item.rating,
      quote: item.quote,
      year: item.year,
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  // Validate Form
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof TestimonialFormData, string>> = {};

    if (!formData.author.trim()) {
      errors.author = 'Nama klien atau perwakilan sekolah wajib diisi.';
    }
    if (!formData.role.trim()) {
      errors.role = 'Peran/jabatan wajib diisi (misal: Ketua Panitia BTS).';
    }
    if (!formData.school.trim()) {
      errors.school = 'Nama sekolah wajib diisi.';
    }
    if (!formData.quote.trim()) {
      errors.quote = 'Isi kutipan testimoni wajib diisi.';
    }
    if (formData.rating < 1 || formData.rating > 5) {
      errors.rating = 'Pilih rating bintang antara 1 sampai 5.';
    }
    if (!formData.year || formData.year < 2000 || formData.year > 2100) {
      errors.year = 'Tahun angkatan harus valid.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    startTransition(async () => {
      try {
        const payload = {
          author: formData.author.trim(),
          role: formData.role.trim(),
          school: formData.school.trim(),
          quote: formData.quote.trim(),
          rating: Number(formData.rating),
          year: Number(formData.year),
          avatar:
            formData.avatar.trim() ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop',
        };

        if (editingId) {
          const ok = await updateTestimonial(editingId, payload);
          if (ok) {
            success({ title: 'Berhasil', message: 'Testimoni berhasil diperbarui.' });
            setIsFormOpen(false);
            await loadData();
          } else {
            error({ title: 'Gagal', message: 'Gagal memperbarui testimoni.' });
          }
        } else {
          await addTestimonial(payload);
          success({ title: 'Berhasil', message: 'Testimoni baru berhasil ditambahkan.' });
          setIsFormOpen(false);
          await loadData();
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Terjadi kesalahan sistem.';
        error({ title: 'Kesalahan Sistem', message: msg });
      }
    });
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = () => {
    if (!itemToDelete) return;

    startTransition(async () => {
      try {
        const ok = await deleteTestimonial(itemToDelete.id);
        if (ok) {
          success({
            title: 'Testimoni Dihapus',
            message: `Testimoni dari ${itemToDelete.author} berhasil dihapus.`,
          });
          setItemToDelete(null);
          await loadData();
        } else {
          error({ title: 'Gagal Menghapus', message: 'Gagal menghapus testimoni.' });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus testimoni.';
        error({ title: 'Kesalahan', message: msg });
      }
    });
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-black pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FD5392] text-white font-black text-xs uppercase tracking-wider rounded-[3px] border-2 border-black shadow-[2px_2px_0px_0px_#000] mb-3">
            <MessageSquareQuote className="size-4" />
            Social Proof & CMS
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
            Manajemen Testimoni & Ulasan Sekolah
          </h1>
          <p className="text-neutral-600 font-medium text-sm sm:text-base mt-1 max-w-2xl">
            Kelola ulasan nyata dari panitia buku tahunan, kepala sekolah, guru kesiswaan, dan siswa untuk memperkuat kepercayaan publik terhadap kualitas Satukelas Projects.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#00C6AE] hover:bg-[#00b39d] text-black font-black text-sm uppercase tracking-wider rounded-[3px] border-2 border-black shadow-[3px_3px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all self-start md:self-auto cursor-pointer"
        >
          <Plus className="size-5 stroke-[2.5]" />
          Tambah Testimoni
        </button>
      </div>

      {/* Editorial Trust Guidance Banner */}
      <div className="relative border-2 border-black bg-[#FFFDF0] rounded-[3px] p-5 sm:p-6 shadow-[3px_3px_0px_0px_#000] overflow-hidden flex flex-col md:flex-row items-center gap-6">
        <div className="size-20 shrink-0 border-2 border-black bg-white rounded-[3px] shadow-[2px_2px_0px_0px_#000] flex items-center justify-center overflow-hidden">
          <CharacterPerson variant="arms-crossed" className="w-16 h-16 object-contain" />
        </div>
        <div className="space-y-1.5 flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-xs font-black uppercase text-[#FD5392] tracking-wider">
            <ShieldCheck className="size-4" />
            Panduan Kredibilitas & Etika Ulasan
          </div>
          <h3 className="text-base sm:text-lg font-black text-black">
            Prinsip Verifikasi Testimoni Asli
          </h3>
          <p className="text-xs sm:text-sm text-neutral-700 font-medium leading-relaxed">
            Hanya publikasikan testimoni yang telah mendapatkan persetujuan tertulis dari perwakilan sekolah terkait. Jangan membuat ulasan fiktif atau mengubah kutipan kata demi menjaga integritas brand Satukelas Projects.
          </p>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border-2 border-black bg-white p-4 rounded-[3px] shadow-[2px_2px_0px_0px_#000]">
          <div className="text-xs font-black uppercase text-neutral-500 tracking-wider">Total Testimoni</div>
          <div className="text-3xl font-black text-black mt-1">{stats.total}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Ulasan tersimpan</div>
        </div>
        <div className="border-2 border-black bg-white p-4 rounded-[3px] shadow-[2px_2px_0px_0px_#000]">
          <div className="text-xs font-black uppercase text-neutral-500 tracking-wider">Rating Rata-Rata</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-3xl font-black text-black">{stats.avgRating}</span>
            <div className="flex text-[#FFC93E]">
              <Star className="size-5 fill-[#FFC93E] stroke-black stroke-[1.5]" />
            </div>
          </div>
          <div className="text-xs text-neutral-500 mt-0.5">Skala 1.0 s.d. 5.0</div>
        </div>
        <div className="border-2 border-black bg-white p-4 rounded-[3px] shadow-[2px_2px_0px_0px_#000]">
          <div className="text-xs font-black uppercase text-neutral-500 tracking-wider">Sekolah Partner</div>
          <div className="text-3xl font-black text-black mt-1">{stats.schoolsCount}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Instansi terwakili</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="border-2 border-black bg-white p-4 rounded-[3px] shadow-[2px_2px_0px_0px_#000] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berdasarkan nama, sekolah, peran, atau cuplikan ulasan..."
            className="w-full pl-10 pr-4 py-2 border-2 border-black rounded-[3px] text-sm font-medium focus:outline-none focus:bg-[#FFF4F8] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Rating Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-black text-neutral-500 uppercase mr-1 whitespace-nowrap">Rating:</span>
          {(['all', 5, 4, 3] as const).map((starVal) => {
            const isActive = selectedRatingFilter === starVal;
            return (
              <button
                key={String(starVal)}
                onClick={() => setSelectedRatingFilter(starVal)}
                className={`px-3 py-1.5 rounded-[3px] border-2 border-black text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#FFBD12] text-black shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                }`}
              >
                {starVal === 'all' ? 'Semua' : `${starVal} ★`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Testimonials List */}
      {isLoading ? (
        <div className="py-20 text-center border-2 border-dashed border-black bg-white rounded-[3px]">
          <div className="inline-block animate-spin size-8 border-4 border-black border-t-transparent rounded-full mb-3" />
          <p className="font-bold text-sm text-neutral-600">Memuat data testimoni klien...</p>
        </div>
      ) : filteredTestimonials.length === 0 ? (
        <div className="py-16 text-center border-2 border-dashed border-black bg-white rounded-[3px] p-6">
          <MessageSquareQuote className="size-12 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-lg font-black text-black">Tidak ada testimoni yang sesuai</h3>
          <p className="text-neutral-500 text-sm mt-1 max-w-md mx-auto font-medium">
            {searchQuery || selectedRatingFilter !== 'all'
              ? 'Coba sesuaikan kata kunci pencarian atau filter rating bintang Anda.'
              : 'Belum ada data ulasan tersimpan. Klik tombol Tambah Testimoni untuk menambahkan ulasan pertama.'}
          </p>
          {(searchQuery || selectedRatingFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedRatingFilter('all');
              }}
              className="mt-4 px-4 py-2 border-2 border-black bg-[#F8F6EF] hover:bg-white text-xs font-black uppercase rounded-[3px] shadow-[2px_2px_0px_0px_#000] cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTestimonials.map((item) => (
            <div
              key={item.id}
              className="border-2 border-black bg-white rounded-[3px] shadow-[3px_3px_0px_0px_#000] flex flex-col justify-between overflow-hidden group hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000] transition-all"
            >
              <div className="p-5 space-y-4">
                {/* Header Card: Avatar & Meta */}
                <div className="flex items-start gap-3.5">
                  <div className="relative size-14 shrink-0 rounded-[3px] border-2 border-black overflow-hidden bg-[#F8F6EF] shadow-[2px_2px_0px_0px_#000]">
                    {item.avatar ? (
                      <Image
                        src={item.avatar}
                        alt={item.author}
                        fill
                        sizes="56px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center font-black text-lg text-black bg-[#FD5392]">
                        {item.author.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-black text-base text-black truncate">{item.author}</h4>
                      <span className="shrink-0 px-2 py-0.5 bg-[#F8F6EF] border border-black text-[10px] font-black uppercase rounded-[2px]">
                        {item.year}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#FD5392] truncate">{item.role}</p>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-600 mt-0.5 truncate">
                      <School className="size-3.5 shrink-0" />
                      <span className="truncate">{item.school}</span>
                    </div>
                  </div>
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-1 py-1 px-2.5 bg-[#FFFDF0] border border-black rounded-[3px] w-fit">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`size-3.5 stroke-black stroke-[1.5] ${
                        idx < item.rating ? 'fill-[#FFC93E] text-[#FFC93E]' : 'fill-neutral-200 text-neutral-300'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-black text-black ml-1.5">{item.rating}.0</span>
                </div>

                {/* Speech Bubble Quote */}
                <div className="relative bg-[#F8F6EF] border-2 border-black rounded-[3px] p-3.5 text-xs sm:text-sm font-medium text-neutral-800 leading-relaxed shadow-[2px_2px_0px_0px_#000]">
                  <Quote className="size-4 text-[#FD5392] mb-1 opacity-70" />
                  <p className="italic line-clamp-4">“{item.quote}”</p>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="border-t-2 border-black bg-[#FAFAFA] p-3 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEdit(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-neutral-100 text-black border-2 border-black rounded-[3px] text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                >
                  <Edit3 className="size-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => setItemToDelete(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FFF0F0] hover:bg-[#FFE0E0] text-red-600 border-2 border-black rounded-[3px] text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog Form Tambah / Edit Testimoni */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white border-2 border-black rounded-[3px] shadow-[6px_6px_0px_0px_#000] p-6 my-8 space-y-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <div className="flex items-center gap-2.5">
                <div className="size-9 bg-[#FD5392] text-white rounded-[3px] border-2 border-black shadow-[2px_2px_0px_0px_#000] flex items-center justify-center">
                  <MessageSquareQuote className="size-5" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-black">
                    {editingId ? 'Edit Testimoni Klien' : 'Tambah Testimoni Baru'}
                  </h3>
                  <p className="text-xs text-neutral-600 font-medium">
                    {editingId
                      ? 'Perbarui data ulasan dan verifikasi kembali kutipan.'
                      : 'Masukkan data ulasan sekolah yang telah terverifikasi izinnya.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="size-8 rounded-[3px] border-2 border-black flex items-center justify-center hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Author Name */}
                <div>
                  <label className="block text-xs font-black uppercase text-black mb-1">
                    Nama Klien / Perwakilan *
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="Contoh: Sarah Amelia / Drs. Bambang"
                    className="w-full px-3.5 py-2.5 border-2 border-black rounded-[3px] text-sm font-medium focus:outline-none focus:bg-[#FFF4F8]"
                  />
                  {formErrors.author && (
                    <p className="text-xs font-bold text-red-600 mt-1">{formErrors.author}</p>
                  )}
                </div>

                {/* Role / Jabatan */}
                <div>
                  <label className="block text-xs font-black uppercase text-black mb-1">
                    Peran / Jabatan *
                  </label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="Contoh: Ketua Panitia BTS / Waka Kesiswaan"
                    className="w-full px-3.5 py-2.5 border-2 border-black rounded-[3px] text-sm font-medium focus:outline-none focus:bg-[#FFF4F8]"
                  />
                  {formErrors.role && (
                    <p className="text-xs font-bold text-red-600 mt-1">{formErrors.role}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* School Name */}
                <div>
                  <label className="block text-xs font-black uppercase text-black mb-1">
                    Nama Sekolah *
                  </label>
                  <input
                    type="text"
                    value={formData.school}
                    onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                    placeholder="Contoh: SMAN 1 Surabaya"
                    className="w-full px-3.5 py-2.5 border-2 border-black rounded-[3px] text-sm font-medium focus:outline-none focus:bg-[#FFF4F8]"
                  />
                  {formErrors.school && (
                    <p className="text-xs font-bold text-red-600 mt-1">{formErrors.school}</p>
                  )}
                </div>

                {/* Year */}
                <div>
                  <label className="block text-xs font-black uppercase text-black mb-1">
                    Tahun Angkatan / Kerjasama *
                  </label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    min="2000"
                    max="2100"
                    className="w-full px-3.5 py-2.5 border-2 border-black rounded-[3px] text-sm font-medium focus:outline-none focus:bg-[#FFF4F8]"
                  />
                  {formErrors.year && (
                    <p className="text-xs font-bold text-red-600 mt-1">{formErrors.year}</p>
                  )}
                </div>
              </div>

              {/* Rating Selector */}
              <div>
                <label className="block text-xs font-black uppercase text-black mb-1">
                  Rating Bintang *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const isSelected = starVal <= formData.rating;
                    return (
                      <button
                        type="button"
                        key={starVal}
                        onClick={() => setFormData({ ...formData, rating: starVal })}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`size-7 stroke-black stroke-[1.5] ${
                            isSelected ? 'fill-[#FFC93E] text-[#FFC93E]' : 'fill-neutral-200 text-neutral-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-sm font-black text-black ml-2">
                    {formData.rating} dari 5 Bintang
                  </span>
                </div>
                {formErrors.rating && (
                  <p className="text-xs font-bold text-red-600 mt-1">{formErrors.rating}</p>
                )}
              </div>

              {/* Avatar Image Input */}
              <div>
                <AdminImageInput
                  label="Foto Avatar / Profil Siswa/Guru"
                  value={formData.avatar}
                  onChange={(url) => setFormData({ ...formData, avatar: url })}
                  aspectRatio="square"
                  helpText="Opsional. Format JPG, PNG, atau WebP. Jika kosong, akan menggunakan foto default."
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              {/* Quote Text */}
              <div>
                <label className="block text-xs font-black uppercase text-black mb-1">
                  Isi Kutipan Ulasan / Testimoni *
                </label>
                <textarea
                  rows={4}
                  value={formData.quote}
                  onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                  placeholder="Tulis ulasan otentik dari klien secara jujur dan transparan..."
                  className="w-full px-3.5 py-2.5 border-2 border-black rounded-[3px] text-sm font-medium focus:outline-none focus:bg-[#FFF4F8]"
                />
                {formErrors.quote && (
                  <p className="text-xs font-bold text-red-600 mt-1">{formErrors.quote}</p>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  disabled={isPending}
                  className="px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-black border-2 border-black rounded-[3px] text-xs font-black uppercase cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#00C6AE] hover:bg-[#00b39d] text-black border-2 border-black rounded-[3px] text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <div className="size-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      {editingId ? 'Simpan Perubahan' : 'Terbitkan Testimoni'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Dialog Konfirmasi Hapus */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white border-2 border-black rounded-[3px] shadow-[6px_6px_0px_0px_#000] p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="size-10 bg-red-100 rounded-[3px] border-2 border-black shadow-[2px_2px_0px_0px_#000] flex items-center justify-center shrink-0">
                <AlertTriangle className="size-6 text-red-600" />
              </div>
              <h3 className="text-lg font-black text-black">Hapus Testimoni Klien?</h3>
            </div>

            <p className="text-xs sm:text-sm text-neutral-700 font-medium">
              Apakah Anda yakin ingin menghapus ulasan dari{' '}
              <strong className="text-black font-black">{itemToDelete.author}</strong> ({itemToDelete.school})? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="bg-[#FFF4F8] border border-black p-3 rounded-[3px] text-xs font-medium italic text-neutral-700">
              “{itemToDelete.quote.slice(0, 100)}...”
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                disabled={isPending}
                className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-black border-2 border-black rounded-[3px] text-xs font-black uppercase cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isPending}
                className="px-5 py-2 bg-[#FD5392] hover:bg-[#e04580] text-white border-2 border-black rounded-[3px] text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-50"
              >
                {isPending ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
