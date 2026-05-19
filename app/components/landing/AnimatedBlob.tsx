'use client';

import React from 'react';

interface AnimatedBlobProps {
  color?: string;
  size?: number;
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  delay?: number;
  reverse?: boolean;
  className?: string;
}

export default function AnimatedBlob({
  color = 'rgba(230, 57, 119, 0.12)',
  size = 400,
  top,
  left,
  right,
  bottom,
  delay = 0,
  reverse = false,
  className = '',
}: AnimatedBlobProps) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        top,
        left,
        right,
        bottom,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        filter: 'blur(60px)',
        animation: `${reverse ? 'blob-float-reverse' : 'blob-float'} ${8 + delay}s ease-in-out infinite, blob-pulse ${6 + delay}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
      }}
    />
  );
}
