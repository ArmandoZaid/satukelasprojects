'use client';

import { useState, useEffect, useId, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  X, 
  BookOpen, 
  School, 
  AlertCircle 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminFeedback } from '@/components/admin/AdminFeedback';
import { CharacterPerson } from '@/components/visual/CharacterPerson';
import Link from 'next/link';

interface MemberData {
  id: string;
  email: string;
  name: string;
  schoolId: string;
  schoolName: string;
  role: 'student' | 'committee' | 'school_admin';
  assignedYearbookIds: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface YearbookSummary {
  id: string;
  schoolId: string;
  title: string;
  year: number;
  cohort: string;
  edition?: string;
  accent?: string;
}

export default function AdminMembersPage() {
  const [members, setMembers] = useState<MemberData[]>([]);
  const [yearbooks, setYearbooks] = useState<YearbookSummary[]>([]);
  const [yearbooksLoadError, setYearbooksLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [schools, setSchools] = useState<Array<{ id: string; name: string }>>([]);
  const [schoolsLoading, setSchoolsLoading] = useState(true);
  const [schoolsError, setSchoolsError] = useState('');
  const [schoolsVersion, setSchoolsVersion] = useState(0);

  // Modal form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberData | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    schoolId: '',
    schoolName: '',
    role: 'student' as 'student' | 'committee' | 'school_admin',
    password: '',
    assignedYearbookIds: [] as string[],
    isActive: true,
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<MemberData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { success, error } = useAdminFeedback();
  const searchInputId = useId();
  const schoolFilterId = useId();

  useEffect(() => {
    let isMounted = true;
    async function loadMembers() {
      try {
        const [res, ybRes] = await Promise.all([
          fetch('/api/admin/members'),
          fetch('/api/admin/yearbooks'),
        ]);

        if (!res.ok) throw new Error('Gagal memuat data akun member.');
        const data = (await res.json()) as MemberData[];
        if (isMounted) {
          setMembers(data);
        }

        if (ybRes.ok) {
          const ybData = (await ybRes.json()) as YearbookSummary[];
          if (isMounted && Array.isArray(ybData)) {
            setYearbooks(ybData);
            setYearbooksLoadError(false);
          }
        } else {
          if (isMounted) {
            setYearbooksLoadError(true);
          }
        }

      } catch (err) {
        if (isMounted) {
          setYearbooksLoadError(true);
          error({
            title: 'Gagal memuat member',
            message: err instanceof Error ? err.message : 'Periksa koneksi lalu coba kembali.',
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }
    loadMembers();
    return () => {
      isMounted = false;
    };
  }, [error]);

  useEffect(() => {
    let mounted = true;
    async function loadSchools() {
      try {
        const res = await fetch('/api/admin/schools');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal memuat daftar sekolah.');
        if (!Array.isArray(data)) throw new Error('Respons daftar sekolah tidak valid.');
        if (mounted) setSchools(data);
      } catch (err) {
        if (mounted) { setSchools([]); setSchoolsError(err instanceof Error ? err.message : 'Gagal memuat daftar sekolah.'); }
      } finally { if (mounted) setSchoolsLoading(false); }
    }
    void loadSchools();
    return () => { mounted = false; };
  }, [schoolsVersion]);

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch = 
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSchool = schoolFilter === 'all' || m.schoolId === schoolFilter;
      return matchesSearch && matchesSchool;
    });
  }, [members, searchQuery, schoolFilter]);

  // Yearbooks available for current selected school in form
  const availableYearbooksForSchool = useMemo(() => {
    return yearbooks.filter((yb) => yb.schoolId === formData.schoolId);
  }, [formData.schoolId, yearbooks]);

  // Open modal for new member
  const handleOpenCreate = () => {
    if (schoolsLoading || schoolsError || !schools.length) return;
    setEditingMember(null);
    setFormData({
      name: '',
      email: '',
      schoolId: schools[0]?.id || '',
      schoolName: schools[0]?.name || '',
      role: 'student',
      password: '',
      assignedYearbookIds: [],
      isActive: true,
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Open modal for editing member
  const handleOpenEdit = (member: MemberData) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      email: member.email,
      schoolId: member.schoolId,
      schoolName: member.schoolName,
      role: member.role,
      password: '',
      assignedYearbookIds: (member.assignedYearbookIds || []).filter((id) =>
        yearbooks.some((yb) => yb.id === id && yb.schoolId === member.schoolId)
      ),
      isActive: member.isActive,
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (schoolsLoading || schoolsError || !schools.some((s) => s.id === formData.schoolId)) {
      setFormError('Pilih sekolah yang terdaftar. Muat ulang katalog sekolah jika diperlukan.');
      return;
    }

    if (yearbooksLoadError) {
      setFormError('Katalog buku tahunan gagal dimuat dari server. Muat ulang halaman sebelum menyimpan.');
      return;
    }

    if (!formData.name.trim()) {
      setFormError('Nama lengkap wajib diisi.');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setFormError('Alamat email tidak valid.');
      return;
    }

    if (!editingMember && (!formData.password || formData.password.length < 6)) {
      setFormError('Kata sandi awal minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingMember) {
        // Update existing member
        const res = await fetch(`/api/admin/members/${editingMember.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            schoolId: formData.schoolId,
            schoolName: formData.schoolName,
            role: formData.role,
            password: formData.password || undefined,
            assignedYearbookIds: formData.assignedYearbookIds,
            isActive: formData.isActive,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Gagal memperbarui akun member.');
        }

        const updated = await res.json();
        setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        setIsFormOpen(false);
        success({
          title: 'Akun Diperbarui',
          message: `Data akun ${updated.name} berhasil diperbarui.`,
        });
      } else {
        // Create new member
        const res = await fetch('/api/admin/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            schoolId: formData.schoolId,
            schoolName: formData.schoolName,
            role: formData.role,
            password: formData.password,
            assignedYearbookIds: formData.assignedYearbookIds,
            isActive: formData.isActive,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Gagal membuat akun member baru.');
        }

        const created = await res.json();
        setMembers((prev) => [created, ...prev]);
        setIsFormOpen(false);
        success({
          title: 'Akun Berhasil Dibuat',
          message: `Akun member ${created.name} berhasil ditambahkan.`,
        });
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/members/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Gagal menghapus akun member.');
      }

      setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      success({
        title: 'Akun Dihapus',
        message: `Akun member ${deleteTarget.name} berhasil dihapus dari sistem.`,
      });
    } catch (err) {
      error({
        title: 'Gagal menghapus member',
        message: err instanceof Error ? err.message : 'Periksa koneksi lalu coba kembali.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle yearbook assignment in modal form
  const handleToggleYearbook = (yearbookId: string) => {
    setFormData((prev) => {
      const current = prev.assignedYearbookIds;
      if (current.includes(yearbookId)) {
        return { ...prev, assignedYearbookIds: current.filter((id) => id !== yearbookId) };
      } else {
        return { ...prev, assignedYearbookIds: [...current, yearbookId] };
      }
    });
  };

  // Select all / Deselect all yearbooks
  const handleSelectAllYearbooks = () => {
    const allIds = availableYearbooksForSchool.map((yb) => yb.id);
    setFormData((prev) => ({ ...prev, assignedYearbookIds: allIds }));
  };

  const handleDeselectAllYearbooks = () => {
    setFormData((prev) => ({ ...prev, assignedYearbookIds: [] }));
  };

  // Metrics summary
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.isActive).length;
  const totalSchools = schools.length;
  const totalAssignments = members.reduce(
    (acc, m) => acc + (m.assignedYearbookIds?.length || 0),
    0,
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b-2 border-black pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-block border-2 border-black bg-[#FD5392] px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-black shadow-[2px_2px_0px_#000]">
            Portal Anggota
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-black sm:text-3xl">
            Kelola Akun Member & Hak Akses Buku
          </h1>
          <p className="mt-1 text-sm font-semibold text-neutral-700">
            Atur akun siswa atau panitia sekolah dan hubungkan dengan buku tahunan digital terkait.
          </p>
        </div>
        <div>
          <Button
            onClick={handleOpenCreate}
            disabled={schoolsLoading || Boolean(schoolsError) || !schools.length}
            className="flex min-h-11 items-center gap-2 rounded-[3px] border-2 border-black bg-[#FFE500] px-4 py-2 font-black text-black shadow-[3px_3px_0px_#000] hover:bg-[#ffe826] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000]"
          >
            <UserPlus className="size-4" aria-hidden="true" />
            <span>Tambah Member Baru</span>
          </Button>
        </div>
      </div>

      {/* Illustrated Quick Guidance Card */}
      <div className="overflow-hidden rounded-[4px] border-2 border-black bg-[#F8F6EF] shadow-[4px_4px_0px_0px_#000]">
        <div className="grid sm:grid-cols-[1fr_14rem] items-center">
          <div className="p-5 sm:p-6 space-y-2">
            <span className="border border-black bg-[#4150B1] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              SOP Akses & Privasi Siswa
            </span>
            <h2 className="text-base sm:text-lg font-black text-black">
              Hak Akses Terisolasi Berbasis Sekolah
            </h2>
            <p className="text-xs font-medium text-neutral-700 leading-relaxed">
              Setiap member hanya dapat mengakses buku tahunan digital dari <strong>sekolah asalnya</strong> yang memiliki penugasan eksplisit. Menonaktifkan status member atau menghapus akun akan seketika mencabut seluruh hak baca buku digital secara real-time.
            </p>
          </div>
          <div className="border-t-2 border-black sm:border-t-0 sm:border-l-2 sm:border-black bg-white p-4 flex flex-col items-center justify-center">
            <div className="h-24 w-24">
              <CharacterPerson variant="arms-crossed" className="h-full w-full object-contain translate-y-[2px]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mt-1">
              Keamanan Data Siswa
            </span>
          </div>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
          <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">Total Member</span>
          <p className="mt-1 text-2xl font-black text-black">{totalMembers}</p>
        </div>
        <div className="rounded-[3px] border-2 border-black bg-[#FFF9F1] p-4 shadow-[3px_3px_0px_#000]">
          <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">Member Aktif</span>
          <p className="mt-1 text-2xl font-black text-[#10B981]">{activeMembers}</p>
        </div>
        <div className="rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
          <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">Sekolah Terdaftar</span>
          <p className="mt-1 text-2xl font-black text-black">{totalSchools}</p>
        </div>
        <div className="rounded-[3px] border-2 border-black bg-[#F8F6EF] p-4 shadow-[3px_3px_0px_#000]">
          <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">Total Akses Buku</span>
          <p className="mt-1 text-2xl font-black text-[#4150B1]">{totalAssignments}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-[3px] border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
        <div className="relative flex-1">
          <label htmlFor={searchInputId} className="sr-only">Cari member</label>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
          <Input
            id={searchInputId}
            type="search"
            placeholder="Cari berdasarkan nama atau email member..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] pl-9 text-sm font-bold text-black placeholder:text-neutral-500 focus-visible:ring-0 focus-visible:border-[#FD5392]"
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={schoolFilterId} className="flex items-center gap-1.5 text-xs font-black uppercase text-black shrink-0">
            <Filter className="size-3.5" aria-hidden="true" />
            <span>Sekolah:</span>
          </label>
          <select
            id={schoolFilterId}
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] px-3 text-xs font-bold text-black focus:border-[#FD5392] focus:outline-none"
          >
            <option value="all">Semua Sekolah</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {schoolsLoading && <p role="status" className="text-sm font-semibold">Memuat daftar sekolah...</p>}
      {schoolsError && <div className="border-2 border-black bg-[#FFF9F1] p-4">
        <p role="alert" className="text-sm font-bold">{schoolsError}</p>
        <Button type="button" variant="outline" className="mt-2 min-h-11" onClick={() => { setSchoolsLoading(true); setSchoolsError(''); setSchoolsVersion((v) => v + 1); }}>Coba muat sekolah lagi</Button>
      </div>}
      {!schoolsLoading && !schoolsError && !schools.length && <div className="border-2 border-black bg-[#FFF9F1] p-4">
        <p role="status" className="text-sm font-semibold">Belum ada sekolah. Tambahkan melalui halaman Buku Digital terlebih dahulu.</p>
        <Link href="/admin/yearbooks" className="mt-2 inline-flex min-h-11 items-center font-black underline">Kelola sekolah</Link>
      </div>}

      {/* Members Table */}
      <div className="overflow-hidden rounded-[3px] border-2 border-black bg-white shadow-[4px_4px_0px_#000]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-black bg-[#F8F6EF] text-[11px] font-black uppercase tracking-wider text-black">
              <tr>
                <th scope="col" className="px-4 py-3 sm:px-6">Nama & Email</th>
                <th scope="col" className="px-4 py-3 sm:px-6">Sekolah</th>
                <th scope="col" className="px-4 py-3 sm:px-6">Peran</th>
                <th scope="col" className="px-4 py-3 sm:px-6">Buku Terhubung</th>
                <th scope="col" className="px-4 py-3 sm:px-6">Status</th>
                <th scope="col" className="px-4 py-3 sm:px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center font-bold text-neutral-600">
                    Memuat daftar akun member...
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-[3px] border-2 border-black bg-[#F8F6EF] text-neutral-400">
                      <Users className="size-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-base font-black text-black">Tidak Ada Member Ditemukan</h3>
                    <p className="mt-1 text-xs font-semibold text-neutral-600">
                      Coba ubah kata kunci pencarian atau filter sekolah.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const assignedCount = member.assignedYearbookIds?.length || 0;
                  const assignedTitles = (member.assignedYearbookIds || [])
                    .map((id) => yearbooks.find((yb) => yb.id === id)?.title || id);

                  return (
                    <tr key={member.id} className="hover:bg-[#FFFDF9] transition-colors">
                      <td className="px-4 py-4 sm:px-6">
                        <div className="font-black text-black">{member.name}</div>
                        <div className="text-xs font-semibold text-neutral-600">{member.email}</div>
                      </td>
                      <td className="px-4 py-4 sm:px-6">
                        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-black bg-[#FFF9F1] px-2 py-0.5 text-xs font-bold text-black">
                          <School className="size-3.5 text-[#4150B1]" aria-hidden="true" />
                          <span>{member.schoolName}</span>
                        </span>
                      </td>
                      <td className="px-4 py-4 sm:px-6">
                        <span className={`inline-block rounded-[2px] border border-black px-2 py-0.5 text-[10px] font-black uppercase ${
                          member.role === 'committee' 
                            ? 'bg-[#FFE500] text-black' 
                            : member.role === 'school_admin'
                            ? 'bg-[#FD5392] text-black'
                            : 'bg-white text-black'
                        }`}>
                          {member.role === 'committee' ? 'Panitia' : member.role === 'school_admin' ? 'Admin Sekolah' : 'Siswa'}
                        </span>
                      </td>
                      <td className="px-4 py-4 sm:px-6">
                        {assignedCount === 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500">
                            <AlertCircle className="size-3.5 text-neutral-400" aria-hidden="true" />
                            <span>Belum ada buku</span>
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {assignedTitles.map((title, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 rounded-[2px] border border-black bg-[#F8F6EF] px-1.5 py-0.5 text-[10px] font-bold text-black"
                              >
                                <BookOpen className="size-2.5 text-[#FD5392]" aria-hidden="true" />
                                <span>{title}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 sm:px-6">
                        <span
                          className={`inline-block rounded-[2px] border border-black px-2 py-0.5 text-[10px] font-black uppercase ${
                            member.isActive
                              ? 'bg-[#10B981] text-white'
                              : 'bg-[#EF4444] text-white'
                          }`}
                        >
                          {member.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => handleOpenEdit(member)}
                            variant="outline"
                            size="sm"
                            aria-label={`Ubah data ${member.name}`}
                            className="flex min-h-9 items-center gap-1 rounded-[2px] border-2 border-black bg-white px-2.5 py-1 text-xs font-black shadow-[2px_2px_0px_#000] hover:bg-[#FFE500]"
                          >
                            <Edit3 className="size-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Ubah</span>
                          </Button>
                          <Button
                            onClick={() => setDeleteTarget(member)}
                            variant="outline"
                            size="sm"
                            aria-label={`Hapus data ${member.name}`}
                            className="flex min-h-9 items-center gap-1 rounded-[2px] border-2 border-black bg-white px-2.5 py-1 text-xs font-black text-[#EF4444] shadow-[2px_2px_0px_#000] hover:bg-[#EF4444] hover:text-white"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Hapus</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog Form (Create / Edit Member) */}
      {isFormOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto"
        >
          <div className="relative w-full max-w-xl rounded-[3px] border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000] max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-black pb-4">
              <h2 id="member-modal-title" className="text-xl font-black text-black">
                {editingMember ? 'Ubah Data Akun Member' : 'Tambah Akun Member Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Tutup form"
                className="flex size-8 items-center justify-center rounded-[2px] border-2 border-black bg-[#F8F6EF] font-black hover:bg-[#EF4444] hover:text-white transition-colors"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 flex items-center gap-2 rounded-[2px] border-2 border-black bg-[#EF4444] p-3 text-xs font-bold text-white shadow-[2px_2px_0px_#000]">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Nama Lengkap */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
                  Nama Lengkap *
                </label>
                <Input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] text-sm font-bold text-black focus:border-[#FD5392]"
                />
              </div>

              {/* Email Member */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
                  Alamat Email (Login) *
                </label>
                <Input
                  type="email"
                  required
                  placeholder="Contoh: siswa@sekolah.sch.id"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] text-sm font-bold text-black focus:border-[#FD5392]"
                />
              </div>

              {/* Sekolah */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
                    Sekolah Asal *
                  </label>
                  <select
                    value={formData.schoolId}
                    onChange={(e) => {
                      const selected = schools.find((s) => s.id === e.target.value);
                      if (selected) {
                        setFormData((prev) => ({
                          ...prev,
                          schoolId: selected.id,
                          schoolName: selected.name,
                          assignedYearbookIds: [],
                        }));
                      }
                    }}
                    className="w-full min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] px-3 text-xs font-bold text-black focus:border-[#FD5392] focus:outline-none"
                  >
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Peran */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
                    Peran Member *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'student' | 'committee' | 'school_admin' })}
                    className="w-full min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] px-3 text-xs font-bold text-black focus:border-[#FD5392] focus:outline-none"
                  >
                    <option value="student">Siswa (Anggota Reguler)</option>
                    <option value="committee">Panitia Buku Tahunan</option>
                    <option value="school_admin">Koordinator / Admin Sekolah</option>
                  </select>
                </div>
              </div>

              {/* Kata Sandi */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
                  Kata Sandi {editingMember ? '(Opsional)' : '*'}
                </label>
                <Input
                  type="password"
                  placeholder={editingMember ? 'Kosongkan jika tidak ingin mengubah kata sandi' : 'Minimal 6 karakter'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="min-h-11 rounded-[3px] border-2 border-black bg-[#F8F6EF] text-sm font-bold text-black focus:border-[#FD5392]"
                />
              </div>

              {/* Status Akun */}
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="checkbox"
                  id="modal-active-checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="size-4 rounded-[2px] border-2 border-black text-[#FD5392] focus:ring-0"
                />
                <label htmlFor="modal-active-checkbox" className="text-xs font-bold text-black cursor-pointer select-none">
                  Akun aktif dan diizinkan login ke portal buku digital
                </label>
              </div>

              {/* Buku Tahunan Digital Terhubung (Assignment Selection) */}
              <div className="rounded-[3px] border-2 border-black bg-[#F8F6EF] p-4">
                <div className="flex items-center justify-between border-b border-black pb-2">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="size-4 text-[#FD5392]" aria-hidden="true" />
                    <span className="text-xs font-black uppercase tracking-wider text-black">
                      Hak Akses Buku Tahunan ({availableYearbooksForSchool.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-black">
                    <button
                      type="button"
                      onClick={handleSelectAllYearbooks}
                      className="text-[#4150B1] hover:underline"
                    >
                      Pilih Semua
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllYearbooks}
                      className="text-[#EF4444] hover:underline"
                    >
                      Hapus Semua
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {yearbooksLoadError ? (
                    <p className="text-xs font-bold text-rose-600 py-2">
                      Gagal memuat katalog buku tahunan dari server. Muat ulang halaman untuk mencoba kembali.
                    </p>
                  ) : availableYearbooksForSchool.length === 0 ? (
                    <p className="text-xs font-semibold text-neutral-500 py-2">
                      Belum ada buku digital terdaftar untuk sekolah ini.
                    </p>
                  ) : (
                    availableYearbooksForSchool.map((yb) => {
                      const isAssigned = formData.assignedYearbookIds.includes(yb.id);
                      return (
                        <label
                          key={yb.id}
                          className={`flex items-center justify-between p-2.5 rounded-[2px] border-2 border-black cursor-pointer transition-colors ${
                            isAssigned ? 'bg-white shadow-[2px_2px_0px_#000]' : 'bg-[#EFECE1]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isAssigned}
                              onChange={() => handleToggleYearbook(yb.id)}
                              className="size-4 rounded-[2px] border-2 border-black text-[#FD5392] focus:ring-0"
                            />
                            <div>
                              <div className="text-xs font-black text-black">{yb.title}</div>
                              <div className="text-[10px] font-bold text-neutral-600">
                                {yb.cohort} · {yb.year}
                              </div>
                            </div>
                          </div>
                          <span
                            style={{ backgroundColor: yb.accent }}
                            className="rounded-[2px] border border-black px-1.5 py-0.5 text-[9px] font-black uppercase"
                          >
                            {yb.year}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
                <p className="mt-2 text-[11px] font-semibold text-neutral-600">
                  Member hanya dapat melihat buku digital yang diberi tanda centang di atas. Buku lain tidak akan ditampilkan di katalog maupun reader mereka.
                </p>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-black">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsFormOpen(false)}
                  className="min-h-11 rounded-[3px] border-2 border-black bg-white px-4 font-black shadow-[2px_2px_0px_#000] hover:bg-[#F8F6EF]"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-11 rounded-[3px] border-2 border-black bg-[#FD5392] px-5 font-black text-black shadow-[3px_3px_0px_#000] hover:bg-[#ff3b84] active:translate-x-[1px] active:translate-y-[1px]"
                >
                  {isSubmitting ? 'Menyimpan...' : editingMember ? 'Perbarui Member' : 'Simpan Member'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        >
          <div className="relative w-full max-w-md rounded-[3px] border-2 border-black bg-white p-6 shadow-[6px_6px_0px_#000]">
            <div className="flex items-center gap-3 border-b-2 border-black pb-3">
              <span className="flex size-9 items-center justify-center rounded-[2px] border-2 border-black bg-[#EF4444] text-white">
                <Trash2 className="size-5" aria-hidden="true" />
              </span>
              <h2 id="delete-modal-title" className="text-lg font-black text-black">
                Hapus Akun Member?
              </h2>
            </div>
            <p className="mt-4 text-xs font-semibold leading-relaxed text-neutral-700">
              Apakah Anda yakin ingin menghapus akun <strong className="text-black">{deleteTarget.name}</strong> ({deleteTarget.email})? Seluruh hak akses buku terkait akan dicabut dan aksi ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3 border-t-2 border-black pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="min-h-11 rounded-[3px] border-2 border-black bg-white px-4 font-black shadow-[2px_2px_0px_#000] hover:bg-[#F8F6EF]"
              >
                Batal
              </Button>
              <Button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="min-h-11 rounded-[3px] border-2 border-black bg-[#EF4444] px-4 font-black text-white shadow-[3px_3px_0px_#000] hover:bg-[#dc2626] active:translate-x-[1px] active:translate-y-[1px]"
              >
                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Akun'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
