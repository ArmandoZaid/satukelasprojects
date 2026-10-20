'use client';

import { useState, useEffect, useId, useMemo } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Users,
  CheckCircle2,
  XCircle,
  FileUp,
  Plus,
  Pencil,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import type { School } from '@/lib/schools-shared';
import { SchoolDialog } from '@/components/admin/SchoolDialog';
import type { YearbookRecord } from '@/lib/yearbook-management';
import { YearbookPdfUpload } from '@/components/admin/YearbookPdfUpload';
import {
  filterYearbooksBySchool,
  isPdfYearbook,
  toggleYearbookPublishStatus,
  deleteYearbookRecord,
  uploadYearbookCover,
  deleteYearbookCover,
  updateYearbookTitle,
} from '@/components/admin/yearbook-pdf-state';

export default function AdminYearbooksPage() {
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('');
  const [schools, setSchools] = useState<School[]>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(true);
  const [schoolsError, setSchoolsError] = useState('');
  const [schoolLoadVersion, setSchoolLoadVersion] = useState(0);
  const [yearbooks, setYearbooks] = useState<YearbookRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');

  // School modal state
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [schoolFormData, setSchoolFormData] = useState({
    name: '',
    city: 'Surabaya',
    established_year: '',
    address: '',
  });
  const [schoolFormError, setSchoolFormError] = useState('');
  const [isSubmittingSchool, setIsSubmittingSchool] = useState(false);

  // School delete modal state
  const [deleteSchoolTarget, setDeleteSchoolTarget] = useState<School | null>(null);
  const [isDeletingSchool, setIsDeletingSchool] = useState(false);
  const [deleteSchoolError, setDeleteSchoolError] = useState('');

  // Replacement target state
  const [replacementTarget, setReplacementTarget] = useState<YearbookRecord | null>(null);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<YearbookRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Cover & Title modal state
  const [coverTarget, setCoverTarget] = useState<YearbookRecord | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [isUpdatingCover, setIsUpdatingCover] = useState<boolean>(false);
  const [coverModalError, setCoverModalError] = useState<string>('');

  // Toggling status state
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const schoolSelectId = useId();
  const { success, error: feedbackError } = useAdminFeedback();

  // Books and schools load independently so one failure cannot hide the other.
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      setLoadError('');
      try {
        const res = await fetch('/api/admin/yearbooks');

        if (!res.ok) {
          throw new Error('Gagal memuat data buku tahunan.');
        }
        const data = (await res.json()) as YearbookRecord[];
        if (isMounted) {
          setYearbooks(data);
        }

      } catch (err) {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Periksa koneksi lalu coba kembali.';
          setLoadError(message);
          feedbackError({
            title: 'Gagal Memuat Data',
            message,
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
  }, [feedbackError]);

  useEffect(() => {
    let mounted = true;
    async function loadSchools() {
      try {
        const res = await fetch('/api/admin/schools');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal memuat sekolah.');
        if (!Array.isArray(data)) throw new Error('Respons daftar sekolah tidak valid.');
        if (mounted) setSchools(data);
      } catch (err) {
        if (mounted) {
          setSchools([]);
          setSchoolsError(err instanceof Error ? err.message : 'Gagal memuat sekolah.');
        }
      } finally {
        if (mounted) setSchoolsLoading(false);
      }
    }
    void loadSchools();
    return () => { mounted = false; };
  }, [schoolLoadVersion]);

  const selectedSchool = useMemo(() => schools.find((s) => s.id === selectedSchoolId), [selectedSchoolId, schools]);

  const schoolYearbooks = useMemo(() => {
    return filterYearbooksBySchool(yearbooks, selectedSchoolId);
  }, [yearbooks, selectedSchoolId]);

  const handleSchoolChange = (newSchoolId: string) => {
    setSelectedSchoolId(newSchoolId);
    setReplacementTarget(null);
    setDeleteTarget(null);
  };

  const handleOpenAddSchool = () => {
    setEditingSchool(null);
    setSchoolFormData({
      name: '',
      city: 'Surabaya',
      established_year: '',
      address: '',
    });
    setSchoolFormError('');
    setIsSchoolModalOpen(true);
  };

  const handleOpenEditSchool = () => {
    if (!selectedSchool) return;
    setEditingSchool(selectedSchool);
    setSchoolFormData({
      name: selectedSchool.name,
      city: selectedSchool.city || 'Surabaya',
      established_year: selectedSchool.established_year ? String(selectedSchool.established_year) : '',
      address: selectedSchool.address || '',
    });
    setSchoolFormError('');
    setIsSchoolModalOpen(true);
  };

  const handleSubmitSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolFormData.name.trim() || !schoolFormData.city.trim()) {
      setSchoolFormError('Nama sekolah dan kota wajib diisi.');
      return;
    }
    const payload = {
      name: schoolFormData.name.trim(),
      city: schoolFormData.city.trim(),
      established_year: schoolFormData.established_year ? Number(schoolFormData.established_year) : null,
      address: schoolFormData.address.trim() || null,
    };
    setIsSubmittingSchool(true);
    setSchoolFormError('');

    try {
      if (editingSchool) {
        const res = await fetch(`/api/admin/schools/${editingSchool.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Gagal memperbarui data sekolah.');
        }
        const updated = json.data as School;
        setSchools((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        success({
          title: 'Sekolah Diperbarui',
          message: `Data "${updated.name}" berhasil diperbarui.`,
        });
      } else {
        const res = await fetch('/api/admin/schools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Gagal menambahkan sekolah baru.');
        }
        const created = json as School;
        setSchools((prev) => [...prev, created]);
        handleSchoolChange(created.id);
        success({
          title: 'Sekolah Ditambahkan',
          message: `Sekolah "${created.name}" berhasil didaftarkan dan dipilih.`,
        });
      }
      setIsSchoolModalOpen(false);
    } catch (err) {
      setSchoolFormError(err instanceof Error ? err.message : 'Terjadi kesalahan pada server.');
    } finally {
      setIsSubmittingSchool(false);
    }
  };

  const handleConfirmDeleteSchool = async () => {
    if (!deleteSchoolTarget) return;
    setIsDeletingSchool(true);
    setDeleteSchoolError('');
    try {
      const res = await fetch(`/api/admin/schools/${deleteSchoolTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || json.success !== true) {
        throw new Error(json.error || 'Gagal menghapus sekolah.');
      }
      setSchools((prev) => prev.filter((s) => s.id !== deleteSchoolTarget.id));
      if (selectedSchoolId === deleteSchoolTarget.id) {
        handleSchoolChange('');
      }
      success({
        title: 'Sekolah Dihapus',
        message: `Sekolah "${deleteSchoolTarget.name}" berhasil dihapus.`,
      });
      setDeleteSchoolTarget(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus sekolah.';
      setDeleteSchoolError(message);
      feedbackError({
        title: 'Penghapusan Ditolak',
        message,
      });
    } finally {
      setIsDeletingSchool(false);
    }
  };

  const handleUploadSuccess = (updatedBook: YearbookRecord) => {
    setYearbooks((prev) => {
      const exists = prev.some((b) => b.id === updatedBook.id);
      if (exists) {
        return prev.map((b) => (b.id === updatedBook.id ? updatedBook : b));
      }
      return [updatedBook, ...prev];
    });
    setReplacementTarget(null);
  };

  const handleTogglePublish = async (book: YearbookRecord) => {
    setTogglingId(book.id);
    const nextStatus = !book.isPublished;
    try {
      const updated = await toggleYearbookPublishStatus({
        id: book.id,
        nextStatus,
      });

      setYearbooks((prev) =>
        prev.map((item) => (item.id === book.id ? { ...item, isPublished: updated.isPublished } : item))
      );

      success({
        title: nextStatus ? 'Buku Diterbitkan' : 'Buku Dijadikan Draf',
        message: nextStatus
          ? `Buku "${book.title}" kini aktif dan dapat dibaca oleh member sekolah.`
          : `Akses pembaca untuk "${book.title}" berhasil dinonaktifkan (draf).`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengubah status terbit.';
      feedbackError({
        title: 'Gagal Mengubah Status',
        message,
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteYearbookRecord({ id: deleteTarget.id });

      setYearbooks((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      success({
        title: 'Buku Dihapus',
        message: `Buku "${deleteTarget.title}" berhasil dihapus.`,
      });
      if (replacementTarget?.id === deleteTarget.id) {
        setReplacementTarget(null);
      }
      setDeleteTarget(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus buku tahunan.';
      feedbackError({
        title: 'Gagal Menghapus Buku',
        message,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenCoverModal = (book: YearbookRecord) => {
    setCoverTarget(book);
    setEditingTitle(book.title);
    setCoverFile(null);
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverPreview(null);
    setCoverModalError('');
  };

  const handleCloseCoverModal = () => {
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverTarget(null);
    setCoverFile(null);
    setCoverPreview(null);
    setCoverModalError('');
  };

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCoverModalError('');
    const files = e.target.files;
    if (!files || files.length === 0) {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
      setCoverFile(null);
      setCoverPreview(null);
      return;
    }
    const file = files[0];
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      setCoverModalError('Format file sampul harus berupa JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setCoverModalError('Ukuran file sampul melebihi batas 3 MB.');
      return;
    }
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSaveCoverAndTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coverTarget) return;
    setIsUpdatingCover(true);
    setCoverModalError('');

    try {
      let currentBook = coverTarget;

      // Update title if changed
      const trimmedTitle = editingTitle.trim();
      if (trimmedTitle && trimmedTitle !== coverTarget.title) {
        currentBook = await updateYearbookTitle({
          id: coverTarget.id,
          title: trimmedTitle,
        });
      }

      // Update cover image if new file selected
      if (coverFile) {
        currentBook = await uploadYearbookCover({
          id: coverTarget.id,
          file: coverFile,
        });
      }

      setYearbooks((prev) =>
        prev.map((b) => (b.id === currentBook.id ? currentBook : b))
      );

      success({
        title: 'Buku Diperbarui',
        message: `Kustomisasi buku "${currentBook.title}" berhasil disimpan.`,
      });

      handleCloseCoverModal();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui buku.';
      setCoverModalError(msg);
      feedbackError({
        title: 'Gagal Memperbarui',
        message: msg,
      });
    } finally {
      setIsUpdatingCover(false);
    }
  };

  const handleDeleteCover = async () => {
    if (!coverTarget) return;
    setIsUpdatingCover(true);
    setCoverModalError('');
    try {
      const updated = await deleteYearbookCover({ id: coverTarget.id });
      setYearbooks((prev) =>
        prev.map((b) => (b.id === updated.id ? { ...b, coverImage: undefined } : b))
      );
      setCoverTarget((prev) => (prev ? { ...prev, coverImage: undefined } : null));
      success({
        title: 'Sampul Dihapus',
        message: `Sampul kustom untuk "${coverTarget.title}" berhasil dihapus (kembali ke default).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus sampul.';
      setCoverModalError(msg);
      feedbackError({
        title: 'Gagal Menghapus Sampul',
        message: msg,
      });
    } finally {
      setIsUpdatingCover(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6 text-black">
      {/* Page Header */}
      <header className="border-b-2 border-black pb-5">
        <div className="inline-block border-2 border-black bg-[#FD5392] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_#000]">
          Buku Digital PDF
        </div>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Buku tahunan PDF</h1>
        <p className="mt-2 max-w-prose text-sm font-medium text-neutral-700">
          Pilih sekolah mitra untuk mengunggah dokumen PDF buku tahunan siap baca, mengganti file PDF, serta mengelola status terbit buku.
        </p>
      </header>

      {/* School Context Selector */}
      <section className="min-w-0 rounded-[3px] border-2 border-black bg-white p-4 sm:p-5 shadow-[3px_3px_0px_#000]">
        <label htmlFor={schoolSelectId} className="block text-sm font-black">
          Sekolah
        </label>
        <p className="mt-1 text-xs font-medium text-neutral-600">
          Pilih sekolah terlebih dahulu sebelum mengunggah atau mengelola buku tahunan.
        </p>
        <select
          id={schoolSelectId}
          value={selectedSchoolId}
          onChange={(e) => handleSchoolChange(e.target.value)}
          disabled={schoolsLoading || Boolean(schoolsError) || !schools.length}
          className="mt-3 min-h-11 w-full min-w-0 max-w-xl rounded-[3px] border-2 border-black bg-white px-3 py-2 text-sm font-semibold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <option value="">Pilih sekolah</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>
              {school.name}
            </option>
          ))}
        </select>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="button" onClick={handleOpenAddSchool} className="min-h-11 border-2 border-black bg-[#FD5392] text-black shadow-[3px_3px_0px_#000]">
            <Plus className="mr-2 size-4" aria-hidden="true" />Tambah sekolah
          </Button>
          {selectedSchool && <>
            <Button type="button" variant="outline" onClick={handleOpenEditSchool} className="min-h-11 border-2 border-black">
              <Pencil className="mr-2 size-4" aria-hidden="true" />Edit sekolah
            </Button>
            <Button type="button" variant="outline" onClick={() => { setDeleteSchoolError(''); setDeleteSchoolTarget(selectedSchool); }} className="min-h-11 border-2 border-black bg-[#F86F64]">
              <Trash2 className="mr-2 size-4" aria-hidden="true" />Hapus sekolah
            </Button>
          </>}
        </div>
        {schoolsLoading && <p role="status" className="mt-3 text-sm font-semibold">Memuat daftar sekolah...</p>}
        {schoolsError && <div className="mt-3 border-2 border-black bg-[#FFF9F1] p-3">
          <p role="alert" className="text-sm font-bold">{schoolsError}</p>
          <Button type="button" variant="outline" className="mt-2 min-h-11" onClick={() => { setSchoolsLoading(true); setSchoolsError(''); setSchoolLoadVersion((v) => v + 1); }}>Coba muat sekolah lagi</Button>
        </div>}
        {!schoolsLoading && !schoolsError && schools.length === 0 && <p role="status" className="mt-3 text-sm font-semibold">Belum ada sekolah. Tambahkan sekolah untuk mulai mengunggah PDF.</p>}
        {selectedSchool && <div className="mt-4 border-t-2 border-black pt-3 text-sm">
          <p className="font-black">{selectedSchool.name}</p>
          <p>{selectedSchool.city}{selectedSchool.established_year ? ` • Berdiri ${selectedSchool.established_year}` : ''}</p>
          {selectedSchool.address && <p className="mt-1 break-words text-neutral-600">{selectedSchool.address}</p>}
          <p className="mt-2 text-xs text-neutral-600">Sekolah hanya dapat dihapus jika tidak memiliki buku digital atau member terkait.</p>
        </div>}
      </section>

      {/* No School Selected Empty State */}
      {!selectedSchoolId && (
        <div
          role="status"
          className="rounded-[3px] border-2 border-dashed border-black bg-[#FFF9F1] p-6 text-center text-sm font-semibold text-neutral-800"
        >
          <p className="font-bold">Pilih sekolah untuk mengunggah dan mengelola PDF buku tahunan.</p>
          <p className="mt-1 text-xs font-medium text-neutral-600">
            Daftar buku tahunan dan form pengunggahan akan ditampilkan setelah sekolah dipilih.
          </p>
        </div>
      )}

      {/* School Selected View */}
      {selectedSchoolId && selectedSchool && (
        <div className="space-y-6">
          {/* Member Assignment Reminder */}
          <div className="rounded-[3px] border-2 border-black bg-[#FFF9F1] p-4 shadow-[3px_3px_0px_#000] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[3px] border-2 border-black bg-[#FD5392] text-black shadow-[2px_2px_0px_#000]">
                <Users className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-black text-black">Akses Pembaca &amp; Penugasan Member</h2>
                <p className="text-xs font-medium text-neutral-700">
                  Setelah PDF diunggah, tetapkan akses pembaca untuk siswa/alumni sekolah ini melalui menu anggota.
                </p>
              </div>
            </div>
            <Link
              href="/admin/members"
              className="inline-flex min-h-11 items-center justify-center rounded-[3px] border-2 border-black bg-white px-4 py-2 text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#F8F6EF] shrink-0"
            >
              Kelola Member &rarr;
            </Link>
          </div>

          {/* PDF Upload Component */}
          <section aria-labelledby="upload-section-heading">
            <h2 id="upload-section-heading" className="sr-only">
              Unggah Dokumen PDF Buku Tahunan
            </h2>
            <YearbookPdfUpload
              key={replacementTarget?.id || selectedSchool.id}
              schoolId={selectedSchool.id}
              schoolName={selectedSchool.name}
              replacementTarget={replacementTarget}
              onCancelReplacement={() => setReplacementTarget(null)}
              onUploadSuccess={handleUploadSuccess}
            />
          </section>

          {/* School Yearbook List Table */}
          <section aria-labelledby="yearbooks-list-heading" className="min-w-0 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b-2 border-black pb-3">
              <div>
                <h2 id="yearbooks-list-heading" className="text-lg font-black tracking-tight text-black">
                  Daftar Buku Tahunan ({selectedSchool.name})
                </h2>
                <p className="text-xs font-medium text-neutral-600">
                  Buku tahunan format PDF dapat langsung dibuka tautan resminya atau diganti dokumen terbarunya.
                </p>
              </div>
              <span className="text-xs font-black text-neutral-700">
                Total: {schoolYearbooks.length} buku
              </span>
            </div>

            {isLoading && (
              <div
                role="status"
                className="rounded-[3px] border-2 border-black bg-white p-6 text-center text-sm font-bold text-neutral-700"
              >
                <RefreshCw className="mx-auto mb-2 size-5 animate-spin text-[#FD5392]" />
                Memuat data buku tahunan...
              </div>
            )}

            {!isLoading && loadError && (
              <div
                role="alert"
                className="rounded-[3px] border-2 border-black bg-[#F86F64] p-4 text-xs font-black text-black"
              >
                Gagal memuat data: {loadError}
              </div>
            )}

            {!isLoading && !loadError && schoolYearbooks.length === 0 && (
              <div
                role="status"
                className="rounded-[3px] border-2 border-dashed border-black bg-white p-8 text-center text-sm font-bold text-neutral-700"
              >
                Belum ada buku tahunan untuk sekolah ini. Unggah dokumen PDF pertama menggunakan formulir di atas.
              </div>
            )}

            {!isLoading && schoolYearbooks.length > 0 && (
              <div className="min-w-0 overflow-hidden rounded-[3px] border-2 border-black bg-white shadow-[3px_3px_0px_#000]">
                <div className="overflow-x-auto min-w-0">
                  <table className="w-full text-left text-xs text-black border-collapse">
                    <thead className="border-b-2 border-black bg-[#FFF9F1] font-black uppercase tracking-wider text-black">
                      <tr>
                        <th scope="col" className="p-3 sm:p-4 w-16">Sampul</th>
                        <th scope="col" className="p-3 sm:p-4">Judul &amp; Angkatan</th>
                        <th scope="col" className="p-3 sm:p-4">Format Dokumen</th>
                        <th scope="col" className="p-3 sm:p-4">Status</th>
                        <th scope="col" className="p-3 sm:p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-neutral-200 font-semibold">
                      {schoolYearbooks.map((book) => {
                        const isPdf = isPdfYearbook(book);
                        return (
                          <tr key={book.id} className="hover:bg-neutral-50 transition-colors">
                            <td className="p-3 sm:p-4 align-top">
                              {book.coverImage ? (
                                <div className="relative size-12 sm:size-14 rounded-[2px] border-2 border-black overflow-hidden shadow-[2px_2px_0px_#000] shrink-0 bg-neutral-100">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={book.coverImage}
                                    alt={`Sampul ${book.title}`}
                                    className="size-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="flex flex-col items-center justify-center size-12 sm:size-14 rounded-[2px] border-2 border-black bg-[#FFF9F1] shadow-[2px_2px_0px_#000] shrink-0 p-1 text-center">
                                  <ImageIcon className="size-4 text-neutral-400 mb-0.5" />
                                  <span className="text-[8px] font-black uppercase tracking-tight text-neutral-600 leading-none">Default</span>
                                </div>
                              )}
                            </td>

                            <td className="p-3 sm:p-4 align-top">
                              <p className="font-black text-black text-sm">{book.title}</p>
                              <p className="text-neutral-600 mt-0.5">{book.cohort || `Tahun ${book.year}`}</p>
                              {book.coverImage && (
                                <span className="inline-block mt-1 border border-black bg-[#8766AC] px-1.5 py-0.2 text-[9px] font-black uppercase text-white">
                                  Sampul Kustom
                                </span>
                              )}
                            </td>

                            <td className="p-3 sm:p-4 align-top">
                              {isPdf && book.pdf ? (
                                <div className="space-y-1">
                                  <span className="inline-block border border-black bg-[#00C6AE] px-2 py-0.5 text-[10px] font-black text-black">
                                    PDF
                                  </span>
                                  <p className="text-[11px] font-bold text-neutral-800 break-all">
                                    {book.pdf.originalName || book.pdf.filename}
                                  </p>
                                  <p className="text-[10px] text-neutral-500 font-medium">
                                    {book.pdf.pageCount > 0 ? `${book.pdf.pageCount} hal.` : '-'}
                                  </p>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <span className="inline-block border border-black bg-[#F6BF75] px-2 py-0.5 text-[10px] font-black text-black">
                                    Legacy
                                  </span>
                                  <p className="text-[11px] text-neutral-500">
                                    {book.pages?.length ? `${book.pages.length} halaman foto` : 'Buku lama'}
                                  </p>
                                </div>
                              )}
                            </td>

                            <td className="p-3 sm:p-4 align-top">
                              <div className="space-y-2">
                                <span
                                  className={`inline-flex items-center gap-1 border border-black px-2 py-0.5 text-[10px] font-black ${
                                    book.isPublished ? 'bg-[#00C6AE] text-black' : 'bg-neutral-200 text-neutral-700'
                                  }`}
                                >
                                  {book.isPublished ? (
                                    <>
                                      <CheckCircle2 className="size-3" />
                                      Terbit
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="size-3" />
                                      Draf
                                    </>
                                  )}
                                </span>
                                <div>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleTogglePublish(book)}
                                    disabled={togglingId === book.id}
                                    className="h-8 min-h-8 px-2 text-[11px] font-black border border-black"
                                  >
                                    {togglingId === book.id
                                      ? 'Memproses...'
                                      : book.isPublished
                                      ? 'Jadikan Draf'
                                      : 'Terbitkan'}
                                  </Button>
                                </div>
                              </div>
                            </td>

                            <td className="p-3 sm:p-4 align-top text-right">
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                {isPdf && book.pdf?.url && (
                                  <a
                                    href={book.pdf.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-11 items-center justify-center rounded-[3px] border-2 border-black bg-white px-3 py-1.5 text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#F8F6EF]"
                                    title="Buka dokumen PDF di tab baru"
                                  >
                                    <ExternalLink className="mr-1 size-3.5" />
                                    <span>Buka PDF</span>
                                  </a>
                                )}

                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenCoverModal(book)}
                                  className="min-h-11 border-2 border-black bg-white px-3 text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#FFF9F1]"
                                  title="Kelola sampul dan ubah nama buku"
                                >
                                  <ImageIcon className="mr-1 size-3.5 text-[#FD5392]" />
                                  <span>Sampul &amp; Judul</span>
                                </Button>

                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setReplacementTarget(book)}
                                  className="min-h-11 border-2 border-black bg-white px-3 text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#FFF9F1]"
                                  title="Ganti file PDF untuk buku ini"
                                >
                                  <FileUp className="mr-1 size-3.5" />
                                  <span>Ganti PDF</span>
                                </Button>

                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteTarget(book)}
                                  className="min-h-11 border-2 border-black bg-[#F86F64] px-3 text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#e0564b]"
                                  title="Hapus buku tahunan"
                                >
                                  <Trash2 className="size-3.5" />
                                  <span className="sr-only sm:not-sr-only sm:ml-1">Hapus</span>
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {isSchoolModalOpen && <SchoolDialog title={editingSchool ? 'Edit sekolah' : 'Tambah sekolah'} busy={isSubmittingSchool} onClose={() => setIsSchoolModalOpen(false)}>
        <form onSubmit={handleSubmitSchool} className="space-y-4">
          <div>
            <label htmlFor="school-name" className="block text-sm font-black">Nama sekolah</label>
            <input id="school-name" required minLength={2} maxLength={100} value={schoolFormData.name} disabled={isSubmittingSchool}
              onChange={(e) => setSchoolFormData((v) => ({ ...v, name: e.target.value }))}
              className="mt-1 min-h-11 w-full border-2 border-black bg-[#F8F6EF] px-3 text-sm focus-visible:outline-4" />
          </div>
          <div>
            <label htmlFor="school-city" className="block text-sm font-black">Kota</label>
            <input id="school-city" required maxLength={100} value={schoolFormData.city} disabled={isSubmittingSchool}
              onChange={(e) => setSchoolFormData((v) => ({ ...v, city: e.target.value }))}
              className="mt-1 min-h-11 w-full border-2 border-black bg-[#F8F6EF] px-3 text-sm focus-visible:outline-4" />
          </div>
          <div>
            <label htmlFor="school-year" className="block text-sm font-black">Tahun berdiri (opsional)</label>
            <input id="school-year" type="number" min={1800} max={2100} step={1} value={schoolFormData.established_year} disabled={isSubmittingSchool}
              onChange={(e) => setSchoolFormData((v) => ({ ...v, established_year: e.target.value }))}
              className="mt-1 min-h-11 w-full border-2 border-black bg-[#F8F6EF] px-3 text-sm focus-visible:outline-4" />
          </div>
          <div>
            <label htmlFor="school-address" className="block text-sm font-black">Alamat (opsional)</label>
            <textarea id="school-address" maxLength={500} rows={3} value={schoolFormData.address} disabled={isSubmittingSchool}
              onChange={(e) => setSchoolFormData((v) => ({ ...v, address: e.target.value }))}
              className="mt-1 w-full border-2 border-black bg-[#F8F6EF] p-3 text-sm focus-visible:outline-4" />
          </div>
          {schoolFormError && <p role="alert" className="border-2 border-black bg-[#FFF9F1] p-3 text-sm font-bold">{schoolFormError}</p>}
          <div className="flex flex-wrap justify-end gap-3 border-t-2 border-black pt-4">
            <Button type="button" variant="outline" disabled={isSubmittingSchool} onClick={() => setIsSchoolModalOpen(false)} className="min-h-11">Batal</Button>
            <Button type="submit" disabled={isSubmittingSchool} className="min-h-11 border-2 border-black bg-[#FD5392] text-black">{isSubmittingSchool ? 'Menyimpan...' : editingSchool ? 'Simpan perubahan' : 'Simpan sekolah'}</Button>
          </div>
        </form>
      </SchoolDialog>}

      {deleteSchoolTarget && <SchoolDialog title="Hapus sekolah?" busy={isDeletingSchool} onClose={() => setDeleteSchoolTarget(null)}>
        <p className="break-words text-sm">Hapus <strong>{deleteSchoolTarget.name}</strong> dari daftar sekolah? Tindakan ini tidak dapat dibatalkan.</p>
        <p className="mt-3 border-2 border-black bg-[#FFF9F1] p-3 text-sm">Penghapusan ditolak jika masih ada buku digital atau member terkait. Tidak ada buku atau akun yang ikut dihapus.</p>
        {deleteSchoolError && <p role="alert" className="mt-3 text-sm font-bold">{deleteSchoolError}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" disabled={isDeletingSchool} onClick={() => setDeleteSchoolTarget(null)} className="min-h-11">Batal</Button>
          <Button type="button" disabled={isDeletingSchool} onClick={handleConfirmDeleteSchool} className="min-h-11 border-2 border-black bg-[#F86F64] text-black">{isDeletingSchool ? 'Menghapus...' : 'Ya, hapus sekolah'}</Button>
        </div>
      </SchoolDialog>}

      {/* Inline Delete Confirmation Dialog (No window.confirm) */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-[3px] border-2 border-black bg-white p-5 sm:p-6 shadow-[5px_5px_0px_#000]">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[3px] border-2 border-black bg-[#F86F64] text-black shadow-[2px_2px_0px_#000]">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <h3 id="delete-dialog-title" className="text-base font-black text-black">
                  Hapus Buku Tahunan?
                </h3>
                <p className="mt-1 text-xs font-medium text-neutral-600">
                  Tindakan ini permanen dan tidak dapat dibatalkan.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 text-xs">
              <p className="font-bold text-black">
                Buku: <span className="font-black text-[#FD5392]">{deleteTarget.title}</span>
              </p>
              <p className="mt-1 font-semibold text-neutral-700">
                Sekolah: {deleteTarget.schoolName}
              </p>
              <div className="mt-2 border-t border-neutral-300 pt-2 text-[11px] font-bold text-[#F86F64]">
                Perhatian: Menghapus buku ini akan mencabut akses bagi semua member sekolah terkait.
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="min-h-11 w-full sm:w-auto border-2 border-black text-xs font-black"
              >
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="min-h-11 w-full sm:w-auto border-2 border-black bg-[#F86F64] text-xs font-black text-black shadow-[2px_2px_0px_#000] hover:bg-[#e0564b]"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Cover & Title Management Modal */}
      {coverTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cover-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
        >
          <div className="w-full max-w-lg rounded-[3px] border-2 border-black bg-white p-5 sm:p-6 shadow-[5px_5px_0px_#000] my-8">
            <div className="flex items-start justify-between gap-3 border-b-2 border-black pb-4">
              <div>
                <span className="inline-block border border-black bg-[#FD5392] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
                  Kustomisasi Buku
                </span>
                <h3 id="cover-dialog-title" className="mt-1 text-lg font-black text-black">
                  Kelola Sampul &amp; Nama Buku
                </h3>
                <p className="text-xs font-semibold text-neutral-600">
                  Sekolah: {coverTarget.schoolName}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCloseCoverModal}
                disabled={isUpdatingCover}
                className="size-8 p-0 text-black border-2 border-black hover:bg-neutral-100"
              >
                <X className="size-4" />
                <span className="sr-only">Tutup</span>
              </Button>
            </div>

            <form onSubmit={handleSaveCoverAndTitle} className="mt-4 space-y-4">
              {/* Edit Judul / Nama Buku */}
              <div>
                <label htmlFor="modal-book-title" className="block text-xs font-black text-black uppercase tracking-wider">
                  Nama Buku / Judul Buku Tahunan
                </label>
                <input
                  id="modal-book-title"
                  type="text"
                  required
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  disabled={isUpdatingCover}
                  maxLength={300}
                  className="mt-1 block w-full rounded-[3px] border-2 border-black bg-[#FFF9F1] px-3 py-2 text-xs font-bold text-black focus-visible:outline-4 focus-visible:outline-black disabled:opacity-50"
                />
              </div>

              {/* Sampul Saat Ini */}
              <div className="rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 text-xs">
                <p className="font-black text-black mb-2 uppercase tracking-wider text-[10px]">Sampul Saat Ini:</p>
                <div className="flex items-center gap-3">
                  {coverTarget.coverImage ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverTarget.coverImage}
                        alt="Sampul Buku"
                        className="size-20 rounded-[2px] border-2 border-black object-cover shadow-[2px_2px_0px_#000] shrink-0 bg-white"
                      />
                      <div className="min-w-0 space-y-1">
                        <span className="inline-block border border-black bg-[#00C6AE] px-2 py-0.5 text-[10px] font-black text-black">
                          Sampul Kustom Aktif
                        </span>
                        <p className="text-[11px] font-bold text-neutral-700">
                          Buku memiliki gambar sampul custom yang tersimpan.
                        </p>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={handleDeleteCover}
                          disabled={isUpdatingCover}
                          className="mt-1 h-8 border-2 border-black bg-[#F86F64] text-[10px] font-black text-black hover:bg-[#e0564b]"
                        >
                          <Trash2 className="size-3.5 mr-1" />
                          Hapus Sampul (Kembali ke Default)
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center justify-center size-20 rounded-[2px] border-2 border-black bg-white shadow-[2px_2px_0px_#000] shrink-0 p-1 text-center">
                        <ImageIcon className="size-6 text-neutral-400 mb-1" />
                        <span className="text-[9px] font-black uppercase text-neutral-600 leading-tight">Default Template</span>
                      </div>
                      <div className="min-w-0">
                        <span className="inline-block border border-black bg-[#F6BF75] px-2 py-0.5 text-[10px] font-black text-black">
                          Template Neo-Brutalism
                        </span>
                        <p className="mt-1 text-[11px] font-medium text-neutral-600">
                          Belum ada sampul kustom. Tampilan menggunakan template default otomatis.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Unggah / Ganti Sampul Baru */}
              <div>
                <label htmlFor="modal-cover-file" className="block text-xs font-black text-black uppercase tracking-wider">
                  {coverTarget.coverImage ? 'Unggah File untuk Mengganti Sampul' : 'Unggah Sampul Kustom Baru'}
                </label>
                <p className="mt-0.5 text-xs font-medium text-neutral-600">
                  Format gambar JPG, PNG, atau WebP (maks 3 MB).
                </p>
                <input
                  id="modal-cover-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCoverFileChange}
                  disabled={isUpdatingCover}
                  className="mt-2 block w-full text-xs font-semibold file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-[3px] file:border-2 file:border-black file:bg-[#FFF9F1] file:px-3 file:py-1.5 file:text-xs file:font-black file:text-black hover:file:bg-[#F8F6EF] focus-visible:outline-4 focus-visible:outline-black disabled:opacity-50"
                />
              </div>

              {/* Preview Sampul Baru Terpilih */}
              {coverPreview && coverFile && (
                <div className="flex items-center justify-between rounded-[3px] border-2 border-black bg-[#FFF9F1] p-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPreview}
                      alt="Preview Sampul Baru"
                      className="size-16 rounded-[2px] border-2 border-black object-cover shrink-0 shadow-[2px_2px_0px_#000]"
                    />
                    <div className="min-w-0">
                      <p className="font-black text-black truncate">{coverFile.name}</p>
                      <span className="inline-block mt-1 border border-black bg-[#FD5392] px-1.5 py-0.2 text-[9px] font-black text-black">
                        Siap Diunggah
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (coverPreview) URL.revokeObjectURL(coverPreview);
                      setCoverFile(null);
                      setCoverPreview(null);
                    }}
                    disabled={isUpdatingCover}
                    className="h-8 px-2 text-xs font-bold text-neutral-600 hover:text-black"
                  >
                    Batal
                  </Button>
                </div>
              )}

              {coverModalError && (
                <div
                  role="alert"
                  className="rounded-[3px] border-2 border-black bg-[#F86F64] p-3 text-xs font-black text-black flex items-start gap-2 shadow-[2px_2px_0px_#000]"
                >
                  <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                  <span className="break-words">{coverModalError}</span>
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 border-t-2 border-black pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseCoverModal}
                  disabled={isUpdatingCover}
                  className="min-h-11 w-full sm:w-auto border-2 border-black text-xs font-black"
                >
                  Tutup
                </Button>
                <Button
                  type="submit"
                  disabled={isUpdatingCover || (!coverFile && editingTitle.trim() === coverTarget.title)}
                  className="min-h-11 w-full sm:w-auto border-2 border-black bg-[#FD5392] px-5 text-xs font-black text-black shadow-[3px_3px_0px_#000] hover:bg-[#ff6fa4] disabled:opacity-50"
                >
                  {isUpdatingCover ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="size-4 animate-spin" />
                      <span>Menyimpan...</span>
                    </span>
                  ) : (
                    <span>Simpan Perubahan</span>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
