import 'server-only';

/**
 * Akun demo member untuk development/demo lokal.
 *
 * Modul ini server-only: password demo tidak boleh ikut bundle JavaScript client.
 * Form login hanya menerima daftar demo dari server component lewat
 * `getVisibleDemoAccounts()`, yang kosong di produksi kecuali
 * `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true`.
 */

export interface DemoMemberAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  schoolId: string;
  schoolName: string;
  role: 'student' | 'committee' | 'school_admin';
  assignedYearbookIds?: string[];
  isActive?: boolean;
}

export const DEMO_MEMBERS: DemoMemberAccount[] = [
  {
    id: 'mem-cakrawala-1',
    email: 'cakrawala@satukelas.com',
    password: 'cakrawala123',
    name: 'Budi Cakrawala',
    schoolId: 'school-cakrawala',
    schoolName: 'Sekolah Demo Cakrawala',
    role: 'student',
    assignedYearbookIds: ['demo-yb-01'],
    isActive: true,
  },
  {
    id: 'mem-arunika-1',
    email: 'arunika@satukelas.com',
    password: 'arunika123',
    name: 'Siti Arunika',
    schoolId: 'school-arunika',
    schoolName: 'Sekolah Demo Arunika',
    role: 'student',
    assignedYearbookIds: ['demo-yb-02'],
    isActive: true,
  },
  {
    id: 'mem-nawasena-1',
    email: 'nawasena@satukelas.com',
    password: 'nawasena123',
    name: 'Reza Nawasena',
    schoolId: 'school-nawasena',
    schoolName: 'Sekolah Demo Nawasena',
    role: 'student',
    assignedYearbookIds: ['demo-yb-03'],
    isActive: true,
  },
];

export type DemoAccountOption = Pick<DemoMemberAccount, 'id' | 'email' | 'password' | 'schoolName'>;

export function shouldShowDemoAccounts(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS === 'true';
}

/** Daftar akun demo untuk tombol isi-otomatis di form login; kosong bila demo disembunyikan. */
export function getVisibleDemoAccounts(): DemoAccountOption[] {
  if (!shouldShowDemoAccounts()) return [];
  return DEMO_MEMBERS.map(({ id, email, password, schoolName }) => ({ id, email, password, schoolName }));
}
