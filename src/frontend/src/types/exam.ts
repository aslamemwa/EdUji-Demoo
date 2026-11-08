import { QuestionItem } from './question';

export interface ExamAccessInfo {
  status: 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED';
  at?: string;
  autoOpen?: string;
  autoClose?: string;
  ov?: 'FORCE_OPEN' | 'LOCKED_CLOSED' | null;
}

export interface ExamSettings {
  shuffleQ: boolean;
  shuffleOpt: boolean;
}

export interface ExamItem {
  id: string;
  title: string;
  subject: string;
  prep: 'DRAFT' | 'READY';
  created: string;
  teacherName: string;
  createdBy?: string;
  durationMinutes: number;
  lateToleranceMinutes: number;
  settings: ExamSettings;
  classes: string[];
  accessMap: Record<string, ExamAccessInfo>;
  questionsCount: number;
  totalPoints: number;
  archived?: boolean;
  questions?: QuestionItem[];
}

export interface ExamParticipant {
  id: string;
  studentId: string;
  studentName: string;
  classGroup: string;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'DISCONNECTED' | 'NOT_STARTED';
  answeredCount: number;
  totalQuestions: number;
  securityEvent?: string | null;
  submittedAt?: string | null;
  isLate?: boolean;
  needsReview?: boolean;
}
