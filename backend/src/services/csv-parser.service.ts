import { parse } from 'csv-parse/sync';
import type { CSVParseResult } from '../types/crm.types.js';

/**
 * Parses a CSV file buffer into structured headers and rows.
 * Handles UTF-8 BOM removal, whitespace trimming, and empty row filtering.
 */
export function parseCSV(buffer: Buffer): CSVParseResult {
  // Remove UTF-8 BOM if present
  let content = buffer.toString('utf-8');
  if (content.charCodeAt(0) === 0xfeff) {
    content = content.slice(1);
  }

  // Trim the content and check for emptiness
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('CSV file is empty');
  }

  // Parse CSV with headers
  const records: Record<string, string>[] = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
  });

  // Extract headers from the first line
  const headerLine = trimmed.split(/\r?\n/)[0];
  const headers = parse(headerLine, { trim: true })[0] as string[];

  if (!headers || headers.length === 0) {
    throw new Error('CSV file has no headers');
  }

  // Filter out completely empty rows (all values are empty strings)
  const filteredRows = records.filter((row) => {
    return Object.values(row).some((value) => value !== '');
  });

  if (filteredRows.length === 0) {
    throw new Error('CSV file has no data rows');
  }

  return {
    headers: headers.map((h) => h.trim()),
    rows: filteredRows,
  };
}
