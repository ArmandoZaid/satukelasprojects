import { randomBytes, scryptSync, timingSafeEqual, randomUUID } from 'node:crypto';
import { readLocalContent, writeLocalContent, hasLocalContent } from './local-content-store';
import { DEMO_MEMBERS } from './member-demo-accounts';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';

export interface MemberRecord {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  schoolId: string;
  schoolName: string;
  role: 'student' | 'committee' | 'school_admin';
  assignedYearbookIds: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemberInput {
  email: string;
  name: string;
  schoolId: string;
  schoolName: string;
  role?: 'student' | 'committee' | 'school_admin';
  password: string;
  assignedYearbookIds?: string[];
  isActive?: boolean;
}

export interface UpdateMemberInput {
  email?: string;
  name?: string;
  schoolId?: string;
  schoolName?: string;
  role?: 'student' | 'committee' | 'school_admin';
  password?: string;
  assignedYearbookIds?: string[];
  isActive?: boolean;
}

export class MemberValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MemberValidationError';
  }
}

export function normalizeMemberYearbookIds(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((id) => typeof id !== 'string' || !id.trim())) {
    throw new MemberValidationError('Hak akses buku tahunan harus berupa daftar ID buku yang tidak kosong.');
  }
  return [...new Set(value.map((id: string) => id.trim()))];
}

async function assertLocalYearbookAssignments(schoolId: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  // Read persisted records directly: a missing catalog must not seed demo rights.
  const yearbooks = await readLocalContent<unknown>('yearbooks', []);
  if (!Array.isArray(yearbooks) || ids.some((id) => !yearbooks.some((book: unknown) => {
    if (!book || typeof book !== 'object') return false;
    const record = book as Record<string, unknown>;
    return record.id === id && record.schoolId === schoolId;
  }))) {
    throw new MemberValidationError('Satu atau lebih buku tahunan tidak ditemukan atau bukan milik sekolah member.');
  }
}

export async function hashMemberPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

export async function verifyMemberPassword(password: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false;

  // Support legacy demo plain passwords if unhashed
  if (!storedHash.includes(':')) {
    return password === storedHash;
  }

  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;

  try {
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = scryptSync(password, salt, 64);
    if (keyBuffer.length !== derivedKey.length) return false;
    return timingSafeEqual(keyBuffer, derivedKey);
  } catch {
    return false;
  }
}

