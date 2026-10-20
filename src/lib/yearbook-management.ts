import { readLocalContent, writeLocalContent, hasLocalContent } from './local-content-store';
import { createAdminServiceClient, isServerSupabaseConfigured } from './supabase/server';
import { getSchoolName } from './schools';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';
import { validateYearbookImages, validateYearbookPages } from './yearbook-validation';
import type { YearbookPage, DemoYearbook } from '@/features/yearbooks/yearbook-data';
import { DEMO_YEARBOOKS } from '@/features/yearbooks/yearbook-data';
import type { MemberRecord } from './member-management';
import type { YearbookPdf } from './yearbook-pdf-shared';
import { validateYearbookPdfDescriptor, deleteYearbookPdf } from './yearbook-pdf';

export type { YearbookPdf } from './yearbook-pdf-shared';

// ─── Types ───────────────────────────────────────────────

export interface YearbookRecord {
  id: string;
  schoolId: string;
  schoolName: string;
  slug: string;
  title: string;
  cohort: string;
  year: number;
  edition: string;
  description: string;
  coverImage?: string;
  accent: string;
  secondary: string;
  paper: string;
  ink: string;
  theme?: {
    accent: string;
    secondary: string;
    paper: string;
    ink: string;
  };
  featured: boolean;
  tags: string[];
  pages: YearbookPage[];
  pdf?: YearbookPdf;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateYearbookInput {
  id?: string;
  schoolId: string;
  schoolName?: string;
  slug?: string;
  title: string;
  cohort: string;
  year: number;
  edition?: string;
  description?: string;
  coverImage?: string;
  accent?: string;
  secondary?: string;
  paper?: string;
  ink?: string;
  featured?: boolean;
  tags?: string[];
  pages?: YearbookPage[];
  pdf?: YearbookPdf;
  isPublished?: boolean;
}

export interface UpdateYearbookInput {
  schoolId?: string;
  schoolName?: string;
  slug?: string;
  title?: string;
  cohort?: string;
  year?: number;
  edition?: string;
  description?: string;
  coverImage?: string;
  accent?: string;
  secondary?: string;
  paper?: string;
  ink?: string;
  featured?: boolean;
  tags?: string[];
  pages?: YearbookPage[];
  pdf?: YearbookPdf;
  isPublished?: boolean;
}

// ─── Helpers ─────────────────────────────────────────────

function generateYearbookId(schoolId: string, year: number): string {
  const cleanSchool = schoolId.replace(/^school-/, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `yb-${cleanSchool}-${year}-${rand}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function demoToRecord(demo: DemoYearbook): YearbookRecord {
  const accent = demo.accent || '#FD5392';
  const secondary = demo.secondary || '#4150B1';
  const paper = demo.paper || '#FFF9F1';
  const ink = demo.ink || '#111111';
  return {
    id: demo.id,
    schoolId: demo.schoolId,
    schoolName: demo.schoolName || getSchoolName(demo.schoolId),
    slug: demo.slug,
    title: demo.title,
    cohort: demo.cohort,
    year: demo.year,
    edition: demo.edition || '',
    description: demo.description || '',
    coverImage: undefined,
    accent,
    secondary,
    paper,
    ink,
    theme: { accent, secondary, paper, ink },
    featured: demo.featured ?? false,
    tags: demo.tags || [],
    pages: demo.pages || [],
    isPublished: true,
    createdAt: new Date('2026-01-01').toISOString(),
  };
}

// ─── CRUD ────────────────────────────────────────────────

export async function getYearbooks(): Promise<YearbookRecord[]> {
  if (isServerSupabaseConfigured()) {
    const supabase = createAdminServiceClient();
    if (!supabase) throw new Error('Penyimpanan buku tahunan belum dikonfigurasi dengan aman.');
    const { data, error } = await supabase
      .from('yearbooks')
      .select('*, schools(name)')
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) throw new Error('Gagal mengambil data buku tahunan.');

    {
          interface SupabaseYearbookRow {
            id: string;
            school_id: string;
            schools?: { name?: string } | null;
            slug: string;
            title: string;
            cohort: string;
            year: number;
            edition?: string | null;
            description?: string | null;
            cover_image?: string | null;
            accent?: string | null;
            secondary?: string | null;
            paper?: string | null;
            ink?: string | null;
            featured?: boolean | null;
            tags?: string[] | null;
            pages?: YearbookPage[] | null;
            pdf?: YearbookPdf | null;
            is_published?: boolean | null;
            created_at: string;
            updated_at?: string | null;
          }

          const rows = data as unknown as SupabaseYearbookRow[];
          return rows.map((row) => {
            const rawPages = Array.isArray(row.pages) ? row.pages : [];
            const metaEntry = rawPages.find(
              (p: unknown) => p && typeof p === 'object' && '__meta__' in p && Boolean((p as { __meta__: boolean; pdf?: YearbookPdf }).pdf)
            ) as { pdf?: YearbookPdf } | undefined;
            const cleanPages = rawPages.filter(
              (p: unknown) => !(p && typeof p === 'object' && '__meta__' in p)
            );
            const pdfValue = row.pdf || metaEntry?.pdf || undefined;

            return {
              id: row.id,
              schoolId: row.school_id,
              schoolName: row.schools?.name || getSchoolName(row.school_id),
              slug: row.slug,
              title: row.title,
              cohort: row.cohort,
              year: row.year,
              edition: row.edition || '',
              description: row.description || '',
              coverImage: row.cover_image || undefined,
              accent: row.accent || '#FD5392',
              secondary: row.secondary || '#4150B1',
              paper: row.paper || '#FFF9F1',
              ink: row.ink || '#111111',
              featured: row.featured ?? false,
              tags: row.tags || [],
              pages: cleanPages,
              pdf: pdfValue,
              isPublished: row.is_published ?? false,
              createdAt: row.created_at,
              updatedAt: row.updated_at || undefined,
            };
          });
    }
  }

  const isStored = await hasLocalContent('yearbooks');
  if (!isStored) {
    const initial = DEMO_YEARBOOKS.map(demoToRecord);
    await writeLocalContent('yearbooks', initial);
    return initial;
  }

  return await readLocalContent<YearbookRecord[]>('yearbooks', []);
}

export async function getYearbookById(id: string): Promise<YearbookRecord | null> {
  const yearbooks = await getYearbooks();
  return yearbooks.find((yb) => yb.id === id) || null;
}

export async function getYearbookBySlug(slug: string): Promise<YearbookRecord | null> {
  const yearbooks = await getYearbooks();
  return yearbooks.find((yb) => yb.slug === slug) || null;
}

export async function createYearbook(input: CreateYearbookInput): Promise<YearbookRecord> {
  const yearbooks = await getYearbooks();
  const now = new Date().toISOString();

  const id = input.id ? input.id.trim() : generateYearbookId(input.schoolId, input.year);
  const slug = (input.slug && input.slug.trim()) ? slugify(input.slug.trim()) : slugify(input.title);

  // Validate unique id and slug
  if (yearbooks.some((yb) => yb.id === id)) {
    throw new Error(`Yearbook dengan ID "${id}" sudah ada.`);
  }
  if (yearbooks.some((yb) => yb.slug === slug)) {
    throw new Error(`Yearbook dengan slug "${slug}" sudah ada.`);
  }

  const schoolName = input.schoolName?.trim() || getSchoolName(input.schoolId);

  const newYearbook: YearbookRecord = {
    id,
    schoolId: input.schoolId.trim(),
    schoolName,
    slug,
    title: input.title.trim(),
    cohort: input.cohort.trim(),
    year: input.year,
    edition: input.edition?.trim() || '',
    description: input.description?.trim() || '',
    coverImage: input.coverImage?.trim(),
    accent: input.accent || '#FD5392',
    secondary: input.secondary || '#4150B1',
    paper: input.paper || '#FFF9F1',
    ink: input.ink || '#111111',
    theme: {
      accent: input.accent || '#FD5392',
      secondary: input.secondary || '#4150B1',
      paper: input.paper || '#FFF9F1',
      ink: input.ink || '#111111',
    },
    featured: input.featured ?? false,
    tags: input.tags || [],
    pages: input.pages || [],
    pdf: input.pdf,
    isPublished: input.isPublished ?? false,
    createdAt: now,
    updatedAt: now,
  };

  if (newYearbook.pdf !== undefined) validateYearbookPdfDescriptor(newYearbook.id, newYearbook.pdf);
  validateYearbookPages(newYearbook.pages, newYearbook.isPublished && !(newYearbook.pdf && newYearbook.pages.length === 0));
  validateYearbookImages(newYearbook.id, newYearbook.pages, newYearbook.coverImage);

  if (isServerSupabaseConfigured()) {
    const supabase = createAdminServiceClient();
    if (!supabase) throw new Error('Penyimpanan buku tahunan belum dikonfigurasi dengan aman.');
    const insertPayload: Record<string, unknown> = {
      id: newYearbook.id,
      school_id: newYearbook.schoolId,
      slug: newYearbook.slug,
      title: newYearbook.title,
      cohort: newYearbook.cohort,
      year: newYearbook.year,
      edition: newYearbook.edition || null,
      description: newYearbook.description || null,
      cover_image: newYearbook.coverImage || null,
      accent: newYearbook.accent,
      secondary: newYearbook.secondary,
      paper: newYearbook.paper,
      ink: newYearbook.ink,
      featured: newYearbook.featured,
      tags: newYearbook.tags,
      pages: newYearbook.pages,
      pdf: newYearbook.pdf || null,
      is_published: newYearbook.isPublished,
      created_at: newYearbook.createdAt,
    };
    let { data, error } = await supabase.from('yearbooks').insert(insertPayload).select('id');
    if (error && ((error as { code?: string }).code === 'PGRST204' || (error as { code?: string }).code === '42703')) {
      const fallbackPages = [
        ...newYearbook.pages.filter((p: unknown) => !(p && typeof p === 'object' && '__meta__' in p)),
        ...(newYearbook.pdf ? [{ __meta__: true, pdf: newYearbook.pdf }] : []),
      ];
      const fallbackPayload: Record<string, unknown> = { ...insertPayload, pages: fallbackPages };
      delete fallbackPayload.pdf;
      const fallbackRes = await supabase.from('yearbooks').insert(fallbackPayload).select('id');
      data = fallbackRes.data;
      error = fallbackRes.error;
    }
    if (!mutationAffectedExpectedRows(data, error, [newYearbook.id])) {
      throw new Error('Perubahan buku tahunan gagal disimpan.');
    }
    return newYearbook;
  }

  const updatedYearbooks = [newYearbook, ...yearbooks];
  await writeLocalContent('yearbooks', updatedYearbooks);

  return newYearbook;
}

export async function updateYearbook(
  id: string,
  input: UpdateYearbookInput,
): Promise<YearbookRecord | null> {
  const yearbooks = await getYearbooks();
  const index = yearbooks.findIndex((yb) => yb.id === id);
  if (index === -1) return null;

  const existing = yearbooks[index];

  // Validate unique slug if changed
  let nextSlug = existing.slug;
  if (input.slug !== undefined && input.slug.trim()) {
    nextSlug = slugify(input.slug.trim());
    if (yearbooks.some((yb) => yb.slug === nextSlug && yb.id !== id)) {
      throw new Error(`Yearbook dengan slug "${nextSlug}" sudah ada.`);
    }
  }

  const schoolId = input.schoolId !== undefined ? input.schoolId.trim() : existing.schoolId;
  const schoolName = input.schoolName !== undefined
    ? input.schoolName.trim()
    : (input.schoolId !== undefined ? getSchoolName(schoolId) : existing.schoolName);

  const updatedRecord: YearbookRecord = {
    ...existing,
    schoolId,
    schoolName,
    slug: nextSlug,
    title: input.title !== undefined ? input.title.trim() : existing.title,
    cohort: input.cohort !== undefined ? input.cohort.trim() : existing.cohort,
    year: input.year !== undefined ? input.year : existing.year,
    edition: input.edition !== undefined ? input.edition.trim() : existing.edition,
    description: input.description !== undefined ? input.description.trim() : existing.description,
    coverImage: input.coverImage !== undefined ? input.coverImage.trim() : existing.coverImage,
    accent: input.accent !== undefined ? input.accent : existing.accent,
    secondary: input.secondary !== undefined ? input.secondary : existing.secondary,
    paper: input.paper !== undefined ? input.paper : existing.paper,
    ink: input.ink !== undefined ? input.ink : existing.ink,
    theme: {
      accent: input.accent !== undefined ? input.accent : existing.accent,
      secondary: input.secondary !== undefined ? input.secondary : existing.secondary,
      paper: input.paper !== undefined ? input.paper : existing.paper,
      ink: input.ink !== undefined ? input.ink : existing.ink,
    },
    featured: input.featured !== undefined ? input.featured : existing.featured,
    tags: input.tags !== undefined ? input.tags : existing.tags,
    pages: input.pages !== undefined ? input.pages : existing.pages,
    pdf: input.pdf !== undefined ? input.pdf : existing.pdf,
    isPublished: input.isPublished !== undefined ? input.isPublished : existing.isPublished,
    updatedAt: new Date().toISOString(),
  };

  if (updatedRecord.pdf !== undefined) validateYearbookPdfDescriptor(updatedRecord.id, updatedRecord.pdf);
  validateYearbookPages(updatedRecord.pages, updatedRecord.isPublished && !(updatedRecord.pdf && updatedRecord.pages.length === 0));
  validateYearbookImages(updatedRecord.id, updatedRecord.pages, updatedRecord.coverImage);

  if (isServerSupabaseConfigured()) {
    const supabase = createAdminServiceClient();
    if (!supabase) throw new Error('Penyimpanan buku tahunan belum dikonfigurasi dengan aman.');
    const updatePayload: Record<string, unknown> = {
      school_id: updatedRecord.schoolId,
      slug: updatedRecord.slug,
      title: updatedRecord.title,
      cohort: updatedRecord.cohort,
      year: updatedRecord.year,
      edition: updatedRecord.edition || null,
      description: updatedRecord.description || null,
      cover_image: updatedRecord.coverImage || null,
      accent: updatedRecord.accent,
      secondary: updatedRecord.secondary,
      paper: updatedRecord.paper,
      ink: updatedRecord.ink,
      featured: updatedRecord.featured,
      tags: updatedRecord.tags,
      pages: updatedRecord.pages,
      pdf: updatedRecord.pdf || null,
      is_published: updatedRecord.isPublished,
      updated_at: updatedRecord.updatedAt,
    };
    let { data, error } = await supabase
      .from('yearbooks')
      .update(updatePayload)
      .eq('id', id)
      .select('id');
    if (error && ((error as { code?: string }).code === 'PGRST204' || (error as { code?: string }).code === '42703')) {
      const fallbackPages = [
        ...updatedRecord.pages.filter((p: unknown) => !(p && typeof p === 'object' && '__meta__' in p)),
        ...(updatedRecord.pdf ? [{ __meta__: true, pdf: updatedRecord.pdf }] : []),
      ];
      const fallbackPayload: Record<string, unknown> = { ...updatePayload, pages: fallbackPages };
      delete fallbackPayload.pdf;
      const fallbackRes = await supabase
        .from('yearbooks')
        .update(fallbackPayload)
        .eq('id', id)
        .select('id');
      data = fallbackRes.data;
      error = fallbackRes.error;
    }
    if (!mutationAffectedExpectedRows(data, error, [updatedRecord.id])) {
      throw new Error('Perubahan buku tahunan gagal disimpan.');
    }
    return updatedRecord;
  }

  yearbooks[index] = updatedRecord;
  await writeLocalContent('yearbooks', yearbooks);

  return updatedRecord;
}

export async function deleteYearbook(id: string): Promise<boolean> {
  const yearbooks = await getYearbooks();
  const existing = yearbooks.find((yb) => yb.id === id);
  if (!existing) return false;

  if (isServerSupabaseConfigured()) {
    const supabase = createAdminServiceClient();
    if (!supabase) throw new Error('Penyimpanan buku tahunan belum dikonfigurasi dengan aman.');
    // Foreign keys remove assignments in the same database transaction.
    const { data, error } = await supabase.from('yearbooks').delete().eq('id', id).select('id');
    if (!mutationAffectedExpectedRows(data, error, [id])) {
      throw new Error('Buku tahunan gagal dihapus.');
    }
    if (existing.pdf) {
      try { await deleteYearbookPdf(id, existing.pdf); } catch { /* Ignore storage deletion failure after db deletion */ }
    }
    return true;
  }

  const filtered = yearbooks.filter((yb) => yb.id !== id);
  await writeLocalContent('yearbooks', filtered);

  if (existing.pdf) {
    try { await deleteYearbookPdf(id, existing.pdf); } catch { /* Ignore file unlinking failure */ }
  }

  // Cascade cleanup in local members store: remove id from assignedYearbookIds
  try {
    const hasMembers = await hasLocalContent('members');
    if (hasMembers) {
      const members = await readLocalContent<MemberRecord[]>('members', []);
      let changed = false;
      const updatedMembers = members.map((m) => {
        if (Array.isArray(m.assignedYearbookIds) && m.assignedYearbookIds.includes(id)) {
          changed = true;
          return {
            ...m,
            assignedYearbookIds: m.assignedYearbookIds.filter((yId) => yId !== id),
          };
        }
        return m;
      });
      if (changed) {
        await writeLocalContent('members', updatedMembers);
      }
    }
  } catch {
    // Ignore member cascade error
  }

  return true;
}

/**
 * Returns published yearbooks for the given member based on explicit assignment.
 * Re-reads from current store (not session cache) to honor revoked assignments.
 */
export async function getPublishedYearbooksForMember(
  member: { schoolId: string; assignedYearbookIds?: string[] } | null | undefined,
): Promise<YearbookRecord[]> {
  if (!member || !member.schoolId) return [];
  const assigned = Array.isArray(member.assignedYearbookIds)
    ? member.assignedYearbookIds
    : [];
  if (assigned.length === 0) return [];

  const yearbooks = await getYearbooks();
  return yearbooks.filter(
    (yb) =>
      yb.isPublished &&
      yb.schoolId === member.schoolId &&
      assigned.includes(yb.id),
  );
}

/**
 * Returns a yearbook by slug ONLY if published, belongs to member's school,
 * AND is explicitly assigned to the member.
 * Uniform denial: returns null for any unauthorized access.
 */
export async function getPublishedYearbookBySlugForMember(
  slug: string,
  member: { schoolId: string; assignedYearbookIds?: string[] } | null | undefined,
): Promise<YearbookRecord | null> {
  if (!member || !member.schoolId) return null;

  const yearbooks = await getYearbooks();
  const yearbook = yearbooks.find((yb) => yb.slug === slug);
  if (!yearbook) return null;
  if (!yearbook.isPublished) return null;
  if (yearbook.schoolId !== member.schoolId) return null;

  const assigned = Array.isArray(member.assignedYearbookIds)
    ? member.assignedYearbookIds
    : [];
  if (!assigned.includes(yearbook.id)) return null;

  return yearbook;
}
