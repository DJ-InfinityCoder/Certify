'use client';

import React, { useRef, useState, useCallback } from 'react';
import type { WizardState } from '@/app/lib/types';
import { pdfToImage } from '@/app/lib/pdfToImage';

interface Props {
  state: WizardState;
  updateState: (partial: Partial<WizardState>) => void;
}

const ACCEPTED = '.png,.jpg,.jpeg,.svg,.pdf';

function cropImage(dataUrl: string): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl, width: img.width, height: img.height });
        return;
      }
      ctx.drawImage(img, 0, 0);
      
      let imgData;
      try {
        imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch (e) {
        resolve({ dataUrl, width: img.width, height: img.height });
        return;
      }
      
      const { data, width, height } = imgData;
      
      let minX = width;
      let minY = height;
      let maxX = 0;
      let maxY = 0;
      let hasContent = false;
      
      // Sample pixels to detect borders (e.g. any pixel that is NOT white/transparent)
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          
          // Consider pixel "content" if it has color/opacity (not solid white/transparent)
          const isTransparent = a < 15;
          const isWhite = r > 242 && g > 242 && b > 242;
          
          if (!isTransparent && !isWhite) {
            hasContent = true;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      
      if (!hasContent || minX >= maxX || minY >= maxY) {
        resolve({ dataUrl, width: img.width, height: img.height });
        return;
      }
      
      // Add a 10px safe padding to avoid cropping the outer lines of the certificate border
      const padding = 10;
      minX = Math.max(0, minX - padding);
      minY = Math.max(0, minY - padding);
      maxX = Math.min(width - 1, maxX + padding);
      maxY = Math.min(height - 1, maxY + padding);
      
      const cropWidth = maxX - minX + 1;
      const cropHeight = maxY - minY + 1;
      
      // If the cropped area is basically the same as the original, don't crop
      if (cropWidth >= width - padding * 2 && cropHeight >= height - padding * 2) {
        resolve({ dataUrl, width: img.width, height: img.height });
        return;
      }
      
      const cropCanvas = document.createElement('canvas');
      cropCanvas.width = cropWidth;
      cropCanvas.height = cropHeight;
      const cropCtx = cropCanvas.getContext('2d');
      if (!cropCtx) {
        resolve({ dataUrl, width: img.width, height: img.height });
        return;
      }
      
      cropCtx.drawImage(
        canvas,
        minX, minY, cropWidth, cropHeight,
        0, 0, cropWidth, cropHeight
      );
      
      resolve({
        dataUrl: cropCanvas.toDataURL('image/png'),
        width: cropWidth,
        height: cropHeight
      });
    };
    img.onerror = () => resolve({ dataUrl, width: 100, height: 100 });
    img.src = dataUrl;
  });
}

