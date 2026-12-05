import React, { useEffect, useMemo, useRef } from 'react';
import { computeKaraokeWords, type LyricWord } from '../utils/karaokeLyrics';

interface KaraokeLineProps {
  text: string;
  lineStartTime: number;
  lineEndTime: number;
  currentTime: number;
  isPlaying?: boolean;
  enhancedWords?: LyricWord[];
  activeColor?: string;
  inactiveColor?: string;
  textShadow?: string;
  noSpaces?: boolean;
}

export const KaraokeLine: React.FC<KaraokeLineProps> = React.memo(({
  text,
  lineStartTime,
  lineEndTime,
  currentTime,
  isPlaying = true,
  enhancedWords,
  activeColor = '#FFFFFF',
  inactiveColor = 'rgba(255, 255, 255, 0.36)',
  textShadow,
  noSpaces,
}) => {
  const anchorRef = useRef({ baseTime: currentTime, perfNow: performance.now() });
  const overlayRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastPctsRef = useRef<number[]>([]);

  const baseWords = useMemo(
    () => computeKaraokeWords(text, lineStartTime, lineEndTime, lineStartTime, enhancedWords),
    [text, lineStartTime, lineEndTime, enhancedWords]
  );

  const applyTimeToDom = (timeSec: number) => {
    const words = computeKaraokeWords(text, lineStartTime, lineEndTime, timeSec, enhancedWords);
    for (let idx = 0; idx < words.length; idx++) {
      const el = overlayRefs.current[idx];
      if (!el) continue;
      const pct = Math.round(words[idx].fillPercent * 10) / 10;
      if (lastPctsRef.current[idx] === pct) continue;
      lastPctsRef.current[idx] = pct;

      if (pct <= 0) {
        el.style.visibility = 'hidden';
      } else if (pct >= 100) {
        el.style.visibility = 'visible';
        el.style.clipPath = 'none';
      } else {
        el.style.visibility = 'visible';
        el.style.clipPath = `inset(0 ${(100 - pct).toFixed(1)}% 0 0)`;
      }
    }
  };

  // Re-anchor whenever audio progress jumps (seek, initial sync, or drift > 120ms)
  useEffect(() => {
    const estimated = isPlaying
      ? anchorRef.current.baseTime + (performance.now() - anchorRef.current.perfNow) / 1000
      : anchorRef.current.baseTime;

    if (!isPlaying || Math.abs(currentTime - estimated) > 0.12 || currentTime < estimated - 0.05) {
      anchorRef.current = { baseTime: currentTime, perfNow: performance.now() };
      applyTimeToDom(Math.min(lineEndTime, Math.max(lineStartTime, currentTime)));
    }
  }, [currentTime, isPlaying, text, lineStartTime, lineEndTime, enhancedWords]);

  // Reset cached percentages when line changes
  useEffect(() => {
    lastPctsRef.current = [];
    applyTimeToDom(Math.min(lineEndTime, Math.max(lineStartTime, currentTime)));
  }, [text, lineStartTime, lineEndTime, enhancedWords]);

  // Direct DOM 60fps requestAnimationFrame loop (zero React re-renders per frame)
  useEffect(() => {
    if (!isPlaying) return;
    anchorRef.current = { baseTime: currentTime, perfNow: performance.now() };

    let rafId = 0;
    let cancelled = false;

    const tick = () => {
      if (cancelled || document.hidden) {
        rafId = 0;
        return;
      }
      const nextTime = anchorRef.current.baseTime + (performance.now() - anchorRef.current.perfNow) / 1000;
      const clamped = Math.min(lineEndTime, Math.max(lineStartTime, nextTime));
      applyTimeToDom(clamped);

      if (nextTime < lineEndTime) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const handleVisibility = () => {
      if (!document.hidden && !cancelled && rafId === 0) {
        const nextTime = anchorRef.current.baseTime + (performance.now() - anchorRef.current.perfNow) / 1000;
        if (nextTime < lineEndTime) {
          rafId = requestAnimationFrame(tick);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPlaying, lineStartTime, lineEndTime, text, enhancedWords]);

  if (baseWords.length === 0) return <>{text}</>;

  const isCjkNoSpace =
    noSpaces ?? (!text.includes(' ') && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text));

  return (
    <span style={{ display: 'inline', whiteSpace: 'pre-wrap' }}>
      {baseWords.map((item, idx) => (
        <React.Fragment key={idx}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ color: inactiveColor, textShadow }}>
              {item.word}
            </span>
            <span
              ref={(el) => {
                overlayRefs.current[idx] = el;
              }}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                color: activeColor,
                textShadow,
                visibility: 'hidden',
                pointerEvents: 'none',
                whiteSpace: 'pre',
              }}
            >
              {item.word}
            </span>
          </span>
          {!isCjkNoSpace && idx < baseWords.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
});
