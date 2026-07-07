/**
 * Validation utilities for CSV file uploads and contact data.
 */

const ALLOWED_MIME_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'text/plain',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Validates that the uploaded file is a valid CSV file.
 * Throws an error if validation fails.
 */
export function validateCSVFile(file: Express.Multer.File): void {
  if (!file) {
    throw new Error('No file uploaded');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new Error(
      `Invalid file type: ${file.mimetype}. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed size (${MAX_FILE_SIZE / 1024 / 1024}MB)`
    );
  }
}

/**
 * Checks whether a record has at least one piece of contact information
 * (email or phone number).
 */
export function validateHasContactInfo(record: Record<string, string>): boolean {
  const values = Object.values(record).map((v) => v.toLowerCase());
  const fullText = values.join(' ');

  // Check for email pattern
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(fullText);

  // Check for phone pattern (at least 7 digits, possibly with +, -, spaces, parens)
  const hasPhone = /(?:\+?\d[\d\s\-().]{6,}\d)/.test(fullText);

  return hasEmail || hasPhone;
}
