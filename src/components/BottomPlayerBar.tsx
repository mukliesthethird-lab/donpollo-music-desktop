import React, { useEffect, useRef, useState } from 'react';
import {
  Heart,
  Shuffle,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Repeat,
  Repeat1,
  PanelRight,
  Maximize2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AudioVisualizer } from './AudioVisualizer';
import { XmasPlayerOrnaments, XmasCoverHolly } from './XmasDecorations';
import { getCleanThumbnail, getHighResImage } from '../utils/mediaHelpers';
import { pulseMotionClass, pulseMotionTarget } from '../utils/actionMotion';

interface BottomPlayerBarProps {
  currentSong: any;
  isPlaying: boolean;
  isLiked: (id?: string) => boolean;
  toggleLike: (song: any) => void;
  isShuffled: boolean;
  toggleShuffle: () => void;
  isGuest: boolean;
  activePartyId: string | null;
  audioRef: React.MutableRefObject<HTMLAudioElement | null>;
  progress: number;
  setProgress: (val: number) => void;
  duration: number;
  handlePrev: () => void;
  togglePlay: () => void;
  handleNext: () => void;
  loopMode: 'off' | 'all' | 'one';
  toggleLoopMode: () => void;
  currentIndex: number;
  queueLength: number;
  podcastSpeed: number;
  setPodcastSpeed: (speed: number) => void;
  handleSeek: (e: React.MouseEvent<HTMLDivElement>) => void;
  formatTime: (sec: number) => string;
  settings: any;
  setSettings: React.Dispatch<React.SetStateAction<any>>;
  analyser: AnalyserNode | null;
  isRightSidebarOpen: boolean;
  setIsRightSidebarOpen: (val: boolean) => void;
  setIsWidgetMode: (val: boolean) => void;
  isMuted: boolean;
  setIsMuted: (val: boolean) => void;
  volume: number;
  setVolume: (val: number) => void;
  openArtistPage: (artist: string, podcastId?: string, feedUrl?: string) => void;
  t: (key: any) => string;
}

