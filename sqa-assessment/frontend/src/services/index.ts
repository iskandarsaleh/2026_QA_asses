import apiClient from './api'
import { QAEngineer, Assessment, ApiResponse } from '@/types'

export const qaService = {
  getAll: () => apiClient.get<ApiResponse<QAEngineer[]>>('/qa'),
  getById: (id: number) => apiClient.get<ApiResponse<QAEngineer>>(`/qa/${id}`)
}

export const assessmentService = {
  getAll: (qaId?: number, period?: string) => {
    const params = new URLSearchParams()
    if (qaId) params.append('qa_id', qaId.toString())
    if (period) params.append('period', period)
    return apiClient.get<ApiResponse<Assessment[]>>('/assessments', { params })
  },
  getById: (id: number) => apiClient.get<ApiResponse<Assessment>>(`/assessments/${id}`),
  create: (data: Omit<Assessment, 'id' | 'created_at' | 'updated_at'>) =>
    apiClient.post('/assessments', data),
  update: (id: number, data: Partial<Assessment>) =>
    apiClient.put(`/assessments/${id}`, data)
}

export const analyticsService = {
  getSummary: () => apiClient.get('/analytics/summary'),
  getQAAnalytics: (qaId: number) => apiClient.get(`/analytics/qa/${qaId}`)
}
