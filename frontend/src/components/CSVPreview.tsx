'use client';

import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import styles from './CSVPreview.module.css';

interface CSVPreviewProps {
  headers: string[];
  rows: string[][];
  totalRows: number;
  fileName: string;
  fileSize: number;
  onConfirm: () => void;
  onCancel: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function CSVPreview({
  headers,
  rows,
  totalRows,
  fileName,
  fileSize,
  onConfirm,
  onCancel,
}: CSVPreviewProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const useVirtualization = rows.length > 50;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  return (
    <div className={styles.container}>
      <div className={styles.fileInfo}>
        <div className={styles.fileInfoIcon}>
          <svg className={styles.fileInfoIconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <div className={styles.fileInfoDetails}>
          <div className={styles.fileInfoName}>{fileName}</div>
          <div className={styles.fileInfoMeta}>
            {formatBytes(fileSize)} · {headers.length} columns
          </div>
        </div>
        <div className={styles.rowCount}>
          <span className={styles.rowCountBadge}>
            {rows.length} of {totalRows} rows
          </span>
          {totalRows > 100 && (
            <span className={styles.previewNote}>Preview limited to first 100 rows</span>
          )}
        </div>
      </div>

      <div className={styles.tableWrapper} ref={parentRef}>
        <table className={styles.table}>
          <thead>
            <tr>
              {headers.map((header, i) => (
                <th key={i} className={styles.th}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {useVirtualization ? (
              <>
                {rowVirtualizer.getVirtualItems().length > 0 && (
                  <tr style={{ height: rowVirtualizer.getVirtualItems()[0].start }}>
                    <td colSpan={headers.length} style={{ padding: 0, border: 'none' }} />
                  </tr>
                )}
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  return (
                    <tr key={virtualRow.index} className={styles.tr}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className={styles.td} title={cell}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {rowVirtualizer.getVirtualItems().length > 0 && (
                  <tr
                    style={{
                      height:
                        rowVirtualizer.getTotalSize() -
                        (rowVirtualizer.getVirtualItems()[rowVirtualizer.getVirtualItems().length - 1]?.end || 0),
                    }}
                  >
                    <td colSpan={headers.length} style={{ padding: 0, border: 'none' }} />
                  </tr>
                )}
              </>
            ) : (
              rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={styles.tr}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className={styles.td} title={cell}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.actions}>
        <button className={styles.cancelButton} onClick={onCancel}>
          Cancel
        </button>
        <button className={styles.confirmButton} onClick={onConfirm}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          Confirm Import
        </button>
      </div>
    </div>
  );
}
