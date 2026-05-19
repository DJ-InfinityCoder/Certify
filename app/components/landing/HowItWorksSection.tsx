'use client';

import React from 'react';

const steps = [
  {
    number: '01',
    title: 'Upload Template',
    description: 'Upload your certificate design in PNG, JPEG, SVG, or PDF format. We handle the rest.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Design Layout',
    description: 'Drag and drop text badges onto your template. Set fonts, sizes, and colors. Lock when perfect.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" /><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838.838-2.872a2 2 0 0 1 .506-.855z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Import Data',
    description: 'Upload your Excel or CSV file with recipient names and roles. Configure certificate IDs automatically.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7V4a2 2 0 0 1 2-2h8.5L20 7.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3" />
        <polyline points="14 2 14 8 20 8" />
        <path d="M2 15h10" /><path d="m9 18 3-3-3-3" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Generate & Download',
    description: 'Hit generate and watch the magic. All certificates are packed into a single ZIP file for you.',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--cerise)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    ),
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-28" style={{ background: 'var(--surface)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20 animate-fade-in-up">
          <span className="inline-block text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--cerise)' }}>
            How It Works
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Four Simple Steps
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            From template to hundreds of personalized certificates in under 5 minutes.
          </p>
        </div>

        <div className="relative">
          {/* Vertical connecting line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px hidden md:block" style={{ background: 'linear-gradient(to bottom, var(--pink-100), var(--cerise-light), var(--pink-100))' }} />

          <div className="space-y-16 md:space-y-24">
            {steps.map((step, index) => (
              <div key={step.number} className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 animate-fade-in-up delay-${(index + 1) * 100} ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
                {/* Content */}
                <div className={`flex-1 ${index % 2 !== 0 ? 'md:text-right' : ''}`}>
                  <span className="text-6xl font-black" style={{ color: 'var(--pink-100)' }}>{step.number}</span>
                  <h3 className="text-2xl font-bold mt-2 mb-3" style={{ color: 'var(--text-primary)' }}>{step.title}</h3>
                  <p className="text-base leading-relaxed max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                    {step.description}
                  </p>
                </div>

                {/* Center node */}
                <div className="relative z-10 w-16 h-16 rounded-full flex items-center justify-center shrink-0" style={{ background: 'var(--surface)', border: '3px solid var(--cerise-light)', boxShadow: '0 0 0 6px var(--pink-50)' }}>
                  {step.icon}
                </div>

                {/* Spacer */}
                <div className="flex-1 hidden md:block" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
