import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import assessmentRoutes from './routes/assessments';
import database from './utils/database';
import logger from './utils/logger';
import { errorHandler, asyncHandler } from './utils/errors';
import { ApiResponse, HealthStatus } from './types';

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Middleware
 */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((_req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${_req.method} ${_req.path}`, { ip: _req.ip });
  next();
});

/**
 * Health Check Endpoint
 */
app.get('/api/health', asyncHandler(async (_req: Request, res: Response) => {
  const isDbConnected = await database.testConnection();
  
  const healthStatus: HealthStatus = {
    status: isDbConnected ? 'OK' : 'ERROR',
    timestamp: new Date().toISOString(),
    database: isDbConnected ? 'connected' : 'disconnected',
    version: '1.0.0'
  };
  
  const statusCode = isDbConnected ? 200 : 503;
  return res.status(statusCode).json(healthStatus);
}));

/**
 * API Routes
 */
app.use('/api', assessmentRoutes);

/**
 * 404 Handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.path} not found`,
    timestamp: new Date().toISOString()
  } as ApiResponse<null>);
});

/**
 * Error Handler (must be last)
 */
app.use(errorHandler);

/**
 * Server Startup
 */
async function startServer() {
  try {
    // Test database connection
    const dbConnected = await database.testConnection();
    if (!dbConnected) {
      throw new Error('Failed to connect to database');
    }
    logger.info('Database connection established');

    // Start server
    app.listen(PORT, () => {
      logger.info(`Server running on http://localhost:${PORT} [${NODE_ENV}]`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

// Start the server
startServer();

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await database.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await database.close();
  process.exit(0);
});

export default app;
