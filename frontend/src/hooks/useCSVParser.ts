'use client';

import { useState, useCallback } from 'react';
import Papa from 'papaparse';

interface CSVData {
  headers: string[];
  rows: string[][];
  totalRows: number;
}

interface UseCSVParserReturn {
  headers: string[];
  rows: string[][];
  totalRows: number;
  isLoading: boolean;
  error: string | null;
  parseFile: (file: File) => void;
  reset: () => void;
}

export function useCSVParser(): UseCSVParserReturn {
  const [data, setData] = useState<CSVData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseFile = useCallback((file: File) => {
    setIsLoading(true);
    setError(null);
    setData(null);

    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const allRows = results.data as string[][];
          if (allRows.length === 0) {
            setError('The CSV file is empty.');
            setIsLoading(false);
            return;
          }

          const headers = allRows[0];
          const dataRows = allRows.slice(1);
          const totalRows = dataRows.length;
          const previewRows = dataRows.slice(0, 100);

          setData({
            headers,
            rows: previewRows,
            totalRows,
          });
          setIsLoading(false);
        } catch {
          setError('Failed to parse CSV file.');
          setIsLoading(false);
        }
      },
      error: (err: Error) => {
        setError(err.message || 'Failed to parse CSV file.');
        setIsLoading(false);
      },
    });
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setIsLoading(false);
    setError(null);
  }, []);

  return {
    headers: data?.headers || [],
    rows: data?.rows || [],
    totalRows: data?.totalRows || 0,
    isLoading,
    error,
    parseFile,
    reset,
  };
}
