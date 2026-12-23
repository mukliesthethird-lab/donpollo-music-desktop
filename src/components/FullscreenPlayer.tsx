import React, { useEffect, useRef, useState } from 'react';
import { X, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Repeat1 } from 'lucide-react';
import { getCleanThumbnail, getHighResImage } from '../utils/mediaHelpers';
import { KaraokeLine } from './KaraokeLine';
import type { LyricWord } from '../utils/karaokeLyrics';
import { pulseMotionClass } from '../utils/actionMotion';
import { XmasFullscreenDecorations, XmasFullscreenArtOrnaments } from './XmasDecorations';

interface FullscreenPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  currentSong: any;
  isPlaying: boolean;
  progress: number;
  duration: number;
  isShuffled: boolean;
  loopMode: 'off' | 'all' | 'one';
  showWidgetOverlay: boolean;
  setShowWidgetOverlay: (val: boolean) => void;
  lyricsData: { time: number; text: string; romanizedText?: string; romanizedWords?: LyricWord[]; isInstrumental?: boolean; words?: LyricWord[] }[] | null;
  lyricsContributor?: string | null;
  plainLyrics: string;
  lyricsOffset: number;
  updateAndSaveLyricsOffset: (delta: number, isReset?: boolean) => void;
  showRomanized: boolean;
  setShowRomanized: (val: boolean) => void;
  widgetLyricsRef: React.RefObject<HTMLDivElement | null>;
  handleUserScroll: () => void;
  jumpToLyric: (time: number) => void;
  isLiked: (songOrId?: any) => boolean;
  toggleLike: (song: any) => void;
  toggleShuffle: () => void;
  togglePlay: () => void;
  handlePrev: () => void;
  handleNext: () => void;
  toggleLoopMode: () => void;
  handleSeek: (e: React.MouseEvent<HTMLDivElement>) => void;
  formatTime: (sec: number) => string;
  openArtistPage?: (artist: string, podcastId?: string, feedUrl?: string) => void;
  isGuest?: boolean;
  activePartyId?: string | null;
  theme?: string;
  disableAnimations?: boolean;
  reducedGpu?: boolean;
  t: (key: any) => string;
}

