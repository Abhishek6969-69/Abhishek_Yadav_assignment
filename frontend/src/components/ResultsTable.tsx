'use client';

import { useState, useRef, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ImportResult, CRMRecord } from '@/types';
import styles from './ResultsTable.module.css';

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
  if (s.includes('GOOD_LEAD') || s.includes('FOLLOW_UP')) return styles.statusGoodLead;
  if (s.includes('DID_NOT_CONNECT') || s.includes('NOT_CONNECT')) return styles.statusDidNotConnect;
  if (s.includes('BAD_LEAD') || s.includes('BAD')) return styles.statusBadLead;
  if (s.includes('SALE_DONE') || s.includes('SALE')) return styles.statusSaleDone;
  return styles.statusDefault;
}

function StatusBadge({ status }: { status: string }) {
  const cls = getStatusClass(status);
  const isSale = status?.toUpperCase().includes('SALE');

  return (
    <span className={`${styles.statusBadge} ${cls}`}>
      {isSale && (
        <svg className={styles.statusIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
      {status}
    </span>
  );
}

export default function ResultsTable({ result, onReset }: ResultsTableProps) {
  const [activeTab, setActiveTab] = useState<'imported' | 'skipped'>('imported');
  const parentRef = useRef<HTMLDivElement>(null);

  const successRate = result.total_processed > 0
    ? Math.round((result.total_imported / result.total_processed) * 100)
    : 0;

  const rowVirtualizer = useVirtualizer({
    count: activeTab === 'imported' ? result.successful.length : result.skipped.length,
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

  return (
    <div className={styles.container}>
      {/* Summary Cards */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconNeutral}`}>
            <svg className={styles.summaryIconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className={styles.summaryContent}>
            <span className={styles.summaryNumber}>{result.total_processed}</span>
            <span className={styles.summaryLabel}>Total Processed</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconSuccess}`}>
            <svg className={styles.summaryIconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className={styles.summaryContent}>
            <span className={styles.summaryNumber}>{result.total_imported}</span>
            <span className={styles.summaryLabel}>Imported</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.summaryIconDanger}`}>
            <svg className={styles.summaryIconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <div className={styles.summaryContent}>
            <span className={styles.summaryNumber}>{result.total_skipped}</span>
            <span className={styles.summaryLabel}>Skipped</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${successRate >= 80 ? styles.summaryIconSuccess : successRate >= 50 ? styles.summaryIconWarning : styles.summaryIconDanger}`}>
            <svg className={styles.summaryIconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <div className={styles.summaryContent}>
            <span className={styles.summaryNumber}>{successRate}%</span>
            <span className={styles.summaryLabel}>Success Rate</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabsWrapper}>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'imported' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('imported')}
          >
            Imported Records
            <span className={`${styles.tabBadge} ${styles.tabBadgeSuccess}`}>{result.total_imported}</span>
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'skipped' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('skipped')}
          >
            Skipped Records
            <span className={`${styles.tabBadge} ${styles.tabBadgeDanger}`}>{result.total_skipped}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper} ref={parentRef}>
          {activeTab === 'imported' ? (
            result.successful.length > 0 ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    {CRM_COLUMNS.map((col) => (
                      <th key={col.key} className={styles.th}>{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
                  {activeTab === 'imported' && rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const record = result.successful[virtualRow.index];
                    return (
                      <tr key={virtualRow.index} className={styles.tr}>
                        {CRM_COLUMNS.map((col) => (
                          <td key={col.key} className={styles.td} title={String(record[col.key] ?? '')}>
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
              <div className={styles.emptyState}>No imported records</div>
            )
          ) : (
            result.skipped.length > 0 ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Row #</th>
                    <th className={styles.th}>Reason</th>
                    <th className={styles.th}>Original Data</th>
                  </tr>
                </thead>
                <tbody>
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const skipped = result.skipped[virtualRow.index];
                    return (
                      <tr key={virtualRow.index} className={styles.tr}>
                        <td className={`${styles.td} ${styles.rowNumber}`}>{skipped.row_number}</td>
                        <td className={`${styles.td} ${styles.reasonText}`}>{skipped.reason}</td>
                        <td className={`${styles.td} ${styles.originalData}`} title={JSON.stringify(skipped.original_data)}>
                          {JSON.stringify(skipped.original_data)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className={styles.emptyState}>No skipped records — all rows imported successfully! 🎉</div>
            )
          )}
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button className={styles.exportButton} onClick={handleExportCSV}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export as CSV
        </button>
        <button className={styles.resetButton} onClick={onReset}>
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
