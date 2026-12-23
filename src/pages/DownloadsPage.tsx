import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  DownloadCloud,
  Database,
  WifiOff,
  FolderPlus,
  Play,
  CheckCircle2,
  Heart,
  Trash2,
  Search,
  X,
  ArrowUpDown,
  AlertTriangle,
  ChevronDown,
  Check,
} from 'lucide-react';
import { getCleanThumbnail, getHighResImage, applyDragGhost } from '../utils/mediaHelpers';

interface DownloadsPageProps {
  downloadedSongs: any[];
  setDownloadedSongs: React.Dispatch<React.SetStateAction<any[]>>;
  cacheSize: number;
  currentSong: any;
  startPlayingFromList: (list: any[], startIndex: number) => void;
  handleContextMenu?: (e: React.MouseEvent, song: any) => void;
  setDraggedGlobalSong: (song: any | null) => void;
  formatTime: (sec: number) => string;
  toggleLike: (song: any) => void;
  isLiked: (id?: string) => boolean;
  t: (key: any) => string;
}

type OfflineSortMode = 'newest' | 'oldest' | 'title';

export const DownloadsPage: React.FC<DownloadsPageProps> = ({
  downloadedSongs,
  setDownloadedSongs,
  cacheSize,
  currentSong,
  startPlayingFromList,
  handleContextMenu,
  setDraggedGlobalSong,
  formatTime,
  toggleLike,
  isLiked,
  t,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<OfflineSortMode>('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showSortMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setShowSortMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showSortMenu]);

  const sortOptions: { id: OfflineSortMode; label: string }[] = [
    { id: 'newest', label: t('offlineSortNewest') || 'Newest downloaded' },
    { id: 'oldest', label: t('offlineSortOldest') || 'Oldest downloaded' },
    { id: 'title', label: t('offlineSortTitle') || 'Title (A–Z)' },
  ];

  const displayedSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // Preserve original index as stable fallback timestamp for legacy entries without downloadedAt
    const indexed = downloadedSongs.map((song, idx) => ({
      song,
      orderTs: typeof song?.downloadedAt === 'number' && song.downloadedAt > 0 ? song.downloadedAt : idx,
      idx,
    }));

    const filtered = q
      ? indexed.filter(({ song }) => {
          const title = (song?.title || '').toLowerCase();
          const artist = (song?.artist || '').toLowerCase();
          const album = (song?.album || '').toLowerCase();
          return title.includes(q) || artist.includes(q) || album.includes(q);
        })
      : indexed;

    filtered.sort((a, b) => {
      if (sortMode === 'newest') {
        return b.orderTs - a.orderTs || b.idx - a.idx;
      }
      if (sortMode === 'oldest') {
        return a.orderTs - b.orderTs || a.idx - b.idx;
      }
      return (a.song?.title || '').localeCompare(b.song?.title || '');
    });

    return filtered.map((entry) => entry.song);
  }, [downloadedSongs, searchQuery, sortMode]);

  const formatFileSize = (bytes?: number) => {
    if (typeof bytes !== 'number' || bytes < 0) return '';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="page-content offline-mode" style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      <div style={{ padding: '32px 32px 16px 32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '24px', color: 'var(--text-primary)' }}>{t('offlineVault')}</h1>

        {/* Dashboard Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)' }}>
              <DownloadCloud size={18} />
              <h3 style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{t('localCollection')}</h3>
            </div>
            <div style={{ fontSize: '34px', fontWeight: '800', fontVariantNumeric: 'tabular-nums' }}>{downloadedSongs.length} <span style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '600' }}>{t('songs')}</span></div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t('availableOffline')}</div>
          </div>

          <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
              <Database size={18} />
              <h3 style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{t('storage')}</h3>
            </div>
            <div style={{ fontSize: '34px', fontWeight: '800', fontVariantNumeric: 'tabular-nums' }}>{((Number(cacheSize) || 0) / (1024 * 1024)).toFixed(1)} <span style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '600' }}>MB</span></div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t('totalStorageUsed')}</div>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #00c6ff, #0072ff)', padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: '-15px', bottom: '-15px', opacity: 0.15 }}>
              <WifiOff size={100} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#fff', zIndex: 1, letterSpacing: '0.5px' }}>{t('listenUnlimited').split('\n').map((line, i) => <span key={i}>{line}{i === 0 ? <br /> : ''}</span>)}</h3>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)', zIndex: 1, margin: 0, marginTop: '4px', lineHeight: '1.4' }}>{t('listenUnlimitedDesc')}</p>
          </div>
        </div>

        {/* List Section */}
        {downloadedSongs.length === 0 ? (
          <div className="empty-state" style={{ marginTop: '24px', color: 'var(--text-muted)' }}>
            <FolderPlus size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <h3 style={{ color: 'var(--text-secondary)' }}>{t('noDownloads')}</h3>
            <p style={{ fontSize: '13px' }}>{t('noDownloadsDesc')}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <FolderPlus size={20} color="#00c6ff" /> {t('offlineDownloads')}
                </h2>

                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px', flex: '1 1 auto', justifyContent: 'flex-end' }}>
                  {/* Search Box */}
                  <div className="artist-search-box" style={{ minWidth: '210px', maxWidth: '300px', height: '34px' }}>
                    <Search size={14} className="artist-search-icon" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('offlineSearchPlaceholder') || 'Search songs or artists...'}
                      className="artist-search-input"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="artist-search-clear-btn"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {/* Compact Sort Dropdown (auto-sized to longest option, zero ellipsis, zero layout shift) */}
                  <div ref={sortMenuRef} style={{ position: 'relative', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => setShowSortMenu((prev) => !prev)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        height: '34px',
                        padding: '0 12px',
                        borderRadius: '8px',
                        border: `1px solid ${showSortMenu ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                        background: 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'border-color 0.16s ease, background-color 0.16s ease',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                        <ArrowUpDown size={13} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                        <span style={{ display: 'inline-grid', alignItems: 'center', textAlign: 'left' }}>
                          {sortOptions.map((opt) => (
                            <span
                              key={opt.id}
                              aria-hidden={opt.id !== sortMode}
                              style={{
                                gridArea: '1 / 1',
                                whiteSpace: 'nowrap',
                                visibility: opt.id === sortMode ? 'visible' : 'hidden',
                              }}
                            >
                              {opt.label}
                            </span>
                          ))}
                        </span>
                      </span>
                      <ChevronDown
                        size={13}
                        style={{
                          color: 'var(--text-muted)',
                          flexShrink: 0,
                          transform: showSortMenu ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.16s ease',
                        }}
                      />
                    </button>

                    {showSortMenu && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          right: 0,
                          minWidth: '100%',
                          background: 'var(--bg-sidebar)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '10px',
                          padding: '5px',
                          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
                          zIndex: 50,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        {sortOptions.map((opt) => {
                          const active = sortMode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setSortMode(opt.id);
                                setShowSortMenu(false);
                              }}
                              style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                padding: '8px 10px',
                                border: 'none',
                                borderRadius: '7px',
                                background: active ? 'rgba(var(--accent-primary-rgb), 0.16)' : 'transparent',
                                color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                                fontSize: '12px',
                                fontWeight: active ? 700 : 500,
                                cursor: 'pointer',
                                textAlign: 'left',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <span>{opt.label}</span>
                              {active && <Check size={13} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {displayedSongs.length > 0 && (
                    <span
                      style={{ fontSize: '12px', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 600, marginLeft: '4px' }}
                      onClick={() => startPlayingFromList(displayedSongs, 0)}
                    >
                      {t('playAll')}
                    </span>
                  )}
                </div>
              </div>

              {displayedSongs.length === 0 ? (
                <div className="empty-state" style={{ marginTop: '24px', color: 'var(--text-muted)' }}>
                  <Search size={40} style={{ marginBottom: '12px', opacity: 0.35 }} />
                  <p style={{ fontSize: '13px' }}>{t('noResults')}</p>
                </div>
              ) : (
                <div style={{ background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px', padding: '16px 24px', borderBottom: '1px solid var(--border-color)', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700' }}>
                    <span>#</span>
                    <span>{t('songDetail')}</span>
                    <span>{t('duration')}</span>
                    <span></span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {displayedSongs.map((song, i) => (
                      <div
                        key={song.id || `${song.title}-${i}`}
                        className={`offline-row ${currentSong?.id === song.id ? 'active-row' : ''}`}
                        style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px', padding: '12px 24px', alignItems: 'center', transition: 'background 0.2s', cursor: 'pointer', borderBottom: i === displayedSongs.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)' }}
                        onClick={() => startPlayingFromList(displayedSongs, i)}
                        onContextMenu={(e) => handleContextMenu?.(e, song)}
                        draggable={true}
                        onDragStart={(e) => { setDraggedGlobalSong(song); applyDragGhost(e, song); }}
                        onDragEnd={(e) => { setDraggedGlobalSong(null); (e.currentTarget as HTMLElement).classList.remove('dragging-origin'); }}
                      >
                        <span style={{ color: currentSong?.id === song.id ? 'var(--accent-primary)' : 'var(--text-muted)', fontSize: '13px', fontWeight: '600' }}>
                          {currentSong?.id === song.id ? <Play size={14} fill="currentColor" /> : String(i + 1).padStart(2, '0')}
                        </span>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', minWidth: 0 }}>
                          <div style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                            <img src={getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Cover" />
                            <div className="play-overlay" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
                              <Play fill="currentColor" size={16} />
                            </div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                              <span style={{ fontWeight: '600', fontSize: '14px', color: currentSong?.id === song.id ? 'var(--accent-primary)' : 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', display: 'block' }}>
                                {song.title}
                              </span>
                              {song.isCorrupt ? (
                                <span
                                  title="File audio rusak / terlalu kecil — hapus dan unduh ulang"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    padding: '1px 6px',
                                    borderRadius: '999px',
                                    background: 'rgba(239, 68, 68, 0.16)',
                                    color: '#f87171',
                                    flexShrink: 0,
                                  }}
                                >
                                  <AlertTriangle size={11} /> {t('offlineCorruptBadge') || 'Corrupt'}
                                </span>
                              ) : (
                                <span title={t('availableOffline')} style={{ flexShrink: 0 }}><CheckCircle2 size={14} color="#23a559" /></span>
                              )}
                            </div>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', display: 'block' }}>
                              {song.artist}
                              {typeof song.fileSize === 'number' && song.fileSize >= 0 ? ` • ${formatFileSize(song.fileSize)}` : ''}
                            </span>
                          </div>
                        </div>
                        <div>
                          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{formatTime(song.duration)}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            className="btn-icon"
                            onClick={(e) => { e.stopPropagation(); toggleLike(song); }}
                            style={{ color: isLiked(song.id) ? '#ff6b9d' : 'var(--text-secondary)' }}
                            title={isLiked(song.id) ? t('btnUnlike') : t('btnLike')}
                          >
                            <Heart size={16} fill={isLiked(song.id) ? 'currentColor' : 'none'} />
                          </button>
                          <button
                            className="btn-icon delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!song.id) return;
                              if ((window as any).electronAPI) {
                                (window as any).electronAPI.deleteDownloadedSong(song.id)
                                  .then(() => {
                                    setDownloadedSongs(prev => prev.filter(s => s.id !== song.id));
                                  })
                                  .catch(() => {});
                              }
                            }}
                            style={{ color: song.isCorrupt ? '#f87171' : 'var(--text-secondary)' }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#ff4d4d'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = song.isCorrupt ? '#f87171' : 'var(--text-secondary)'; }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <style>{`
        .offline-row:hover { background: var(--bg-card-hover); }
        .offline-row:hover .play-overlay { opacity: 1 !important; }
      `}</style>
    </div>
  );
};
