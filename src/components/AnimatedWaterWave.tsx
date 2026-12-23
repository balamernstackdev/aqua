import React, { useEffect, useRef } from 'react';

interface AnimatedWaterWaveProps {
  className?: string;
  /** Optional parent element ref to track subtle desktop hover ripple without capturing pointer events. */
  interactiveContainerRef?: React.RefObject<HTMLElement | null>;
  /** Speed multiplier (default 1). */
  speed?: number;
  /** Wave amplitude multiplier (default 1). */
  amplitude?: number;
  /** Optional desktop bubble count override. */
  bubbleCount?: number;
  /** Radial glow intensity multiplier (default 1). */
  glowIntensity?: number;
  /** Flow direction: 1 = left-to-right, -1 = right-to-left. */
  direction?: 1 | -1;
  /** Smoothly fade the right edge so bottom-left waves blend seamlessly into dark navy. */
  fadeRight?: boolean;
}

export function AnimatedWaterWave({
  className = '',
  interactiveContainerRef,
  speed = 1,
  amplitude = 1,
  bubbleCount: bubbleCountProp,
  glowIntensity = 1,
  direction = 1,
  fadeRight = false,
}: AnimatedWaterWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { sin, cos, PI, exp, pow } = Math;
    const TAU = 2 * PI;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');

    let width = 450;
    let height = 144;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let rafId: number | null = null;
    let isVisible = true;
    let startTime = performance.now();

    // Subtle desktop pointer interaction state (smoothed per frame)
    let targetMouseX = -9999;
    let targetHover = 0;
    let currentMouseX = -9999;
    let currentHover = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (elapsedSec: number) => {
      // Smoothly interpolate hover energy & pointer position
      currentHover += (targetHover - currentHover) * 0.08;
      if (targetHover > 0.01) {
        currentMouseX =
          currentMouseX < -1000
            ? targetMouseX
            : currentMouseX + (targetMouseX - currentMouseX) * 0.14;
      }

      const effSec = elapsedSec * speed * direction;
      // Layer cycle phases (slow bg: ~14s, main wave: ~8.5s, highlight: ~6.5s)
      const tSlow = (effSec / 14) * TAU;
      const tMain = (effSec / 8.5) * TAU;
      const tFast = (effSec / 6.5) * TAU;

      ctx.clearRect(0, 0, width, height);

      const isMobile = width < 380;
      const isTablet = width >= 380 && width < 520;
      const scaleY = (height / 150) * amplitude;
      const baseCenterY = height * 0.6;
      const stepX = isMobile ? 3 : 2;

      // Layer 1: Soft radial cyan background glow (blends seamlessly into deep navy)
      const glowPulse = (0.85 + 0.15 * sin(tSlow) + currentHover * 0.18) * glowIntensity;
      const glow = ctx.createRadialGradient(
        width * 0.48,
        height * 0.78,
        height * 0.05,
        width * 0.48,
        height * 0.82,
        Math.max(width * 0.56, height * 1.1)
      );
      glow.addColorStop(0, `rgba(0, 217, 255, ${(0.22 * glowPulse).toFixed(3)})`);
      glow.addColorStop(0.45, `rgba(0, 139, 255, ${(0.12 * glowPulse).toFixed(3)})`);
      glow.addColorStop(0.78, `rgba(0, 75, 128, ${(0.05 * glowPulse).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(3, 27, 52, 0)');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Additive liquid blending for realistic glowing water waves
      ctx.globalCompositeOperation = 'lighter';

      const waveY = (x: number, k: number) => {
        const a = (x / width) * TAU;
        let y =
          baseCenterY +
          (22 * sin(a - 0.48 * sin(tSlow) - 0.4) +
            8 * sin(a * 1.6 - tMain) +
            k * (10 + 5.5 * cos(1.7 * a - tMain)) +
            4.5 * sin(2 * a - tFast + k * 2) +
            1.8 * sin(4 * a - tFast * 1.4 + 4 * k)) *
            scaleY;

        // Subtle interactive water displacement near desktop pointer
        if (currentHover > 0.01 && currentMouseX > -100) {
          const dx = x - currentMouseX;
          const ripple = exp(-(dx * dx) / 4200) * sin(dx * 0.045 - elapsedSec * 5.2);
          y += ripple * 6.5 * currentHover * scaleY;
        }
        return y;
      };

      const strokeWave = (k: number, lineWidth: number, color: string | CanvasGradient) => {
        ctx.beginPath();
        for (let x = -2; x <= width + 4; x += stepX) {
          const y = waveY(x, k);
          if (x === -2) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = color;
        ctx.stroke();
      };

      // Layer 2: Wide translucent background water wave body (slow depth ribbons)
      const bgBands = isMobile ? 5 : 7;
      for (let i = bgBands; i > 0; i--) {
        strokeWave(0, 10 * i * scaleY, `rgba(0, 112, 250, ${(0.05 + currentHover * 0.01).toFixed(3)})`);
      }

      // Layer 3: Main electric cyan flowing water mesh
      const meshCount = isMobile ? 24 : isTablet ? 40 : 54;
      const halfMesh = meshCount / 2;
      for (let i = 0; i < meshCount; i++) {
        const k = i / halfMesh - 1;
        strokeWave(k, 1.45, 'rgba(0, 173, 239, 0.088)');
        if (!isMobile || i % 2 === 0) {
          strokeWave(k + 0.14 * sin(i * 123), 0.55, 'rgba(0, 217, 255, 0.11)');
        }
      }

      // Layer 4: Glowing white & light-cyan specular highlight waves
      const highlightKs = isMobile ? [-0.62, 0.2, 0.85] : [-0.88, -0.5, 0.18, 0.9];
      const highlightStops = isMobile ? 24 : 42;
      for (let j = 0; j < highlightKs.length; j++) {
        const k = highlightKs[j];
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        for (let n = 0; n <= highlightStops; n++) {
          const frac = n / highlightStops;
          const shimmer = pow(0.5 + 0.5 * cos(frac * 3 * TAU - tFast * 1.15 + j * 2), 4);
          const alpha = Math.min(1, 0.12 + (0.76 + currentHover * 0.16) * shimmer);
          grad.addColorStop(frac, `rgba(165, 243, 255, ${alpha.toFixed(3)})`);
        }
        strokeWave(k, 1.45, grad);
        strokeWave(k, 3.8, 'rgba(56, 232, 255, 0.11)');
      }

      // Layer 5: Floating transparent water bubbles (2px - 8px)
      const baseBubbles = bubbleCountProp ?? 36;
      const bubbleCount = isMobile
        ? Math.min(14, Math.round(baseBubbles * 0.4))
        : isTablet
          ? Math.min(24, Math.round(baseBubbles * 0.68))
          : baseBubbles;
      for (let i = 0; i < bubbleCount; i++) {
        const u = (i * 0.618034 + (elapsedSec * speed) / 9.5) % 1;
        const x = width * ((i * 0.3764) % 1) + 6 * sin(tMain + i);
        const y = waveY(x, 0) + 28 * scaleY - u * 92 * scaleY;
        const r = 1.6 + 4.4 * pow(0.5 + 0.5 * cos(i * 725), 5);
        const alpha = 0.78 * pow(sin(PI * u), 2);
        if (alpha < 0.02 || y < 2 || y > height + 6) continue;

        ctx.globalAlpha = alpha;
        const bGrad = ctx.createRadialGradient(x, y, 0, x, y, r);
        bGrad.addColorStop(0, 'rgba(4, 52, 86, 0)');
        bGrad.addColorStop(0.7, 'rgba(0, 139, 255, 0.2)');
        bGrad.addColorStop(1, 'rgba(105, 237, 255, 0.78)');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();

        // Specular highlight arc on bubble
        ctx.strokeStyle = '#E0FAFF';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.76, 3.6, 4.75);
        ctx.stroke();
      }

      // Layer 6: Subtle sparkling water particles drifting along crests
      const sparkleCount = isMobile ? 8 : isTablet ? 14 : 20;
      for (let i = 0; i < sparkleCount; i++) {
        const phase = (i * 0.731 + elapsedSec * speed * 0.055) % 1;
        const sx = (direction === 1 ? phase : 1 - phase) * width;
        const sy = waveY(sx, ((i % 5) - 2) * 0.35) + sin(tFast + i * 3) * 4 * scaleY;
        const twinkle = pow(0.5 + 0.5 * sin(elapsedSec * 2.6 + i * 4.7), 4);
        const sAlpha = (0.18 + 0.65 * twinkle) * (1 + currentHover * 0.25);
        const sr = 0.9 + 1.1 * twinkle;

        ctx.globalAlpha = Math.min(1, sAlpha);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const tick = (now: number) => {
      paint((now - startTime) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (isVisible && !reduceQuery.matches && !document.hidden) {
        startTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else {
        paint(0);
      }
    };

    resize();
    paint(0);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!rafId) paint(0);
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);

    const handleVisibility = () => syncLoop();
    const handleReduceChange = () => syncLoop();
    document.addEventListener('visibilitychange', handleVisibility);
    reduceQuery.addEventListener('change', handleReduceChange);

    // Subtle desktop-only hover interaction on parent card
    const host = interactiveContainerRef?.current || canvas.parentElement;
    const handlePointerMove = (e: PointerEvent) => {
      if (coarseQuery.matches || reduceQuery.matches || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetHover = 1;
    };
    const handlePointerLeave = () => {
      targetHover = 0;
    };

    if (host) {
      host.addEventListener('pointermove', handlePointerMove, { passive: true });
      host.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }

    syncLoop();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      reduceQuery.removeEventListener('change', handleReduceChange);
      if (host) {
        host.removeEventListener('pointermove', handlePointerMove);
        host.removeEventListener('pointerleave', handlePointerLeave);
      }
    };
  }, [interactiveContainerRef, speed, amplitude, bubbleCountProp, glowIntensity, direction]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={
        fadeRight
          ? {
              WebkitMaskImage:
                'linear-gradient(90deg, #000 0%, #000 62%, rgba(0,0,0,0.45) 84%, transparent 100%)',
              maskImage:
                'linear-gradient(90deg, #000 0%, #000 62%, rgba(0,0,0,0.45) 84%, transparent 100%)',
            }
          : undefined
      }
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-0 block h-[96px] w-full sm:h-[118px] lg:h-[144px] ${className}`}
    />
  );
}
