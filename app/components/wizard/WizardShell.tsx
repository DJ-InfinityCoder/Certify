'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import type { WizardState, BadgePlacement } from '@/app/lib/types';
import { DEFAULT_PLACEMENTS } from '@/app/lib/types';
import StepTemplateUpload from './StepTemplateUpload';
import StepDesignEditor from './StepDesignEditor';
import StepDataUpload from './StepDataUpload';
import StepGenerate from './StepGenerate';

const STEP_LABELS = [
  'Upload Template',
  'Design Layout',
  'Import Data',
  'Generate',
];

export default function WizardShell() {
  const [state, setState] = useState<WizardState>({
    currentStep: 0,
    templateImage: null,
    templateFileName: '',
    templateWidth: 0,
    templateHeight: 0,
    placements: DEFAULT_PLACEMENTS,
    isDesignLocked: false,
    excelData: [],
    mappedData: [],
    nameColumn: '',
    roleColumn: '',
    idFormat: 'CFRT-2026-{SRNO}',
    startSerial: 1,
    exportFormat: 'png',
  });

  const updateState = useCallback((partial: Partial<WizardState>) => {
    setState((prev) => ({ ...prev, ...partial }));
  }, []);

  const updatePlacement = useCallback((id: string, updates: Partial<BadgePlacement>) => {
    setState((prev) => ({
      ...prev,
      placements: prev.placements.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    }));
  }, []);

  const canProceed = () => {
    switch (state.currentStep) {
      case 0:
        return !!state.templateImage;
      case 1:
        return state.isDesignLocked;
      case 2:
        return state.mappedData.length > 0;
      case 3:
        return false; // Last step
      default:
        return false;
    }
  };

  const goNext = () => {
    if (canProceed()) {
      updateState({ currentStep: state.currentStep + 1 });
    }
  };

  const goBack = () => {
    if (state.currentStep > 0) {
      // If unlocking design board on step back
      const nextStep = state.currentStep - 1;
      updateState({
        currentStep: nextStep,
        isDesignLocked: nextStep === 1 ? false : state.isDesignLocked,
      });
    }
  };

  const renderStep = () => {
    switch (state.currentStep) {
      case 0:
        return <StepTemplateUpload state={state} updateState={updateState} />;
      case 1:
        return (
          <StepDesignEditor
            state={state}
            updateState={updateState}
            onUpdatePlacement={updatePlacement}
          />
        );
      case 2:
        return <StepDataUpload state={state} updateState={updateState} />;
      case 3:
        return <StepGenerate state={state} updateState={updateState} />;
      default:
        return null;
    }
  };

  const isEditorStep = state.currentStep === 1;

  return (
    <div 
      className={`flex flex-col ${isEditorStep ? 'h-screen overflow-hidden' : 'min-h-screen'}`} 
      style={{ background: 'var(--surface-alt)' }}
    >
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b shrink-0" style={{ borderColor: 'var(--pink-100)' }}>
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--cerise), var(--cerise-light))' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Cert<span style={{ color: 'var(--cerise)' }}>ify</span>
            </span>
          </Link>

          {/* Step Indicator */}
          <div className="hidden md:flex items-center gap-2">
            {STEP_LABELS.map((label, i) => (
              <React.Fragment key={label}>
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                    style={{
                      background: i <= state.currentStep ? 'var(--cerise)' : 'var(--pink-50)',
                      color: i <= state.currentStep ? 'white' : 'var(--text-tertiary)',
                      border: i <= state.currentStep ? 'none' : '1.5px solid var(--pink-200)',
                    }}
                  >
                    {i < state.currentStep ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span
                    className="text-xs font-medium hidden lg:inline"
                    style={{ color: i <= state.currentStep ? 'var(--cerise)' : 'var(--text-tertiary)' }}
                  >
                    {label}
                  </span>
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div className="w-8 h-0.5 rounded-full" style={{ background: i < state.currentStep ? 'var(--cerise)' : 'var(--pink-100)' }} />
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="w-20" />
        </div>
      </div>

      {/* Step Content Area */}
      {isEditorStep ? (
        // Design Board Workspace: 100% immersive, full-bleed screen workspace
        <div className="flex-1 min-h-0 w-full flex flex-col bg-[#fafafa]">
          {renderStep()}
        </div>
      ) : (
        // Standard steps: Centered, spacious document-style container
        <div className="max-w-7xl w-full mx-auto px-6 pt-8 pb-28 flex-1">
          <div className="animate-fade-in-up" key={state.currentStep}>
            {renderStep()}
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div 
        className={`${isEditorStep ? 'relative border-t shrink-0 z-40 bg-white shadow-sm' : 'fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t z-40'}`} 
        style={{ borderColor: 'var(--pink-100)' }}
      >
        <div className={`${isEditorStep ? 'w-full' : 'max-w-7xl mx-auto'} px-6 py-1.5 flex items-center justify-between`}>
          <button
            onClick={goBack}
            disabled={state.currentStep === 0}
            className="btn-ghost !py-1 !px-3.5 !text-xs disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" /><path d="m12 19-7-7 7-7" />
            </svg>
            Back
          </button>

          {/* Mobile step indicator */}
          <span className="text-xs font-medium md:hidden" style={{ color: 'var(--text-tertiary)' }}>
            Step {state.currentStep + 1} of {STEP_LABELS.length}
          </span>

          {state.currentStep < 3 ? (
            <button onClick={goNext} disabled={!canProceed()} className="btn-primary !py-1.5 !px-4 !text-xs flex items-center gap-1.5">
              Next Step
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          ) : (
            <div className="w-24" />
          )}
        </div>
      </div>
    </div>
  );
}
