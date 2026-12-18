import React, { useEffect, useRef } from 'react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scaleOnHover?: number;
  glareOpacity?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 6.5,
  scaleOnHover = 1.015,
  glareOpacity = 0.22,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const disabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    disabledRef.current = coarse || reduced;
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabledRef.current) return;
    const el = cardRef.current;
    if (!el) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

      const ry = (px - 0.5) * maxTilt * 2;
      const rx = (0.5 - py) * maxTilt * 2;

      el.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(
        2
      )}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, ${scaleOnHover})`;
      el.style.transition =
        'transform 110ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease';
      el.style.willChange = 'transform';
      el.style.zIndex = '10';
      el.style.boxShadow = '0 20px 40px -16px rgba(3, 105, 161,0.22)';

      if (glareRef.current) {
        glareRef.current.style.opacity = String(glareOpacity);
        glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(
          1
        )}% ${(py * 100).toFixed(
          1
        )}%, rgba(255,255,255,0.85) 0%, rgba(3, 105, 161,0.12) 38%, transparent 72%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (disabledRef.current) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const el = cardRef.current;
    if (el) {
      el.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      el.style.transition =
        'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease';
      el.style.willChange = 'auto';
      el.style.zIndex = '';
      el.style.boxShadow = '';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative h-full rounded-xl ${className}`}
    >
      {children}

      {/* Water-glass specular glare highlight */}
      <div
        ref={glareRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200"
      />
    </div>
  );
}
