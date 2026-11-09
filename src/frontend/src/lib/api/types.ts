/**
 * Kontrak Tipe Data Standar EduJi API Client
 * Kepatuhan terhadap 09_INTEGRASI_KONTRAK_DAN_SINKRONISASI.md
 */

export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  nip?: string | null;
  phone?: string | null;
  isActive?: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  message?: string;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: boolean;
  statusCode: number;
  message: string;
  error?: string;
  timestamp?: string;
}

export interface LoginResponseData {
  accessToken: string;
  user: AuthUser;
}

export interface RefreshResponseData {
  accessToken: string;
  user?: AuthUser;
}

export interface SchoolProfileData {
  id?: string;
  school_name?: string;
  schoolName?: string;
  timezone?: string;
  logo_path?: string | null;
  foundation_name?: string;
}

export interface TeacherData {
  id: string;
  userId?: string;
  fullName: string;
  name?: string;
  email: string;
  username?: string;
  nip?: string | null;
  phone?: string | null;
  isActive: boolean;
  temporaryPassword?: string | null;
}

export interface ClassGroupData {
  id: string;
  name: string;
  level: number;
  academicYear?: string;
  studentCount?: number;
}

export interface StudentData {
  id: string;
  studentId: string;
  fullName: string;
  name?: string;
  classGroupId: string;
  className?: string;
  isActive: boolean;
}

export interface QuestionOptionData {
  id?: string;
  optionKey: string;
  optionText: string;
  isCorrect?: boolean;
}

export interface QuestionData {
  id: string;
  subject: string;
  type: 'pg' | 'bs' | 'js' | 'es' | 'esai' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';
  text: string;
  points: number;
  options?: QuestionOptionData[] | string[] | any[];
  optionsDetail?: any[];
  correctOptionIndex?: number;
  correctBool?: boolean;
  keys?: string[];
  rubric?: string;
  attachmentRef?: string | null;
  attachmentWidthPct?: number;
  attachmentAlign?: 'left' | 'center' | 'right';
  correctAnswer?: string | boolean | string[];
  explanation?: string;
  mediaUrl?: string | null;
  usedInExamsCount?: number;
  createdAt?: string;
}

export interface ExamData {
  id: string;
  title: string;
  subject: string;
  subjectId?: string;
  durationMinutes: number;
  lateToleranceMinutes: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ACTIVE' | 'CLOSED';
  classes?: string[];
  questionCount?: number;
  totalPoints?: number;
  createdAt?: string;
}
