import React from 'react';
import {
  ListMusic,
  Mic2,
  ChevronDown,
  ChevronUp,
  X,
  Languages,
  Subtitles,
  PenLine,
  Lock,
  Unlock,
  Check,
  Upload,
  Loader2,
  Music,
  Play,
} from 'lucide-react';
import { KaraokeLine } from './KaraokeLine';
import { getCleanThumbnail, getHighResImage, applyDragGhost, type DiscordUser } from '../utils/mediaHelpers';

interface RightSidebarProps {
  isRightSidebarOpen: boolean;
  setIsRightSidebarOpen: (val: boolean) => void;
  rightSidebarMode: 'queue' | 'lyrics' | 'trending';
  setRightSidebarMode: (mode: 'queue' | 'lyrics' | 'trending') => void;
  settings: any;
  currentSong: any;
  isPlaying: boolean;
  progress: number;
  duration: number;
  queue: any[];
  setQueue: React.Dispatch<React.SetStateAction<any[]>>;
  setOriginalQueue: React.Dispatch<React.SetStateAction<any[]>>;
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
  executePlay: (song: any) => void;
  startPlayingFromList: (list: any[], startIndex: number) => void;
  playSingleSong: (song: any) => void;
  handleContextMenu: (e: React.MouseEvent, song: any) => void;
  handleQueueContextMenu: (e: React.MouseEvent, song: any, queueIndex: number) => void;
  formatTime: (sec: number) => string;
  // Lyrics
  lyricsData: any[] | null;
  plainLyrics: string;
  lyricsOffset: number;
  updateAndSaveLyricsOffset: (delta: number, reset?: boolean) => void;
  lyricsContributor: string | null;
  showRomanized: boolean;
  setShowRomanized: (val: boolean) => void;
  showLyricTranslation: boolean;
  setShowLyricTranslation: React.Dispatch<React.SetStateAction<boolean>>;
  translatedLyrics: string[] | null;
  showSidebarLyricsLangMenu: boolean;
  setShowSidebarLyricsLangMenu: React.Dispatch<React.SetStateAction<boolean>>;
  handleChangeLyricsTargetLang: (code: string) => void;
  isLyricsOverlayOpen: boolean;
  isLyricsOverlayLocked: boolean;
  setShowWordLyricsEditor: (val: boolean) => void;
  isLyricsQaAdmin: boolean;
  pendingLyricsQaCount: number;
  sidebarLyricsRef: React.RefObject<HTMLDivElement | null>;
  handleUserScroll: () => void;
  jumpToLyric: (time: number) => void;
  // Trending
  trendingCountry: { code: string; name: string } | null;
  isTrendingLoading: boolean;
  trendingError: string | null;
  trendingSongs: any[];
  // Drag & Drop + Party Queue
  draggedGlobalSong: any;
  setDraggedGlobalSong: (song: any | null) => void;
  dragOverQueueList: boolean;
  setDragOverQueueList: (val: boolean) => void;
  draggedQueueIdx: number | null;
  setDraggedQueueIdx: (idx: number | null) => void;
  dragOverQueueIdx: number | null;
  setDragOverQueueIdx: (idx: number | null) => void;
  isGuest: boolean;
  activePartyId: string | null;
  discordUser: DiscordUser | null;
  onlineUsers: any[];
  augmentSongWithUser: (song: any) => any;
  getDefaultDiscordAvatar: (id?: string, name?: string) => string;
  handleAvatarError: (e: any, userId?: string | null, username?: string) => void;
  setShowClearQueueConfirm: (val: boolean) => void;
  showToast: (msg: string, type?: any) => void;
  t: (key: any) => string;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  isRightSidebarOpen,
  setIsRightSidebarOpen,
  rightSidebarMode,
  setRightSidebarMode,
  settings,
  currentSong,
  isPlaying,
  progress,
  duration,
  queue,
  setQueue,
  setOriginalQueue,
  currentIndex,
  setCurrentIndex,
  executePlay,
  startPlayingFromList,
  playSingleSong,
  handleContextMenu,
  handleQueueContextMenu,
  formatTime,
  lyricsData,
  plainLyrics,
  lyricsOffset,
  updateAndSaveLyricsOffset,
  lyricsContributor,
  showRomanized,
  setShowRomanized,
  showLyricTranslation,
  setShowLyricTranslation,
  translatedLyrics,
  showSidebarLyricsLangMenu,
  setShowSidebarLyricsLangMenu,
  handleChangeLyricsTargetLang,
  isLyricsOverlayOpen,
  isLyricsOverlayLocked,
  setShowWordLyricsEditor,
  sidebarLyricsRef,
  handleUserScroll,
  jumpToLyric,
  trendingCountry,
  isTrendingLoading,
  trendingError,
  trendingSongs,
  draggedGlobalSong,
  setDraggedGlobalSong,
  dragOverQueueList,
  setDragOverQueueList,
  draggedQueueIdx,
  setDraggedQueueIdx,
  dragOverQueueIdx,
  setDragOverQueueIdx,
  isGuest,
  activePartyId,
  discordUser,
  onlineUsers,
  augmentSongWithUser,
  getDefaultDiscordAvatar,
  handleAvatarError,
  setShowClearQueueConfirm,
  showToast,
  t,
}) => {
  return (
    <div className={`right-sidebar ${!isRightSidebarOpen && settings.theme !== 'minimalist' ? 'closed' : ''} ${settings.theme === 'minimalist' ? 'xbox-widget left-widget ' + (isRightSidebarOpen ? 'expanded' : 'collapsed') : ''}`} style={rightSidebarMode === 'lyrics' && currentSong ? {
      backgroundImage: `url(${getCleanThumbnail(currentSong.thumbnail) || getHighResImage(currentSong.cover)})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      position: settings.theme === 'minimalist' ? 'fixed' : 'relative'
    } : undefined}>
      {settings.theme === 'minimalist' && (
        <div className="xbox-widget-header" onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)} style={{ position: 'relative', zIndex: 1, borderBottom: isRightSidebarOpen ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
          <div className="xbox-widget-header-info">
            <div className="xbox-widget-title">{rightSidebarMode === 'lyrics' ? t('lyricsPanel') : rightSidebarMode === 'trending' ? t('soundMapTrendingIn') || 'Trending' : t('queue')}</div>
            {currentSong && <div className="xbox-widget-subtitle">{currentSong.title}</div>}
          </div>
          <div className="xbox-widget-actions">
            <button style={{ background: 'none', border: 'none', color: rightSidebarMode === 'queue' ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer', marginRight: '8px' }} onClick={(e) => { e.stopPropagation(); setRightSidebarMode('queue'); }} title="Queue">
              <ListMusic size={16} />
            </button>
            <button style={{ background: 'none', border: 'none', color: rightSidebarMode === 'lyrics' ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer', marginRight: '8px' }} onClick={(e) => { e.stopPropagation(); setRightSidebarMode('lyrics'); }} title="Lyrics">
              <Mic2 size={16} />
            </button>
            {isRightSidebarOpen ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
          </div>
        </div>
      )}

      {rightSidebarMode === 'lyrics' && currentSong && (
        <div className="right-sidebar-overlay" style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(30, 31, 34, 0.5)',
          backdropFilter: 'blur(80px)',
          WebkitBackdropFilter: 'blur(80px)',
          zIndex: 0
        }}></div>
      )}
      {settings.theme !== 'minimalist' && (
        <div className="sidebar-header" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {rightSidebarMode === 'trending' && trendingCountry && (
              <img src={`https://flagcdn.com/w40/${trendingCountry.code.toLowerCase()}.png`} alt="Flag" style={{ width: '32px', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
            )}
            <div>
              <div className="sidebar-title">{rightSidebarMode === 'lyrics' ? t('lyricsPanel') : rightSidebarMode === 'trending' ? t('soundMapTrendingIn') || 'Trending in' : t('queue')}</div>
              <div className="sidebar-subtitle">
                {rightSidebarMode === 'lyrics' ? (currentSong ? currentSong.title : 'No song') : rightSidebarMode === 'trending' ? (trendingCountry ? trendingCountry.name : 'Select a country') : `${Math.max(0, queue.length - Math.max(0, currentIndex))} ${t('songs')} • ${formatTime(queue.slice(Math.max(0, currentIndex)).reduce((acc, s) => acc + (s.duration || 0), 0))}`}
              </div>
            </div>
          </div>
          <div className="sidebar-actions">
            <button style={{ background: 'none', border: 'none', color: rightSidebarMode === 'queue' ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setRightSidebarMode('queue')} title="Queue">
              <ListMusic size={18} />
            </button>
            <button style={{ background: 'none', border: 'none', color: rightSidebarMode === 'lyrics' ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => setRightSidebarMode('lyrics')} title="Lyrics">
              <Mic2 size={18} />
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginLeft: '8px' }} onClick={() => setIsRightSidebarOpen(false)} title="Tutup">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {rightSidebarMode === 'lyrics' ? (
        <div className="lyrics-mode" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Sync</div>
              <button
                onClick={() => setShowRomanized(!showRomanized)}
                style={{
                  background: showRomanized ? 'var(--accent-primary)' : 'transparent',
                  border: '1px solid var(--accent-primary)',
                  color: showRomanized ? (settings.theme === 'minimalist' ? 'black' : 'white') : 'var(--accent-primary)',
                  fontSize: '10px', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600
                }}
                title="Toggle Romanization"
              >
                A/文
              </button>
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowLyricTranslation(prev => !prev)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setShowSidebarLyricsLangMenu(prev => !prev);
                  }}
                  style={{
                    background: showLyricTranslation ? 'var(--accent-primary)' : 'transparent',
                    border: '1px solid var(--accent-primary)',
                    color: showLyricTranslation ? (settings.theme === 'minimalist' ? 'black' : 'white') : 'var(--accent-primary)',
                    fontSize: '10px', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600,
                    display: 'inline-flex', alignItems: 'center', gap: '3px'
                  }}
                  title={`${t('translateLyrics')} (Klik kanan: pilih bahasa)`}
                >
                  <Languages size={11} />
                </button>
                <button
                  onClick={() => (window as any).electronAPI?.toggleLyricsOverlay?.()}
                  style={{
                    background: isLyricsOverlayOpen ? 'var(--accent-primary)' : 'transparent',
                    border: '1px solid var(--accent-primary)',
                    color: isLyricsOverlayOpen ? (settings.theme === 'minimalist' ? 'black' : 'white') : 'var(--accent-primary)',
                    fontSize: '10px', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600,
                    display: 'inline-flex', alignItems: 'center', gap: '3px'
                  }}
                  title="Floating Lyrics Overlay (Ctrl+Shift+L)"
                >
                  <Subtitles size={11} />
                </button>
                {currentSong && !currentSong.isPodcast && (
                  <button
                    onClick={() => setShowWordLyricsEditor(true)}
                    style={{
                      position: 'relative',
                      background: 'transparent',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-secondary)',
                      fontSize: '10px', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600,
                      display: 'inline-flex', alignItems: 'center', gap: '3px'
                    }}
                    title="Contribute Word-Synced Lyrics"
                  >
                    <PenLine size={11} />
                  </button>
                )}
                {isLyricsOverlayOpen && (
                  <button
                    onClick={() => (window as any).electronAPI?.setLyricsOverlayLock?.(!isLyricsOverlayLocked)}
                    style={{
                      background: !isLyricsOverlayLocked ? '#F59E0B' : 'transparent',
                      border: `1px solid ${!isLyricsOverlayLocked ? '#F59E0B' : 'var(--border-color)'}`,
                      color: !isLyricsOverlayLocked ? '#111' : 'var(--text-secondary)',
                      fontSize: '10px', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600,
                      display: 'inline-flex', alignItems: 'center', gap: '3px'
                    }}
                    title={isLyricsOverlayLocked ? 'Unlock Overlay to Move/Resize (Ctrl+Shift+K)' : 'Lock Overlay Click-Through (Ctrl+Shift+K)'}
                  >
                    {isLyricsOverlayLocked ? <Lock size={11} /> : <Unlock size={11} />}
                  </button>
                )}
                {showSidebarLyricsLangMenu && (
                  <div
                    onMouseLeave={() => setShowSidebarLyricsLangMenu(false)}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      minWidth: '145px',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      padding: '4px',
                      boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                      zIndex: 50,
                    }}
                  >
                    {[
                      { code: 'auto', label: t('lyricsLangAuto') || 'Auto' },
                      { code: 'id', label: 'Indonesia' },
                      { code: 'en', label: 'English' },
                      { code: 'ja', label: '日本語' },
                      { code: 'ko', label: '한국어' },
                      { code: 'es', label: 'Español' },
                      { code: 'fr', label: 'Français' },
                    ].map(opt => {
                      const active = (settings.lyricsTargetLang || 'auto') === opt.code;
                      return (
                        <div
                          key={opt.code}
                          onClick={() => {
                            handleChangeLyricsTargetLang(opt.code);
                            setShowSidebarLyricsLangMenu(false);
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            fontSize: '11.5px',
                            color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                            fontWeight: active ? 700 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                          }}
                        >
                          <span>{opt.label}</span>
                          {active && <Check size={12} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '4px', backgroundColor: 'var(--bg-card)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <button onClick={() => updateAndSaveLyricsOffset(-0.5)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '11px', padding: '4px 8px', borderRadius: '8px', cursor: 'pointer' }}>-0.5s</button>
              <div
                onClick={() => updateAndSaveLyricsOffset(0, true)}
                title={t('resetOffsetTooltip')}
                style={{ backgroundColor: 'var(--accent-primary)', color: settings.theme === 'minimalist' ? 'black' : 'white', fontSize: '11px', fontWeight: 'bold', padding: '4px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
              >
                {lyricsOffset}s
              </div>
              <button onClick={() => updateAndSaveLyricsOffset(0.5)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '11px', padding: '4px 8px', borderRadius: '8px', cursor: 'pointer' }}>+0.5s</button>
            </div>
          </div>
          <div className="lyrics-container" ref={sidebarLyricsRef} onWheel={handleUserScroll} onTouchMove={handleUserScroll} onMouseDown={handleUserScroll}>
            {lyricsData ? (
              lyricsData.map((line, i) => {
                const nextLineTime = i < lyricsData.length - 1 ? lyricsData[i + 1].time : duration;
                const effectiveProgress = progress - lyricsOffset;
                const isActive = effectiveProgress >= line.time && effectiveProgress < nextLineTime;
                if (line.isInstrumental) {
                  const timeLeft = nextLineTime - effectiveProgress;
                  return (
                    <div key={i} data-lyric-idx={i} className={`lyrics-line instrumental ${isActive ? 'active' : 'inactive'}`} onClick={() => jumpToLyric(line.time)}>
                      <span className={`instrumental-dot ${isActive && timeLeft <= 3 ? 'lit' : ''}`}>•</span>
                      <span className={`instrumental-dot ${isActive && timeLeft <= 2 ? 'lit' : ''}`}>•</span>
                      <span className={`instrumental-dot ${isActive && timeLeft <= 1 ? 'lit' : ''}`}>•</span>
                    </div>
                  );
                }
                const transLine = showLyricTranslation && translatedLyrics?.[i];
                const isRomanizedActive = Boolean(showRomanized && line.romanizedText);
                const displayLineText = isRomanizedActive ? line.romanizedText : line.text;
                const activeWords = isRomanizedActive ? line.romanizedWords : line.words;
                const hasRealWords = Boolean(activeWords && activeWords.length > 0);
                return (
                  <div key={i} data-lyric-idx={i} className={`lyrics-line ${isActive ? 'active' : 'inactive'}`} onClick={() => jumpToLyric(line.time)}>
                    <div>
                      {isActive && hasRealWords ? (
                        <KaraokeLine
                          text={displayLineText}
                          lineStartTime={line.time}
                          lineEndTime={nextLineTime}
                          currentTime={effectiveProgress}
                          isPlaying={isPlaying}
                          enhancedWords={activeWords}
                          activeColor={settings.theme === 'minimalist' ? '#111111' : '#FFFFFF'}
                          inactiveColor={settings.theme === 'minimalist' ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.36)'}
                        />
                      ) : (
                        displayLineText
                      )}
                    </div>
                    {transLine && (
                      <div style={{ fontSize: '0.76em', opacity: 0.72, marginTop: '3px', fontWeight: 400 }}>{transLine}</div>
                    )}
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px', fontSize: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <span>{plainLyrics}</span>
                {currentSong && (plainLyrics === t('lyricsNotFound') || plainLyrics === t('lyricsFailed')) && (
                  <button
                    onClick={() => setShowWordLyricsEditor(true)}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      borderRadius: '10px',
                      padding: '8px 14px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Upload size={14} /> Import .lrc / Buat Lirik
                  </button>
                )}
              </div>
            )}
            {lyricsContributor && lyricsData && lyricsData.length > 0 && (
              <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid var(--border-color)', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.2px' }}>
                ✦ {t('wordSyncedBy')} <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{lyricsContributor}</span>
              </div>
            )}
          </div>
        </div>
      ) : rightSidebarMode === 'trending' ? (
        <div className="queue-list" style={{ overflowY: 'auto', padding: '16px' }}>
          {isTrendingLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
              <Loader2 size={32} className="spinning" style={{ marginBottom: '16px', color: 'var(--accent-primary)' }} />
              <p>{t('soundMapLoading')}</p>
            </div>
          ) : trendingError ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)', textAlign: 'center' }}>
              <Music size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <p>{trendingError}</p>
            </div>
          ) : trendingSongs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ marginBottom: '8px' }}>
                <button
                  className="btn-primary pop-in-anim"
                  style={{ width: '100%', padding: '10px 16px', fontSize: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'var(--accent-primary)', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 600, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
                  onClick={() => startPlayingFromList(trendingSongs, 0)}
                >
                  <Play size={14} fill="currentColor" /> {t('playAll')}
                </button>
              </div>
              {trendingSongs.map((song, i) => (
                <div
                  key={i}
                  className={`suggestion-item pop-in-anim`}
                  onClick={() => playSingleSong(song)}
                  onContextMenu={(e) => handleContextMenu(e, song)}
                  draggable={true}
                  onDragStart={(e) => { setDraggedGlobalSong(song); applyDragGhost(e, song); }}
                  onDragEnd={(e) => { setDraggedGlobalSong(null); (e.currentTarget as HTMLElement).classList.remove('dragging-origin'); }}
                  style={{
                    borderRadius: '8px',
                    padding: '8px 12px',
                    background: 'rgba(255,255,255,0.03)',
                    animationDelay: `${(i + 1) * 0.05}s`
                  }}
                >
                  <div style={{ width: '24px', textAlign: 'center', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {i + 1}
                  </div>
                  <div className="suggestion-thumb">
                    <img src={song.cover} alt={song.title} />
                  </div>
                  <div className="suggestion-info">
                    <div className="suggestion-title">{song.title}</div>
                    <div className="suggestion-artist">{song.artist}</div>
                  </div>
                  <div className="suggestion-actions" style={{ display: 'flex' }}>
                    <button className="suggestion-btn" style={{ opacity: 1 }}>
                      <Play size={14} fill="currentColor" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px', fontSize: '14px' }}>
              {t('soundMapSelectCountry')}
            </div>
          )}
        </div>
      ) : (
        <div className="queue-list"
          onDragOver={(e) => {
            if (draggedGlobalSong) {
              e.preventDefault();
              setDragOverQueueList(true);
            }
          }}
          onDragLeave={() => setDragOverQueueList(false)}
          onDrop={async () => {
            if (draggedGlobalSong) {
              if (isGuest && activePartyId) {
                await (window as any).electronAPI.sendQueueRequest(activePartyId, discordUser?.id, discordUser?.global_name || discordUser?.username, draggedGlobalSong);
                showToast(`Berhasil meminta Host untuk menambahkan "${draggedGlobalSong.title}" ke antrean!`, 'success');
              } else {
                const augSong = augmentSongWithUser(draggedGlobalSong);
                setQueue(prev => [...prev, augSong]);
                setOriginalQueue(prev => [...prev, augSong]);
                if (currentIndex === -1) {
                  setCurrentIndex(0);
                  executePlay(augSong);
                } else {
                  showToast(t('toastAddedToQueue'));
                }
              }
              setDraggedGlobalSong(null);
              setDragOverQueueList(false);
            }
          }}
          style={{ border: dragOverQueueList ? '2px dashed var(--accent-primary)' : '2px solid transparent', background: dragOverQueueList ? 'rgba(255,255,255,0.05)' : 'transparent', boxSizing: 'border-box', transition: 'all 0.2s' }}
        >
          {queue.length - Math.max(0, currentIndex) <= 0 ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center', marginTop: '32px' }}>{t('emptyQueue')}</div>
          ) : (
            <>
              {queue.map((song, idx) => {
                if (idx < currentIndex) return null;
                const isPlayingNow = idx === currentIndex;
                return (
                  <div key={`${song.id || song.title}-${idx}`} className={`queue-item ${isPlayingNow ? 'playing' : ''}`}
                    onContextMenu={(e) => handleQueueContextMenu(e, song, idx)}
                    draggable={!isPlayingNow && !(isGuest && activePartyId)}
                    onDragStart={(e) => {
                      setDraggedQueueIdx(idx);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnter={() => {
                      if (draggedQueueIdx === null || isPlayingNow) return;
                      setDragOverQueueIdx(idx);
                    }}
                    onDragEnd={() => {
                      if (draggedQueueIdx !== null && dragOverQueueIdx !== null && draggedQueueIdx !== dragOverQueueIdx) {
                        setQueue(prev => {
                          const newQ = [...prev];
                          const draggedItem = newQ[draggedQueueIdx];
                          newQ.splice(draggedQueueIdx, 1);
                          newQ.splice(dragOverQueueIdx, 0, draggedItem);
                          setOriginalQueue(newQ);
                          return newQ;
                        });

                        setCurrentIndex(prev => {
                          if (prev === draggedQueueIdx) {
                            return dragOverQueueIdx;
                          } else if (draggedQueueIdx < prev && dragOverQueueIdx >= prev) {
                            return prev - 1;
                          } else if (draggedQueueIdx > prev && dragOverQueueIdx <= prev) {
                            return prev + 1;
                          }
                          return prev;
                        });
                      }
                      setDraggedQueueIdx(null);
                      setDragOverQueueIdx(null);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: draggedQueueIdx === idx ? 0.5 : 1, borderTop: dragOverQueueIdx === idx && dragOverQueueIdx < draggedQueueIdx! ? '2px solid var(--accent-primary)' : 'none', borderBottom: dragOverQueueIdx === idx && dragOverQueueIdx > draggedQueueIdx! ? '2px solid var(--accent-primary)' : 'none', transition: 'all 0.2s' }}>
                    <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '12px', cursor: (isGuest && activePartyId) ? 'default' : 'pointer', minWidth: 0 }} onClick={() => { if (isGuest && activePartyId) return; setCurrentIndex(idx); executePlay(song); }}>
                      <img src={(getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover))} alt={song.title} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
                        <div title={song.title} style={{ fontSize: "13px", fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</span>
                          {song.isAutoplay && (
                            <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', color: 'var(--accent-primary)', flexShrink: 0 }}>{t('autoplayBadge')}</span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.artist}</div>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', flexShrink: 0 }}>{formatTime(song.duration)}</div>
                    </div>

                    {song.addedBy && !!(activePartyId || (discordUser && onlineUsers.some(u => u.partyId === discordUser.id))) && (
                      <div className="queue-added-by" style={{ marginLeft: '4px', flexShrink: 0 }} title={`${t('addedByUser')} ${song.addedBy.name}`}>
                        <img src={song.addedBy.avatarUrl || getDefaultDiscordAvatar(song.addedBy.id, song.addedBy.name)} alt={song.addedBy.name} style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-color)' }} onError={(e) => handleAvatarError(e, song.addedBy.id, song.addedBy.name)} />
                      </div>
                    )}

                    {!isPlayingNow && !(isGuest && activePartyId) && (
                      <button
                        className="queue-remove-btn"
                        style={{
                          background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', flexShrink: 0
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setQueue(prev => {
                            const newQ = [...prev];
                            newQ.splice(idx, 1);
                            setOriginalQueue(newQ);
                            return newQ;
                          });
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-primary)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
              {queue.length > 0 && !(isGuest && activePartyId) && (
                <div className="clear-queue" onClick={() => setShowClearQueueConfirm(true)}>{t('clearQueue')}</div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
