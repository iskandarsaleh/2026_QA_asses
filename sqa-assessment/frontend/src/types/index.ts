export interface QAEngineer {
  id: number
  name: string
  email: string
  designation: string
  join_date: string
}

export interface Assessment {
  id: number
  qa_id: number
  period: string
  score: number | string
  category: 'TOP_PERFORMER' | 'Meets Expectation' | 'Needs Improvement'
  test_coverage: number | string
  automation_coverage: number | string
  defect_detection: number | string
  defect_leakage: number | string
  execution_rate: number | string
  sop_compliance: number | string
  attendance: number | string
  responsiveness: number | string
  knowledge_sharing: number | string
  collaboration: number | string
  initiative: number | string
  reliability: number | string
  reviewer: string
  comments: string
  created_at: string
  updated_at: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  error?: string
  timestamp: string
}

export interface AnalyticsSummary {
  totalAssessments: number
  averageScore: number
  performanceDistribution: Record<string, number>
  minScore: number
  maxScore: number
}

export interface QAAnalytics {
  qaId: number
  totalAssessments: number
  averageScore: number
  latestScore: number
  trend: Array<{ period: string; score: number }>
}
