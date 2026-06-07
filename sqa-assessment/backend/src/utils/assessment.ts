/**
 * Assessment Score Calculation & Analytics
 */

import { AssessmentMetrics, PerformanceCategory } from '../types';

class AssessmentCalculator {
  /**
   * Calculate overall assessment score from metrics
   * Scoring breakdown:
   * - Technical (60%): test_coverage, automation_coverage, defect_detection
   * - Process (25%): sop_compliance, attendance, responsiveness, knowledge_sharing
   * - Soft Skills (15%): collaboration, initiative, reliability
   */
  calculateScore(metrics: AssessmentMetrics): number {
    const technical = (
      metrics.test_coverage * 0.20 +
      metrics.automation_coverage * 0.20 +
      metrics.defect_detection * 0.20
    ) * 0.60;

    const process = (
      metrics.sop_compliance * 0.25 +
      metrics.attendance * 0.25 +
      metrics.responsiveness * 0.25 +
      metrics.knowledge_sharing * 0.25
    ) * 0.25;

    const softSkills = (
      metrics.collaboration * 0.33 +
      metrics.initiative * 0.33 +
      metrics.reliability * 0.34
    ) * 0.15;

    const score = technical + process + softSkills;
    return Math.min(100, Math.max(0, Math.round(score * 100) / 100));
  }

  /**
   * Categorize performance based on score
   */
  categorizePerformance(score: number): PerformanceCategory {
    if (score >= 90) {
      return PerformanceCategory.TOP_PERFORMER;
    } else if (score >= 75) {
      return PerformanceCategory.MEETS_EXPECTATION;
    }
    return PerformanceCategory.NEEDS_IMPROVEMENT;
  }

  /**
   * Get detailed breakdown of score components
   */
  getScoreBreakdown(metrics: AssessmentMetrics): {
    technical: number;
    process: number;
    softSkills: number;
    overall: number;
  } {
    const technical = (
      metrics.test_coverage * 0.20 +
      metrics.automation_coverage * 0.20 +
      metrics.defect_detection * 0.20
    ) * 0.60;

    const process = (
      metrics.sop_compliance * 0.25 +
      metrics.attendance * 0.25 +
      metrics.responsiveness * 0.25 +
      metrics.knowledge_sharing * 0.25
    ) * 0.25;

    const softSkills = (
      metrics.collaboration * 0.33 +
      metrics.initiative * 0.33 +
      metrics.reliability * 0.34
    ) * 0.15;

    return {
      technical: Math.round(technical * 100) / 100,
      process: Math.round(process * 100) / 100,
      softSkills: Math.round(softSkills * 100) / 100,
      overall: this.calculateScore(metrics)
    };
  }

  /**
   * Get improvement recommendations based on metrics
   */
  getRecommendations(metrics: AssessmentMetrics): string[] {
    const recommendations: string[] = [];
    const threshold = 70;

    if (metrics.test_coverage < threshold) {
      recommendations.push('Increase test coverage through comprehensive test case development');
    }
    if (metrics.automation_coverage < threshold) {
      recommendations.push('Focus on test automation to improve test execution efficiency');
    }
    if (metrics.defect_detection < threshold) {
      recommendations.push('Enhance defect detection by improving test design techniques');
    }
    if (metrics.sop_compliance < threshold) {
      recommendations.push('Ensure strict adherence to standard operating procedures');
    }
    if (metrics.attendance < threshold) {
      recommendations.push('Improve attendance and punctuality');
    }
    if (metrics.collaboration < threshold) {
      recommendations.push('Work on cross-functional collaboration and teamwork');
    }
    if (metrics.initiative < 60) {
      recommendations.push('Take more ownership and show proactive approach to problem-solving');
    }

    return recommendations.length > 0 
      ? recommendations 
      : ['Continue excellent work and maintain high performance standards'];
  }

  /**
   * Compare metrics with target benchmarks
   */
  compareWithBenchmarks(metrics: AssessmentMetrics): {
    metric: string;
    current: number;
    benchmark: number;
    gap: number;
    status: 'Exceeding' | 'Meeting' | 'Below';
  }[] {
    const benchmarks = {
      test_coverage: 85,
      automation_coverage: 75,
      defect_detection: 80,
      defect_leakage: 10,
      execution_rate: 95,
      sop_compliance: 90,
      attendance: 95,
      responsiveness: 85,
      knowledge_sharing: 80,
      collaboration: 85,
      initiative: 80,
      reliability: 90
    };

    return Object.entries(metrics).map(([metric, current]) => {
      const benchmark = benchmarks[metric as keyof typeof benchmarks] || 80;
      const gap = current - benchmark;
      const status = gap > 5 ? 'Exceeding' : gap >= -5 ? 'Meeting' : 'Below';

      return {
        metric,
        current,
        benchmark,
        gap: Math.round(gap * 100) / 100,
        status
      };
    });
  }
}

export default new AssessmentCalculator();
