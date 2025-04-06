import type { Request, Response, NextFunction } from 'express';

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: Error & { statusCode?: number }, // Allow potential statusCode property
  req: Request,
  res: Response,
  _next: NextFunction // Prefix with underscore to indicate unused
): void => {
  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Server Error',
      // Only include stack in development for security
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
};

/**
 * Custom error class with status code
 */
export class ApiError extends Error {
  public statusCode: number; // Make statusCode a public property

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name; // Set the error name
    Error.captureStackTrace(this, this.constructor); // Preserve stack trace
  }
}

/**
 * 404 Not Found middleware
 */
export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = new ApiError(`Not Found - ${req.originalUrl}`, 404);
  next(error);
}; 