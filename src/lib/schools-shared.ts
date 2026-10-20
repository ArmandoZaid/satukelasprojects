export interface School {
  id: string;
  slug: string;
  name: string;
  city?: string;
  established_year?: number | null;
  address?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSchoolInput {
  name: string;
  city?: string;
  slug?: string;
  established_year?: number | null;
  address?: string | null;
}

export type UpdateSchoolInput = Partial<CreateSchoolInput>;

export const DEFAULT_SCHOOLS: School[] = [
  { id: 'school-cakrawala', slug: 'sekolah-demo-cakrawala', name: 'Sekolah Demo Cakrawala', city: 'Surabaya' },
  { id: 'school-arunika', slug: 'sekolah-demo-arunika', name: 'Sekolah Demo Arunika', city: 'Surabaya' },
  { id: 'school-nawasena', slug: 'sekolah-demo-nawasena', name: 'Sekolah Demo Nawasena', city: 'Surabaya' },
];

export function slugifySchoolName(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Legacy helpers describe demo data only. Use getSchoolByIdAsync for persisted records.
export function getSchoolById(id: string): School | undefined {
  return DEFAULT_SCHOOLS.find((school) => school.id === id);
}

export function getSchoolName(id: string, fallback = 'Sekolah Mitra'): string {
  return getSchoolById(id)?.name || fallback;
}
