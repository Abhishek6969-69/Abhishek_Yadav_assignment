'use client';

import { useState, useRef, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ImportResult, CRMRecord } from '@/types';

interface ResultsTableProps {
  result: ImportResult;
  onReset: () => void;
}

const CRM_COLUMNS: { key: keyof CRMRecord; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'company', label: 'Company' },
  { key: 'city', label: 'City' },
  { key: 'state', label: 'State' },
  { key: 'country', label: 'Country' },
  { key: 'country_code', label: 'Code' },
  { key: 'mobile_without_country_code', label: 'Mobile' },
  { key: 'lead_owner', label: 'Lead Owner' },
  { key: 'crm_status', label: 'Status' },
  { key: 'crm_note', label: 'Note' },
  { key: 'data_source', label: 'Source' },
  { key: 'possession_time', label: 'Possession' },
  { key: 'description', label: 'Description' },
  { key: 'created_at', label: 'Created At' },
];

function getStatusClass(status: string): string {
  const s = status?.toUpperCase().replace(/[\s-]+/g, '_') || '';
  if (s.includes('GOOD_LEAD') || s.includes('FOLLOW_UP')) return 'bg-success-soft text-success';
  if (s.includes('DID_NOT_CONNECT') || s.includes('NOT_CONNECT')) return 'bg-warning-soft text-warning';
  if (s.includes('BAD_LEAD') || s.includes('BAD')) return 'bg-danger-soft text-danger';
  if (s.includes('SALE_DONE') || s.includes('SALE')) return 'bg-[#d1fae5] text-[#047857] dark:bg-[#064e3b] dark:text-[#34d399]';
  return 'bg-bg-secondary text-text-secondary';
}

