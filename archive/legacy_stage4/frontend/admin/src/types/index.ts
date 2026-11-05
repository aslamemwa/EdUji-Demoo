export type UserRole = 'ADMIN' | 'TEACHER';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  must_change_password?: boolean;
  token_version?: number;
  created_at?: string;
  updated_at?: string;
}

export interface SchoolProfile {
  id: string;
  school_name: string;
  timezone: string;
  logo_path: string | null;
  updated_at: string;
}

export interface ClassGroup {
  id: string;
  name: string;
  grade_level: number;
  student_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Subject {
  id: string;
  name: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Student {
  id: string;
  student_id: string; // Official Permanent SATU ID (D-58)
  class_group_id: string;
  class_name?: string;
  full_name: string;
  normalized_name?: string;
  is_active: boolean;
  attempt_count?: number; // Used for conditional D-62 move/delete protection
  created_at?: string;
  updated_at?: string;
}

export interface OperationalSession {
  id: string;
  lock_time: string; // e.g. "16:00:00"
  is_manually_closed: boolean;
  is_open?: boolean;
  updated_at?: string;
}

export type AccessStatus = 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED';
export type ManualOverrideStatus = 'FORCE_OPEN' | 'LOCKED_CLOSED';

export interface Exam {
  id: string;
  title: string;
  subject_id: string;
  subject_name?: string;
  duration_minutes: number;
  passing_score: number;
  is_active: boolean;
  created_at?: string;
}

export interface ExamClassAccess {
  id: string;
  exam_id: string;
  exam_title?: string;
  class_group_id: string;
  class_name?: string;
  access_status: AccessStatus;
  auto_open_at: string | null;
  auto_close_at: string | null;
  is_manual_override: boolean;
  manual_override_status: ManualOverrideStatus | null;
  opened_at: string | null;
  closed_at: string | null;
  completed_at: string | null;
  active_student_count?: number;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name?: string;
  user_role?: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, any> | null;
  created_at: string;
}

export interface SecurityEvent {
  id: string;
  student_id: string;
  student_name?: string;
  class_name?: string;
  exam_id: string;
  exam_title?: string;
  event_type: string;
  details: Record<string, any> | null;
  created_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
}
