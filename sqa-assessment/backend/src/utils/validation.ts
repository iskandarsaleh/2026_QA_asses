/**
 * Validation Middleware & Utilities
 */

import { Request, Response, NextFunction } from 'express';

// Metric validation ranges
const METRIC_RANGES = {
  test_coverage: { min: 0, max: 100 },
  automation_coverage: { min: 0, max: 100 },
  defect_detection: { min: 0, max: 100 },
  defect_leakage: { min: 0, max: 100 },
  execution_rate: { min: 0, max: 100 },
  sop_compliance: { min: 0, max: 100 },
  attendance: { min: 0, max: 100 },
  responsiveness: { min: 0, max: 100 },
  knowledge_sharing: { min: 0, max: 100 },
  collaboration: { min: 0, max: 100 },
  initiative: { min: 0, max: 100 },
  reliability: { min: 0, max: 100 }
};

const REQUIRED_METRICS = Object.keys(METRIC_RANGES);

/**
 * Validate assessment metrics
 */
export const validateMetrics = (metrics: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  REQUIRED_METRICS.forEach((metric) => {
    if (metrics[metric] === undefined || metrics[metric] === null) {
      errors.push(`${metric} is required`);
    } else {
      const value = parseFloat(metrics[metric]);
      if (isNaN(value)) {
        errors.push(`${metric} must be a number`);
      } else if (value < METRIC_RANGES[metric as keyof typeof METRIC_RANGES].min ||
                 value > METRIC_RANGES[metric as keyof typeof METRIC_RANGES].max) {
        const range = METRIC_RANGES[metric as keyof typeof METRIC_RANGES];
        errors.push(`${metric} must be between ${range.min} and ${range.max}`);
      }
    }
  });

  return { valid: errors.length === 0, errors };
};

/**
 * Validate period format (YYYY-MM)
 */
export const validatePeriod = (period: string): boolean => {
  return /^\d{4}-\d{2}$/.test(period);
};

/**
 * Validation middleware for assessment request
 */
export const validateAssessmentRequest = (req: Request, res: Response, next: NextFunction): void => {
  const { qa_id, period, ...metrics } = req.body;

  const errors: string[] = [];

  // Validate qa_id
  if (!qa_id) {
    errors.push('qa_id is required');
  } else if (!Number.isInteger(qa_id) || qa_id <= 0) {
    errors.push('qa_id must be a positive integer');
  }

  // Validate period
  if (!period) {
    errors.push('period is required');
  } else if (!validatePeriod(period)) {
    errors.push('period must be in YYYY-MM format');
  }

  // Validate metrics
  const { valid, errors: metricErrors } = validateMetrics(metrics);
  if (!valid) {
    errors.push(...metricErrors);
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
    return;
  }

  next();
};

/**
 * Sanitize numeric input
 */
export const sanitizeNumber = (value: any, min: number = 0, max: number = 100): number => {
  const num = parseFloat(value);
  if (isNaN(num)) return min;
  return Math.min(Math.max(num, min), max);
};

/**
 * Sanitize string input
 */
export const sanitizeString = (value: any, maxLength: number = 255): string => {
  if (typeof value !== 'string') return '';
  return value.trim().substring(0, maxLength);
};
