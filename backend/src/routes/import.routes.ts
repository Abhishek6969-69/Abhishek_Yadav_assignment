import { Router } from 'express';
import multer from 'multer';
import type { Request, Response, NextFunction } from 'express';
import { parseCSV } from '../services/csv-parser.service.js';
import { extractCRMRecords } from '../services/ai-extraction.service.js';
import { validateCSVFile } from '../utils/validators.js';

// Configure multer for CSV file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (_req, file, cb) => {
    // Accept CSV files based on extension
    const allowedExtensions = ['.csv'];
    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only .csv files are allowed'));
    }
  },
});

const router = Router();

/**
 * POST /api/import
 * Upload a CSV file and extract CRM records using AI.
 */
router.post(
  '/import',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate file exists
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded. Please upload a CSV file.' });
        return;
      }

      // Validate file type and size
      validateCSVFile(req.file);

      console.log(`Received file: ${req.file.originalname} (${(req.file.size / 1024).toFixed(2)} KB)`);

      // Parse CSV
      const csvResult = parseCSV(req.file.buffer);
      console.log(`Parsed ${csvResult.rows.length} rows with ${csvResult.headers.length} columns`);

      // Extract CRM records using AI
      const importResult = await extractCRMRecords(csvResult);

      console.log(
        `Import complete: ${importResult.total_imported} imported, ${importResult.total_skipped} skipped out of ${importResult.total_processed} total`
      );

      res.json(importResult);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
