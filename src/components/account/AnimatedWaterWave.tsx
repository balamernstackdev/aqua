import React, { useEffect, useRef } from 'react';

interface AnimatedWaterWaveProps {
  /** Normalized pointer position (-1..1) from parent banner, desktop only */
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  /** Ripple impulse triggered on pointer interaction */
  rippleRef: React.MutableRefObject<{ x: number; y: number; t: number } | null>;
}

interface Bubble {
  xFrac: number;
  yFrac: number;
  r: number;
  speed: number;
  driftAmp: number;
  phase: number;
  alpha: number;
}

interface Sparkle {
  xFrac: number;
  offsetY: number;
  size: number;
  phase: number;
  speed: number;
}

export function AnimatedWaterWave({ pointerRef, rippleRef }: AnimatedWaterWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 768;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let inView = true;
    let tabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    let startTime = performance.now();

    // Deterministic seeded particles for consistent visuals without re-renders
    const bubbleCount = isSmallScreen ? 12 : 24;
    const bubbles: Bubble[] = Array.from({ length: bubbleCount }, (_, i) => {
      const s = Math.sin(i * 12.9898) * 43758.5453;
      const frac = s - Math.floor(s);
      const s2 = Math.sin(i * 78.233 + 1.7) * 24634.6345;
      const frac2 = s2 - Math.floor(s2);
      return {
        xFrac: 0.42 + frac * 0.56,
        yFrac: frac2,
        r: 2 + (i % 5) * 1.45,
        speed: 0.045 + (i % 4) * 0.018,
        driftAmp: 4 + (i % 3) * 3,
        phase: i * 0.9,
        alpha: 0.22 + (i % 4) * 0.11,
      };
    });

    const sparkleCount = isSmallScreen ? 8 : 16;
    const sparkles: Sparkle[] = Array.from({ length: sparkleCount }, (_, i) => ({
      xFrac: 0.46 + ((i * 0.6180339) % 1) * 0.52,
      offsetY: -12 + (i % 5) * 7,
      size: 1.2 + (i % 3) * 0.85,
      phase: i * 1.35,
      speed: 1.4 + (i % 4) * 0.45,
    }));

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

    resize();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize();
            if (prefersReduced) drawFrame(0);
          })
        : null;
    ro?.observe(canvas);

    // Smoothly evaluates the diagonal rising water curve (bottom-center -> upper-right)
    const waveY = (
      x: number,
      t: number,
      baseStartFrac: number,
      riseSlope: number,
      amp1: number,
      freq1: number,
      speed1: number,
      amp2: number,
      freq2: number,
      speed2: number,
      pxOffset: number,
      pyOffset: number
    ) => {
      const nx = x / Math.max(width, 1);
      // Ramp up from left-center (0.28) toward right edge (1.0) so left customer text stays dark & crisp
      const progress = Math.max(0, (nx - baseStartFrac) / (1 - baseStartFrac));
      const baseLine = height * (1.08 - Math.pow(progress, 1.12) * riseSlope);
      const w1 = Math.sin(nx * freq1 * Math.PI * 2 - t * speed1 + pxOffset) * amp1;
      const w2 = Math.cos(nx * freq2 * Math.PI * 2 + t * speed2) * amp2;
      return baseLine + (w1 + w2) * (0.35 + progress * 0.65) + pyOffset * progress;
    };

    const drawFrame = (now: number) => {
      if (width <= 0 || height <= 0) return;
      const t = (now - startTime) / 1000;
      const ptr = pointerRef.current;
      const px = ptr.active ? ptr.x : 0;
      const py = ptr.active ? ptr.y : 0;

      ctx.clearRect(0, 0, width, height);

      // Layer 1: Ambient breathing cyan glow on right side
      const glowPulse = 0.24 + Math.sin(t * 0.55) * 0.05;
      const glow = ctx.createRadialGradient(
        width * (0.82 + px * 0.03),
        height * (0.28 + py * 0.04),
        8,
        width * 0.82,
        height * 0.35,
        width * 0.45
      );
      glow.addColorStop(0, `rgba(0, 217, 255, ${glowPulse.toFixed(3)})`);
      glow.addColorStop(0.5, 'rgba(0, 123, 255, 0.14)');
      glow.addColorStop(1, 'rgba(3, 27, 52, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const step = Math.max(6, Math.round(width / 80));

      // Layer 2: Large background translucent flowing wave (14s cycle)
      ctx.beginPath();
      ctx.moveTo(width * 0.24, height + 10);
      for (let x = width * 0.24; x <= width + step; x += step) {
        const y = waveY(
          x,
          t,
          0.26,
          0.92,
          isSmallScreen ? 8 : 13,
          1.45,
          0.45,
          isSmallScreen ? 4 : 7,
          2.6,
          0.32,
          px * 0.35,
          py * 5
        );
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width + 10, height + 10);
      ctx.closePath();
      const bgWaveGrad = ctx.createLinearGradient(width * 0.35, height, width, 0);
      bgWaveGrad.addColorStop(0, 'rgba(0, 123, 255, 0.06)');
      bgWaveGrad.addColorStop(0.55, 'rgba(0, 180, 255, 0.22)');
      bgWaveGrad.addColorStop(1, 'rgba(0, 217, 255, 0.34)');
      ctx.fillStyle = bgWaveGrad;
      ctx.fill();

      // Layer 3: Main electric cyan flowing wave (8.5s cycle)
      ctx.beginPath();
      ctx.moveTo(width * 0.32, height + 10);
      const crestPoints: Array<{ x: number; y: number }> = [];
      for (let x = width * 0.32; x <= width + step; x += step) {
        const y = waveY(
          x,
          t,
          0.34,
          0.84,
          isSmallScreen ? 7 : 12,
          1.75,
          0.74,
          isSmallScreen ? 3.5 : 6,
          3.1,
          0.52,
          px * 0.55,
          py * 7
        );
        ctx.lineTo(x, y);
        crestPoints.push({ x, y });
      }
      ctx.lineTo(width + 10, height + 10);
      ctx.closePath();
      const mainWaveGrad = ctx.createLinearGradient(width * 0.38, height, width, height * 0.08);
      mainWaveGrad.addColorStop(0, 'rgba(0, 102, 170, 0.14)');
      mainWaveGrad.addColorStop(0.45, 'rgba(0, 168, 255, 0.42)');
      mainWaveGrad.addColorStop(0.82, 'rgba(0, 217, 255, 0.58)');
      mainWaveGrad.addColorStop(1, 'rgba(165, 243, 255, 0.52)');
      ctx.fillStyle = mainWaveGrad;
      ctx.fill();

      // Layer 4: Thin glowing white & cyan surface highlights along the crest (6s shimmer)
      if (crestPoints.length > 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(crestPoints[0].x, crestPoints[0].y);
        for (let i = 1; i < crestPoints.length; i++) {
          ctx.lineTo(crestPoints[i].x, crestPoints[i].y);
        }
        const shimmerShift = ((t * 0.16) % 1) * width * 0.65;
        const rimGrad = ctx.createLinearGradient(
          width * 0.32 + shimmerShift * 0.35,
          height,
          width,
          0
        );
        rimGrad.addColorStop(0, 'rgba(165, 243, 255, 0.05)');
        rimGrad.addColorStop(0.45, 'rgba(165, 243, 255, 0.72)');
        rimGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0.9)');
        rimGrad.addColorStop(1, 'rgba(0, 217, 255, 0.55)');
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = isSmallScreen ? 1.8 : 2.4;
        ctx.shadowColor = 'rgba(0, 217, 255, 0.75)';
        ctx.shadowBlur = 8;
        ctx.stroke();

        // Secondary delicate inner reflection ribbon
        ctx.beginPath();
        ctx.moveTo(crestPoints[0].x, crestPoints[0].y + 11);
        for (let i = 1; i < crestPoints.length; i++) {
          const offset = 10 + Math.sin(i * 0.35 - t * 1.1) * 3;
          ctx.lineTo(crestPoints[i].x, crestPoints[i].y + offset);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();
      }

      // Layer 5: Floating transparent water bubbles (2px–9px)
      for (const b of bubbles) {
        const cycle = (b.yFrac - t * b.speed) % 1;
        const normY = cycle < 0 ? cycle + 1 : cycle;
        const bx = b.xFrac * width + Math.sin(t * 1.15 + b.phase) * b.driftAmp + px * 6;
        const by = normY * height;
        // Fade gently near top & bottom edges
        const edgeFade = Math.sin(normY * Math.PI);
        const alpha = b.alpha * edgeFade;
        if (alpha <= 0.02) continue;

        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165, 243, 255, ${(alpha * 0.45).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();

        // Tiny specular highlight dot inside bubble
        if (b.r >= 4) {
          ctx.beginPath();
          ctx.arc(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`;
          ctx.fill();
        }
      }

      // Layer 6: Subtle glowing water sparkles along wave
      for (const sp of sparkles) {
        const sx = sp.xFrac * width + Math.cos(t * 0.6 + sp.phase) * 5;
        const sy =
          waveY(sx, t, 0.34, 0.84, 10, 1.75, 0.74, 5, 3.1, 0.52, px * 0.55, py * 7) +
          sp.offsetY;
        const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * sp.speed + sp.phase), 2);
        ctx.beginPath();
        ctx.arc(sx, sy, sp.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(twinkle * 0.78).toFixed(3)})`;
        ctx.fill();
      }

      // Gentle pointer ripple response (desktop only)
      const rip = rippleRef.current;
      if (rip) {
        const age = (now - rip.t) / 1000;
        if (age < 0.9) {
          const rad = 10 + age * 64;
          const a = (1 - age / 0.9) * 0.42;
          ctx.beginPath();
          ctx.arc(rip.x * width, rip.y * height, rad, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(165, 243, 255, ${a.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          rippleRef.current = null;
        }
      }
    };

    const tick = (now: number) => {
      if (!inView || !tabVisible || prefersReduced) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced) {
        drawFrame(startTime + 2400);
        return;
      }
      if (rafId === null && inView && tabVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              if (inView) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(canvas);

    const onVisChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);

    startLoop();

    return () => {
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [pointerRef, rippleRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
}
