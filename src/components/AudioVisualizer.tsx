import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  variant?: 'compact' | 'theater';
  barCount?: number;
  height?: number;
  className?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  analyser,
  isPlaying,
  variant = 'compact',
  barCount = 36,
  height = 28,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedRef = useRef<Float32Array>(new Float32Array(barCount));
  const peaksRef = useRef<Float32Array>(new Float32Array(barCount));
  const peakHoldRef = useRef<Float32Array>(new Float32Array(barCount));

  useEffect(() => {
    if (smoothedRef.current.length !== barCount) {
      smoothedRef.current = new Float32Array(barCount);
      peaksRef.current = new Float32Array(barCount);
      peakHoldRef.current = new Float32Array(barCount);
    }
  }, [barCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const getAccentColor = () => {
      const style = getComputedStyle(document.documentElement);
      return style.getPropertyValue('--accent-primary').trim() || '#1db954';
    };

    let cachedAccent = getAccentColor();
    let cachedWidth = 0;
    let cachedHeight = 0;
    let cachedBarGrad: CanvasGradient | null = null;
    let cachedGradHeight = 0;
    let cachedGradAccent = '';
    let running = true;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        cachedWidth = rect.width;
        cachedHeight = rect.height;
      }
    };
    syncCanvasSize();

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
              cachedWidth = entry.contentRect.width;
              cachedHeight = entry.contentRect.height;
            }
          }
        })
      : null;
    resizeObserver?.observe(canvas);

    const refreshAccent = () => {
      const next = getAccentColor();
      if (next !== cachedAccent) {
        cachedAccent = next;
        cachedBarGrad = null;
      }
    };
    const themeObserver = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(refreshAccent)
      : null;
    themeObserver?.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    themeObserver?.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });

    const animationsDisabled = () => document.body.classList.contains('ram-no-animations');

    const draw = () => {
      if (!running) return;
      if (animationsDisabled() || document.hidden) {
        rafRef.current = null;
        return;
      }

      if (cachedWidth <= 0 || cachedHeight <= 0) {
        syncCanvasSize();
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cachedWidth > 0 && cachedHeight > 0) {
        const targetW = Math.floor(cachedWidth * dpr);
        const targetH = Math.floor(cachedHeight * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
          cachedBarGrad = null;
        }
      }

      const w = canvas.width;
      const h = canvas.height;
      if (w <= 0 || h <= 0) {
        rafRef.current = isPlaying ? requestAnimationFrame(draw) : null;
        return;
      }
      ctx.clearRect(0, 0, w, h);

      if (analyser && dataArray && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      }

      const accent = cachedAccent;
      if (!cachedBarGrad || cachedGradHeight !== h || cachedGradAccent !== accent) {
        cachedBarGrad = ctx.createLinearGradient(0, 0, 0, h);
        cachedBarGrad.addColorStop(0, accent);
        cachedBarGrad.addColorStop(1, 'transparent');
        cachedGradHeight = h;
        cachedGradAccent = accent;
      }
      const gap = (variant === 'theater' ? 4 : 2.5) * dpr;
      const totalGap = gap * (barCount - 1);
      const barWidth = Math.max(2 * dpr, (w - totalGap) / barCount);

      let hasActiveEnergy = false;
      const capHeight = Math.max(1.5 * dpr, (variant === 'theater' ? 2.5 : 1.8) * dpr);
      const capGap = 2.5 * dpr;

      for (let i = 0; i < barCount; i++) {
        let target = 0;
        if (analyser && dataArray && isPlaying) {
          const usableBins = Math.max(barCount, Math.floor(dataArray.length * 0.72));
          const binIndex = Math.min(dataArray.length - 1, Math.floor((i / barCount) * usableBins));
          target = dataArray[binIndex] / 255;
        }

        // Smooth attack / decay
        const prev = smoothedRef.current[i] || 0;
        const next = target > prev ? prev + (target - prev) * 0.46 : prev * 0.86;
        smoothedRef.current[i] = next;

        // Floating Hi-Fi peak-hold physics
        let peak = peaksRef.current[i] || 0;
        let hold = peakHoldRef.current[i] || 0;
        if (next >= peak) {
          peak = next;
          hold = 10; // hold briefly at crest before floating down
        } else if (hold > 0) {
          hold -= 1;
        } else {
          peak = Math.max(next, peak - 0.014);
        }
        peaksRef.current[i] = peak;
        peakHoldRef.current[i] = hold;

        if (next > 0.01 || peak > 0.015) hasActiveEnergy = true;

        const maxBarH = h - capHeight - capGap;
        const barH = Math.max(2 * dpr, next * Math.max(4 * dpr, maxBarH * 0.94));
        const x = i * (barWidth + gap);
        const y = h - barH;

        ctx.fillStyle = cachedBarGrad;
        ctx.globalAlpha = variant === 'theater' ? 0.55 + next * 0.42 : 0.45 + next * 0.5;

        const radius = Math.min(barWidth / 2, 3 * dpr);
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, barWidth, barH, [radius, radius, 0, 0]);
        } else {
          ctx.rect(x, y, barWidth, barH);
        }
        ctx.fill();

        // Draw floating peak-hold cap when bar has active energy
        if (peak > 0.03) {
          const peakBarH = Math.max(2 * dpr, peak * Math.max(4 * dpr, maxBarH * 0.94));
          const capY = Math.max(0, h - peakBarH - capGap - capHeight);
          ctx.fillStyle = accent;
          ctx.globalAlpha = Math.min(0.95, 0.35 + peak * 0.65);
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(x, capY, barWidth, capHeight, capHeight / 2);
          } else {
            ctx.rect(x, capY, barWidth, capHeight);
          }
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (isPlaying || hasActiveEnergy) {
        rafRef.current = requestAnimationFrame(draw);
      } else {
        rafRef.current = null;
      }
    };

    const handleVisibility = () => {
      if (!document.hidden && running && rafRef.current === null && (isPlaying || smoothedRef.current.some(v => v > 0.01))) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (!document.hidden) {
      rafRef.current = requestAnimationFrame(draw);
    }

    return () => {
      running = false;
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [analyser, isPlaying, barCount, variant]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: '100%',
        height: `${height}px`,
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
};
