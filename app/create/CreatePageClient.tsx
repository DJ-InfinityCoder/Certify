'use client';

import dynamic from 'next/dynamic';

const WizardShell = dynamic(() => import('@/app/components/wizard/WizardShell'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--surface-alt)' }}>
      <div className="text-center">
        <div
          className="w-10 h-10 mx-auto mb-4 rounded-full animate-spin"
          style={{ border: '3px solid var(--pink-100)', borderTopColor: 'var(--cerise)' }}
        />
        <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Loading editor...
        </p>
      </div>
    </div>
  ),
});

export default function CreatePageClient() {
  return <WizardShell />;
}
