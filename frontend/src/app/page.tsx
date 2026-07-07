'use client';

import { useState, useCallback, useEffect } from 'react';
import { AppStep, ImportResult } from '@/types';
import { useCSVParser } from '@/hooks/useCSVParser';
import { useImport } from '@/hooks/useImport';
import ThemeToggle from '@/components/ThemeToggle';
import StepIndicator from '@/components/StepIndicator';
import FileUpload from '@/components/FileUpload';
import CSVPreview from '@/components/CSVPreview';
import ProgressIndicator from '@/components/ProgressIndicator';
import ResultsTable from '@/components/ResultsTable';
import styles from './page.module.css';

export default function Home() {
  const [currentStep, setCurrentStep] = useState<AppStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const csvParser = useCSVParser();
  const importHook = useImport();

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    csvParser.parseFile(selectedFile);
    setCurrentStep('preview');
  }, [csvParser]);

  const handleConfirmImport = useCallback(async () => {
    if (!file) return;

    setCurrentStep('processing');
    setError(null);

    try {
      await importHook.importFile(file);
    } catch {
      // Error is handled in the hook
    }
  }, [file, importHook]);

  const handleReset = useCallback(() => {
    setCurrentStep('upload');
    setFile(null);
    setImportResult(null);
    setError(null);
    csvParser.reset();
    importHook.reset();
  }, [csvParser, importHook]);

  const handleCancelPreview = useCallback(() => {
    setCurrentStep('upload');
    setFile(null);
    csvParser.reset();
  }, [csvParser]);

  // Watch for import completion
  useEffect(() => {
    if (currentStep === 'processing' && !importHook.isLoading) {
      if (importHook.result) {
        setImportResult(importHook.result);
        setCurrentStep('results');
      } else if (importHook.error) {
        setError(importHook.error);
        setCurrentStep('preview');
      }
    }
  }, [currentStep, importHook.isLoading, importHook.result, importHook.error]);

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <svg className={styles.logoIconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 16 12 12 8 16" />
              <line x1="12" y1="12" x2="12" y2="21" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
            </svg>
          </div>
          <span className={styles.logoText}>
            GrowEasy<span className={styles.logoDot}>.</span>
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <h1 className={styles.title}>AI-Powered CSV Importer</h1>
        <p className={styles.subtitle}>
          Intelligently map and import CSV data from any source into your CRM — powered by AI.
        </p>
      </section>

      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Main Content */}
      <main className={styles.main}>
        {/* Error Banner */}
        {error && (
          <div className={styles.errorBanner}>
            <svg className={styles.errorIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
            <button className={styles.errorDismiss} onClick={() => setError(null)} aria-label="Dismiss error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {/* Step Content */}
        <div className={styles.stepContent} key={currentStep}>
          {currentStep === 'upload' && (
            <FileUpload onFileSelect={handleFileSelect} />
          )}

          {currentStep === 'preview' && file && csvParser.headers.length > 0 && (
            <CSVPreview
              headers={csvParser.headers}
              rows={csvParser.rows}
              totalRows={csvParser.totalRows}
              fileName={file.name}
              fileSize={file.size}
              onConfirm={handleConfirmImport}
              onCancel={handleCancelPreview}
            />
          )}

          {currentStep === 'processing' && (
            <ProgressIndicator />
          )}

          {currentStep === 'results' && importResult && (
            <ResultsTable result={importResult} onReset={handleReset} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        Built with ❤️ by GrowEasy · AI-powered CRM data import
      </footer>
    </div>
  );
}
