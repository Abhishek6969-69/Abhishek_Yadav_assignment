'use client';

import { useState, useCallback } from 'react';
import { ImportResult } from '@/types';
import { importCSV } from '@/lib/api';

interface UseImportReturn {
  isLoading: boolean;
  error: string | null;
  result: ImportResult | null;
  importFile: (file: File) => Promise<void>;
  reset: () => void;
}

export function useImport(): UseImportReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const importFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // just await it directly, the api layer handles most of the hard stuff
      const rawRes = await importCSV(file);
      if (rawRes) {
        setResult(rawRes);
      }
    } catch (err) {
      let errMsg = 'An unexpected error occurred during import.';
      if (err instanceof Error) {
        errMsg = err.message;
      }
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setResult(null);
  }, []);

  return {
    isLoading,
    error,
    result,
    importFile,
    reset,
  };
}
