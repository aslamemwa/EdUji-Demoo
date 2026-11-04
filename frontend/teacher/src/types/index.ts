/**
 * Model data TypeScript Web Portal Guru (ST4-12).
 * Mengacu pada ST4_12_API_CONTRACT.md. Seluruh stempel waktu dikirim server
 * dalam format ISO-8601 UTC dan ditampilkan dalam WITA (Asia/Makassar).
 */

// ============================================================================
// ENVELOPE API STANDAR
// ============================================================================
export interface ApiMeta {
  total?: number;
  limit?: number;
  offset?: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
  meta?: ApiMeta;
}

export interface ApiError {
  status: number;
  message: string;
  error?: string;
  code?: string;
}

// ============================================================================
// AUTENTIKASI & PENGGUNA STAF
// ============================================================================
export type UserRole = 'ADMIN' | 'TEACHER';

export interface User {
  id: string;
  username: string;
  full_name: string;
  role: UserRole;
  email?: string | null;
  is_active?: boolean;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResult {
  access_token: string;
  user?: User;
}

// ============================================================================
// MASTER DATA (READ-ONLY BAGI GURU)
// ============================================================================
export interface ClassGroup {
  id: string;
  name: string;
  level?: number | null;
  academic_year?: string | null;
  student_count?: number;
}

export interface Subject {
  id: string;
  name: string;
  code?: string | null;
  is_active: boolean;
}

export interface Student {
  id: string;
  student_id: string;
  full_name: string;
  class_group_id: string;
  class_name?: string;
  is_active?: boolean;
}

export interface SchoolProfile {
  id?: string;
  school_name: string;
  timezone?: string;
  logo_path?: string | null;
}

export interface OperationalSession {
  id?: string;
  lock_time: string;
  is_manually_closed: boolean;
  timezone?: string;
  updated_at?: string;
}

// ============================================================================
// BANK SOAL (W06, W07, W08)
// ============================================================================
export type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';

export interface QuestionOption {
  id?: string;
  option_label: string;
  content: string;
  is_correct?: boolean;
  display_order?: number;
}

export interface Question {
  id: string;
  subject_id: string;
  subject_name?: string;
  question_type: QuestionType;
  content: string;
  weight: number | string;
  answer_key?: string | null;
  alt_keys?: string[] | null;
  attachment_ref?: string | null;
  attachment_sha256?: string | null;
  attachment_size_bytes?: number | null;
  created_by?: string;
  creator_name?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  options?: QuestionOption[];
}

export interface QuestionPayload {
  subject_id: string;
  question_type: QuestionType;
  content: string;
  weight?: number;
  answer_key?: string;
  alt_keys?: string[];
  attachment_ref?: string;
  options?: QuestionOption[];
}

export interface QuestionFilter {
  subject_id?: string;
  question_type?: QuestionType | '';
  search?: string;
  include_inactive?: boolean;
}

// ============================================================================
// WADAH UJIAN (W09, W10)
// ============================================================================
export interface ExamItem {
  id?: string;
  question_id: string;
  display_order: number;
  weight?: number | string | null;
  question?: Question;
  question_type?: QuestionType;
  content?: string;
}

export interface Exam {
  id: string;
  title: string;
  subject_id: string;
  subject_name?: string;
  is_archived: boolean;
  created_by?: string;
  creator_name?: string;
  question_count?: number;
  created_at?: string;
  updated_at?: string;
  items?: ExamItem[];
  questions?: ExamItem[];
}

export interface ExamPayload {
  title: string;
  subject_id: string;
}

export interface ReorderItem {
  question_id: string;
  display_order: number;
}

// ============================================================================
// AKSES KELAS UJIAN (D-32, D-40, D-48)
// ============================================================================
export type AccessStatus = 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED';
export type OverrideStatus = 'FORCE_OPEN' | 'LOCKED_CLOSED' | null;

export interface ExamClassAccess {
  id: string;
  exam_id: string;
  exam_title?: string;
  class_group_id: string;
  class_name?: string;
  access_status: AccessStatus;
  override_status?: OverrideStatus;
  auto_open_at?: string | null;
  auto_close_at?: string | null;
  updated_at?: string;
}

// ============================================================================
// PERCOBAAN, PENILAIAN, & PUBLIKASI (W12–W17, D-50, D-63)
// ============================================================================
export type AttemptState = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | string;
export type ArrivalStatus = 'TIMELY' | 'ON_TIME' | 'LATE' | string;
export type ReviewState = 'AUTO_GRADED' | 'NEEDS_REVIEW' | 'REVIEWED' | string;

export interface AttemptSummary {
  attempt_id: string;
  student_id: string;
  student_nis: string;
  student_name: string;
  class_group_id: string;
  class_name: string;
  attempt_number: number;
  state: AttemptState;
  arrival_status: ArrivalStatus;
  provisional_score: number | string | null;
  final_score: number | string | null;
  grading_state: string;
  is_published: boolean;
  published_at: string | null;
  submitted_at: string | null;
  unreviewed_essay_count: number;
}

export interface AttemptAnswer {
  answer_id: string;
  question_id: string;
  question_type: QuestionType;
  question_content: string;
  weight: number | string;
  answer_key?: string | null;
  alt_keys?: string[] | null;
  options?: QuestionOption[];
  student_answer?: string | null;
  selected_option_label?: string | null;
  score: number | string | null;
  review_state: ReviewState;
  arrival_status?: ArrivalStatus;
  received_at?: string | null;
  teacher_notes?: string | null;
  display_order?: number;
}

export interface AttemptDetail {
  attempt: AttemptSummary & {
    exam_id?: string;
    exam_title?: string;
  };
  answers: AttemptAnswer[];
}

export interface GradePayload {
  final_score: number;
  score?: number;
  teacher_notes?: string;
}

export interface BatchGradeItem {
  answer_id: string;
  final_score: number;
  score?: number;
  teacher_notes?: string;
}

// ============================================================================
// REMEDIAL (W18, D-40)
// ============================================================================
export type RemedialStatus = 'ACTIVE' | 'USED' | 'REVOKED' | 'EXPIRED' | string;

export interface RemedialGrant {
  id: string;
  exam_id: string;
  exam_title?: string;
  student_id: string;
  student_name?: string;
  student_nis?: string;
  class_name?: string;
  allowed_attempt_number?: number;
  max_attempts?: number;
  expiry_mode?: 'END_OF_SCHOOL_DAY' | 'CUSTOM_DATETIME';
  valid_until: string | null;
  allows_outside_operational_hours?: boolean;
  allow_off_hours?: boolean;
  status: RemedialStatus;
  note?: string | null;
  granted_by?: string;
  granted_by_name?: string;
  granted_at?: string;
  created_at?: string;
  revoked_at?: string | null;
}

export interface RemedialPayload {
  exam_id: string;
  student_id: string;
  expiry_mode: 'END_OF_SCHOOL_DAY' | 'CUSTOM_DATETIME';
  valid_until?: string;
  allows_outside_operational_hours?: boolean;
  note?: string;
}

// ============================================================================
// KEAMANAN & MEDIA
// ============================================================================
export interface SecurityEvent {
  id: string;
  event_type: string;
  student_id?: string;
  student_name?: string;
  exam_id?: string;
  exam_title?: string;
  details?: Record<string, unknown> | null;
  created_at: string;
}

export interface UploadedMedia {
  url: string;
  filename: string;
  size_bytes: number;
  mime_type: string;
}
