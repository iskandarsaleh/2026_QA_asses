/**
 * Application Type Definitions
 */

export interface QAEngineer {
  id: number;
  name: string;
  email: string;
  designation?: string;
  join_date?: Date;
  created_at?: Date;
}

export interface AssessmentMetrics {
  test_coverage: number;
  automation_coverage: number;
  defect_detection: number;
  defect_leakage: number;
  execution_rate: number;
  sop_compliance: number;
  attendance: number;
  responsiveness: number;
  knowledge_sharing: number;
  collaboration: number;
  initiative: number;
  reliability: number;
}

export interface Assessment extends AssessmentMetrics {
  id?: number;
  qa_id: number;
  period: string;
  score: number;
  category: string;
  reviewer?: string;
  comments?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface AssessmentRequest extends AssessmentMetrics {
  qa_id: number;
  period: string;
  reviewer?: string;
  comments?: string;
}

export interface HealthStatus {
  status: 'OK' | 'ERROR';
  timestamp: string;
  database: 'connected' | 'disconnected';
  version: string;
}

export enum PerformanceCategory {
  TOP_PERFORMER = 'Top Performer',
  MEETS_EXPECTATION = 'Meets Expectation',
  NEEDS_IMPROVEMENT = 'Needs Improvement'
}
