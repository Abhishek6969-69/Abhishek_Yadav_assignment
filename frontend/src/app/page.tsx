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

// TODO: this component is getting kinda big, maybe split out the render logic later
export default function Home() {
  const [currentStep, setCurrentStep] = useState<AppStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const csvParser = useCSVParser();
  const importHook = useImport();

  const onFilePicked = useCallback((selectedFile: File) => {
    // console.log("file picked: ", selectedFile);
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

  const doReset = useCallback(() => {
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
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-8 py-4 max-md:px-4 max-md:py-3 border-b border-border-main bg-white/80 dark:bg-[#1a1a1a]/80 sticky top-0 z-50 backdrop-blur-[12px]">
        <div className="flex items-center gap-2.5 no-underline">
          <div className="w-9 h-9 bg-gradient-to-br from-accent to-accent-hover rounded-sm flex items-center justify-center text-white shadow-[0_2px_8px_var(--accent-glow)]">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 16 12 12 8 16" />
              <line x1="12" y1="12" x2="12" y2="21" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
            </svg>
          </div>
          <span className="text-[20px] font-bold text-text-primary tracking-[-0.02em]">
            GrowEasy<span className="text-accent">.</span>
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Hero */}
      <section className="text-center px-6 pt-12 pb-2 max-md:px-4 max-md:pt-8">
        <h1 className="text-4xl max-md:text-[26px] font-extrabold tracking-[-0.03em] leading-[1.1] bg-gradient-to-br from-text-primary via-accent to-accent-hover bg-[length:200%_200%] bg-clip-text text-transparent animate-[gradientShift_6s_ease_infinite] mb-3">AI-Powered CSV Importer</h1>
        <p className="text-base max-md:text-sm text-text-secondary max-w-[500px] mx-auto leading-relaxed">
          Intelligently map and import CSV data from any source into your CRM — powered by AI.
        </p>
      </section>

      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Main Content */}
      <main className="max-w-[1200px] w-full mx-auto px-6 py-8 flex-1 max-md:px-4 max-md:py-6">
        {/* Error Banner */}
        {error && (
          <div className="bg-danger-soft text-danger border border-danger rounded-md px-5 py-3 mb-6 flex items-center gap-2.5 text-sm font-medium animate-[scaleIn_0.3s_ease-out_forwards]">
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
            <button className="ml-auto bg-transparent border-none text-danger cursor-pointer p-1 flex items-center justify-center rounded-full transition-colors duration-200 hover:bg-danger/10" onClick={() => setError(null)} aria-label="Dismiss error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}

        {/* Step Content */}
        <div className="animate-[fadeIn_0.4s_ease-out_forwards]" key={currentStep}>
          {currentStep === 'upload' && (
            <FileUpload onFileSelect={onFilePicked} />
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
            <ResultsTable result={importResult} onReset={doReset} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-text-tertiary p-6 text-[13px] border-t border-border-light">
        Built with ❤️ by GrowEasy · AI-powered CRM data import
      </footer>
    </div>
  );
}
