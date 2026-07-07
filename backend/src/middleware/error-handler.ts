import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';

/**
 * Global error handling middleware.
 * Handles MulterErrors, custom validation errors, and generic errors.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(`[Error] ${err.message}`, err.stack);

  // Handle Multer-specific errors
  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        res.status(400).json({
          error: 'File too large',
          details: 'Maximum file size is 10MB',
        });
        return;
      case 'LIMIT_UNEXPECTED_FILE':
        res.status(400).json({
          error: 'Invalid file field',
          details: 'Use the "file" field name for CSV upload',
        });
        return;
      default:
        res.status(400).json({
          error: 'File upload error',
          details: err.message,
        });
        return;
    }
  }

  // Handle custom validation errors (thrown with known messages)
  if (
    err.message.includes('Invalid file type') ||
    err.message.includes('File size') ||
    err.message.includes('No file uploaded') ||
    err.message.includes('CSV file is empty') ||
    err.message.includes('CSV file has no') ||
    err.message.includes('GROQ_API_KEY')
  ) {
    res.status(400).json({
      error: err.message,
    });
    return;
  }

  // Generic server error
  res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
}
