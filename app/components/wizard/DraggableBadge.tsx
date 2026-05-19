'use client';

import React, { useRef, useCallback, useEffect, useState } from 'react';
import type { BadgePlacement } from '@/app/lib/types';

interface Props {
  placement: BadgePlacement;
  containerRef: React.RefObject<HTMLDivElement | null>;
  scaleRatio: number;
  locked: boolean;
  onUpdate: (updates: Partial<BadgePlacement>) => void;
}

export default function DraggableBadge({ placement, containerRef, scaleRatio, locked, onUpdate }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const draggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; xPercent: number; yPercent: number } | null>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Cache the container client bounding rect during drag start to completely eliminate layout thrashing/reflow in move loops
  const containerRectRef = useRef<DOMRect | null>(null);

  // High-performance mutable position tracker to bypass React rendering lag during continuous pointer moves
  const currentPosRef = useRef({ xPercent: placement.xPercent, yPercent: placement.yPercent });

  // Sync the ref back with state when coordinates are modified by external components or arrow keys
  useEffect(() => {
    if (!draggingRef.current) {
      currentPosRef.current = { xPercent: placement.xPercent, yPercent: placement.yPercent };
    }
  }, [placement.xPercent, placement.yPercent]);

  // Focus and select the text inside the input automatically when entering inline edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (locked || isEditing || !containerRef.current || !badgeRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      
      draggingRef.current = true;
      badgeRef.current.classList.add('dragging');
      badgeRef.current.setPointerCapture(e.pointerId);

      // Focus the badge to enable keyboard arrow key navigation
      badgeRef.current.focus();

      // Cache layout coordinates ONCE to avoid layout thrashing on move
      containerRectRef.current = containerRef.current.getBoundingClientRect();

      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        xPercent: placement.xPercent,
        yPercent: placement.yPercent,
      };
      
      currentPosRef.current = {
        xPercent: placement.xPercent,
        yPercent: placement.yPercent,
      };
    },
    [locked, isEditing, containerRef, placement.xPercent, placement.yPercent]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current || !dragStartRef.current || !containerRectRef.current || !badgeRef.current) return;
      e.preventDefault();

      const containerRect = containerRectRef.current;
      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaY = e.clientY - dragStartRef.current.y;

      // Translate dragging delta pixels into container percentage dimensions using cached layout coordinates
      const deltaXPercent = (deltaX / containerRect.width) * 100;
      const deltaYPercent = (deltaY / containerRect.height) * 100;

      // Compute new percentage and clamp between 0% and 100%
      const xPercent = Math.max(0, Math.min(100, dragStartRef.current.xPercent + deltaXPercent));
      const yPercent = Math.max(0, Math.min(100, dragStartRef.current.yPercent + deltaYPercent));

      // Save to ref instantly
      currentPosRef.current = { xPercent, yPercent };

      // Mutate the DOM style immediately — bypasses virtual DOM for 100.0% lag-free butter-smooth drag!
      badgeRef.current.style.left = `${xPercent}%`;
      badgeRef.current.style.top = `${yPercent}%`;
    },
    []
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current || !badgeRef.current) return;
      draggingRef.current = false;
      dragStartRef.current = null;
      containerRectRef.current = null;
      badgeRef.current.classList.remove('dragging');
      badgeRef.current.releasePointerCapture(e.pointerId);

      // Sync the final coordinates back to the React parent state on drag end
      onUpdate({
        xPercent: currentPosRef.current.xPercent,
        yPercent: currentPosRef.current.yPercent,
      });
    },
    [onUpdate]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (locked || isEditing) return;
      
      // Shift key nudges by 1% for fast positioning; normal arrow nudges by 0.1% for high-precision
      const step = e.shiftKey ? 1.0 : 0.1;
      let newX = placement.xPercent;
      let newY = placement.yPercent;

      if (e.key === 'ArrowLeft') {
        newX = Math.max(0, newX - step);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        newX = Math.min(100, newX + step);
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        newY = Math.max(0, newY - step);
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        newY = Math.min(100, newY + step);
        e.preventDefault();
      } else {
        return;
      }

      onUpdate({ xPercent: newX, yPercent: newY });
    },
    [locked, isEditing, placement.xPercent, placement.yPercent, onUpdate]
  );

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if (locked) return;
    e.stopPropagation();
    setIsEditing(true);
  }, [locked]);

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
    if (locked) return;
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (e) => handleFileChange(e as any);
    fileInput.click();
  }, [locked, handleFileChange]);

  if (!placement.visible) return null;

  // Render signature image block if it's an image placement
  if (placement.isImage) {
    return (
      <div
        ref={badgeRef}
        tabIndex={locked ? undefined : 0}
        className={`draggable-badge ${locked ? 'locked' : ''}`}
        style={{
          left: `${placement.xPercent}%`,
          top: `${placement.yPercent}%`,
          transform: 'translate(-50%, -50%)',
          width: `${placement.widthPercent || 15}%`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        onDoubleClick={triggerUpload}
      >
        {placement.imageSrc ? (
          <img
            src={placement.imageSrc}
            alt="Signature"
            className="w-full h-auto block pointer-events-none"
            style={{ maxHeight: '150px', objectFit: 'contain' }}
          />
        ) : (
          <button
            onClick={triggerUpload}
            className="px-3 py-2 border border-dashed rounded text-xs font-medium flex items-center gap-1 whitespace-nowrap"
            style={{
              borderColor: 'var(--cerise)',
              color: 'var(--cerise)',
              background: 'rgba(230, 57, 119, 0.04)',
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Upload Stamp
          </button>
        )}
      </div>
    );
  }

  // Render seamless inline editor field when double-clicked
  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={placement.testValue || ''}
        placeholder={`Edit ${placement.label}...`}
        onChange={(e) => onUpdate({ testValue: e.target.value })}
        onBlur={() => setIsEditing(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            e.currentTarget.blur();
          }
        }}
        className="absolute z-30 text-center outline-none select-text border border-dashed rounded px-2 py-1"
        style={{
          left: `${placement.xPercent}%`,
          top: `${placement.yPercent}%`,
          transform: 'translate(-50%, -50%)',
          fontFamily: placement.fontFamily,
          fontSize: (placement.fontSize || 24) * scaleRatio,
          fontWeight: placement.fontWeight,
          color: placement.fontColor,
          background: 'rgba(255, 255, 255, 0.95)',
          borderColor: 'var(--cerise)',
          boxShadow: '0 0 0 3px rgba(230, 57, 119, 0.15)',
          minWidth: '150px',
        }}
      />
    );
  }

  return (
    <div
      ref={badgeRef}
      tabIndex={locked ? undefined : 0}
      className={`draggable-badge ${locked ? 'locked' : ''}`}
      style={{
        left: `${placement.xPercent}%`,
        top: `${placement.yPercent}%`,
        transform: 'translate(-50%, -50%)',
        fontFamily: placement.fontFamily,
        fontSize: (placement.fontSize || 24) * scaleRatio,
        fontWeight: placement.fontWeight,
        color: placement.fontColor,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
      onDoubleClick={handleDoubleClick}
    >
      {placement.testValue || placement.label}
    </div>
  );
}