function StatusBadge({ status }: { status: string }) {
  const cls = getStatusClass(status);
  const isSale = status?.toUpperCase().includes('SALE');

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap font-sans ${cls}`}>
      {isSale && (
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
      {status}
    </span>
  );
}

export default function ResultsTable({ result, onReset }: ResultsTableProps) {
  const [currTab, setCurrTab] = useState<'imported' | 'skipped'>('imported');
  const parentRef = useRef<HTMLDivElement>(null);

  // somewhat hacky way to calculate this but it works for now
  const successRate = result.total_processed > 0
    ? Math.round((result.total_imported / result.total_processed) * 100)
    : 0;

  const rowVirtualizer = useVirtualizer({
    count: currTab === 'imported' ? result.successful.length : result.skipped.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 42,
    overscan: 15,
  });

  const handleExportCSV = useCallback(() => {
    if (result.successful.length === 0) return;

    const headers = CRM_COLUMNS.map(c => c.label);
    const rows = result.successful.map(record =>
      CRM_COLUMNS.map(col => {
        const val = record[col.key] ?? '';
        const str = String(val);
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      })
    );

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crm_import_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [result.successful]);

  let rateColorClass = 'bg-danger-soft text-danger';
  if (successRate >= 80) {
    rateColorClass = 'bg-success-soft text-success';
  } else if (successRate >= 50) {
    rateColorClass = 'bg-warning-soft text-warning';
  }

  return (
    <div className="animate-[fadeIn_0.4s_ease-out_forwards]">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6 max-[900px]:grid-cols-2 max-sm:grid-cols-1">
        <div className="bg-bg-card border border-border-main rounded-lg p-5 flex items-start gap-3.5 shadow-sm transition-all duration-200 animate-[scaleIn_0.3s_ease-out_forwards] hover:-translate-y-0.5 hover:shadow-md">
          <div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 bg-bg-secondary text-text-secondary">
            <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[28px] font-bold text-text-primary leading-[1.1]">{result.total_processed}</span>
            <span className="text-[13px] text-text-secondary font-medium">Total Processed</span>
          </div>
        </div>

        <div className="bg-bg-card border border-border-main rounded-lg p-5 flex items-start gap-3.5 shadow-sm transition-all duration-200 animate-[scaleIn_0.3s_ease-out_forwards] hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '0.05s' }}>
          <div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 bg-success-soft text-success">
            <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[28px] font-bold text-text-primary leading-[1.1]">{result.total_imported}</span>
            <span className="text-[13px] text-text-secondary font-medium">Imported</span>
          </div>
        </div>

        <div className="bg-bg-card border border-border-main rounded-lg p-5 flex items-start gap-3.5 shadow-sm transition-all duration-200 animate-[scaleIn_0.3s_ease-out_forwards] hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '0.1s' }}>
          <div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 bg-danger-soft text-danger">
            <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[28px] font-bold text-text-primary leading-[1.1]">{result.total_skipped}</span>
            <span className="text-[13px] text-text-secondary font-medium">Skipped</span>
          </div>
        </div>

        <div className="bg-bg-card border border-border-main rounded-lg p-5 flex items-start gap-3.5 shadow-sm transition-all duration-200 animate-[scaleIn_0.3s_ease-out_forwards] hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: '0.15s' }}>
          <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${rateColorClass}`}>
            <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[28px] font-bold text-text-primary leading-[1.1]">{successRate}%</span>
            <span className="text-[13px] text-text-secondary font-medium">Success Rate</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-bg-card border border-border-main border-b-0 rounded-t-lg px-6">
        <div className="flex gap-0 border-b-2 border-border-main mb-0 overflow-x-auto">
          <button
            className={`px-6 py-3 max-sm:px-4 max-sm:py-2.5 max-sm:text-[13px] text-sm font-medium text-text-secondary cursor-pointer border-none bg-transparent border-b-2 border-b-transparent -mb-[2px] transition-all duration-200 font-sans flex items-center gap-2 hover:text-text-primary ${currTab === 'imported' ? '!text-accent !font-semibold !border-b-accent' : ''}`}
            onClick={() => setCurrTab('imported')}
          >
            Imported Records
            <span className="text-[11px] px-2 py-0.5 rounded-xl font-semibold bg-success-soft text-success">{result.total_imported}</span>
          </button>
          <button
            className={`px-6 py-3 max-sm:px-4 max-sm:py-2.5 max-sm:text-[13px] text-sm font-medium text-text-secondary cursor-pointer border-none bg-transparent border-b-2 border-b-transparent -mb-[2px] transition-all duration-200 font-sans flex items-center gap-2 hover:text-text-primary ${currTab === 'skipped' ? '!text-accent !font-semibold !border-b-accent' : ''}`}
            onClick={() => setCurrTab('skipped')}
          >
            Skipped Records
            <span className="text-[11px] px-2 py-0.5 rounded-xl font-semibold bg-danger-soft text-danger">{result.total_skipped}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-bg-card border border-border-main rounded-b-lg shadow-md overflow-hidden border-t-0">
        <div className="overflow-auto max-h-[500px]" ref={parentRef}>
          {currTab === 'imported' ? (
            result.successful.length > 0 ? (
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    {CRM_COLUMNS.map((col) => (
                      <th key={col.key} className="sticky top-0 z-10 bg-bg-card border-b-2 border-border-main px-4 py-2.5 text-left font-semibold text-[11px] uppercase tracking-wider text-text-secondary whitespace-nowrap font-sans">{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
                  {currTab === 'imported' && rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const record = result.successful[virtualRow.index];
                    return (
                      <tr key={virtualRow.index} className="even:bg-bg-secondary hover:bg-bg-card-hover">
                        {CRM_COLUMNS.map((col) => (
                          <td key={col.key} className="px-4 py-2.5 border-b border-border-light text-text-primary whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis font-mono text-[12px]" title={String(record[col.key] ?? '')}>
                            {col.key === 'crm_status' ? (
                              <StatusBadge status={record.crm_status} />
                            ) : (
                              String(record[col.key] ?? '')
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-text-tertiary text-sm">No imported records</div>
            )
          ) : (
            result.skipped.length > 0 ? (
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    <th className="sticky top-0 z-10 bg-bg-card border-b-2 border-border-main px-4 py-2.5 text-left font-semibold text-[11px] uppercase tracking-wider text-text-secondary whitespace-nowrap font-sans">Row #</th>
                    <th className="sticky top-0 z-10 bg-bg-card border-b-2 border-border-main px-4 py-2.5 text-left font-semibold text-[11px] uppercase tracking-wider text-text-secondary whitespace-nowrap font-sans">Reason</th>
                    <th className="sticky top-0 z-10 bg-bg-card border-b-2 border-border-main px-4 py-2.5 text-left font-semibold text-[11px] uppercase tracking-wider text-text-secondary whitespace-nowrap font-sans">Original Data</th>
                  </tr>
                </thead>
                <tbody>
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const skipped = result.skipped[virtualRow.index];
                    return (
                      <tr key={virtualRow.index} className="even:bg-bg-secondary hover:bg-bg-card-hover">
                        <td className="px-4 py-2.5 border-b border-border-light text-text-primary whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis font-mono text-[12px] font-semibold">{skipped.row_number}</td>
                        <td className="px-4 py-2.5 border-b border-border-light text-text-primary whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis font-mono text-[12px] text-danger font-medium font-sans text-[13px]">{skipped.reason}</td>
                        <td className="px-4 py-2.5 border-b border-border-light text-text-primary whitespace-nowrap max-w-[300px] overflow-hidden text-ellipsis font-mono text-[11px] text-text-tertiary" title={JSON.stringify(skipped.original_data)}>
                          {JSON.stringify(skipped.original_data)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-text-tertiary text-sm">No skipped records — all rows imported successfully! 🎉</div>
            )
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end mt-6 max-sm:flex-col">
        <button className="bg-transparent text-accent border-2 border-accent rounded-md px-6 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-200 font-sans flex items-center gap-2 hover:bg-accent-soft hover:-translate-y-[1px] max-sm:w-full max-sm:justify-center" onClick={handleExportCSV}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export as CSV
        </button>
        <button className="bg-accent text-white border-none rounded-md px-6 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-200 font-sans flex items-center gap-2 hover:bg-accent-hover hover:-translate-y-[1px] hover:shadow-md max-sm:w-full max-sm:justify-center" onClick={onReset}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 16 12 12 8 16" />
            <line x1="12" y1="12" x2="12" y2="21" />
            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
          </svg>
          Import Another File
        </button>
      </div>
    </div>
  );
}