async function getInitialSeedMembers(): Promise<MemberRecord[]> {
  const seeds: MemberRecord[] = [];
  const now = new Date().toISOString();

  for (const m of DEMO_MEMBERS) {
    const passwordHash = await hashMemberPassword(m.password);
    seeds.push({
      id: m.id,
      email: m.email.toLowerCase().trim(),
      password_hash: passwordHash,
      name: m.name,
      schoolId: m.schoolId,
      schoolName: m.schoolName,
      role: m.role,
      assignedYearbookIds: m.assignedYearbookIds ?? [],
      isActive: m.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  return seeds;
}

function requireAdminServiceClient() {
  const supabase = createAdminServiceClient();
  if (!supabase) {
    throw new Error('Supabase service-role client diperlukan untuk mengelola member.');
  }
  return supabase;
}

interface SupabaseMemberRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  school_id: string;
  school_name: string;
  role: MemberRecord['role'];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  member_yearbook_assignments: { yearbook_id: string }[];
}

function isSupabaseMemberRow(value: unknown): value is SupabaseMemberRow {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  const requiredStrings = [
    'id', 'email', 'password_hash', 'full_name', 'school_id', 'school_name',
    'created_at', 'updated_at',
  ];
  return requiredStrings.every((key) => typeof row[key] === 'string' && row[key].trim() !== '')
    && ['student', 'committee', 'school_admin'].includes(String(row.role))
    && typeof row.is_active === 'boolean'
    && Array.isArray(row.member_yearbook_assignments)
    && row.member_yearbook_assignments.every((assignment: unknown) => {
      if (!assignment || typeof assignment !== 'object') return false;
      const id = (assignment as Record<string, unknown>).yearbook_id;
      return typeof id === 'string' && id.trim() !== '';
    });
}

export async function getMembers(): Promise<MemberRecord[]> {
  if (isServerSupabaseConfigured()) {
    const supabase = requireAdminServiceClient();
    const { data, error } = await supabase
      .from('members')
      .select(`
        id,
        email,
        password_hash,
        full_name,
        school_id,
        school_name,
        role,
        is_active,
        created_at,
        updated_at,
        member_yearbook_assignments (yearbook_id)
      `);

    if (error) throw new Error(`Gagal membaca member: ${error.message}`);
    if (!Array.isArray(data) || !data.every(isSupabaseMemberRow)) {
      throw new Error('Data member dari Supabase tidak valid.');
    }

    return data.map((row) => ({
      id: row.id,
      email: row.email,
      password_hash: row.password_hash,
      name: row.full_name,
      schoolId: row.school_id,
      schoolName: row.school_name,
      role: row.role,
      assignedYearbookIds: row.member_yearbook_assignments.map((a) => a.yearbook_id),
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  const isStored = await hasLocalContent('members');
  if (!isStored) {
    const initial = await getInitialSeedMembers();
    await writeLocalContent('members', initial);
    return initial;
  }

  return await readLocalContent<MemberRecord[]>('members', []);
}

export async function getMemberById(id: string): Promise<MemberRecord | null> {
  const members = await getMembers();
  return members.find((m) => m.id === id) || null;
}

async function saveCloudMemberDirect(
  supabase: ReturnType<typeof requireAdminServiceClient>,
  member: MemberRecord,
  create: boolean
): Promise<void> {
  // 1. Verify target school exists
  const { data: school, error: schoolErr } = await supabase
    .from('schools')
    .select('id')
    .eq('id', member.schoolId)
    .maybeSingle();

  if (schoolErr || !school) {
    throw new MemberValidationError(`Sekolah dengan ID ${member.schoolId} tidak ditemukan.`);
  }

  // 2. Validate yearbook assignments if any
  if (member.assignedYearbookIds.length > 0) {
    const { data: validBooks, error: ybErr } = await supabase
      .from('yearbooks')
      .select('id')
      .eq('school_id', member.schoolId)
      .in('id', member.assignedYearbookIds);

    if (ybErr || !validBooks || validBooks.length !== member.assignedYearbookIds.length) {
      throw new MemberValidationError(
        `Satu atau lebih yearbook ID tidak valid atau tidak dimiliki sekolah ${member.schoolId}.`
      );
    }
  }

  // 3. Upsert member row
  const { error: memberErr } = await supabase.from('members').upsert({
    id: member.id,
    school_id: member.schoolId,
    school_name: member.schoolName,
    email: member.email,
    password_hash: member.password_hash,
    full_name: member.name,
    role: member.role,
    is_active: member.isActive,
    created_at: member.createdAt,
    updated_at: member.updatedAt,
  });

  if (memberErr) {
    throw new Error(`Gagal menyimpan member: ${memberErr.message}`);
  }

  // 4. Update yearbook assignments
  if (!create) {
    await supabase.from('member_yearbook_assignments').delete().eq('member_id', member.id);
  }

  if (member.assignedYearbookIds.length > 0) {
    const assignments = member.assignedYearbookIds.map((ybId) => ({
      member_id: member.id,
      yearbook_id: ybId,
    }));
    const { error: assignErr } = await supabase.from('member_yearbook_assignments').insert(assignments);
    if (assignErr) {
      throw new Error(`Gagal menyimpan hak akses buku: ${assignErr.message}`);
    }
  }
}

async function saveCloudMember(member: MemberRecord, create: boolean): Promise<void> {
  const supabase = requireAdminServiceClient();
  const { data, error } = await supabase.rpc('admin_save_member', {
    p_member: {
      id: member.id,
      email: member.email,
      password_hash: member.password_hash,
      full_name: member.name,
      school_id: member.schoolId,
      school_name: member.schoolName,
      role: member.role,
      is_active: member.isActive,
      created_at: member.createdAt,
      updated_at: member.updatedAt,
    },
    p_yearbook_ids: member.assignedYearbookIds,
    p_create: create,
  });
  if (error) {
    if (['P0001', '22023', '23503', '23514'].includes(error.code)) {
      throw new MemberValidationError('Data member atau hak akses buku tahunan tidak valid untuk sekolah yang dipilih.');
    }
    // If the database still has the unpatched admin_save_member function (aggregate FOR SHARE),
    // fallback to direct mutation using the service-role client.
    if (error.message?.includes('FOR SHARE')) {
      await saveCloudMemberDirect(supabase, member, create);
      return;
    }
    throw new Error(`Gagal menyimpan member: ${error.message}`);
  }
  if (data !== member.id) {
    throw new Error('Penyimpanan member tidak mengembalikan ID yang diharapkan.');
  }
}

function assertUniqueMemberEmail(member: MemberRecord, members: MemberRecord[]): void {
  if (members.some((existing) => existing.id !== member.id
    && existing.email.trim().toLowerCase() === member.email.trim().toLowerCase())) {
    throw new Error('Email member sudah digunakan.');
  }
}

export async function createMember(input: CreateMemberInput): Promise<MemberRecord> {
  const assignedYearbookIds = normalizeMemberYearbookIds(input.assignedYearbookIds);
  if (!isServerSupabaseConfigured()) {
    await assertLocalYearbookAssignments(input.schoolId.trim(), assignedYearbookIds);
  }
  const members = await getMembers();
  const now = new Date().toISOString();
  const passwordHash = await hashMemberPassword(input.password);
  const newId = randomUUID();

  const newMember: MemberRecord = {
    id: newId,
    email: input.email.toLowerCase().trim(),
    password_hash: passwordHash,
    name: input.name.trim(),
    schoolId: input.schoolId.trim(),
    schoolName: input.schoolName.trim(),
    role: input.role || 'student',
    assignedYearbookIds,
    isActive: input.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  };

  assertUniqueMemberEmail(newMember, members);

  if (isServerSupabaseConfigured()) {
    await saveCloudMember(newMember, true);
    return newMember;
  }

  const updatedMembers = [newMember, ...members];
  await writeLocalContent('members', updatedMembers);

  return newMember;
}

export async function updateMember(
  id: string,
  input: UpdateMemberInput,
): Promise<MemberRecord | null> {
  const members = await getMembers();
  const index = members.findIndex((m) => m.id === id);
  if (index === -1) return null;

  const existing = members[index];
  const schoolId = input.schoolId !== undefined ? input.schoolId.trim() : existing.schoolId;
  // A school change revokes old rights unless the caller explicitly supplies new ones.
  const assignedYearbookIds = normalizeMemberYearbookIds(input.assignedYearbookIds !== undefined
    ? input.assignedYearbookIds
    : schoolId !== existing.schoolId ? [] : existing.assignedYearbookIds);
  if (!isServerSupabaseConfigured()) {
    await assertLocalYearbookAssignments(schoolId, assignedYearbookIds);
  }
  const now = new Date().toISOString();

  let passwordHash = existing.password_hash;
  if (input.password && input.password.trim().length > 0) {
    passwordHash = await hashMemberPassword(input.password);
  }

  const updatedRecord: MemberRecord = {
    ...existing,
    email: input.email !== undefined ? input.email.toLowerCase().trim() : existing.email,
    name: input.name !== undefined ? input.name.trim() : existing.name,
    schoolId,
    schoolName: input.schoolName !== undefined ? input.schoolName.trim() : existing.schoolName,
    role: input.role !== undefined ? input.role : existing.role,
    password_hash: passwordHash,
    assignedYearbookIds,
    isActive: input.isActive !== undefined ? input.isActive : existing.isActive,
    updatedAt: now,
  };

  assertUniqueMemberEmail(updatedRecord, members);

  if (isServerSupabaseConfigured()) {
    await saveCloudMember(updatedRecord, false);
    return updatedRecord;
  }

  members[index] = updatedRecord;
  await writeLocalContent('members', members);

  return updatedRecord;
}

export async function deleteMember(id: string): Promise<boolean> {
  if (isServerSupabaseConfigured()) {
    const supabase = requireAdminServiceClient();
    const { data, error } = await supabase.from('members').delete().eq('id', id).select('id');
    if (!mutationAffectedExpectedRows(data, error, [id])) {
      throw new Error(error
        ? `Gagal menghapus member: ${error.message}`
        : 'Penghapusan member tidak mengembalikan ID yang diharapkan.');
    }
    return true;
  }

  const members = await getMembers();
  const exists = members.some((m) => m.id === id);
  if (!exists) return false;

  const filtered = members.filter((m) => m.id !== id);
  await writeLocalContent('members', filtered);

  return true;
}
