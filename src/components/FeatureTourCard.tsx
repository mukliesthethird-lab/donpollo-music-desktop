import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FEATURE_TIPS } from '../data/changelog';
import type { Language } from '../translations';

interface FeatureTourCardProps {
  isOpen: boolean;
  mode?: 'all' | 'update';
  stepIndex: number;
  onStepChange: (nextIdx: number) => void;
  onClose: () => void;
  onNavigate?: (page: string) => void;
  onAfterStep?: (stepId: string) => boolean | void;
  language: Language;
  t: (key: any) => string;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const FeatureTourCard: React.FC<FeatureTourCardProps> = ({
  isOpen,
  mode = 'all',
  stepIndex,
  onStepChange,
  onClose,
  onNavigate,
  onAfterStep,
  language,
  t,
}) => {
  const allTips = FEATURE_TIPS[language] || FEATURE_TIPS.en;
  const tips = mode === 'update' ? allTips.filter((tip) => tip.isNewInUpdate) : allTips;
  const safeIdx = tips.length > 0 ? Math.max(0, Math.min(stepIndex, tips.length - 1)) : 0;
  const currentTip = tips[safeIdx];
  const isFirst = safeIdx === 0;
  const isLast = safeIdx === tips.length - 1;

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);

  const measureTarget = () => {
    if (!isOpen || !currentTip?.selector) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(currentTip.selector) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    const rect = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(4, rect.top - pad),
      left: Math.max(4, rect.left - pad),
      width: Math.max(24, rect.width + pad * 2),
      height: Math.max(24, rect.height + pad * 2),
    });
  };

  useLayoutEffect(() => {
    if (!isOpen || !currentTip) return;
    if (currentTip.navigateTo && onNavigate) {
      onNavigate(currentTip.navigateTo);
    }
    measureTarget();
    const timers = [80, 220, 420, 700].map((delay) => window.setTimeout(measureTarget, delay));
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [isOpen, safeIdx, currentTip?.selector, currentTip?.navigateTo]);

  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => measureTarget();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isOpen, safeIdx, currentTip?.selector]);

  if (!isOpen || tips.length === 0 || !currentTip) return null;

  // Smart-position the popover near the spotlight without ever clipping off-screen
  const cardWidth = 340;
  const cardApproxHeight = 196;
  const margin = 16;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  let cardTop = Math.round((vh - cardApproxHeight) / 2);
  let cardLeft = Math.round((vw - cardWidth) / 2);

  if (targetRect) {
    const spaceBelow = vh - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;
    const spaceRight = vw - (targetRect.left + targetRect.width);

    if (spaceBelow >= cardApproxHeight + margin + 12) {
      cardTop = targetRect.top + targetRect.height + 14;
      cardLeft = Math.min(Math.max(margin, targetRect.left), vw - cardWidth - margin);
    } else if (spaceAbove >= cardApproxHeight + margin + 12) {
      cardTop = targetRect.top - cardApproxHeight - 14;
      cardLeft = Math.min(Math.max(margin, targetRect.left), vw - cardWidth - margin);
    } else if (spaceRight >= cardWidth + margin + 12) {
      cardTop = Math.min(Math.max(margin, targetRect.top), vh - cardApproxHeight - margin);
      cardLeft = targetRect.left + targetRect.width + 14;
    } else {
      cardTop = Math.min(Math.max(margin, targetRect.top), vh - cardApproxHeight - margin);
      cardLeft = Math.max(margin, targetRect.left - cardWidth - 14);
    }
  }

  return (
    <>
      {/* Click-blocker backdrop (dimming comes from the spotlight's huge outer shadow) */}
      <div className="dp-tour-backdrop" onClick={(e) => e.stopPropagation()}>
        {!targetRect && <div className="dp-tour-fallback-scrim" />}
      </div>

      {/* Animated Spotlight Cutout */}
      {targetRect && (
        <div
          className="dp-tour-spotlight"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
          }}
        />
      )}

      {/* Floating Tooltip Popover */}
      <div
        key={currentTip.id}
        className="dp-feature-tip-card dp-tour-popover"
        style={{
          top: `${cardTop}px`,
          left: `${cardLeft}px`,
          width: `${cardWidth}px`,
        }}
        role="dialog"
        aria-label={currentTip.title}
      >
        <div className="dp-feature-tip-top">
          <span className="dp-feature-tip-location">{currentTip.targetHint}</span>
          <div className="dp-feature-tip-top-right">
            <span className="dp-feature-tip-counter">
              {safeIdx + 1} / {tips.length}
            </span>
            <button
              type="button"
              className="dp-feature-tip-close"
              onClick={onClose}
              aria-label={t('close')}
            >
              <X size={13} />
            </button>
          </div>
        </div>

        <div className="dp-feature-tip-title">{currentTip.title}</div>
        <p className="dp-feature-tip-desc">{currentTip.desc}</p>

        <div className="dp-tour-dots" aria-hidden="true">
          {tips.map((tip, i) => (
            <span
              key={tip.id}
              className={`dp-tour-dot ${i === safeIdx ? 'active' : i < safeIdx ? 'done' : ''}`}
            />
          ))}
        </div>

        <div className="dp-feature-tip-actions">
          <button
            type="button"
            className="dp-feature-tip-skip"
            onClick={onClose}
          >
            {t('featureTipSkip')}
          </button>
          <div className="dp-feature-tip-nav">
            {!isFirst && (
              <button
                type="button"
                className="dp-feature-tip-btn"
                onClick={() => onStepChange(safeIdx - 1)}
              >
                <ChevronLeft size={14} />
                <span>{t('featureTipPrev')}</span>
              </button>
            )}
            <button
              type="button"
              className="dp-feature-tip-btn is-primary"
              onClick={() => {
                if (isLast) onClose();
                else if (onAfterStep?.(currentTip.id)) onClose();
                else onStepChange(safeIdx + 1);
              }}
            >
              <span>{isLast ? t('whatsNewGotIt') : t('featureTipNext')}</span>
              {!isLast && <ChevronRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
