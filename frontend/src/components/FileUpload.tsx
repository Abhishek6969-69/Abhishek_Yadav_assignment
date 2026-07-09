'use client';

import { useState, useRef, useCallback } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
}

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function FileUpload({ onFileSelect }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): boolean => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a CSV file.');
      return false;
    }
    if (file.size > MAX_SIZE) {
      setError('File size must be less than 5MB.');
      return false;
    }
    return true;
  }, []);

  const handleFile = useCallback((file: File) => {
    setError(null);
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  }, [validateFile]);

  // drag and drop events in react are a pain to get right, hopefully this covers all edge cases
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDragOver === false) {
      setIsDragOver(true);
    }
  }, [isDragOver]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDragOver === false) {
      setIsDragOver(true);
    }
  }, [isDragOver]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDragOver === true) {
      setIsDragOver(false);
    }
  }, [isDragOver]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleRemove = useCallback(() => {
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleConfirm = useCallback(() => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
  }, [selectedFile, onFileSelect]);

  const handleDownloadSample = useCallback(() => {
    const sampleCSV = `Name,Email,Phone,Company,City,State,Country,Notes
John Doe,john@example.com,+1-555-0101,Acme Corp,San Francisco,CA,United States,Interested in premium plan
Jane Smith,jane@company.com,+44-20-7946-0958,Widget Ltd,London,,United Kingdom,Follow up next week`;
    const blob = new Blob([sampleCSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_import.csv';
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  if (selectedFile) {
    return (
      <div>
        <div className="animate-[scaleIn_0.3s_ease-out_forwards] bg-bg-card border border-border-main rounded-lg px-6 py-5 flex items-center gap-4 shadow-md max-w-[500px] mx-auto w-full">
          <div className="w-11 h-11 bg-accent-soft rounded-md flex items-center justify-center text-accent shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-text-primary overflow-hidden text-ellipsis whitespace-nowrap">{selectedFile.name}</div>
            <div className="text-xs text-text-secondary mt-0.5">{formatBytes(selectedFile.size)}</div>
          </div>
          <button className="w-8 h-8 rounded-full border-none bg-bg-secondary text-text-secondary cursor-pointer flex items-center justify-center transition-all duration-200 shrink-0 hover:bg-danger-soft hover:text-danger" onClick={handleRemove} aria-label="Remove file">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="flex justify-center mt-4">
          <button className="bg-accent text-white border-none rounded-md px-8 py-3 text-[15px] font-semibold cursor-pointer transition-all duration-200 font-sans flex items-center gap-2 hover:bg-accent-hover hover:-translate-y-[1px] hover:shadow-md" onClick={handleConfirm}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 16 12 12 8 16" />
              <line x1="12" y1="12" x2="12" y2="21" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
            </svg>
            Confirm Upload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] relative overflow-hidden text-center animate-[fadeIn_0.4s_ease-out_forwards] group sm:px-10 sm:py-15 px-6 py-10 before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_center,var(--color-accent-glow)_0%,transparent_70%)] before:opacity-0 before:transition-opacity before:duration-300 hover:border-accent hover:shadow-md hover:-translate-y-0.5 hover:before:opacity-100 ${
          isDragOver ? '!border-accent !bg-accent-soft scale-[1.02] shadow-[0_0_0_4px_var(--color-accent-glow),var(--shadow-lg)] before:opacity-100' : 'border-border-main bg-bg-card'
        } ${error ? '!border-danger' : ''}`}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
        aria-label="Upload CSV file"
      >
        <svg className={`text-text-tertiary transition-all duration-300 relative z-10 sm:w-14 sm:h-14 w-11 h-11 ${
          isDragOver ? 'text-accent animate-[float_2s_ease-in-out_infinite]' : 'group-hover:text-accent group-hover:-translate-y-1'
        }`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 16 12 12 8 16" />
          <line x1="12" y1="12" x2="12" y2="21" />
          <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
          <polyline points="16 16 12 12 8 16" />
        </svg>
        <span className="text-base sm:text-lg font-semibold text-text-primary relative z-10">Drop your CSV file here</span>
        <span className="text-sm text-text-secondary relative z-10">or click to browse</span>
        <span className="text-xs text-text-tertiary relative z-10">Maximum file size: 5MB</span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleInputChange}
          className="hidden"
          aria-hidden="true"
        />
      </div>
      {error && <p className="text-danger text-[13px] font-medium mt-2 text-center">{error}</p>}
      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <button className="text-[13px] text-accent no-underline relative z-10 transition-colors duration-200 cursor-pointer bg-transparent border-none font-sans hover:text-accent-hover hover:underline" onClick={(e) => { e.stopPropagation(); handleDownloadSample(); }}>
          Download sample CSV template
        </button>
      </div>
    </div>
  );
}
