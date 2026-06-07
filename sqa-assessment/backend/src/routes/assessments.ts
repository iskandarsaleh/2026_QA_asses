/**
 * QA Assessment Routes
 */

import { Router, Request, Response } from 'express';
import { asyncHandler } from '../utils/errors';
import { validateAssessmentRequest } from '../utils/validation';
import database from '../utils/database';
import calculator from '../utils/assessment';
import logger from '../utils/logger';
import { ApiResponse, Assessment, QAEngineer } from '../types';

const router = Router();

/**
 * GET /api/qa
 * Get all QA engineers
 */
router.get('/qa', asyncHandler(async (_req: Request, res: Response) => {
  logger.info('Fetching all QA engineers');
  
  const engineers = await database.getAllQAEngineers();
  
  const response: ApiResponse<QAEngineer[]> = {
    success: true,
    data: engineers,
    timestamp: new Date().toISOString()
  };
  
  res.json(response);
}));

/**
 * GET /api/qa/:id
 * Get QA engineer by ID
 */
router.get('/qa/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  logger.info(`Fetching QA engineer with ID: ${id}`);
  
  const engineer = await database.getQAEngineerById(parseInt(id));
  
  if (!engineer) {
    return res.status(404).json({
      success: false,
      error: 'QA engineer not found',
      timestamp: new Date().toISOString()
    });
  }
  
  const response: ApiResponse<QAEngineer> = {
    success: true,
    data: engineer,
    timestamp: new Date().toISOString()
  };
  
  return res.json(response);
}));

/**
 * GET /api/assessments
 * Get all assessments with optional filters
 */
router.get('/assessments', asyncHandler(async (req: Request, res: Response) => {
  const { qa_id, period } = req.query;
  logger.info('Fetching assessments', { qa_id, period });
  
  let assessments = await database.getAllAssessments();
  
  if (qa_id) {
    assessments = assessments.filter(a => a.qa_id === parseInt(qa_id as string));
  }
  
  if (period) {
    assessments = assessments.filter(a => a.period === period);
  }
  
  const response: ApiResponse<Assessment[]> = {
    success: true,
    data: assessments,
    timestamp: new Date().toISOString()
  };
  
  return res.json(response);
}));

/**
 * GET /api/assessments/:id
 * Get assessment by ID
 */
router.get('/assessments/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  logger.info(`Fetching assessment with ID: ${id}`);
  
  const assessment = await database.getAssessmentById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({
      success: false,
      error: 'Assessment not found',
      timestamp: new Date().toISOString()
    });
  }
  
  const response: ApiResponse<Assessment> = {
    success: true,
    data: assessment,
    timestamp: new Date().toISOString()
  };
  
  return res.json(response);
}));

/**
 * POST /api/assessments
 * Create new assessment
 */
router.post(
  '/assessments',
  validateAssessmentRequest,
  asyncHandler(async (_req: Request, res: Response) => {
    const { qa_id, period, reviewer, comments, ...metrics } = _req.body;
    
    logger.info('Creating new assessment', { qa_id, period });
    
    // Calculate score and category
    const score = calculator.calculateScore(metrics);
    const category = calculator.categorizePerformance(score);
    
    // Create assessment
    const assessment = await database.createAssessment({
      qa_id,
      period,
      score,
      category,
      ...metrics,
      reviewer,
      comments
    });
    
    // Get recommendations
    const recommendations = calculator.getRecommendations(metrics);
    const breakdown = calculator.getScoreBreakdown(metrics);
    
    const response: ApiResponse<any> = {
      success: true,
      data: {
        assessment,
        recommendations,
        breakdown
      },
      timestamp: new Date().toISOString()
    };
    
    return res.status(201).json(response);
  })
);

/**
 * GET /api/analytics/summary
 * Get assessment analytics summary
 */
router.get('/analytics/summary', asyncHandler(async (_req: Request, res: Response) => {
  logger.info('Fetching analytics summary');
  
  const assessments = await database.getAllAssessments();
  
  if (assessments.length === 0) {
    return res.json({
      success: true,
      data: {
        totalAssessments: 0,
        averageScore: 0,
        performanceDistribution: {}
      },
      timestamp: new Date().toISOString()
    });
  }
  
  const scores = assessments.map(a => a.score);
  const averageScore = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100;
  
  const performanceDistribution = assessments.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const response: ApiResponse<any> = {
    success: true,
    data: {
      totalAssessments: assessments.length,
      averageScore,
      performanceDistribution,
      minScore: Math.min(...scores),
      maxScore: Math.max(...scores)
    },
    timestamp: new Date().toISOString()
  };
  
  return res.json(response);
}));

/**
 * GET /api/analytics/qa/:id
 * Get analytics for specific QA engineer
 */
router.get('/analytics/qa/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  logger.info(`Fetching analytics for QA engineer: ${id}`);
  
  const assessments = await database.getAssessmentsByQAId(parseInt(id));
  
  if (assessments.length === 0) {
    return res.json({
      success: true,
      data: {
        qaId: parseInt(id),
        totalAssessments: 0,
        averageScore: 0,
        trend: []
      },
      timestamp: new Date().toISOString()
    });
  }
  
  const scores = assessments.map(a => a.score);
  const averageScore = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100;
  
  const response: ApiResponse<any> = {
    success: true,
    data: {
      qaId: parseInt(id),
      totalAssessments: assessments.length,
      averageScore,
      latestScore: assessments[0].score,
      trend: assessments.map(a => ({ period: a.period, score: a.score }))
    },
    timestamp: new Date().toISOString()
  };
  
  return res.json(response);
}));

export default router;
