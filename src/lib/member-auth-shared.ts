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
