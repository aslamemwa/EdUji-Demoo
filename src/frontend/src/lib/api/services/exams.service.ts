/**
 * EduJi Exam Lifecycle & Grading API Service
 * Menghubungkan antarmuka Guru W09-W17 ke modul backend Exams & Export (ST5-04, ST5-05)
 */

import { apiClient, BASE_URL } from '../client';
import { ApiResponse, ExamData } from '../types';

export const examsService = {
  async getExams(filter?: { search?: string; status?: string }): Promise<ExamData[]> {
    const res = await apiClient.get<ApiResponse<ExamData[]>>('/exams', {
      params: filter,
    });
    return res.data.data;
  },

  async getExamById(id: string): Promise<any> {
    const res = await apiClient.get<ApiResponse<any>>(`/exams/${id}`);
    return res.data.data;
  },

  async createExam(payload: {
    title: string;
    subject: string;
    durationMinutes: number;
    lateToleranceMinutes?: number;
    classes?: string[];
  }): Promise<ExamData> {
    const res = await apiClient.post<ApiResponse<ExamData>>('/exams', payload);
    return res.data.data;
  },

  async updateExam(id: string, payload: Partial<ExamData>): Promise<ExamData> {
    const res = await apiClient.put<ApiResponse<ExamData>>(`/exams/${id}`, payload);
    return res.data.data;
  },

  async updateStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'ACTIVE' | 'CLOSED'): Promise<ExamData> {
    const res = await apiClient.patch<ApiResponse<ExamData>>(`/exams/${id}/status`, { status });
    return res.data.data;
  },

  async deleteExam(id: string): Promise<any> {
    const res = await apiClient.delete<ApiResponse<any>>(`/exams/${id}`);
    return res.data.data;
  },

  async addQuestionToExam(
    examId: string,
    questionId: string,
    displayOrder: number,
    weightOverride?: number,
  ): Promise<any> {
    const res = await apiClient.post<ApiResponse<any>>(`/exams/${examId}/questions`, {
      questionId,
      displayOrder,
      weightOverride,
    });
    return res.data.data;
  },

  async updateClassAccess(
    examId: string,
    classGroupId: string,
    accessData: {
      status?: string;
      accessStatus?: string;
      autoOpenAt?: string | null;
      autoCloseAt?: string | null;
      manualOverride?: 'FORCE_OPEN' | 'LOCKED_CLOSED' | null;
      manualOverrideStatus?: 'FORCE_OPEN' | 'LOCKED_CLOSED' | null;
      reason?: string;
    },
  ): Promise<any> {
    const res = await apiClient.put<ApiResponse<any>>(`/exams/${examId}/access/${classGroupId}`, accessData);
    return res.data.data;
  },

  async getAttempts(examId: string, classGroupId?: string): Promise<any[]> {
    const res = await apiClient.get<ApiResponse<any[]>>(`/exams/${examId}/attempts`, {
      params: classGroupId ? { classGroupId } : {},
    });
    return res.data.data;
  },

  async gradeEssay(
    examId: string,
    payload: {
      attemptId: string;
      questionId: string;
      score: number;
      teacherNotes?: string;
    },
  ): Promise<any> {
    const res = await apiClient.post<ApiResponse<any>>(`/exams/${examId}/grade-essay`, payload);
    return res.data.data;
  },

  async submitAttempt(
    examId: string,
    payload: {
      studentId: string;
      answers: Array<{ questionId: string; answerValue?: string | null }>;
      startedAt?: string;
      attemptNumber?: number;
    },
  ): Promise<any> {
    const res = await apiClient.post<ApiResponse<any>>(`/exams/${examId}/submit-attempt`, payload);
    return res.data.data;
  },

  /**
   * Mengembalikan URL unduh rekap nilai Excel resmi format SDIT Al-Farih (D-65)
   */
  getExportExcelUrl(examId: string, className?: string): string {
    const query = className ? `?className=${encodeURIComponent(className)}` : '';
    return `${BASE_URL}/export/excel/summary/${examId}${query}`;
  },
};
