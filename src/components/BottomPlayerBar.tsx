import React from 'react';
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
import { getCleanThumbnail, getHighResImage } from '../utils/mediaHelpers';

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
  t,
}) => {
  return (
    <div className="bottom-player-bar">
      <div className="player-left">
        {currentSong ? (
          <>
            <div key={currentSong.id} className="player-cover-swap" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginRight: '16px' }}>
              <img
                src={(getCleanThumbnail(currentSong.thumbnail) || getHighResImage(currentSong.cover))}
                className="player-cover"
                alt="cover"
                decoding="async"
                style={{
                  marginRight: 0,
                  animation: isPlaying ? 'spin 12s linear infinite' : 'none',
                  borderRadius: '50%',
                  border: '2px solid var(--surface-tertiary)',
                  boxShadow: isPlaying ? '0 0 10px rgba(0, 255, 170, 0.2)' : 'none',
                  transition: 'all 0.3s ease'
                }}
              />
            </div>
            <div className="player-info">
              <span className="player-title" title={currentSong.title}>{currentSong.title}</span>
              <span className="player-artist" style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{currentSong.artist}</span>
            </div>
            <button className={`chat-btn ${isLiked(currentSong.id) ? 'liked' : ''}`} style={{ color: isLiked(currentSong.id) ? 'var(--accent-primary)' : 'var(--text-secondary)', marginLeft: '12px' }} onClick={() => toggleLike(currentSong)} title={isLiked(currentSong.id) ? t('btnUnlike') : t('btnLike')}>
              <Heart size={16} fill={isLiked(currentSong.id) ? 'currentColor' : 'none'} />
            </button>
          </>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{t('noHistory')}</div>
        )}
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button className="chat-btn" onClick={toggleShuffle} style={{ color: isShuffled ? 'var(--accent-primary)' : 'var(--text-secondary)' }} title={t('btnShuffle')}><Shuffle size={18} /></button>
          {currentSong?.isPodcast && !(isGuest && activePartyId) && (
            <button
              className="chat-btn"
              onClick={() => {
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
          <button className="chat-btn" onClick={handlePrev} disabled={(loopMode === 'off' && currentIndex <= 0) || (isGuest && !!activePartyId)} style={{ opacity: ((loopMode === 'off' && currentIndex <= 0) || (isGuest && !!activePartyId)) ? 0.3 : 1, cursor: (isGuest && activePartyId) ? 'not-allowed' : 'pointer' }} title={t('btnPrevious')}><SkipBack size={22} fill="currentColor" /></button>
          <button className="chat-play-btn" onClick={togglePlay} disabled={!currentSong || (isGuest && !!activePartyId)} style={{ opacity: (!currentSong || (isGuest && !!activePartyId)) ? 0.3 : 1, cursor: (isGuest && activePartyId) ? 'not-allowed' : 'pointer' }} title={isPlaying ? t('btnPause') : t('btnPlay')}>
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '4px' }} />}
          </button>
          <button className="chat-btn" onClick={handleNext} disabled={(loopMode === 'off' && settings.autoplay === false && currentIndex >= queueLength - 1) || (isGuest && !!activePartyId)} style={{ opacity: ((loopMode === 'off' && settings.autoplay === false && currentIndex >= queueLength - 1) || (isGuest && !!activePartyId)) ? 0.3 : 1, cursor: (isGuest && activePartyId) ? 'not-allowed' : 'pointer' }} title={t('btnNext')}><SkipForward size={22} fill="currentColor" /></button>
          {currentSong?.isPodcast && !(isGuest && activePartyId) && (
            <button
              className="chat-btn"
              onClick={() => {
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
          <button className="chat-btn" onClick={toggleLoopMode} style={{ color: loopMode !== 'off' ? 'var(--accent-primary)' : 'var(--text-secondary)' }} title={loopMode === 'all' ? t('loopPlaylist') : loopMode === 'one' ? t('loopOne') : t('loopOff')}>{loopMode === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}</button>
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
              {podcastSpeed}x
            </button>
          )}
        </div>
        <div className="player-progress-container">
          <span className="chat-time">{formatTime(progress)}</span>
          <div className="chat-progress-bar" onClick={(e) => { if (isGuest && activePartyId) return; handleSeek(e); }} style={{ cursor: (isGuest && activePartyId) ? 'default' : 'pointer' }}>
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
          onClick={() => {
            const newVal = !(settings.autoplay !== false);
            const nextSettings = { ...settings, autoplay: newVal };
            setSettings(nextSettings);
            localStorage.setItem('donpollo_settings', JSON.stringify(nextSettings));
          }}
          title={`${t('autoplayLabel')}: ${settings.autoplay !== false ? 'ON' : 'OFF'}`}
          style={{
            width: '34px',
            height: '18px',
            borderRadius: '999px',
            border: 'none',
            padding: '2px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: settings.autoplay !== false ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.22)',
            transition: 'background-color 0.2s ease',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              backgroundColor: settings.autoplay !== false ? 'var(--accent-text, #000000)' : '#ffffff',
              color: settings.autoplay !== false ? 'var(--accent-primary)' : '#1a1a1a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: settings.autoplay !== false ? 'translateX(16px)' : 'translateX(0px)',
              transition: 'transform 0.2s ease',
              boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
            }}
          >
            {settings.autoplay !== false ? (
              <Play size={8} fill="currentColor" style={{ marginLeft: '1px' }} />
            ) : (
              <Pause size={8} fill="currentColor" />
            )}
          </span>
        </button>
        {settings.theme !== 'minimalist' && (
          <button className="chat-btn" onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)} style={{ color: isRightSidebarOpen ? 'var(--accent-primary)' : 'var(--text-secondary)' }} title={isRightSidebarOpen ? t('btnHideSidebar') : t('btnSidebar')}>
            <PanelRight size={20} />
          </button>
        )}
        <button className="chat-btn" onClick={() => setIsWidgetMode(true)} title={t('btnFullscreen')}><Maximize2 size={16} /></button>
        <div className="player-volume-container" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '16px' }} title={t('btnVolume')}>
          <button className="chat-btn" onClick={() => setIsMuted(!isMuted)} title={isMuted || volume === 0 ? t('btnVolume') : t('btnMute')}>
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume}
            onChange={e => { setVolume(parseFloat(e.target.value)); if (isMuted) setIsMuted(false); }}
            style={{ width: '80px', height: '4px', cursor: 'pointer', accentColor: 'var(--accent-primary)' }} />
        </div>
      </div>
    </div>
  );
};
