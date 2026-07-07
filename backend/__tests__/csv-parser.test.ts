import { describe, it, expect } from 'vitest';
import { parseCSV } from '../src/services/csv-parser.service.js';

describe('CSV Parser Service', () => {
  it('parses standard CSV correctly', () => {
    const csv = `Name,Email,Phone
John Doe,john@example.com,1234567890
Jane Smith,jane@example.com,0987654321`;

    const result = parseCSV(Buffer.from(csv, 'utf-8'));

    expect(result.headers).toEqual(['Name', 'Email', 'Phone']);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]['Name']).toBe('John Doe');
    expect(result.rows[0]['Email']).toBe('john@example.com');
    expect(result.rows[1]['Name']).toBe('Jane Smith');
  });

  it('handles BOM in CSV', () => {
    const csv = `\uFEFFName,Email,Phone
John Doe,john@example.com,1234567890`;

    const result = parseCSV(Buffer.from(csv, 'utf-8'));

    expect(result.headers).toEqual(['Name', 'Email', 'Phone']);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]['Name']).toBe('John Doe');
  });

  it('throws on empty CSV', () => {
    const csv = `\n\n\n`;

    expect(() => parseCSV(Buffer.from(csv, 'utf-8'))).toThrow('CSV file is empty');
  });

  it('throws on CSV with only headers', () => {
    const csv = `Name,Email,Phone`;

    expect(() => parseCSV(Buffer.from(csv, 'utf-8'))).toThrow('CSV file has no data rows');
  });

  it('trims whitespace from headers', () => {
    const csv = `  Name  ,  Email  ,  Phone  
John Doe,john@example.com,1234567890`;

    const result = parseCSV(Buffer.from(csv, 'utf-8'));

    expect(result.headers).toEqual(['Name', 'Email', 'Phone']);
  });

  it('handles quoted fields with commas', () => {
    const csv = `Name,Address,Email
"Doe, John","123 Main St, Apt 4",john@example.com`;

    const result = parseCSV(Buffer.from(csv, 'utf-8'));

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]['Name']).toBe('Doe, John');
    expect(result.rows[0]['Address']).toBe('123 Main St, Apt 4');
  });
});
