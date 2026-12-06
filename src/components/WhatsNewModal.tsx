import React from 'react';
import { X, Compass, Check } from 'lucide-react';
import { CURRENT_APP_VERSION, RELEASE_CHANGELOG } from '../data/changelog';
import type { Language } from '../translations';

interface WhatsNewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTour: () => void;
  language: Language;
  t: (key: any, params?: Record<string, string>) => string;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({
  isOpen,
  onClose,
  onStartTour,
  language,
  t,
}) => {
  if (!isOpen) return null;

  const content = RELEASE_CHANGELOG[language] || RELEASE_CHANGELOG.en;

  return (
    <div className="modal-overlay dp-add-pl-overlay" onClick={onClose} style={{ zIndex: 99998 }}>
      <div className="dp-whatsnew-floating" onClick={(e) => e.stopPropagation()}>
        <div className="dp-add-pl-header">
          <div>
            <h3 className="dp-add-pl-title">
              {t('whatsNewTitle', { version: CURRENT_APP_VERSION })}
            </h3>
            <div className="dp-import-floating-sub">{t('whatsNewSubtitle')}</div>
          </div>
          <button
            type="button"
            className="dp-add-pl-close"
            onClick={onClose}
            aria-label={t('close')}
          >
            <X size={16} />
          </button>
        </div>

        <div className="dp-collab-grid two-col">
          <div className="dp-collab-panel dp-whatsnew-panel">
            <div className="dp-collab-panel-title">{t('whatsNewFeaturesTitle')}</div>
            <div className="dp-whatsnew-list">
              {content.features.map((item, idx) => (
                <div key={idx} className="dp-whatsnew-item">
                  <div className="dp-whatsnew-item-title">{item.title}</div>
                  <div className="dp-whatsnew-item-desc">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="dp-collab-panel dp-whatsnew-panel">
            <div className="dp-collab-panel-title">{t('whatsNewFixesTitle')}</div>
            <div className="dp-whatsnew-list">
              {content.fixes.map((item, idx) => (
                <div key={idx} className="dp-whatsnew-item">
                  <div className="dp-whatsnew-item-title">{item.title}</div>
                  <div className="dp-whatsnew-item-desc">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="dp-whatsnew-footer">
          <button
            type="button"
            className="dp-add-pl-cancel"
            onClick={() => {
              onClose();
              onStartTour();
            }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Compass size={14} />
            <span>{t('whatsNewStartTour')}</span>
          </button>
          <button
            type="button"
            className="btn-primary dp-create-submit-btn"
            onClick={onClose}
          >
            <Check size={15} />
            <span>{t('whatsNewGotIt')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
