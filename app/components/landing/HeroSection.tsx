'use client';

import React from 'react';
import Link from 'next/link';
import AnimatedBlob from './AnimatedBlob';

export default function HeroSection() {
  return (
    <section className="relative lg:h-screen lg:min-h-[650px] flex items-center justify-center overflow-hidden pt-20 lg:pt-14">
      {/* Background blobs */}
      <AnimatedBlob color="rgba(230, 57, 119, 0.12)" size={500} top="-10%" left="-5%" delay={0} />
      <AnimatedBlob color="rgba(240, 98, 146, 0.1)" size={400} top="20%" right="-8%" delay={2} reverse />
      <AnimatedBlob color="rgba(255, 143, 171, 0.15)" size={350} bottom="5%" left="20%" delay={4} />
      <AnimatedBlob color="rgba(247, 108, 145, 0.08)" size={300} top="50%" left="60%" delay={1} reverse />

      {/* Gradient mesh overlay */}
      <div className="absolute inset-0 gradient-mesh" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-10 lg:py-0">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left: Text Content */}
          <div className="flex-1 text-center lg:text-left">
            {/* Pill badge */}
            <div
              className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-5 lg:mb-4"
              style={{
                background: 'var(--pink-50)',
                color: 'var(--cerise)',
                border: '1px solid var(--pink-200)',
              }}
            >
              <span className="inline-block w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--cerise)' }} />
              100% Browser-Based — No Uploads
            </div>

            <h1
              className="animate-fade-in-up delay-100 text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-4 lg:mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              Create Bulk{' '}
              <span
                className="relative inline-block"
                style={{
                  background: 'linear-gradient(135deg, var(--cerise), var(--cerise-light))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Certificates
              </span>{' '}
              in Minutes
            </h1>

            <p
              className="animate-fade-in-up delay-200 text-sm md:text-base max-w-xl mx-auto lg:mx-0 mb-6 lg:mb-4 leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Upload a template, place your text with drag-and-drop, import data from Excel —{' '}
              <strong style={{ color: 'var(--text-primary)' }}>bulk generate hundreds of certificates</strong> instantly. Everything stays private in your browser.
            </p>

            {/* CTAs */}
            <div className="animate-fade-in-up delay-300 flex flex-wrap gap-4 justify-center lg:justify-start">
              <Link href="/create" className="btn-primary text-base !py-3.5 !px-8">
                Start Creating
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <a href="#how-it-works" className="btn-outline text-base !py-3.5 !px-8">
                See How It Works
              </a>
            </div>

            {/* Trust indicators */}
            <div className="animate-fade-in-up delay-400 flex items-center gap-6 mt-6 lg:mt-5 justify-center lg:justify-start">
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--cerise-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                Privacy First
              </div>
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--cerise-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                Free Forever
              </div>
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--cerise-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                Instant Export
              </div>
            </div>
          </div>

          {/* Right: Hero Visual */}
          <div className="flex-1 animate-scale-in delay-200 relative">
            <div
              className="relative rounded overflow-hidden"
              style={{
                background: 'var(--surface)',
                boxShadow: 'none',
                border: '1px solid var(--border)',
              }}
            >
              {/* Mock certificate preview */}
              <div className="p-6 lg:p-5 relative" style={{ background: 'linear-gradient(135deg, var(--pink-50), white, var(--pink-50))' }}>
                {/* Certificate frame */}
                <div
                  className="rounded p-6 lg:p-5 text-center relative"
                  style={{
                    border: '3px solid var(--pink-200)',
                    background: 'white',
                    minHeight: 240,
                  }}
                >
                  {/* Inner ornamental border */}
                  <div
                    className="absolute inset-3 rounded"
                    style={{ border: '1px solid var(--pink-100)' }}
                  />

                  <div className="relative z-10">
                    <p className="text-xs uppercase tracking-[0.3em] font-semibold mb-1" style={{ color: 'var(--cerise-light)' }}>
                      Certificate of Achievement
                    </p>
                    <div className="w-16 h-0.5 mx-auto mt-2 mb-4 lg:mb-3" style={{ background: 'linear-gradient(90deg, transparent, var(--cerise), transparent)' }} />

                    <p className="text-sm mb-2" style={{ color: 'var(--text-tertiary)' }}>This is proudly presented to</p>

                    {/* Floating badge — Name */}
                    <div
                      className="inline-block px-5 py-2 rounded mb-3 lg:mb-2"
                      style={{
                        border: '2px dashed var(--cerise)',
                        background: 'rgba(230, 57, 119, 0.06)',
                      }}
                    >
                      <span className="text-2xl font-bold" style={{ color: 'var(--cerise)' }}>
                        Candidate Name
                      </span>
                    </div>

                    <p className="text-sm mb-1" style={{ color: 'var(--text-tertiary)' }}>for outstanding performance as</p>

                    {/* Floating badge — Role */}
                    <div
                      className="inline-block px-4 py-1.5 rounded mb-4 lg:mb-3"
                      style={{
                        border: '2px dashed var(--cerise-light)',
                        background: 'rgba(240, 98, 146, 0.06)',
                      }}
                    >
                      <span className="text-lg font-semibold" style={{ color: 'var(--cerise-light)' }}>
                        Role / Position
                      </span>
                    </div>

                    <div className="w-12 h-0.5 mx-auto mt-2 mb-4" style={{ background: 'linear-gradient(90deg, transparent, var(--pink-200), transparent)' }} />

                    {/* Floating badge — ID */}
                    <div
                      className="inline-block px-3 py-1 rounded"
                      style={{
                        border: '1.5px dashed var(--pink-300)',
                        background: 'rgba(255, 143, 171, 0.06)',
                      }}
                    >
                      <span className="text-xs font-mono" style={{ color: 'var(--pink-300)' }}>
                        CERT-2026-0001
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom bar — mimicking editor controls */}
              <div
                className="flex items-center gap-3 px-6 py-3"
                style={{ background: 'var(--pink-50)', borderTop: '1px solid var(--border)' }}
              >
                <div className="w-3 h-3 rounded-full" style={{ background: 'var(--cerise-light)' }} />
                <div className="w-3 h-3 rounded-full" style={{ background: 'var(--pink-200)' }} />
                <div className="w-3 h-3 rounded-full" style={{ background: 'var(--pink-100)' }} />
                <span className="text-xs ml-2 font-medium" style={{ color: 'var(--text-tertiary)' }}>
                  Drag badges to position • Lock design when ready
                </span>
              </div>
            </div>

            {/* Floating decorative elements */}
            <div
              className="absolute -top-4 -right-4 w-20 h-20 rounded rotate-12"
              style={{
                background: 'linear-gradient(135deg, var(--cerise), var(--cerise-light))',
                opacity: 0.15,
                filter: 'blur(20px)',
              }}
            />
            <div
              className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full"
              style={{
                background: 'linear-gradient(135deg, var(--pink-300), var(--cerise-light))',
                opacity: 0.12,
                filter: 'blur(24px)',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
