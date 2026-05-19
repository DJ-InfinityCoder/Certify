import React, { useState, useEffect } from 'react';
import type { WizardState } from '@/app/lib/types';
import { generateCertificates } from '@/app/lib/generateCertificates';

interface Props {
  state: WizardState;
  updateState: (partial: Partial<WizardState>) => void;
}

export default function StepGenerate({ state, updateState }: Props) {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Interactive Live Preview State
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Dynamic live preview generation
  useEffect(() => {
    if (!state.templateImage || state.mappedData.length === 0) return;

    let active = true;
    setPreviewLoading(true);

    const renderPreview = async () => {
      try {
        const row = state.mappedData[previewIndex];
        if (!row) return;

        // Load background template
        const bgImg = new Image();
        bgImg.crossOrigin = 'anonymous';
        await new Promise((resolve, reject) => {
          bgImg.onload = resolve;
          bgImg.onerror = reject;
          bgImg.src = state.templateImage!;
        });

        // Load active signature/stamp images
        const signatures: Record<string, HTMLImageElement> = {};
        const imagePlacements = state.placements.filter(p => p.isImage && p.visible && p.imageSrc);
        
        await Promise.all(
          imagePlacements.map(async (p) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            await new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve; // Continue on error
              img.src = p.imageSrc!;
            });
            signatures[p.id] = img;
          })
        );

        if (!active) return;

        // Create canvas
        const canvas = document.createElement('canvas');
        canvas.width = state.templateWidth;
        canvas.height = state.templateHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Draw white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, state.templateWidth, state.templateHeight);

        // Draw template
        ctx.drawImage(bgImg, 0, 0, state.templateWidth, state.templateHeight);

        // Draw placements
        const visiblePlacements = state.placements.filter(p => p.visible);
        for (const p of visiblePlacements) {
          if (p.isImage) {
            const sImg = signatures[p.id];
            if (sImg) {
              const x = (p.xPercent / 100) * state.templateWidth;
              const y = (p.yPercent / 100) * state.templateHeight;
              const width = ((p.widthPercent || 15) / 100) * state.templateWidth;
              const height = (width / sImg.width) * sImg.height;
              ctx.drawImage(sImg, x - width / 2, y - height / 2, width, height);
            }
          } else {
            // Draw text placement
            let text = '';
            switch (p.id) {
              case 'name':
                text = row.name;
                break;
              case 'certificateId':
                text = row.certificateId;
                break;
              case 'role':
                text = row.role;
                break;
              default:
                text = row[p.id] || p.testValue || '';
                break;
            }
            
            if (text) {
              const x = (p.xPercent / 100) * state.templateWidth;
              const y = (p.yPercent / 100) * state.templateHeight;
              ctx.fillStyle = p.fontColor || '#000000';
              ctx.font = `${p.fontWeight || '400'} ${p.fontSize || 24}px ${p.fontFamily || 'Inter'}`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, x, y);
            }
          }
        }

        if (active) {
          setPreviewUrl(canvas.toDataURL('image/png'));
        }
      } catch (err) {
        console.error('Preview render failed', err);
      } finally {
        if (active) setPreviewLoading(false);
      }
    };

    renderPreview();

    return () => {
      active = false;
    };
  }, [state.templateImage, state.templateWidth, state.templateHeight, state.placements, state.mappedData, previewIndex]);

  const handleGenerate = async () => {
    if (!state.templateImage || state.mappedData.length === 0) return;
    setGenerating(true);
    setDone(false);
    setError('');
    setProgress({ current: 0, total: state.mappedData.length });

    try {
      await generateCertificates({
        templateImage: state.templateImage,
        templateWidth: state.templateWidth,
        templateHeight: state.templateHeight,
        placements: state.placements,
        data: state.mappedData,
        exportFormat: state.exportFormat,
        onProgress: (current, total) => setProgress({ current, total }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed.');
    }
    setGenerating(false);
  };

  const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;
  const visiblePlacements = state.placements.filter((p) => p.visible);

  const handlePrev = () => {
    setPreviewIndex((prev) => (prev > 0 ? prev - 1 : state.mappedData.length - 1));
  };

  const handleNext = () => {
    setPreviewIndex((prev) => (prev < state.mappedData.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="max-w-6xl mx-auto px-4">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Generate & Export
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Preview each recipient's certificate in high resolution before finalizing the export bulk package.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left Column: Certificate Live Previewer (Span 3) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="card p-5 flex flex-col h-full">
            <div className="flex items-center justify-between border-b pb-3 mb-4" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: 'var(--cerise)' }} />
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  Interactive Certificate Preview
                </h3>
              </div>
              <span className="text-xs px-2 py-0.5 rounded font-semibold" style={{ background: 'var(--pink-50)', color: 'var(--cerise)' }}>
                Recipients: {state.mappedData.length}
              </span>
            </div>

            {/* The Certificate Canvas Viewport */}
            <div 
              className="relative aspect-[1.414/1] w-full rounded border bg-[#fbfbfb] flex items-center justify-center p-4 overflow-hidden group shadow-inner" 
              style={{ borderColor: 'var(--border)' }}
            >
              {previewLoading && (
                <div className="absolute inset-0 z-10 bg-white/70 flex flex-col items-center justify-center gap-3 backdrop-blur-xs">
                  <div className="w-8 h-8 rounded-full border-4 border-t-transparent animate-spin" style={{ borderColor: 'var(--cerise) transparent transparent transparent' }} />
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Generating high-res view...</p>
                </div>
              )}

              {previewUrl ? (
                <img 
                  src={previewUrl} 
                  alt="Certificate Live Preview" 
                  className="w-full h-full object-contain block shadow-md select-none transition-transform duration-200"
                />
              ) : (
                <div className="p-8 text-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  No template image or data mappings available for preview.
                </div>
              )}
            </div>

            {/* Pagination / Picker Controls */}
            {state.mappedData.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <div className="flex gap-2">
                  <button 
                    onClick={handlePrev}
                    className="btn-outline !py-1.5 !px-3 text-xs font-bold"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                  >
                    Prev
                  </button>
                  <button 
                    onClick={handleNext}
                    className="btn-outline !py-1.5 !px-3 text-xs font-bold"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                  >
                    Next
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <label className="text-xs font-bold shrink-0" style={{ color: 'var(--text-secondary)' }}>Select:</label>
                  <select 
                    className="select-field !text-xs !py-1.5 w-full sm:w-48"
                    value={previewIndex} 
                    onChange={(e) => setPreviewIndex(Number(e.target.value))}
                  >
                    {state.mappedData.map((row, i) => (
                      <option key={i} value={i}>
                        Row {i + 1}: {row.name || 'Blank Name'}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
                  Certificate {previewIndex + 1} of {state.mappedData.length}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Summaries, Export Settings, and Generate Button (Span 2) */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Summary Card */}
          <div className="card p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider mb-3.5" style={{ color: 'var(--text-tertiary)' }}>
              Bulk Setup Details
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded" style={{ background: 'var(--pink-50)' }}>
                <p className="text-[10px] mb-0.5" style={{ color: 'var(--text-tertiary)' }}>File Template</p>
                <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{state.templateFileName}</p>
                <p className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>{state.templateWidth}×{state.templateHeight}px</p>
              </div>
              <div className="p-3 rounded" style={{ background: 'var(--pink-50)' }}>
                <p className="text-[10px] mb-0.5" style={{ color: 'var(--text-tertiary)' }}>Bulk Size</p>
                <p className="text-lg font-bold" style={{ color: 'var(--cerise)' }}>{state.mappedData.length} pcs</p>
                <p className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>ready to render</p>
              </div>
              <div className="p-3 rounded col-span-2" style={{ background: 'var(--pink-50)' }}>
                <p className="text-[10px] mb-0.5" style={{ color: 'var(--text-tertiary)' }}>Active Layers</p>
                <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {visiblePlacements.map((p) => p.label).join(', ')}
                </p>
              </div>
            </div>
          </div>

          {/* Export Format Selector */}
          <div className="card p-5">
            <h3 className="text-xs font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Export File Format</h3>
            <div className="flex gap-2">
              {(['png', 'jpeg', 'pdf'] as const).map((fmt) => (
                <button
                  key={fmt}
                  className={`flex-1 py-2.5 rounded text-xs font-bold transition-all duration-200 ${
                    state.exportFormat === fmt ? '' : 'hover:opacity-85'
                  }`}
                  style={{
                    background: state.exportFormat === fmt ? 'var(--cerise)' : 'var(--pink-50)',
                    color: state.exportFormat === fmt ? 'white' : 'var(--text-secondary)',
                    border: state.exportFormat === fmt ? '2px solid var(--cerise)' : '2px solid var(--border)',
                  }}
                  onClick={() => updateState({ exportFormat: fmt })}
                  disabled={generating}
                >
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Trigger */}
          <div className="flex flex-col">
            {!generating && !done && (
              <button 
                onClick={handleGenerate} 
                className="btn-primary w-full !py-3.5 text-base font-bold flex items-center justify-center gap-2 shadow-lg shadow-pink-100 hover:shadow-pink-200 transition-all active:scale-[0.98]"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                Export {state.mappedData.length} Certificates
              </button>
            )}

            {generating && (
              <div className="card p-5 text-center">
                <div className="mb-2">
                  <div className="progress-bar mb-2.5">
                    <div className="progress-bar-fill animate-pulse" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs font-bold" style={{ color: 'var(--cerise)' }}>
                    Exporting {progress.current} of {progress.total} certificates...
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{pct}% complete</p>
                </div>
              </div>
            )}

            {done && (
              <div className="card p-5 text-center animate-scale-in border border-[var(--cerise-light)]" style={{ background: 'var(--pink-50)' }}>
                <div className="w-12 h-12 mx-auto mb-2.5 rounded-full flex items-center justify-center bg-white shadow-xs">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Successfully Packaged!
                </h3>
                <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Your generated package has been downloaded as <strong>certificates.zip</strong>
                </p>
                <button onClick={() => { setDone(false); setProgress({ current: 0, total: 0 }); }} className="btn-outline !py-1.5 !px-3 text-xs w-full">
                  Generate Again
                </button>
              </div>
            )}

            {error && (
              <div className="mt-3 p-3 rounded text-xs" style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
