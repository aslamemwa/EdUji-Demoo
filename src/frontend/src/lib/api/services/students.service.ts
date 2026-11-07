/**
 * EduJi Student Portal & Identity Verification API Service
 * Menghubungkan antarmuka Siswa / CBT Kiosk ke modul backend Students (ST5-02, D-58, D-73)
 */

import { apiClient } from '../client';
import { ApiResponse } from '../types';

export interface VerifyIdentityResponse {
  message: string;
  sessionToken: string;
  student: {
    id: string;
    studentId: string;
    fullName: string;
    classGroupId: string;
    className: string;
  };
}

export const studentsService = {
  /**
   * Mengambil daftar rombel aktif untuk pemilihan kelas (M01)
   */
  async getClasses(): Promise<Array<{ id: string; name: string; gradeLevel: number }>> {
    const res = await apiClient.get<ApiResponse<Array<{ id: string; name: string; gradeLevel: number }>>>('/students/classes');
    return res.data.data;
  },

  /**
   * Mengambil daftar nama lengkap siswa aktif per rombel (Public Android M01)
   */
  async getRoster(classGroupId: string): Promise<{
    classGroupId: string;
    className: string;
    totalStudents: number;
    roster: Array<{ id: string; studentId: string; name: string }>;
  }> {
    const res = await apiClient.get<ApiResponse<any>>(`/students/roster/${classGroupId}`);
    return res.data.data;
  },

  /**
   * Verifikasi Identitas Siswa 3-Variabel (D-58) + Rate Limiting 5x/60s (D-73)
   */
  async verifyIdentity(payload: {
    classGroupId: string;
    studentId: string;
    fullName: string;
  }): Promise<VerifyIdentityResponse> {
    const res = await apiClient.post<ApiResponse<VerifyIdentityResponse>>('/students/verify-identity', payload);
    return res.data.data;
  },
};
