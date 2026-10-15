export interface School {
  id: string;
  slug: string;
  name: string;
  city?: string;
}

export const DEFAULT_SCHOOLS: School[] = [
  {
    id: 'school-cakrawala',
    slug: 'sekolah-demo-cakrawala',
    name: 'Sekolah Demo Cakrawala',
    city: 'Surabaya',
  },
  {
    id: 'school-arunika',
    slug: 'sekolah-demo-arunika',
    name: 'Sekolah Demo Arunika',
    city: 'Surabaya',
  },
  {
    id: 'school-nawasena',
    slug: 'sekolah-demo-nawasena',
    name: 'Sekolah Demo Nawasena',
    city: 'Surabaya',
  },
];

export function getSchoolById(id: string): School | undefined {
  return DEFAULT_SCHOOLS.find((s) => s.id === id);
}

export function getSchoolName(id: string, fallback = 'Sekolah Mitra'): string {
  const school = getSchoolById(id);
  return school ? school.name : fallback;
}
