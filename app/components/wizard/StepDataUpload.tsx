'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import type { WizardState, CertificateData } from '@/app/lib/types';
import { parseExcel, getColumnHeaders, generateCertificateId } from '@/app/lib/parseExcel';

interface Props {
  state: WizardState;
  updateState: (partial: Partial<WizardState>) => void;
}

export default function StepDataUpload({ state, updateState }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [columns, setColumns] = useState<string[]>([]);

  const processFile = useCallback(async (file: File) => {
    setError('');
    setLoading(true);
    try {
      const data = await parseExcel(file);
      if (data.length === 0) {
        setError('The file appears to be empty.');
        setLoading(false);
        return;
      }
      const cols = getColumnHeaders(data);
      setColumns(cols);
      updateState({ excelData: data });

      // Auto-detect columns
      const nameLower = cols.map((c) => c.toLowerCase());
      const nameCol = cols.find((_, i) => ['name', 'candidate', 'student', 'full name', 'fullname'].some(n => nameLower[i].includes(n))) || cols[0];
      const roleCol = cols.find((_, i) => ['role', 'position', 'title', 'designation'].some(n => nameLower[i].includes(n))) || (cols.length > 1 ? cols[1] : cols[0]);

      updateState({ nameColumn: nameCol, roleColumn: roleCol });
    } catch {
      setError('Failed to parse file. Ensure it is a valid .xlsx or .csv.');
    }
    setLoading(false);
  }, [updateState]);

  // Recalculate mapped data whenever dependencies change
  useEffect(() => {
    if (state.excelData.length === 0 || !state.nameColumn) return;

    const mapped: CertificateData[] = state.excelData.map((row, i) => {
      const record: CertificateData = {
        name: row[state.nameColumn] || '',
        role: row[state.roleColumn] || '',
        certificateId: generateCertificateId(state.idFormat, state.startSerial + i),
      };

      // Map any dynamic custom text layers
      const customMappings = state.customMappings || {};
      state.placements.forEach((p) => {
        if (!p.isImage && p.id !== 'name' && p.id !== 'certificateId' && p.id !== 'role') {
          const colName = customMappings[p.id];
          record[p.id] = colName ? (row[colName] || '') : (p.testValue || '');
        }
      });

      return record;
    });

    updateState({ mappedData: mapped });
  }, [state.excelData, state.nameColumn, state.roleColumn, state.idFormat, state.startSerial, state.placements, state.customMappings, updateState]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Import Your Data
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Upload an Excel or CSV file with recipient details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: File Upload + Column Mapping */}
        <div className="space-y-5">
          {state.excelData.length === 0 ? (
            <div
              className={`upload-zone ${dragOver ? 'active' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" accept=".xlsx,.csv,.xls" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
              {loading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--cerise)', borderTopColor: 'transparent' }} />
                  <p className="font-medium text-sm" style={{ color: 'var(--cerise)' }}>Parsing file...</p>
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 mx-auto mb-3 rounded flex items-center justify-center" style={{ background: 'var(--pink-100)' }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Drop Excel/CSV file here</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>or click to browse</p>
                  <div className="flex gap-2 mt-3 justify-center">
                    {['.XLSX', '.CSV'].map((f) => (
                      <span key={f} className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ background: 'var(--pink-100)', color: 'var(--cerise)' }}>{f}</span>
                    ))}
                  </div>
                </>
              )}
              {error && <p className="text-xs mt-3 font-medium" style={{ color: '#dc2626' }}>{error}</p>}
            </div>
          ) : (
            <>
              {/* File loaded indicator */}
              <div className="card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded flex items-center justify-center" style={{ background: 'var(--pink-50)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{state.excelData.length} rows loaded</p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{columns.length} columns detected</p>
                  </div>
                </div>
                <button className="btn-ghost text-xs" onClick={() => { updateState({ excelData: [], mappedData: [] }); setColumns([]); }}>
                  Replace
                </button>
              </div>

              {/* Column Mapping */}
              <div className="card p-5 space-y-4">
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Column Mapping</h3>
                <div>
                  <label className="text-xs block mb-1" style={{ color: 'var(--text-tertiary)' }}>Name Column</label>
                  <select className="select-field !text-sm" value={state.nameColumn} onChange={(e) => updateState({ nameColumn: e.target.value })}>
                    {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs block mb-1" style={{ color: 'var(--text-tertiary)' }}>Role / Position Column</label>
                  <select className="select-field !text-sm" value={state.roleColumn} onChange={(e) => updateState({ roleColumn: e.target.value })}>
                    {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Dynamic custom text mappings! */}
                {state.placements.filter(p => !p.isImage && p.id !== 'name' && p.id !== 'certificateId' && p.id !== 'role' && p.visible).map((p) => {
                  const customMappings = state.customMappings || {};
                  const currentValue = customMappings[p.id] || '';
                  return (
                    <div key={p.id}>
                      <label className="text-xs block mb-1 font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                        {p.label} Column
                      </label>
                      <select 
                        className="select-field !text-sm" 
                        value={currentValue} 
                        onChange={(e) => {
                          const val = e.target.value;
                          updateState({
                            customMappings: {
                              ...customMappings,
                              [p.id]: val
                            }
                          });
                        }}
                      >
                        <option value="">-- Use Default test value --</option>
                        {columns.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  );
                })}
              </div>

              {/* ID Configuration */}
              <div className="card p-5 space-y-4">
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Certificate ID</h3>
                <div>
                  <label className="text-xs block mb-1" style={{ color: 'var(--text-tertiary)' }}>
                    Format <span className="font-mono" style={{ color: 'var(--cerise)' }}>{'({SRNO} = serial number)'}</span>
                  </label>
                  <input className="input-field !text-sm" value={state.idFormat} onChange={(e) => updateState({ idFormat: e.target.value })} placeholder="CERT-2026-{SRNO}" />
                </div>
                <div>
                  <label className="text-xs block mb-1" style={{ color: 'var(--text-tertiary)' }}>Starting Number</label>
                  <input className="input-field !text-sm" type="number" min={1} value={state.startSerial} onChange={(e) => updateState({ startSerial: parseInt(e.target.value) || 1 })} />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right: Preview Table */}
        <div className="card overflow-hidden">
          <div className="px-5 py-3 flex items-center justify-between" style={{ background: 'var(--pink-50)', borderBottom: '1px solid var(--border)' }}>
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Data Preview</h3>
            {state.mappedData.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'var(--pink-100)', color: 'var(--cerise)' }}>
                {state.mappedData.length} rows
              </span>
            )}
          </div>
          <div className="overflow-auto max-h-96">
            {state.mappedData.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: 'var(--surface-alt)' }}>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>#</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>Name</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>Role</th>
                    
                    {/* Dynamic headers for custom text layers */}
                    {state.placements.filter(p => !p.isImage && p.id !== 'name' && p.id !== 'certificateId' && p.id !== 'role' && p.visible).map((p) => (
                      <th key={p.id} className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                        {p.label}
                      </th>
                    ))}

                    <th className="px-4 py-2.5 text-left text-xs font-semibold" style={{ color: 'var(--text-tertiary)' }}>ID</th>
                  </tr>
                </thead>
                <tbody>
                  {state.mappedData.slice(0, 20).map((row, i) => (
                    <tr key={i} className="transition-colors" style={{ borderBottom: '1px solid var(--border)' }}>
                      <td className="px-4 py-2 text-xs" style={{ color: 'var(--text-tertiary)' }}>{i + 1}</td>
                      <td className="px-4 py-2 font-medium" style={{ color: 'var(--text-primary)' }}>{row.name}</td>
                      <td className="px-4 py-2" style={{ color: 'var(--text-secondary)' }}>{row.role}</td>
                      
                      {/* Dynamic cells for custom text layers */}
                      {state.placements.filter(p => !p.isImage && p.id !== 'name' && p.id !== 'certificateId' && p.id !== 'role' && p.visible).map((p) => (
                        <td key={p.id} className="px-4 py-2 max-w-[120px] truncate" style={{ color: 'var(--text-secondary)' }}>
                          {row[p.id] || ''}
                        </td>
                      ))}

                      <td className="px-4 py-2 font-mono text-xs" style={{ color: 'var(--cerise)' }}>{row.certificateId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-10 text-center">
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  Upload a file to see a preview of your data here.
                </p>
              </div>
            )}
            {state.mappedData.length > 20 && (
              <div className="px-4 py-3 text-center text-xs" style={{ color: 'var(--text-tertiary)', background: 'var(--surface-alt)' }}>
                Showing first 20 of {state.mappedData.length} rows
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
