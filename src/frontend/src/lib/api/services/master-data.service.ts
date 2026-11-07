/**
 * EduJi Master Data API Service
 * Menghubungkan antarmuka Admin W02-W07 ke modul backend Master Data (ST5-02)
 */

import { apiClient } from '../client';
import {
  ApiResponse,
  TeacherData,
  ClassGroupData,
  StudentData,
  SchoolProfileData,
} from '../types';

export const masterDataService = {
  // ==========================================
  // GURU & STAF (D-67, D-68)
  // ==========================================
  async getTeachers(): Promise<TeacherData[]> {
    const res = await apiClient.get<ApiResponse<TeacherData[]>>('/master-data/teachers');
    return res.data.data;
  },

  async createTeacher(payload: {
    fullName: string;
    email: string;
    username?: string;
    password?: string;
  }): Promise<any> {
    const res = await apiClient.post<ApiResponse<any>>('/master-data/teachers', payload);
    return res.data.data;
  },

  async updateTeacher(
    id: string,
    payload: { fullName?: string; email?: string; isActive?: boolean },
  ): Promise<TeacherData> {
    const res = await apiClient.put<ApiResponse<TeacherData>>(`/master-data/teachers/${id}`, payload);
    return res.data.data;
  },

  async resetTeacherPassword(id: string): Promise<{ temporaryPassword: string }> {
    const res = await apiClient.post<ApiResponse<{ temporaryPassword: string }>>(
      `/master-data/teachers/${id}/reset-password`,
    );
    return res.data.data;
  },

  // ==========================================
  // 8 ROMBEL KELAS BAKU (D-70)
  // ==========================================
  async getClasses(): Promise<ClassGroupData[]> {
    const res = await apiClient.get<ApiResponse<ClassGroupData[]>>('/master-data/classes');
    return res.data.data;
  },

  // ==========================================
  // ROSTER SISWA (D-58, D-62)
  // ==========================================
  async getStudents(classGroupId?: string): Promise<StudentData[]> {
    const params = classGroupId ? { classGroupId } : {};
    const res = await apiClient.get<ApiResponse<StudentData[]>>('/master-data/students', { params });
    return res.data.data;
  },

  async createStudent(payload: {
    studentId: string;
    fullName: string;
    classGroupId: string;
  }): Promise<StudentData> {
    const res = await apiClient.post<ApiResponse<any>>('/master-data/students', payload);
    const d = res.data.data;
    return {
      ...d,
      id: d.id || d.uid,
      fullName: d.fullName || d.name,
    };
  },

  async createStudentsBatch(
    classGroupId: string,
    students: Array<{ studentId: string; fullName: string }>,
  ): Promise<{ insertedCount: number }> {
    const res = await apiClient.post<ApiResponse<any>>('/master-data/students/batch', {
      classGroupId,
      students,
    });
    return res.data.data;
  },

  async copyRoster(sourceClassGroupId: string, targetClassGroupId: string): Promise<{ copiedCount: number }> {
    const res = await apiClient.post<ApiResponse<any>>('/master-data/students/copy-roster', {
      sourceClassGroupId,
      targetClassGroupId,
    });
    return res.data.data;
  },

  async moveStudentsBatch(studentIds: string[], targetClassGroupId: string): Promise<{ movedCount: number }> {
    const res = await apiClient.post<ApiResponse<any>>('/master-data/students/move-batch', {
      studentIds,
      targetClassGroupId,
    });
    return res.data.data;
  },

  async deleteStudent(id: string): Promise<{ message: string; mode: 'HARD_DELETE' | 'SOFT_DELETE' }> {
    const res = await apiClient.delete<ApiResponse<any>>(`/master-data/students/${id}`);
    return res.data.data;
  },

  // ==========================================
  // PROFIL SEKOLAH & SESI OPERASIONAL (D-61, D-69)
  // ==========================================
  async getSchoolProfile(): Promise<SchoolProfileData> {
    const res = await apiClient.get<ApiResponse<SchoolProfileData>>('/master-data/school-profile');
    return res.data.data;
  },

  async updateSchoolProfile(payload: { schoolName?: string; timezone?: string }): Promise<SchoolProfileData> {
    const res = await apiClient.put<ApiResponse<SchoolProfileData>>('/master-data/school-profile', payload);
    return res.data.data;
  },

  async getSchoolHours(): Promise<any> {
    const res = await apiClient.get<ApiResponse<any>>('/master-data/school-hours');
    return res.data.data;
  },

  async updateSchoolHours(payload: { openTime: string; closeTime: string; isActive?: boolean }): Promise<any> {
    const res = await apiClient.put<ApiResponse<any>>('/master-data/school-hours', payload);
    return res.data.data;
  },

  async triggerEmergencyClose(): Promise<{ isEmergencyClosed: boolean; message: string }> {
    const res = await apiClient.post<ApiResponse<any>>('/master-data/emergency-close');
    return res.data.data;
  },

  // ==========================================
  // JEJAK AUDIT FORENSIK (D-59)
  // ==========================================
  async getAuditLogs(limit = 50): Promise<any[]> {
    const res = await apiClient.get<ApiResponse<any[]>>('/master-data/audit-logs', {
      params: { limit },
    });
    return res.data.data;
  },
};
