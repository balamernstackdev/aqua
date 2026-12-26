import React, { useEffect, useRef } from 'react';

interface ShowroomWaterWaveProps {
  className?: string;
  /** Keep decorative particle density light on mobile */
  compact?: boolean;
}

interface Bubble {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  r: number; // radius in px
  speed: number;
  phase: number;
  drift: number;
  alpha: number;
}

/**
 * Lightweight HTML5 Canvas water-wave background tailored for the bright
 * sky-blue Product Details showroom. Uses layered sine/cosine ribbons,
 * moving surface highlights, floating translucent bubbles, and gentle
 * floor ripples. Pauses automatically offscreen and on hidden tabs.
 */
export function ShowroomWaterWave({ className = '', compact = false }: ShowroomWaterWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { sin, cos, PI } = Math;
    const TAU = PI * 2;
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 560;
    let height = 440;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId: number | null = null;
    let isVisible = true;
    const startTime = performance.now();

    // Deterministic bubbles so layout never flashes
    const createBubbles = (count: number): Bubble[] =>
      Array.from({ length: count }, (_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const n1 = seed / 233280;
        const n2 = ((i * 2333 + 17911) % 10000) / 10000;
        const n3 = ((i * 6151 + 7919) % 10000) / 10000;
        return {
          x: n1,
          y: n2,
          r: 1.8 + n3 * 4.2,
          speed: 0.025 + n2 * 0.04,
          phase: n3 * TAU,
          drift: 0.008 + n1 * 0.014,
          alpha: 0.25 + n3 * 0.35,
        };
      });

    let bubbles = createBubbles(compact ? 10 : 18);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bubbles = createBubbles(width < 380 || compact ? 10 : 18);
    };

    const drawRibbon = (
      baseY: number,
      thickness: number,
      amp1: number,
      amp2: number,
      freq: number,
      phase1: number,
      phase2: number,
      fillStyle: CanvasGradient | string,
      highlightColor?: string,
      highlightWidth = 1.6
    ) => {
      const step = width < 400 ? 6 : 4;
      ctx.beginPath();
      for (let x = 0; x <= width + step; x += step) {
        const nx = x / width;
        const y =
          baseY +
          sin(nx * TAU * freq + phase1) * amp1 +
          cos(nx * TAU * (freq * 1.45) - phase2) * amp2 -
          thickness * 0.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let x = width + step; x >= 0; x -= step) {
        const nx = x / width;
        const taper = 0.55 + 0.45 * sin(nx * PI);
        const y =
          baseY +
          sin(nx * TAU * freq + phase1) * amp1 +
          cos(nx * TAU * (freq * 1.45) - phase2) * amp2 +
          thickness * 0.5 * taper;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (highlightColor) {
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const nx = x / width;
          const y =
            baseY +
            sin(nx * TAU * freq + phase1) * amp1 +
            cos(nx * TAU * (freq * 1.45) - phase2) * amp2 -
            thickness * 0.5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = highlightColor;
        ctx.lineWidth = highlightWidth;
        ctx.stroke();
      }
    };

    const paint = (elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);

      // Slow background cycle (~14s), main wave (~10s), highlight (~6.8s)
      const tSlow = (elapsedSec / 14) * TAU;
      const tMain = (elapsedSec / 10) * TAU;
      const tFast = (elapsedSec / 6.8) * TAU;

      // Layer 1: Background flowing liquid wave ribbon (diagonal left-to-right arc behind product)
      const bgGrad = ctx.createLinearGradient(0, height * 0.35, width, height * 0.58);
      bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.36)');
      bgGrad.addColorStop(0.32, 'rgba(125, 211, 252, 0.34)');
      bgGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.28)');
      bgGrad.addColorStop(1, 'rgba(255, 255, 255, 0.34)');
      drawRibbon(
        height * 0.49,
        height * 0.14,
        height * 0.065,
        height * 0.025,
        0.92,
        -tSlow * 0.7 + 0.8,
        tSlow * 0.5,
        bgGrad,
        'rgba(255, 255, 255, 0.58)',
        1.5
      );

      // Layer 2: Main translucent cyan water ribbon sweeping diagonally behind the podium
      const mainGrad = ctx.createLinearGradient(0, height * 0.62, width, height * 0.36);
      mainGrad.addColorStop(0, 'rgba(0, 166, 255, 0.22)');
      mainGrad.addColorStop(0.28, 'rgba(56, 208, 255, 0.38)');
      mainGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.48)');
      mainGrad.addColorStop(0.82, 'rgba(0, 198, 255, 0.34)');
      mainGrad.addColorStop(1, 'rgba(0, 136, 204, 0.2)');
      drawRibbon(
        height * 0.56,
        height * 0.095,
        height * 0.075,
        height * 0.022,
        1.08,
        tMain * 0.85 - 0.5,
        -tMain * 0.6,
        mainGrad,
        'rgba(255, 255, 255, 0.78)',
        1.8
      );

      // Layer 3: Upper thin glossy highlight ribbon
      const hiGrad = ctx.createLinearGradient(0, height * 0.4, width, height * 0.46);
      hiGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      hiGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.62)');
      hiGrad.addColorStop(0.7, 'rgba(165, 243, 255, 0.52)');
      hiGrad.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
      drawRibbon(
        height * 0.43,
        height * 0.028,
        height * 0.055,
        height * 0.018,
        1.15,
        tFast * 0.6 + 1.9,
        -tFast * 0.45,
        hiGrad,
        'rgba(255, 255, 255, 0.85)',
        1.1
      );

      // Layer 4: Subtle lower wave pool & reflective floor ripples beneath platform
      const floorGrad = ctx.createLinearGradient(0, height * 0.74, 0, height);
      floorGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      floorGrad.addColorStop(0.45, 'rgba(186, 230, 253, 0.35)');
      floorGrad.addColorStop(1, 'rgba(125, 211, 252, 0.46)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, height * 0.74, width, height * 0.26);

      // Gentle elliptical ripple rings on reflective floor
      const rippleCx = width * 0.5;
      const rippleCy = height * 0.885;
      for (let i = 0; i < 2; i++) {
        const p = (elapsedSec * 0.18 + i * 0.5) % 1;
        const rx = width * (0.32 + p * 0.18);
        const ry = height * (0.042 + p * 0.028);
        const opacity = (1 - p) * 0.42;
        ctx.beginPath();
        ctx.ellipse(rippleCx, rippleCy, rx, ry, 0, 0, TAU);
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Layer 5: Floating translucent water bubbles / droplets
      for (const b of bubbles) {
        const cycle = (b.y - elapsedSec * b.speed) % 1;
        const ny = cycle < 0 ? cycle + 1 : cycle;
        const nx = b.x + sin(elapsedSec * 0.75 + b.phase) * b.drift;
        const x = nx * width;
        const y = height * (0.14 + ny * 0.72);
        const edgeFade = sin(ny * PI);
        const alpha = b.alpha * edgeFade;
        if (alpha <= 0.02) continue;

        ctx.beginPath();
        ctx.arc(x, y, b.r, 0, TAU);
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.65).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(125, 211, 252, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // tiny specular glint
        ctx.beginPath();
        ctx.arc(x - b.r * 0.3, y - b.r * 0.3, Math.max(0.6, b.r * 0.28), 0, TAU);
        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible || document.hidden) return;
      paint((now - startTime) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduceQuery.matches) {
        paint(2.4);
        return;
      }
      if (rafId == null && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId != null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    resize();
    paint(2.4);
    start();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) start();
              else stop();
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    reduceQuery.addEventListener('change', onVisibility);

    return () => {
      stop();
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduceQuery.removeEventListener('change', onVisibility);
    };
  }, [compact]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
