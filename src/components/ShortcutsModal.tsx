import React from 'react';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: (key: any) => string;
}

const kbdStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  padding: '3px 7px',
  borderRadius: '6px',
  fontSize: '11.5px',
  border: '1px solid rgba(255,255,255,0.14)',
  fontFamily: 'monospace',
  whiteSpace: 'nowrap',
  color: '#ffffff',
};

const ShortcutRow: React.FC<{ label: string; keys: string[] }> = ({ label, keys }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
    <span style={{ color: 'rgba(255,255,255,0.86)' }}>{label}</span>
    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
      {keys.map((k, idx) => (
        <kbd key={idx} style={kbdStyle}>{k}</kbd>
      ))}
    </div>
  </div>
);

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose, t }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay dp-add-pl-overlay" onClick={onClose} style={{ zIndex: 99999 }}>
      <div className="dp-shortcuts-floating" onClick={e => e.stopPropagation()}>
        <div className="dp-add-pl-header">
          <div>
            <h3 className="dp-add-pl-title">{t('shortcutsTitle')}</h3>
            <div className="dp-import-floating-sub">{t('shortcutsSubtitle')}</div>
          </div>
          <button type="button" className="dp-add-pl-close" onClick={onClose} aria-label={t('close')}>
            <X size={16} />
          </button>
        </div>

        <div className="dp-collab-grid two-col">
          <div className="dp-collab-panel">
            <div className="dp-collab-panel-title">{t('shortcutsPlaybackSection')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <ShortcutRow label={t('shortcutPlayPause')} keys={['Space']} />
              <ShortcutRow label={t('shortcutNextTrack')} keys={['Ctrl', '→']} />
              <ShortcutRow label={t('shortcutPrevTrack')} keys={['Ctrl', '←']} />
              <ShortcutRow label={t('shortcutSeekForward')} keys={['→']} />
              <ShortcutRow label={t('shortcutSeekBack')} keys={['←']} />
              <ShortcutRow label={t('shortcutToggleShuffle')} keys={['S']} />
              <ShortcutRow label={t('shortcutToggleRepeat')} keys={['R']} />
              <ShortcutRow label={t('shortcutVolUp')} keys={['↑']} />
              <ShortcutRow label={t('shortcutVolDown')} keys={['↓']} />
              <ShortcutRow label={t('shortcutMute')} keys={['M']} />
              <ShortcutRow label={t('shortcutLikeSong')} keys={['L']} />
            </div>
          </div>

          <div className="dp-collab-panel">
            <div className="dp-collab-panel-title">{t('shortcutsPlayerSection')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <ShortcutRow label={t('shortcutFullscreen')} keys={['F']} />
              <ShortcutRow label={t('shortcutToggleQueue')} keys={['Q']} />
              <ShortcutRow label={t('shortcutToggleLyrics')} keys={['Y']} />
              <ShortcutRow label={t('shortcutRomanize')} keys={['A']} />
              <ShortcutRow label={t('shortcutFloatingLyrics')} keys={['Ctrl', 'Shift', 'L']} />
              <ShortcutRow label={t('shortcutLockLyrics')} keys={['Ctrl', 'Shift', 'K']} />
              <ShortcutRow label={t('shortcutGoHome')} keys={['H']} />
              <ShortcutRow label={t('shortcutHistoryNav')} keys={['Alt', '←/→']} />
              <ShortcutRow label={t('shortcutCommandPalette')} keys={['Ctrl', 'K']} />
              <ShortcutRow label={t('shortcutFocusSearch')} keys={['/']} />
              <ShortcutRow label={t('shortcutCheatSheet')} keys={['?']} />
              <ShortcutRow label={t('shortcutCloseModal')} keys={['Esc']} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