export const BottomPlayerBar: React.FC<BottomPlayerBarProps> = ({
  currentSong,
  isPlaying,
  isLiked,
  toggleLike,
  isShuffled,
  toggleShuffle,
  isGuest,
  activePartyId,
  audioRef,
  progress,
  setProgress,
  duration,
  handlePrev,
  togglePlay,
  handleNext,
  loopMode,
  toggleLoopMode,
  currentIndex,
  queueLength,
  podcastSpeed,
  setPodcastSpeed,
  handleSeek,
  formatTime,
  settings,
  setSettings,
  analyser,
  isRightSidebarOpen,
  setIsRightSidebarOpen,
  setIsWidgetMode,
  isMuted,
  setIsMuted,
  volume,
  setVolume,
  openArtistPage,
  t,
}) => {
  const trackDirRef = useRef<'next' | 'prev' | 'swap'>('swap');
  const prevSongIdRef = useRef<string | undefined>(currentSong?.id);
  const titleContainerRef = useRef<HTMLDivElement | null>(null);
  const titleTextRef = useRef<HTMLSpanElement | null>(null);
  const [titleOverflowPx, setTitleOverflowPx] = useState(0);
  const [seekHover, setSeekHover] = useState<{ pct: number; time: number } | null>(null);

  useEffect(() => {
    if (currentSong?.id !== prevSongIdRef.current) {
      prevSongIdRef.current = currentSong?.id;
      // Reset to default swap for the next non-skip selection
      const timer = window.setTimeout(() => {
        trackDirRef.current = 'swap';
      }, 320);
      return () => window.clearTimeout(timer);
    }
  }, [currentSong?.id]);

  useEffect(() => {
    const measureOverflow = () => {
      const box = titleContainerRef.current;
      const txt = titleTextRef.current;
      if (!box || !txt) {
        setTitleOverflowPx(0);
        return;
      }
      const diff = Math.ceil(txt.scrollWidth - box.clientWidth);
      setTitleOverflowPx(diff > 6 ? diff : 0);
    };
    const raf = requestAnimationFrame(measureOverflow);
    window.addEventListener('resize', measureOverflow);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measureOverflow);
    };
  }, [currentSong?.id, currentSong?.title]);

  const trackSlideClass =
    trackDirRef.current === 'next'
      ? 'dp-track-slide-next'
      : trackDirRef.current === 'prev'
        ? 'dp-track-slide-prev'
        : 'dp-track-slide-swap';

  const effectiveVolume = isMuted ? 0 : volume;
  const isAutoplayOn = settings.autoplay !== false;

  return (
    <div className={`bottom-player-bar ${isPlaying && currentSong ? 'is-playing' : ''}`}>
      {settings.theme === 'xmas' && <XmasPlayerOrnaments />}
      <div className="player-left" data-tour="player-like-artist">
        {currentSong ? (
          <>
            <div key={currentSong.id} className={`player-cover-swap player-cover-wrap ${isPlaying ? 'is-playing' : 'is-paused'}`} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
              <img
                src={(getCleanThumbnail(currentSong.thumbnail) || getHighResImage(currentSong.cover))}
                className="player-cover"
                alt="cover"
                decoding="async"
                style={{
                  marginRight: 0,
                  animation: 'spin 12s linear infinite',
                  animationPlayState: isPlaying ? 'running' : 'paused',
                  borderRadius: '50%',
                  border: isPlaying ? '2px solid var(--accent-primary)' : '2px solid var(--border-color)',
                  transition: 'border-color 0.35s ease, box-shadow 0.45s ease'
                }}
              />
              {settings.theme === 'xmas' && <XmasCoverHolly />}
            </div>
            <div key={`info-${currentSong.id}`} className={`player-info ${trackSlideClass}`}>
              <div
                ref={titleContainerRef}
                className={`player-title ${titleOverflowPx > 0 ? 'is-overflowing' : ''}`}
                style={titleOverflowPx > 0 ? ({ '--title-overflow': `-${titleOverflowPx}px` } as React.CSSProperties) : undefined}
                title={currentSong.title}
              >
                <span ref={titleTextRef} className="player-title-text">{currentSong.title}</span>
              </div>
              <span className="player-artist" title={currentSong.artist || ''}>
                {(() => {
                  const rawArtist = String(currentSong.artist || '').trim();
                  if (!rawArtist || /^unknown(\s+artist)?$/i.test(rawArtist)) {
                    return rawArtist;
                  }
                  if (currentSong.isPodcast) {
                    return (
                      <span
                        className="player-artist-link"
                        onClick={() => openArtistPage(`${rawArtist} ${currentSong.title}__podcast__`, currentSong.podcastId || currentSong.id, currentSong.feedUrl)}
                      >
                        {rawArtist}
                      </span>
                    );
                  }
                  const artists = rawArtist.split(/\s*,\s*/).filter(Boolean);
                  return artists.map((name, i) => (
                    <React.Fragment key={`${name}-${i}`}>
                      {i > 0 && ', '}
                      <span
                        className="player-artist-link"
                        onClick={() => openArtistPage(name)}
                      >
                        {name}
                      </span>
                    </React.Fragment>
                  ));
                })()}
              </span>
            </div>
            <button
              className={`chat-btn dp-heart-btn ${isLiked(currentSong.id) ? 'liked' : ''}`}
              style={{ color: isLiked(currentSong.id) ? 'var(--accent-primary)' : 'var(--text-secondary)', marginLeft: '12px' }}
              onClick={(e) => {
                const wasLiked = isLiked(currentSong.id);
                pulseMotionClass(e.currentTarget, wasLiked ? 'dp-heart-unlike' : 'dp-heart-like', 400);
                if (!wasLiked) {
                  pulseMotionTarget('liked-songs');
                }
                toggleLike(currentSong);
              }}
              title={isLiked(currentSong.id) ? t('btnUnlike') : t('btnLike')}
            >
              <Heart size={16} fill={isLiked(currentSong.id) ? 'currentColor' : 'none'} />
            </button>
          </>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{t('noHistory')}</div>
        )}
      </div>

      <div className="player-center" data-tour="player-bar-center">
        <div className="player-controls">
          <button
            className={`chat-btn dp-deck-toggle ${isShuffled ? 'is-on' : ''}`}
            onClick={(e) => {
              pulseMotionClass(e.currentTarget, 'dp-shuffle-weave', 360);
              toggleShuffle();
            }}
            style={{ color: isShuffled ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            title={t('btnShuffle')}
          >
            <Shuffle size={18} />
          </button>
          {currentSong?.isPodcast && !(isGuest && activePartyId) && (
            <button
              className="chat-btn"
              onClick={(e) => {
                pulseMotionClass(e.currentTarget, 'dp-nudge-prev', 280);
                if (audioRef.current) {
                  const nextT = Math.max(0, audioRef.current.currentTime - 15);
                  audioRef.current.currentTime = nextT;
                  setProgress(nextT);
                }
              }}
              title={t('podcastSkipBack')}
              style={{ fontSize: '11px', fontWeight: 700, padding: '2px 6px' }}
            >
              -15s
            </button>
          )}
          <button
            className="chat-btn"
            onClick={(e) => {
              trackDirRef.current = 'prev';
              pulseMotionClass(e.currentTarget, 'dp-nudge-prev', 280);
              handlePrev();
            }}
            disabled={(loopMode === 'off' && currentIndex <= 0) || (isGuest && !!activePartyId)}
            style={{ opacity: ((loopMode === 'off' && currentIndex <= 0) || (isGuest && !!activePartyId)) ? 0.3 : 1, cursor: (isGuest && activePartyId) ? 'not-allowed' : 'pointer' }}
            title={t('btnPrevious')}
          >
            <SkipBack size={22} fill="currentColor" />
          </button>
          <button
            className="chat-play-btn"
            onClick={(e) => {
              pulseMotionClass(e.currentTarget, 'dp-play-ring', 380);
              togglePlay();
            }}
            disabled={!currentSong || (isGuest && !!activePartyId)}
            style={{ opacity: (!currentSong || (isGuest && !!activePartyId)) ? 0.3 : 1, cursor: (isGuest && activePartyId) ? 'not-allowed' : 'pointer' }}
            title={isPlaying ? t('btnPause') : t('btnPlay')}
          >
            <span key={isPlaying ? 'pause' : 'play'} className="dp-play-icon-morph">
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '3px' }} />}
            </span>
          </button>
          <button
            className="chat-btn"
            onClick={(e) => {
              trackDirRef.current = 'next';
              pulseMotionClass(e.currentTarget, 'dp-nudge-next', 280);
              handleNext();
            }}
            disabled={(loopMode === 'off' && settings.autoplay === false && currentIndex >= queueLength - 1) || (isGuest && !!activePartyId)}
            style={{ opacity: ((loopMode === 'off' && settings.autoplay === false && currentIndex >= queueLength - 1) || (isGuest && !!activePartyId)) ? 0.3 : 1, cursor: (isGuest && activePartyId) ? 'not-allowed' : 'pointer' }}
            title={t('btnNext')}
          >
            <SkipForward size={22} fill="currentColor" />
          </button>
          {currentSong?.isPodcast && !(isGuest && activePartyId) && (
            <button
              className="chat-btn"
              onClick={(e) => {
                pulseMotionClass(e.currentTarget, 'dp-nudge-next', 280);
                if (audioRef.current) {
                  const nextT = Math.min(audioRef.current.duration || duration, audioRef.current.currentTime + 30);
                  audioRef.current.currentTime = nextT;
                  setProgress(nextT);
                }
              }}
              title={t('podcastSkipForward')}
              style={{ fontSize: '11px', fontWeight: 700, padding: '2px 6px' }}
            >
              +30s
            </button>
          )}
          <button
            className={`chat-btn dp-deck-toggle ${loopMode !== 'off' ? 'is-on' : ''}`}
            onClick={(e) => {
              pulseMotionClass(e.currentTarget, loopMode === 'all' ? 'dp-loop-one-snap' : 'dp-loop-ratchet', 340);
              toggleLoopMode();
            }}
            style={{ color: loopMode !== 'off' ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            title={loopMode === 'all' ? t('loopPlaylist') : loopMode === 'one' ? t('loopOne') : t('loopOff')}
          >
            {loopMode === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
          {currentSong?.isPodcast && !(isGuest && activePartyId) && (
            <button
              onClick={() => {
                const speeds = [0.75, 1, 1.25, 1.5, 2];
                const nextSpeed = speeds[(speeds.indexOf(podcastSpeed) + 1) % speeds.length];
                setPodcastSpeed(nextSpeed);
                localStorage.setItem('donpollo_podcast_speed', String(nextSpeed));
                if (audioRef.current) audioRef.current.playbackRate = nextSpeed;
              }}
              title={t('podcastSpeedLabel')}
              style={{
                background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border-color)',
                color: 'var(--accent-primary)', borderRadius: '999px', padding: '2px 8px',
                fontSize: '11px', fontWeight: 700, cursor: 'pointer', marginLeft: '4px'
              }}
            >
              <span key={podcastSpeed} className="dp-speed-flip">{podcastSpeed}x</span>
            </button>
          )}
        </div>
        <div className="player-progress-container">
          <span className="chat-time">{formatTime(progress)}</span>
          <div
            className="chat-progress-bar"
            onClick={(e) => {
              if (isGuest && activePartyId) return;
              pulseMotionClass(e.currentTarget, 'dp-seek-detent', 300);
              handleSeek(e);
            }}
            onMouseMove={(e) => {
              if (!duration || (isGuest && activePartyId)) return;
              const rect = e.currentTarget.getBoundingClientRect();
              if (rect.width <= 0) return;
              const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              setSeekHover({ pct: pct * 100, time: pct * duration });
            }}
            onMouseLeave={() => setSeekHover(null)}
            style={{ cursor: (isGuest && activePartyId) ? 'default' : 'pointer' }}
          >
            {seekHover && duration > 0 && !(isGuest && activePartyId) && (
              <div className="seek-hover-tooltip" style={{ left: `${seekHover.pct}%` }}>
                {formatTime(seekHover.time)}
              </div>
            )}
            <div className="chat-progress-fill" style={{ width: duration ? `${(progress / duration) * 100}%` : '0%' }}>
              <div className="chat-progress-thumb"></div>
            </div>
          </div>
          <span className="chat-time">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-right">
        {settings.showVisualizer !== false && !settings?.performance?.disableVisualizer && currentSong && (
          <div style={{ width: '72px', height: '24px', marginRight: '6px', display: 'flex', alignItems: 'center' }} title="Audio Visualizer">
            <AudioVisualizer analyser={analyser} isPlaying={isPlaying} variant="compact" barCount={16} height={22} />
          </div>
        )}
        <button
          className={`autoplay-toggle-pill ${isAutoplayOn ? 'is-on' : ''}`}
          onClick={() => {
            const newVal = !isAutoplayOn;
            const nextSettings = { ...settings, autoplay: newVal };
            setSettings(nextSettings);
            localStorage.setItem('donpollo_settings', JSON.stringify(nextSettings));
          }}
          title={`${t('autoplayLabel')}: ${isAutoplayOn ? 'ON' : 'OFF'}`}
          style={{
            backgroundColor: isAutoplayOn ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.22)',
          }}
        >
          <span
            className="autoplay-toggle-knob"
            style={{
              backgroundColor: isAutoplayOn ? 'var(--accent-text, #000000)' : '#ffffff',
              color: isAutoplayOn ? 'var(--accent-primary)' : '#1a1a1a',
              transform: isAutoplayOn ? 'translateX(16px)' : 'translateX(0px)',
            }}
          >
            {isAutoplayOn ? (
              <Play size={8} fill="currentColor" style={{ marginLeft: '1px' }} />
            ) : (
              <Pause size={8} fill="currentColor" />
            )}
          </span>
        </button>
        {settings.theme !== 'minimalist' && (
          <button
            className="chat-btn"
            data-tour="queue-toggle"
            data-motion-target="queue-toggle-btn"
            onClick={(e) => {
              pulseMotionClass(e.currentTarget, isRightSidebarOpen ? 'dp-nudge-next' : 'dp-nudge-prev', 260);
              setIsRightSidebarOpen(!isRightSidebarOpen);
            }}
            style={{ color: isRightSidebarOpen ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            title={isRightSidebarOpen ? t('btnHideSidebar') : t('btnSidebar')}
          >
            <PanelRight size={20} />
          </button>
        )}
        <button className="chat-btn" onClick={() => setIsWidgetMode(true)} title={t('btnFullscreen')}><Maximize2 size={16} /></button>
        <div
          className="player-volume-container"
          data-tour="volume-fullscreen"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '16px' }}
          title={t('btnVolume')}
          onWheel={(e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.05 : -0.05;
            const base = isMuted ? 0 : volume;
            const nextVol = Math.min(1, Math.max(0, Math.round((base + delta) * 100) / 100));
            setVolume(nextVol);
            if (nextVol > 0 && isMuted) setIsMuted(false);
          }}
        >
          <button
            className="chat-btn"
            onClick={(e) => {
              const nextMuted = !isMuted;
              pulseMotionClass(e.currentTarget, nextMuted ? 'dp-mute-cut' : 'dp-unmute-lift', 280);
              setIsMuted(nextMuted);
            }}
            title={isMuted || volume === 0 ? t('btnVolume') : t('btnMute')}
          >
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <div className="player-volume-slider-wrap">
            <div className="player-volume-track">
              <div className="player-volume-fill" style={{ width: `${Math.round(effectiveVolume * 100)}%` }}>
                <span className="player-volume-thumb" />
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={effectiveVolume}
              onChange={e => { setVolume(parseFloat(e.target.value)); if (isMuted) setIsMuted(false); }}
              className="player-volume-input"
              aria-label="Volume"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
