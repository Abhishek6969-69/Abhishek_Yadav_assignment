'use client';

import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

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
  
  // idk why we need exactly 50 here but it feels smooth enough
  const useVirtualization = rows.length > 50;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  return (
    <div className="bg-bg-card border border-border-main rounded-lg shadow-md overflow-hidden animate-[fadeIn_0.4s_ease-out_forwards]">
      <div className="flex items-center gap-3 px-6 py-4 bg-bg-secondary border-b border-border-main max-md:px-4 max-md:py-3">
        <div className="w-9 h-9 bg-accent-soft rounded-sm flex items-center justify-center text-accent shrink-0">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold text-text-primary">{fileName}</div>
          <div className="text-xs text-text-secondary mt-0.5">
            {formatBytes(fileSize)} · {headers.length} columns
          </div>
        </div>
        <div className="ml-auto flex flex-col items-end gap-0.5">
          <span className="bg-accent-soft text-accent text-xs font-semibold px-3 py-1 rounded-full">
            {rows.length} of {totalRows} rows
          </span>
          {totalRows > 100 && (
            <span className="text-[11px] text-text-tertiary">Preview limited to first 100 rows</span>
          )}
        </div>
      </div>

      <div className="overflow-auto max-h-[400px] relative" ref={parentRef}>
        <table className="w-full border-collapse font-mono text-[13px]">
          <thead>
            <tr>
              {headers.map((header, i) => (
                <th key={i} className="sticky top-0 z-10 bg-bg-card border-b-2 border-border-main px-4 py-2.5 text-left font-semibold text-[11px] uppercase tracking-wider text-text-secondary whitespace-nowrap font-sans after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-[1px] after:h-[1px] after:bg-border-main">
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
                {rowVirtualizer.getVirtualItems().map((vRow) => {
                  const row = rows[vRow.index];
                  return (
                    <tr key={vRow.index} className="even:bg-bg-secondary hover:bg-bg-card-hover">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="px-4 py-2.5 border-b border-border-light text-text-primary whitespace-nowrap max-w-[250px] overflow-hidden text-ellipsis" title={cell}>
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
                <tr key={rowIndex} className="even:bg-bg-secondary hover:bg-bg-card-hover">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-2.5 border-b border-border-light text-text-primary whitespace-nowrap max-w-[250px] overflow-hidden text-ellipsis" title={cell}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex gap-3 justify-end px-6 py-4 border-t border-border-main bg-bg-secondary max-md:px-4 max-md:py-3 max-md:flex-col">
        <button className="bg-bg-card text-text-secondary border border-border-main rounded-md px-6 py-2.5 text-sm font-medium cursor-pointer transition-all duration-200 font-sans hover:bg-bg-card-hover hover:text-text-primary hover:border-text-tertiary max-md:w-full max-md:justify-center" onClick={onCancel}>
          Cancel
        </button>
        <button className="bg-accent text-white border-none rounded-md px-6 py-2.5 text-sm font-semibold cursor-pointer transition-all duration-200 font-sans flex items-center gap-2 hover:bg-accent-hover hover:-translate-y-[1px] hover:shadow-md max-md:w-full max-md:justify-center" onClick={onConfirm}>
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
