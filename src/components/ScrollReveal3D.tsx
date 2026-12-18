import React, { useEffect, useRef, useState } from 'react';

interface ScrollReveal3DProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollReveal3D({ children, className = '', delayMs = 0 }: ScrollReveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setVisible(true);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transform: visible
          ? 'perspective(1200px) rotateX(0deg) translate3d(0, 0, 0)'
          : 'perspective(1200px) rotateX(6deg) translate3d(0, 22px, 0)',
        opacity: visible ? 1 : 0,
        transition: `transform 620ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 520ms ease-out ${delayMs}ms`,
      }}
      className={className}
    >
      {children}
    </div>
  );
}
