import React from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const kbdStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  padding: '3px 7px',
  borderRadius: '5px',
  fontSize: '11.5px',
  border: '1px solid rgba(255,255,255,0.15)',
  fontFamily: 'monospace',
  whiteSpace: 'nowrap',
};

const ShortcutRow: React.FC<{ label: string; keys: string[] }> = ({ label, keys }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
    <span style={{ color: 'var(--text-primary)' }}>{label}</span>
    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
      {keys.map((k, idx) => (
        <kbd key={idx} style={kbdStyle}>{k}</kbd>
      ))}
    </div>
  </div>
);

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--accent-primary, #6366f1)', marginBottom: '10px', letterSpacing: '0.05em' }}>
    {children}
  </div>
);

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 99999 }}>
      <div
        className="modal"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '640px',
          width: '92%',
          padding: '24px 28px',
          borderRadius: '16px',
          background: 'var(--bg-modal, #18181b)',
          border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'var(--accent-primary, #6366f1)', color: 'var(--accent-text, white)', borderRadius: '8px', padding: '6px', display: 'flex' }}>
              <Keyboard size={18} />
            </div>
            <div>
              <h3 className="modal-title" style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>Keyboard Shortcuts</h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>Tekan shortcut di bawah untuk kontrol instan</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} style={{ padding: '6px' }} title="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px 24px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '4px' }}>
          <div>
            <SectionTitle>Playback & Audio</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <ShortcutRow label="Play / Pause" keys={['Space']} />
              <ShortcutRow label="Lagu Berikutnya" keys={['Ctrl', '→']} />
              <ShortcutRow label="Lagu Sebelumnya" keys={['Ctrl', '←']} />
              <ShortcutRow label="Maju 5 Detik" keys={['→']} />
              <ShortcutRow label="Mundur 5 Detik" keys={['←']} />
              <ShortcutRow label="Toggle Acak (Shuffle)" keys={['S']} />
              <ShortcutRow label="Toggle Ulang (Repeat)" keys={['R']} />
              <ShortcutRow label="Volume Naik (+5%)" keys={['↑']} />
              <ShortcutRow label="Volume Turun (-5%)" keys={['↓']} />
              <ShortcutRow label="Bisu (Mute)" keys={['M']} />
              <ShortcutRow label="Sukai Lagu (Like)" keys={['L']} />
            </div>
          </div>

          <div>
            <SectionTitle>Player, Lirik & Navigasi</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              <ShortcutRow label="Fullscreen Player" keys={['F']} />
              <ShortcutRow label="Buka / Tutup Queue" keys={['Q']} />
              <ShortcutRow label="Buka / Tutup Lirik" keys={['Y']} />
              <ShortcutRow label="Romanisasi (A/文)" keys={['A']} />
              <ShortcutRow label="Floating Lyrics Overlay" keys={['Ctrl', 'Shift', 'L']} />
              <ShortcutRow label="Lock Floating Lyrics" keys={['Ctrl', 'Shift', 'K']} />
              <ShortcutRow label="Ke Halaman Home" keys={['H']} />
              <ShortcutRow label="Halaman Sebelum / Berikut" keys={['Alt', '←/→']} />
              <ShortcutRow label="Command Palette" keys={['Ctrl', 'K']} />
              <ShortcutRow label="Fokus Pencarian" keys={['/']} />
              <ShortcutRow label="Shortcut Cheat Sheet" keys={['?']} />
              <ShortcutRow label="Tutup Fullscreen / Modal" keys={['Esc']} />
            </div>
          </div>
        </div>

        <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-primary" onClick={onClose} style={{ padding: '8px 20px' }}>
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
