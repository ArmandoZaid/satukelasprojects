import { isServerSupabaseConfigured, createAdminServiceClient } from './supabase/server';
import { readLocalContent, writeLocalContent, hasLocalContent } from './local-content-store';
import { getYearbooks } from './yearbook-management';
import { getMembers } from './member-management';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

import { DEFAULT_SCHOOLS, slugifySchoolName, type School, type CreateSchoolInput, type UpdateSchoolInput } from './schools-shared';
export * from './schools-shared';

export class SchoolError extends Error {
  constructor(message: string, readonly status: 400 | 404 | 409 = 400) {
    super(message);
    this.name = 'SchoolError';
  }
}

export function validateSchoolInput(value: unknown, partial = false): UpdateSchoolInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new SchoolError('Payload harus berupa objek JSON.');
  }
  const body = value as Record<string, unknown>;
  const allowed = ['name', 'city', 'slug', 'established_year', 'address'];
  if (Object.keys(body).some((key) => !allowed.includes(key))) throw new SchoolError('Field sekolah tidak dikenal.');
  if (partial && !Object.keys(body).some((key) => body[key] !== undefined)) throw new SchoolError('Isi setidaknya satu field sekolah.');
  const input: UpdateSchoolInput = {};
  if (!partial || body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) throw new SchoolError('Nama sekolah wajib diisi.');
    const name = body.name.trim();
    if (name.length < 2) throw new SchoolError('Nama sekolah minimal 2 karakter.');
    if (name.length > 100) throw new SchoolError('Nama sekolah maksimal 100 karakter.');
    input.name = name;
  }
  if (body.city !== undefined) {
    if (typeof body.city !== 'string' || !body.city.trim() || body.city.trim().length > 100) throw new SchoolError('Kota harus berupa teks 1–100 karakter.');
    input.city = body.city.trim();
  }
  if (body.slug !== undefined) {
    if (typeof body.slug !== 'string' || body.slug.length > 100 || !slugifySchoolName(body.slug)) throw new SchoolError('Slug sekolah tidak valid.');
    input.slug = slugifySchoolName(body.slug);
  } else if (!partial && !slugifySchoolName(input.name!)) {
    throw new SchoolError('Nama sekolah harus menghasilkan slug yang valid.');
  }
  if (body.established_year !== undefined) {
    const year = body.established_year;
    if (year !== null && (typeof year !== 'number' || !Number.isInteger(year) || year < 1800 || year > 2100)) throw new SchoolError('Tahun berdiri harus bilangan bulat 1800–2100 atau null.');
    input.established_year = year as number | null;
  }
  if (body.address !== undefined) {
    if (body.address !== null && (typeof body.address !== 'string' || body.address.length > 1000)) throw new SchoolError('Alamat harus berupa teks maksimal 1000 karakter atau null.');
    input.address = body.address === null ? null : (body.address as string).trim() || null;
  }
  return input;
}

function assertMutationSucceeded(data: { id: string }[] | null, error: { code?: string } | null, id: string, message: string): void {
  if (error?.code === '23505') throw new SchoolError('Slug atau ID sekolah sudah digunakan.', 409);
  if (error?.code === '23503') throw new SchoolError('Sekolah masih memiliki data terkait.', 409);
  if (!mutationAffectedExpectedRows(data, error, [id])) throw new Error(message);
}

// Cloud failures must never switch the catalog to local/demo data.
export async function getSchools(): Promise<School[]> {
  if (isServerSupabaseConfigured()) {
    const client = createAdminServiceClient();
    if (!client) throw new Error('Penyimpanan sekolah belum dikonfigurasi dengan aman.');
    const { data, error } = await client.from('schools').select('*').order('name', { ascending: true });
    if (error || !Array.isArray(data)) throw new Error('Gagal mengambil data sekolah.');
    return data as School[];
  }

  const hasPersisted = await hasLocalContent('schools');
  if (!hasPersisted) {
    await writeLocalContent('schools', DEFAULT_SCHOOLS);
    return DEFAULT_SCHOOLS;
  }

  const schools = await readLocalContent<School[] | null>('schools', null);
  if (!Array.isArray(schools)) throw new Error('Data sekolah lokal tidak valid.');
  return schools;
}

/**
 * Mengambil satu data sekolah berdasarkan ID secara asinkron.
 */
export async function getSchoolByIdAsync(id: string): Promise<School | undefined> {
  const schools = await getSchools();
  return schools.find((s) => s.id === id);
}

/**
 * Menambahkan data sekolah baru secara dinamis.
 */
