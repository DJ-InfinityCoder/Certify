'use client';

import React, { useRef, useState, useEffect } from 'react';
import type { WizardState, BadgePlacement } from '@/app/lib/types';
import DraggableBadge from './DraggableBadge';
import FontPicker from './FontPicker';

interface Props {
  state: WizardState;
  updateState: (partial: Partial<WizardState>) => void;
  onUpdatePlacement: (id: string, updates: Partial<BadgePlacement>) => void;
}

export default function StepDesignEditor({
  state,
  updateState,
  onUpdatePlacement,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scaleRatio, setScaleRatio] = useState(1);
  const [containerReady, setContainerReady] = useState(false);

  // ResizeObserver to track container width reactively and compute the WYSIWYG scale multiplier
  useEffect(() => {
    if (!containerRef.current) return;

    const updateScale = () => {
      if (containerRef.current && state.templateWidth > 0) {
        const clientWidth = containerRef.current.clientWidth;
        // scaleRatio is (current visual width / actual high-res template width)
        const ratio = clientWidth / state.templateWidth;
        setScaleRatio(ratio);
        setContainerReady(true);
      }
    };

    updateScale();
    const observer = new ResizeObserver(() => updateScale());
    observer.observe(containerRef.current);

    // Handle standard window resizing events
    window.addEventListener('resize', updateScale);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [state.templateWidth]);

  const handleLock = () => {
    updateState({ isDesignLocked: true });
  };

  const handleUnlock = () => {
    updateState({ isDesignLocked: false });
  };

  const handleAddSignature = () => {
    const signaturePlacements = state.placements.filter(p => p.isImage);
    const count = signaturePlacements.length + 1;
    const newPlacement: BadgePlacement = {
      id: `signature_${Date.now()}`,
      label: `Signature / Stamp ${count}`,
      xPercent: 50 + (count * 5) % 20, // Stagger coordinates dynamically to prevent overlays
      yPercent: 70 + (count * 2) % 10,
      visible: true,
      isImage: true,
      imageSrc: null,
      widthPercent: 15,
    };
    updateState({
      placements: [...state.placements, newPlacement],
    });
  };

  const handleAddText = () => {
    const textPlacements = state.placements.filter(p => !p.isImage && p.id !== 'name' && p.id !== 'certificateId' && p.id !== 'role');
    const count = textPlacements.length + 1;
    const newPlacement: BadgePlacement = {
      id: `custom_text_${Date.now()}`,
      label: `Text Layer ${count}`,
      xPercent: 50,
      yPercent: 60 + (count * 3) % 15, // stagger coordinate
      fontFamily: 'Inter',
      fontSize: 20,
      fontColor: '#1A1A2E',
      fontWeight: '500',
      visible: true,
      testValue: `Text Layer ${count} data`,
    };
    updateState({
      placements: [...state.placements, newPlacement],
    });
  };

  const handleRemovePlacement = (id: string) => {
    updateState({
      placements: state.placements.filter(p => p.id !== id),
    });
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#fafafa]">
      {/* Editor Workspace Panel (Left Side) */}
      <div className="flex-1 flex flex-col min-h-0 h-full p-5">
        {/* Editor Sub-Header (Lock/Unlock) */}
        <div className="flex items-center justify-between mb-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Design Board
            </h2>
            {state.isDesignLocked && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1" style={{ background: 'rgba(230, 57, 119, 0.08)', color: 'var(--cerise)' }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Locked
              </span>
            )}
          </div>
          {!state.isDesignLocked ? (
            <button onClick={handleLock} className="btn-primary !py-2 !px-4 text-xs">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              Lock Placements
            </button>
          ) : (
            <button onClick={handleUnlock} className="btn-outline !py-2 !px-4 text-xs">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 9.9-1" />
              </svg>
              Unlock Board
            </button>
          )}
        </div>

        {/* Scrollable Viewport Canvas Container - Centered and bounds-fitted */}
        <div 
          className="flex-1 overflow-hidden rounded border bg-[#f4f4f4] flex items-center justify-center p-6 relative" 
          style={{ borderColor: 'var(--border)' }}
        >
          <div
            ref={containerRef}
            className="relative shadow-lg"
            style={{ 
              background: 'transparent', 
              border: '1px solid var(--border)',
              maxHeight: '100%',
              maxWidth: '100%',
              aspectRatio: `${state.templateWidth || 1.414} / ${state.templateHeight || 1}`,
            }}
          >
            <img
              src={state.templateImage || ''}
              alt="Certificate template"
              className="w-full h-full block select-none pointer-events-none"
              style={{ objectFit: 'fill' }}
              draggable={false}
            />

            {/* Draggable layers overlay */}
            {containerReady &&
              state.placements.map((p) => (
                <DraggableBadge
                  key={p.id}
                  placement={p}
                  containerRef={containerRef}
                  scaleRatio={scaleRatio}
                  locked={state.isDesignLocked}
                  onUpdate={(updates) => onUpdatePlacement(p.id, updates)}
                />
              ))}
          </div>
        </div>

        {/* Help Micro-text */}
        <p className="text-[10px] mt-2 shrink-0 text-center" style={{ color: 'var(--text-tertiary)', letterSpacing: '0.02em' }}>
          {state.isDesignLocked
            ? 'Design board locked. Click "Unlock Board" to adjust placements.'
            : '💡 Drag directly • Double-click text to type inline • Double-click stamp area to upload signature PNG'}
        </p>
      </div>

      {/* Docked Sidebar (Right Side Panel - Exact Figma Docked Sidebar) */}
      <div 
        className="w-80 border-l bg-white shrink-0 flex flex-col h-full overflow-hidden"
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Panel Header */}
        <div className="p-3 flex items-center justify-between pb-2 shrink-0 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
            Styling & Layers
          </h3>
          {!state.isDesignLocked && (
            <div className="flex gap-1">
              <button
                onClick={handleAddText}
                className="btn-outline !py-0.5 !px-1.5 !text-[10px] font-bold flex items-center gap-1 hover:bg-[rgba(230,57,119,0.04)]"
                style={{
                  borderColor: 'var(--cerise-light)',
                  color: 'var(--cerise)',
                }}
              >
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Text
              </button>
              
              <button
                onClick={handleAddSignature}
                className="btn-outline !py-0.5 !px-1.5 !text-[10px] font-bold flex items-center gap-1 hover:bg-[rgba(230,57,119,0.04)]"
                style={{
                  borderColor: 'var(--cerise-light)',
                  color: 'var(--cerise)',
                }}
              >
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Stamp
              </button>
            </div>
          )}
        </div>
        
        {/* Panel Settings Scroller */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3.5 pr-2.5 custom-scrollbar min-h-0">
          {state.placements.map((p) => (
            <div key={p.id} className="pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <FontPicker
                placement={p}
                onUpdate={(updates) => onUpdatePlacement(p.id, updates)}
                onDelete={(!['name', 'certificateId', 'role'].includes(p.id) && !state.isDesignLocked) ? () => handleRemovePlacement(p.id) : undefined}
              />
            </div>
          ))}
        </div>
        
        {/* Panel Coordinates Footer */}
        <div className="p-3 border-t mt-auto shrink-0 bg-[#fafafa]" style={{ borderColor: 'var(--border)' }}>
          <h4 className="text-[9px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-tertiary)' }}>
            Coordinate Map
          </h4>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
            {state.placements.filter(p => p.visible).map((p) => (
              <div key={p.id} className="flex items-center justify-between text-[10px] font-medium">
                <span className="truncate max-w-[85px]" style={{ color: 'var(--text-secondary)' }}>{p.label}</span>
                <span className="font-mono font-semibold" style={{ color: 'var(--cerise)' }}>
                  {p.xPercent.toFixed(0)}%, {p.yPercent.toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
