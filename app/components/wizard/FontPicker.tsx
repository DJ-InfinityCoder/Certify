'use client';

import React, { useCallback } from 'react';
import type { BadgePlacement } from '@/app/lib/types';

interface Props {
  placement: BadgePlacement;
  onUpdate: (updates: Partial<BadgePlacement>) => void;
  onDelete?: () => void;
}

const FONT_FAMILIES = [
  // Elegant Serifs (Excellent for Certificates)
  'Cinzel',
  'Playfair Display',
  'Cormorant Garamond',
  'Lora',
  'Georgia',
  'Merriweather',
  'Libre Baskerville',
  'Times New Roman',
  
  // Calligraphy / Script Fonts (Gives a premium hand-signed look)
  'Great Vibes',
  'Alex Brush',
  'Dancing Script',
  'Pinyon Script',
  'Sacramento',
  'Monsieur La Doulaise',
  
  // Modern Clean Sans-Serifs
  'Inter',
  'Montserrat',
  'Poppins',
  'Roboto',
  'Open Sans',
  'Oswald',
  'Arial',
  'Verdana',
];

export default function FontPicker({ placement, onUpdate, onDelete }: Props) {
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onUpdate({ imageSrc: event.target?.result as string, visible: true });
      };
      reader.readAsDataURL(file);
    }
  }, [onUpdate]);

  const triggerUpload = useCallback(() => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (e) => handleFileChange(e as any);
    fileInput.click();
  }, [handleFileChange]);

  // Render Signature Image Settings instead of Font picker if it's an image element
  if (placement.isImage) {
    return (
      <div className="space-y-1.5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-xs font-bold truncate text-[var(--text-primary)]">
              {placement.label}
            </span>
            {onDelete && (
              <button
                onClick={onDelete}
                className="text-red-400 hover:text-red-600 transition-colors p-0.5 shrink-0"
                title="Remove Signature Layer"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            )}
          </div>
          <label className="flex items-center gap-1 text-[10px] font-semibold cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={placement.visible}
              onChange={(e) => onUpdate({ visible: e.target.checked })}
              className="accent-[var(--cerise)] w-3.5 h-3.5 cursor-pointer"
            />
            <span style={{ color: 'var(--text-secondary)' }}>Show</span>
          </label>
        </div>

        {placement.visible && (
          <div className="space-y-2 p-2 rounded bg-[#fcfcfc] border" style={{ borderColor: 'var(--border)' }}>
            {/* Image Preview & Upload Button */}
            <div>
              <label className="text-[9px] block font-bold uppercase tracking-wider text-[var(--text-tertiary)] mb-1">
                Signature Source
              </label>
              
              {placement.imageSrc ? (
                <div className="space-y-1.5">
                  <div className="p-1 border rounded flex items-center justify-center bg-white h-12" style={{ borderColor: 'var(--border)' }}>
                    <img
                      src={placement.imageSrc}
                      alt="Signature Preview"
                      className="max-h-full object-contain"
                    />
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={triggerUpload}
                      className="btn-outline flex-1 !text-[9px] !py-1 !px-2 !h-6"
                    >
                      Replace
                    </button>
                    <button
                      onClick={() => onUpdate({ imageSrc: null })}
                      className="btn-outline flex-1 !text-[9px] !py-1 !px-2 !h-6 text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={triggerUpload}
                  className="w-full py-2 border border-dashed rounded text-[10px] font-bold flex flex-col items-center gap-1 justify-center"
                  style={{
                    borderColor: 'var(--cerise)',
                    color: 'var(--cerise)',
                    background: 'rgba(230, 57, 119, 0.02)',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  Upload Stamp PNG
                </button>
              )}
            </div>

            {/* Width scale slider */}
            <div>
              <div className="flex justify-between items-center mb-0.5">
                <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                  Width Scale
                </label>
                <span className="text-[10px] font-semibold font-mono text-[var(--cerise)]">
                  {placement.widthPercent || 15}%
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                value={placement.widthPercent || 15}
                onChange={(e) => onUpdate({ widthPercent: parseInt(e.target.value) })}
                className="w-full accent-[var(--cerise)] cursor-pointer h-1"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Standard Font Picker for Text elements
  return (
    <div className="space-y-1.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 min-w-0">
          <span className="text-xs font-bold truncate text-[var(--text-primary)]">
            {placement.label}
          </span>
          {onDelete && (
            <button
              onClick={onDelete}
              className="text-red-400 hover:text-red-600 transition-colors p-0.5 shrink-0"
              title="Delete Layer"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          )}
        </div>
        <label className="flex items-center gap-1 text-[10px] font-semibold cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={placement.visible}
            onChange={(e) => onUpdate({ visible: e.target.checked })}
            className="accent-[var(--cerise)] w-3.5 h-3.5 cursor-pointer"
          />
          <span style={{ color: 'var(--text-secondary)' }}>Show</span>
        </label>
      </div>

      {placement.visible && (
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 p-2 rounded bg-[#fcfcfc] border" style={{ borderColor: 'var(--border)' }}>
          {/* Custom Test Data Input */}
          <div className="col-span-2">
            <label className="text-[9px] mb-0.5 block font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
              Test Custom Text
            </label>
            <input
              type="text"
              className="input-field !text-[11px] !py-1 !px-2 !h-7"
              value={placement.testValue || ''}
              placeholder={`Enter test ${placement.label.toLowerCase()}...`}
              onChange={(e) => onUpdate({ testValue: e.target.value })}
            />
          </div>

          <div>
            <label className="text-[9px] mb-0.5 block font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Font Family</label>
            <select
              className="select-field !text-[11px] !py-1 !px-2 !h-7 !pr-6"
              value={placement.fontFamily}
              onChange={(e) => onUpdate({ fontFamily: e.target.value })}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[9px] mb-0.5 block font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Font Size (px)</label>
            <input
              type="number"
              className="input-field !text-[11px] !py-1 !px-2 !h-7"
              value={placement.fontSize}
              min={8}
              max={200}
              onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) || 24 })}
            />
          </div>

          <div>
            <label className="text-[9px] mb-0.5 block font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Color</label>
            <div className="flex items-center gap-1.5 h-7">
              <input
                type="color"
                value={placement.fontColor}
                onChange={(e) => onUpdate({ fontColor: e.target.value })}
                className="w-7 h-7 rounded border cursor-pointer shrink-0"
                style={{ borderColor: 'var(--border)' }}
              />
              <span className="text-[10px] font-mono text-[var(--text-tertiary)] truncate">
                {placement.fontColor}
              </span>
            </div>
          </div>

          <div>
            <label className="text-[9px] mb-0.5 block font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Font Weight</label>
            <select
              className="select-field !text-[11px] !py-1 !px-2 !h-7 !pr-6"
              value={placement.fontWeight}
              onChange={(e) => onUpdate({ fontWeight: e.target.value })}
            >
              <option value="100">Thin (100)</option>
              <option value="300">Light (300)</option>
              <option value="400">Regular (400)</option>
              <option value="500">Medium (500)</option>
              <option value="600">Semi Bold (600)</option>
              <option value="700">Bold (700)</option>
              <option value="800">Extra Bold (800)</option>
              <option value="900">Black (900)</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