export async function createSchool(input: CreateSchoolInput): Promise<School> {
  input = validateSchoolInput(input) as CreateSchoolInput;
  const name = input.name;
  const city = input.city || 'Surabaya';
  const baseSlug = input.slug || slugifySchoolName(name);
  const now = new Date().toISOString();

  const existingSchools = await getSchools();
  let finalSlug = baseSlug || 'sekolah';
  let counter = 1;
  while (existingSchools.some((s) => s.slug === finalSlug || s.id === `school-${finalSlug}`)) {
    finalSlug = `${baseSlug}-${counter++}`;
  }

  const id = `school-${finalSlug}`;

  const newSchool: School = {
    id,
    slug: finalSlug,
    name,
    city,
    established_year: input.established_year,
    address: input.address === null ? null : input.address?.trim() || undefined,
    created_at: now,
    updated_at: now,
  };

  if (isServerSupabaseConfigured()) {
    const client = createAdminServiceClient();
    if (!client) throw new Error('Penyimpanan sekolah belum dikonfigurasi dengan aman.');
    const { data, error } = await client.from('schools').insert(newSchool).select('*');
    assertMutationSucceeded(data, error, id, 'Gagal menyimpan sekolah.');
    return data![0] as School;
  }

  const updatedSchools = [...existingSchools, newSchool];
  await writeLocalContent('schools', updatedSchools);
  return newSchool;
}

/**
 * Memperbarui data sekolah yang sudah ada.
 */
export async function updateSchool(id: string, input: UpdateSchoolInput): Promise<School> {
  input = validateSchoolInput(input, true);
  const existingSchools = await getSchools();
  const existing = existingSchools.find((school) => school.id === id);
  if (!existing) throw new SchoolError('Sekolah tidak ditemukan.', 404);
  if (input.slug && existingSchools.some((school) => school.id !== id && school.slug === input.slug)) {
    throw new SchoolError('Slug sekolah sudah digunakan.', 409);
  }
  const name = input.name ?? existing.name;
  const city = input.city ?? existing.city;
  const now = new Date().toISOString();

  const updated: School = {
    ...existing,
    name,
    city,
    established_year: input.established_year !== undefined ? input.established_year : existing.established_year,
    address: input.address !== undefined ? input.address === null ? null : input.address.trim() : existing.address,
    slug: input.slug !== undefined ? slugifySchoolName(input.slug) : existing.slug,
    updated_at: now,
  };

  if (isServerSupabaseConfigured()) {
    const client = createAdminServiceClient();
    if (!client) throw new Error('Penyimpanan sekolah belum dikonfigurasi dengan aman.');
    const { id: _id, created_at: _createdAt, ...changes } = updated;
    void _id; void _createdAt;
    const { data, error } = await client.from('schools').update(changes).eq('id', id).select('*');
    assertMutationSucceeded(data, error, id, 'Gagal memperbarui sekolah.');
    return data![0] as School;
  }

  const nextSchools = existingSchools.map((s) => (s.id === id ? updated : s));
  await writeLocalContent('schools', nextSchools);
  return updated;
}

/**
 * Menghapus data sekolah dengan pengecekan relasi keterkaitan buku & anggota.
 */
export async function deleteSchool(id: string): Promise<{ success: boolean; message: string }> {
  const existing = await getSchoolByIdAsync(id);
  if (!existing) {
    throw new SchoolError('Sekolah tidak ditemukan.', 404);
  }

  // 1. Cek relasi buku tahunan digital
  const yearbooks = await getYearbooks();
  const relatedYearbooks = yearbooks.filter((yb) => yb.schoolId === id);
  if (relatedYearbooks.length > 0) {
    throw new SchoolError(
      `Tidak dapat menghapus sekolah: masih terdapat ${relatedYearbooks.length} buku tahunan digital terkait. Hapus atau pindahkan buku tersebut terlebih dahulu.`, 409
    );
  }

  // 2. Cek relasi akun anggota (members)
  const members = await getMembers();
  const relatedMembers = members.filter((m) => m.schoolId === id);
  if (relatedMembers.length > 0) {
    throw new SchoolError(
      `Tidak dapat menghapus sekolah: masih terdapat ${relatedMembers.length} anggota/siswa terdaftar pada sekolah ini. Hapus atau pindahkan anggota tersebut terlebih dahulu.`, 409
    );
  }

  if (isServerSupabaseConfigured()) {
    const client = createAdminServiceClient();
    if (!client) throw new Error('Penyimpanan sekolah belum dikonfigurasi dengan aman.');
    const { data, error } = await client.from('schools').delete().eq('id', id).select('id');
    assertMutationSucceeded(data, error, id, 'Gagal menghapus sekolah.');
    return { success: true, message: `Sekolah "${existing.name}" berhasil dihapus.` };
  }

  const existingSchools = await getSchools();
  const nextSchools = existingSchools.filter((s) => s.id !== id);
  await writeLocalContent('schools', nextSchools);

  return { success: true, message: `Sekolah "${existing.name}" berhasil dihapus.` };
}
