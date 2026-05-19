import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="py-12 text-center" style={{ background: 'var(--pink-50)', borderTop: '1px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--cerise), var(--cerise-light))' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            Cert<span style={{ color: 'var(--cerise)' }}>ify</span>
          </span>
        </Link>
        <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
          Built with ❤️ — Free, open-source, and private by design.
        </p>
        <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
          © {new Date().getFullYear()} Certify. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
