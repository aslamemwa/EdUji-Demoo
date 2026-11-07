/**
 * EduJi Question Bank & Media API Service
 * Menghubungkan antarmuka Guru W06-W08 ke modul backend Questions (ST5-03)
 */

import { apiClient } from '../client';
import { ApiResponse, QuestionData } from '../types';

export const questionsService = {
  async getQuestions(filter?: {
    subject?: string;
    type?: string;
    search?: string;
  }): Promise<QuestionData[]> {
    const res = await apiClient.get<ApiResponse<QuestionData[]>>('/questions', {
      params: filter,
    });
    return res.data.data;
  },

  async getQuestionById(id: string): Promise<QuestionData> {
    const res = await apiClient.get<ApiResponse<QuestionData>>(`/questions/${id}`);
    return res.data.data;
  },

  async createQuestion(payload: {
    subject: string;
    type: 'pg' | 'bs' | 'js' | 'esai' | string;
    text: string;
    points: number;
    options?: any[];
    correctOptionIndex?: number;
    correctBool?: boolean;
    correctAnswerText?: string;
    altKeys?: string[];
    rubricCriteria?: string;
    keys?: string[];
    rubric?: string;
    mediaUrl?: string | null;
  }): Promise<QuestionData> {
    const { rubricCriteria, ...rest } = payload;
    const body: any = {
      ...rest,
      rubric: payload.rubric || rubricCriteria,
      keys: payload.keys || payload.altKeys,
    };
    const res = await apiClient.post<ApiResponse<QuestionData>>('/questions', body);
    return res.data.data;
  },

  async updateQuestion(id: string, payload: Partial<QuestionData>): Promise<QuestionData> {
    const res = await apiClient.put<ApiResponse<QuestionData>>(`/questions/${id}`, payload);
    return res.data.data;
  },

  async deleteQuestion(id: string): Promise<{ message: string }> {
    const res = await apiClient.delete<ApiResponse<any>>(`/questions/${id}`);
    return res.data.data;
  },

  async uploadMedia(file: File): Promise<{
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    width: number;
    height: number;
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await apiClient.post<ApiResponse<any>>('/questions/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data;
  },
};
