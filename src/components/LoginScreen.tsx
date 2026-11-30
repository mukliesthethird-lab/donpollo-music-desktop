import React from 'react';
import { Play, Mic2, Headphones, Lock } from 'lucide-react';
import type { Language } from '../translations';

interface LoginScreenProps {
  toastData: { msg: string; type: string; icon?: React.ReactNode } | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  loginWithDiscord: () => void;
  continueAsGuest: () => void;
  t: (key: any) => string;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  toastData,
  language,
  setLanguage,
  loginWithDiscord,
  continueAsGuest,
  t,
}) => {
  return (
    <div className="login-screen-v2">
      {/* Dynamic Aurora Ambient Lighting */}
      <div className="login-ambient-canvas">
        <div className="aurora-orb aurora-orb-1" />
        <div className="aurora-orb aurora-orb-2" />
        <div className="aurora-orb aurora-orb-3" />
        <div className="aurora-vinyl-grid" />
        <div className="aurora-vignette" />
      </div>

      {/* Global Toast inside Login */}
      {toastData && (
        <div className={`toast-popup ${toastData.type === 'error' ? 'toast-error' : 'toast-success'}`} style={{ zIndex: 1000 }}>
          {toastData.icon}
          {toastData.msg}
        </div>
      )}

      {/* Top Floating Navigation */}
      <header className="login-topbar">
        <div className="login-brand">
          <img src="https://donpollobot.vercel.app/donpollo-icon.jpg" alt="Don Pollo" className="login-brand-logo" />
          <span className="login-brand-title">Don Pollo Music</span>
          <span className="login-version-pill">v1.4.1</span>
        </div>

        <div className="login-topbar-right">
          {/* Minimalist Segmented Language Switcher */}
          <div className="login-lang-switch">
            {(['id', 'en', 'ja', 'ko'] as Language[]).map(lang => (
              <button
                key={lang}
                className={`lang-btn ${language === lang ? 'active' : ''}`}
                onClick={() => setLanguage(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Showcase */}
      <main className="login-main-stage">
        <div className="login-stage-grid">

          {/* Left Column: Visual Music Stage & Interactive Deck */}
          <div className="login-stage-left">
            <h1 className="stage-hero-heading">
              Musik Tanpa Batas.<br />
              <span className="stage-hero-sub">Kualitas Audio Terbaik.</span>
            </h1>

            <p className="stage-hero-lead">
              {t('loginHeroSubtitle') || 'Rasakan pengalaman mendengarkan musik tanpa batas dengan antarmuka yang elegan, fitur sinkronisasi lirik real-time, dan kualitas audio terbaik.'}
            </p>

            {/* Realistic Turntable & Playing Deck Card */}
            <div className="interactive-deck-showcase">
              <div className="vinyl-assembly">
                {/* Spinning Vinyl Record */}
                <div className="vinyl-disc">
                  <div className="vinyl-center-label">
                    <img
                      src="https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b5/92/bb/b592bb72-52e3-e756-9b26-9f56d08f47ab/16UMGIM67864.rgb.jpg/600x600bb.jpg"
                      alt="Starboy Vinyl Label"
                      className="vinyl-label-art"
                    />
                    <div className="vinyl-spindle" />
                  </div>
                </div>

                {/* Album Cover Card with Real Audio Visualizer */}
                <div className="deck-track-card">
                  <div className="deck-cover-wrap">
                    <img
                      src="https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b5/92/bb/b592bb72-52e3-e756-9b26-9f56d08f47ab/16UMGIM67864.rgb.jpg/600x600bb.jpg"
                      alt="Album Art"
                      className="deck-cover-img"
                    />
                    <div className="deck-play-badge">
                      <Play size={12} fill="white" />
                    </div>
                  </div>

                  <div className="deck-track-details">
                    <div className="deck-track-header">
                      <div>
                        <div className="deck-track-name">Starboy</div>
                        <div className="deck-artist-name">The Weeknd • Daft Punk</div>
                      </div>
                    </div>

                    {/* Equalizer Visualizer Bars */}
                    <div className="deck-equalizer">
                      {[40, 75, 55, 90, 60, 85, 45, 100, 70, 50, 95, 65, 80, 55, 90, 40].map((h, i) => (
                        <div
                          key={i}
                          className="eq-bar"
                          style={{
                            animationDuration: `${0.6 + (i % 5) * 0.15}s`,
                            animationDelay: `${(i % 4) * 0.1}s`,
                            maxHeight: `${h}%`
                          }}
                        />
                      ))}
                    </div>

                    <div className="deck-track-footer">
                      <span className="deck-karaoke-preview">
                        <Mic2 size={12} /> "I'm tryna put you in the worst mood..."
                      </span>
                      <span className="deck-time">3:50</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Authentication Card */}
          <div className="login-stage-right">
            <div className="auth-gateway-card">
              <div className="auth-card-header">
                <div className="auth-logo-badge">
                  <img
                    src="https://donpollobot.vercel.app/donpollo-icon.jpg"
                    alt="Don Pollo Logo"
                    className="auth-logo-img"
                  />
                </div>
                <h2 className="auth-title">{t('loginWelcome')}</h2>
                <p className="auth-subtitle">{t('loginWelcomeDesc')}</p>
              </div>

              <div className="auth-card-body">
                {/* Primary Discord Button */}
                <button className="auth-btn-discord" onClick={loginWithDiscord}>
                  <div className="auth-btn-shine" />
                  <svg width="22" height="22" viewBox="0 0 127.14 96.36" fill="white" style={{ flexShrink: 0 }}>
                    <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
                  </svg>
                  <span>{t('loginBtn')}</span>
                </button>

                {/* Divider */}
                <div className="auth-divider">
                  <span className="auth-divider-line" />
                  <span className="auth-divider-text">atau</span>
                  <span className="auth-divider-line" />
                </div>

                {/* Secondary Guest Button */}
                <button className="auth-btn-guest" onClick={continueAsGuest}>
                  <Headphones size={17} />
                  <span>Lanjutkan sebagai Tamu (Mode Offline)</span>
                </button>
              </div>

              {/* Footer security note */}
              <div className="auth-card-footer">
                <div className="auth-security-badge">
                  <Lock size={12} />
                  <span>Autentikasi resmi aman melalui Discord OAuth2</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