export default function StepTemplateUpload({ state, updateState }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const processFile = useCallback(async (file: File) => {
    setError('');
    setLoading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      let dataUrl: string;
      let width: number;
      let height: number;

      if (ext === 'pdf') {
        const result = await pdfToImage(file, 3);
        dataUrl = result.dataUrl;
        width = result.width;
        height = result.height;
      } else if (['png', 'jpg', 'jpeg', 'svg'].includes(ext)) {
        dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = reject;
          img.src = dataUrl;
        });
        width = dims.w;
        height = dims.h;
      } else {
        setError('Unsupported file type. Use PNG, JPEG, SVG, or PDF.');
        setLoading(false);
        return;
      }

      // Automatically crop white margins and transparent padding
      const cropped = await cropImage(dataUrl);

      updateState({
        templateImage: cropped.dataUrl,
        templateFileName: file.name,
        templateWidth: cropped.width,
        templateHeight: cropped.height,
      });
    } catch {
      setError('Failed to process file. Please try again.');
    }
    setLoading(false);
  }, [updateState]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const selectTemplate = async (templateName: string) => {
    setLoading(true);
    setError('');
    try {
      const url = `/template/${templateName}`;
      
      // Fetch and compute natural dimensions of the image
      const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = reject;
        img.src = url;
      });

      // Automatically crop white margins and transparent padding
      const cropped = await cropImage(url);

      updateState({
        templateImage: cropped.dataUrl,
        templateFileName: templateName,
        templateWidth: cropped.width,
        templateHeight: cropped.height,
      });
    } catch (err) {
      console.error(err);
      setError('Failed to load selected template. Please try another one.');
    } finally {
      setLoading(false);
    }
  };

  const DEFAULT_TEMPLATES = Array.from({ length: 50 }, (_, i) => `template (${i + 1}).png`);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Choose or Upload Template
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Upload your custom blank certificate design, or choose from our professionally crafted defaults.
        </p>
      </div>

      {!state.templateImage ? (
        <div
          className={`upload-zone ${dragOver ? 'active' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" accept={ACCEPTED} className="hidden" onChange={handleFileChange} />
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-3 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--cerise)', borderTopColor: 'transparent' }} />
              <p className="font-medium" style={{ color: 'var(--cerise)' }}>Processing file...</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto mb-4 rounded flex items-center justify-center" style={{ background: 'var(--pink-100)' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <p className="text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Drop your template here
              </p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                or click to browse files
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['PNG', 'JPEG', 'SVG', 'PDF'].map((fmt) => (
                  <span key={fmt} className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'var(--pink-100)', color: 'var(--cerise)' }}>
                    {fmt}
                  </span>
                ))}
              </div>
            </>
          )}
          {error && <p className="text-sm mt-4 font-medium" style={{ color: '#dc2626' }}>{error}</p>}
        </div>
      ) : (
        <div className="card-elevated overflow-hidden">
          <div className="p-6 flex flex-col items-center" style={{ background: 'var(--pink-50)' }}>
            <img src={state.templateImage} alt="Template preview" className="max-h-80 rounded" style={{ boxShadow: 'none' }} />
          </div>
          <div className="p-5 flex items-center justify-between" style={{ borderTop: '1px solid var(--border)' }}>
            <div>
              <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{state.templateFileName}</p>
              <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{state.templateWidth} × {state.templateHeight}px</p>
            </div>
            <button
              className="btn-ghost text-sm"
              onClick={() => {
                updateState({ templateImage: null, templateFileName: '', templateWidth: 0, templateHeight: 0 });
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              </svg>
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Default Templates Gallery */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-1.5 h-6 rounded" style={{ background: 'var(--cerise)' }} />
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Or Start with a Professional Template
          </h3>
        </div>
        
        <div 
          className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5 max-h-[420px] overflow-y-auto p-3 rounded-lg border bg-white custom-scrollbar shadow-inner animate-fade-in"
          style={{ borderColor: 'var(--border)' }}
        >
          {DEFAULT_TEMPLATES.map((tmplName) => {
            const isSelected = state.templateFileName === tmplName;
            return (
              <button
                key={tmplName}
                onClick={() => selectTemplate(tmplName)}
                disabled={loading}
                className="group relative flex flex-col text-left rounded-md overflow-hidden bg-[#fafafa] hover:bg-white active:scale-[0.98] transition-all"
                style={{
                  border: isSelected ? '2px solid var(--cerise)' : '1px solid var(--border)',
                  boxShadow: isSelected ? '0 0 0 3px rgba(230, 57, 119, 0.15)' : 'none',
                }}
              >
                <div className="aspect-[1.414/1] w-full overflow-hidden border-b bg-white flex items-center justify-center relative p-1.5" style={{ borderColor: 'var(--border)' }}>
                  <img 
                    src={`/template/${tmplName}`} 
                    alt={tmplName} 
                    className="w-full h-full object-contain block group-hover:scale-[1.03] transition-transform duration-200"
                    loading="lazy"
                  />
                  {isSelected && (
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--cerise)] text-white flex items-center justify-center shadow-xs">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-2 shrink-0">
                  <p className="text-[10px] font-bold truncate capitalize" style={{ color: isSelected ? 'var(--cerise)' : 'var(--text-primary)' }}>
                    {tmplName.replace('.png', '').replace('template (', 'Template #')}
                  </p>
                  <p className="text-[9px]" style={{ color: 'var(--text-tertiary)' }}>
                    Standard landscape
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
