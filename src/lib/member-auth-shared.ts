export const MEMBER_SESSION_COOKIE = 'satukelas_member_session';
export const MEMBER_SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface MemberSessionData {
  memberId: string;
  email: string;
  name: string;
  schoolId: string;
  schoolName: string;
  role: 'student' | 'committee' | 'school_admin';
  assignedYearbookIds?: string[];
  expiresAt: number;
}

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