export const FullscreenPlayer: React.FC<FullscreenPlayerProps> = ({
  isOpen,
  onClose,
  currentSong,
  isPlaying,
  progress,
  duration,
  isShuffled,
  loopMode,
  showWidgetOverlay,
  setShowWidgetOverlay,
  lyricsData,
  lyricsContributor,
  plainLyrics,
  lyricsOffset,
  updateAndSaveLyricsOffset,
  showRomanized,
  setShowRomanized,
  widgetLyricsRef,
  handleUserScroll,
  jumpToLyric,
  isLiked,
  toggleLike,
  toggleShuffle,
  togglePlay,
  handlePrev,
  handleNext,
  toggleLoopMode,
  handleSeek,
  formatTime,
  openArtistPage,
  isGuest = false,
  activePartyId = null,
  theme,
  disableAnimations,
  reducedGpu,
  t,
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const artContainerRef = useRef<HTMLDivElement | null>(null);
  const tiltRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
      return;
    }
    if (!shouldRender) return;
    if (document.body.classList.contains('ram-no-animations')) {
      setIsClosing(false);
      setShouldRender(false);
      return;
    }
    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
      setIsClosing(false);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (tiltRafRef.current !== null) cancelAnimationFrame(tiltRafRef.current);
    };
  }, []);

  if (!shouldRender) return null;

  const handleArtMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = artContainerRef.current;
    if (!el || document.body.classList.contains('ram-no-animations') || document.body.classList.contains('ram-reduced-gpu')) {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;   // 0..1
    const ny = (e.clientY - rect.top) / rect.height;   // 0..1
    const ry = ((nx - 0.5) * 9).toFixed(2);
    const rx = ((0.5 - ny) * 9).toFixed(2);
    const sx = (nx * 100).toFixed(1);
    const sy = (ny * 100).toFixed(1);
    if (tiltRafRef.current !== null) cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--fs-rx', `${rx}deg`);
      el.style.setProperty('--fs-ry', `${ry}deg`);
      el.style.setProperty('--fs-sx', `${sx}%`);
      el.style.setProperty('--fs-sy', `${sy}%`);
      el.style.setProperty('--fs-sheen-opacity', '1');
    });
  };

  const resetArtTilt = () => {
    setShowWidgetOverlay(false);
    const el = artContainerRef.current;
    if (!el) return;
    if (tiltRafRef.current !== null) cancelAnimationFrame(tiltRafRef.current);
    el.style.setProperty('--fs-rx', '0deg');
    el.style.setProperty('--fs-ry', '0deg');
    el.style.setProperty('--fs-sheen-opacity', '0');
  };

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    const fallback = 'https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?auto=format&fit=crop&w=500&q=80';
    if (target.src.includes('maxresdefault.jpg')) {
      target.src = target.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
    } else if (target.src.includes('hqdefault.jpg')) {
      target.src = target.src.replace('hqdefault.jpg', 'mqdefault.jpg');
    } else if (target.src !== fallback) {
      target.src = fallback;
    }
  };

  const isXmas = theme === 'xmas';
  const isPartyLocked = Boolean(isGuest && activePartyId);

  return (
    <div className={`fullscreen-player ${isClosing ? 'is-closing' : ''} ${isXmas ? 'fs-theme-xmas' : ''}`}>
      <div className="fs-background">
        <img
          key={currentSong?.id || 'bg'}
          src={(getCleanThumbnail(currentSong?.thumbnail) || getHighResImage(currentSong?.cover))}
          onError={handleImgError}
          alt="bg"
        />
      </div>

      {isXmas && (
        <XmasFullscreenDecorations
          disableAnimations={disableAnimations}
          reducedGpu={reducedGpu}
        />
      )}

      <div className="fs-content">
        <div className="fs-left">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '14px', position: 'relative', zIndex: 20 }}>
            <div style={{ display: 'flex', gap: '2px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '2px 4px', backdropFilter: 'blur(10px)' }}>
              <button onClick={() => updateAndSaveLyricsOffset(-0.5)} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '11px', padding: '3px 6px', cursor: 'pointer' }}>-0.5s</button>
              <span onClick={() => updateAndSaveLyricsOffset(0, true)} title={t('resetOffsetTooltip')} style={{ color: 'var(--accent-primary)', fontSize: '11px', fontWeight: 700, padding: '3px 6px', cursor: 'pointer' }}>{lyricsOffset}s</span>
              <button onClick={() => updateAndSaveLyricsOffset(0.5)} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '11px', padding: '3px 6px', cursor: 'pointer' }}>+0.5s</button>
            </div>
            <button
              onClick={() => setShowRomanized(!showRomanized)}
              style={{
                background: showRomanized ? 'rgba(255,255,255,0.2)' : 'transparent',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                fontSize: '12px', padding: '4px 10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600,
                backdropFilter: 'blur(10px)',
                transition: 'all 0.2s'
              }}
              title="Toggle Romanization"
            >
              A/文
            </button>
          </div>

          <div
            ref={artContainerRef}
            className={`fs-art-container ${isPlaying ? 'is-playing' : 'is-paused'}`}
            onMouseEnter={() => setShowWidgetOverlay(true)}
            onMouseMove={handleArtMouseMove}
            onMouseLeave={resetArtTilt}
          >
              <img
                key={currentSong?.id || 'art'}
                src={getHighResImage(currentSong?.cover || currentSong?.thumbnail)}
                onError={handleImgError}
                alt="art"
                className="fs-art"
              />
              <div className="fs-art-sheen" aria-hidden="true" />
              {isXmas && <XmasFullscreenArtOrnaments />}

              <div className={`fs-art-overlay ${showWidgetOverlay ? 'visible' : ''}`}>
                <div className="fs-overlay-top">
                  <button className="fs-overlay-btn" onClick={onClose} title="Close Fullscreen"><X size={20} /></button>
                </div>

                <div className="fs-overlay-center">
                  <div
                    className="fs-giant-heart dp-heart-btn"
                    onClick={(e) => {
                      if (!currentSong) return;
                      const wasLiked = isLiked(currentSong);
                      pulseMotionClass(e.currentTarget, wasLiked ? 'dp-heart-unlike' : 'dp-heart-like', 400);
                      toggleLike(currentSong);
                    }}
                  >
                    <svg width="120" height="120" viewBox="0 0 24 24" fill={currentSong && isLiked(currentSong) ? '#ff6b9d' : 'none'} stroke={currentSong && isLiked(currentSong) ? '#ff6b9d' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                  </div>
                </div>

                <div className="fs-overlay-bottom">
                  <div className="fs-overlay-controls">
                    <button
                      className={`dp-deck-toggle ${isShuffled ? 'is-on' : ''}`}
                      disabled={isPartyLocked}
                      onClick={(e) => {
                        if (isPartyLocked) return;
                        pulseMotionClass(e.currentTarget, 'dp-shuffle-weave', 360);
                        toggleShuffle();
                      }}
                      style={{ color: isShuffled ? 'var(--accent-primary)' : 'white', opacity: isPartyLocked ? 0.35 : 1, cursor: isPartyLocked ? 'not-allowed' : 'pointer' }}
                    >
                      <Shuffle size={20} />
                    </button>
                    <button
                      disabled={isPartyLocked}
                      style={{ opacity: isPartyLocked ? 0.35 : 1, cursor: isPartyLocked ? 'not-allowed' : 'pointer' }}
                      onClick={(e) => {
                        if (isPartyLocked) return;
                        pulseMotionClass(e.currentTarget, 'dp-nudge-prev', 280);
                        handlePrev();
                      }}
                    >
                      <SkipBack size={24} fill="currentColor" />
                    </button>
                    <button
                      className="fs-overlay-play"
                      disabled={isPartyLocked}
                      style={{ opacity: isPartyLocked ? 0.45 : 1, cursor: isPartyLocked ? 'not-allowed' : 'pointer' }}
                      onClick={() => { if (!isPartyLocked) togglePlay(); }}
                    >
                      <span key={isPlaying ? 'pause' : 'play'} className="dp-play-icon-morph">
                        {isPlaying ? <Pause size={28} fill="black" /> : <Play size={28} fill="black" style={{ marginLeft: '5px' }} />}
                      </span>
                    </button>
                    <button
                      disabled={isPartyLocked}
                      style={{ opacity: isPartyLocked ? 0.35 : 1, cursor: isPartyLocked ? 'not-allowed' : 'pointer' }}
                      onClick={(e) => {
                        if (isPartyLocked) return;
                        pulseMotionClass(e.currentTarget, 'dp-nudge-next', 280);
                        handleNext();
                      }}
                    >
                      <SkipForward size={24} fill="currentColor" />
                    </button>
                    <button
                      className={`dp-deck-toggle ${loopMode !== 'off' ? 'is-on' : ''}`}
                      disabled={isPartyLocked}
                      onClick={(e) => {
                        if (isPartyLocked) return;
                        pulseMotionClass(e.currentTarget, loopMode === 'all' ? 'dp-loop-one-snap' : 'dp-loop-ratchet', 340);
                        toggleLoopMode();
                      }}
                      style={{ color: loopMode !== 'off' ? 'var(--accent-primary)' : 'white', opacity: isPartyLocked ? 0.35 : 1, cursor: isPartyLocked ? 'not-allowed' : 'pointer' }}
                      title={loopMode === 'all' ? t('loopPlaylist') : loopMode === 'one' ? t('loopOne') : t('loopOff')}
                    >
                      {loopMode === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
                    </button>
                  </div>

                  <div className="fs-overlay-progress">
                    <span>{formatTime(progress)}</span>
                    <div
                      className="fs-overlay-progress-bar"
                      style={{ cursor: isPartyLocked ? 'default' : 'pointer' }}
                      onClick={(e) => { if (!isPartyLocked) handleSeek(e); }}
                    >
                      <div className="fs-overlay-progress-fill" style={{ width: `${duration ? (progress / duration) * 100 : 0}%` }}></div>
                    </div>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div key={currentSong?.id || 'fs-empty'} className="fs-info">
              <div className="fs-title" title={currentSong ? currentSong.title : ""}>{currentSong ? currentSong.title : "No Music Playing"}</div>
              <div className="fs-artist">
                {(() => {
                  if (!currentSong) return 'Select a song';
                  const rawArtist = String(currentSong.artist || '').trim();
                  if (!rawArtist || /^unknown(\s+artist)?$/i.test(rawArtist) || !openArtistPage) {
                    return rawArtist || 'Select a song';
                  }
                  if (currentSong.isPodcast) {
                    return (
                      <span
                        className="fs-artist-link"
                        onClick={() => {
                          onClose();
                          openArtistPage(`${rawArtist} ${currentSong.title}__podcast__`, currentSong.podcastId || currentSong.id, currentSong.feedUrl);
                        }}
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
                        className="fs-artist-link"
                        onClick={() => {
                          onClose();
                          openArtistPage(name);
                        }}
                      >
                        {name}
                      </span>
                    </React.Fragment>
                  ));
                })()}
              </div>
              {(() => {
                const addedByName = currentSong?.addedBy?.name || currentSong?.addedBy?.username;
                const addedByAvatar = currentSong?.addedBy?.avatarUrl || currentSong?.addedBy?.avatar;
                if (!addedByName || addedByName === 'undefined') return null;
                return (
                  <div className="fs-added-by">
                    {addedByAvatar && <img src={addedByAvatar} alt="" className="fs-added-by-avatar" />}
                    <span>by {addedByName}</span>
                  </div>
                );
              })()}
            </div>
          </div>

        <div className="fs-right" style={{ position: 'relative' }}>
          <div className="fs-lyrics-container" ref={widgetLyricsRef} onWheel={handleUserScroll} onTouchMove={handleUserScroll} onMouseDown={handleUserScroll}>
            {lyricsData && lyricsData.length > 0 ? (
              lyricsData.map((line, idx) => {
                const nextLineTime = idx < lyricsData.length - 1 ? lyricsData[idx + 1].time : duration;
                const effectiveProgress = progress - lyricsOffset;
                const isActive = effectiveProgress >= line.time && effectiveProgress < nextLineTime;
                if (line.isInstrumental) {
                  const timeLeft = nextLineTime - effectiveProgress;
                  return (
                    <div key={idx} data-lyric-idx={idx} className={`fs-lyric-line instrumental ${isActive ? 'active' : ''}`} onClick={() => jumpToLyric(line.time)}>
                      <span className={`instrumental-dot ${isActive && timeLeft <= 3 ? 'lit' : ''}`}>•</span>
                      <span className={`instrumental-dot ${isActive && timeLeft <= 2 ? 'lit' : ''}`}>•</span>
                      <span className={`instrumental-dot ${isActive && timeLeft <= 1 ? 'lit' : ''}`}>•</span>
                    </div>
                  );
                }
                const isRomanizedActive = Boolean(showRomanized && line.romanizedText);
                const displayLineText = isRomanizedActive ? line.romanizedText! : line.text;
                const activeWords = isRomanizedActive ? line.romanizedWords : line.words;
                const hasRealWords = Boolean(activeWords && activeWords.length > 0);
                return (
                  <div key={idx} data-lyric-idx={idx} className={`fs-lyric-line ${isActive ? 'active' : ''}`} onClick={() => jumpToLyric(line.time)}>
                    <div>
                      {isActive && hasRealWords ? (
                        <KaraokeLine
                          text={displayLineText}
                          lineStartTime={line.time}
                          lineEndTime={nextLineTime}
                          currentTime={effectiveProgress}
                          isPlaying={isPlaying}
                          enhancedWords={activeWords}
                          activeColor="#FFFFFF"
                          inactiveColor="rgba(255, 255, 255, 0.36)"
                        />
                      ) : (
                        displayLineText
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="fs-lyric-line active">{plainLyrics || 'Instrumental'}</div>
            )}
            {lyricsContributor && lyricsData && lyricsData.length > 0 && (
              <div style={{ marginTop: '28px', fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>
                ✦ {t('wordSyncedBy')} <span style={{ color: 'rgba(255,255,255,0.88)', fontWeight: 700 }}>{lyricsContributor}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
