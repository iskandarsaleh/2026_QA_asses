/**
 * Error Handling & Custom Exceptions
 */

import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';
import logger from './logger';

/**
 * Custom Application Error
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error
 */
export class ValidationError extends AppError {
  public readonly details: string[];

  constructor(message: string, details: string[] = []) {
    super(message, 400, true);
    this.details = details;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Not Found Error
 */
export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404, true);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Unauthorized Error
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, true);
    Object.setPrototypeOf(this, UnauthorizedError.prototype);
  }
}

/**
 * Database Error
 */
export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, true);
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }
}

/**
 * Error response wrapper
 */
const sendErrorResponse = (res: Response, error: any): void => {
  const response: ApiResponse<null> = {
    success: false,
    error: error.message,
    timestamp: new Date().toISOString()
  };

  if (error instanceof ValidationError && error.details) {
    (response as any).details = error.details;
  }

  res.status(error.statusCode || 500).json(response);
};

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Log the error
  logger.error('Unhandled error occurred', err);

  if (err instanceof AppError && err.isOperational) {
    sendErrorResponse(res, err);
  } else {
    // Unknown error or programming error
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: process.env.NODE_ENV === 'production' 
        ? 'Internal server error' 
        : err.message,
      timestamp: new Date().toISOString()
    };
    res.status(500).json(errorResponse);
  }
};

/**
 * Async route wrapper to catch errors
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
