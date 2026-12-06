import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Loader2, Heart, Mic2, Music, Search, X, Disc3, ArrowLeft, ChevronLeft, ChevronRight, ListPlus, FolderPlus, Check, Download, UserPlus, UserCheck, Bookmark } from 'lucide-react';
import { getCleanThumbnail, getHighResImage, applyDragGhost } from '../utils/mediaHelpers';
import { cleanBaseSongTitle } from '../utils/audioRanking';
import { pulseMotionClass } from '../utils/actionMotion';

interface ArtistAlbum {
  id: string;
  name: string;
  artist: string;
  cover: string;
  year?: string;
  trackCount?: number;
  isFullAlbum?: boolean;
}

interface ArtistPageProps {
  activeArtist: string | null;
  artistOfficialInfo?: { name: string; avatar: string; subtitle: string; browseId?: string } | null;
  artistSongs: any[];
  artistAlbums: ArtistAlbum[];
  selectedArtistAlbum: ArtistAlbum | null;
  selectedAlbumTracks: any[];
  isAlbumTracksLoading: boolean;
  openArtistAlbum: (album: ArtistAlbum) => void;
  closeArtistAlbum: () => void;
  onSearchArtistTracks: (artist: string, query: string) => Promise<any[]>;
  playlists?: any[];
  onSaveAlbumAsPlaylist?: (album: ArtistAlbum, tracks: any[]) => Promise<boolean>;
  onAddAlbumToPlaylist?: (playlistId: string, album: ArtistAlbum, tracks: any[]) => Promise<boolean>;
  onDownloadAlbum?: (album: ArtistAlbum, tracks: any[]) => Promise<boolean>;
  isArtistFollowed?: boolean;
  onToggleFollowArtist?: () => void;
  isAlbumSaved?: (albumId?: string | null) => boolean;
  onToggleSaveAlbum?: (album: ArtistAlbum, tracks?: any[]) => void;
  artistFilter: 'popular' | 'newest';
  setArtistFilter: React.Dispatch<React.SetStateAction<'popular' | 'newest'>>;
  isArtistLoading: boolean;
  isArtistPodcast: boolean;
  activePodcastMeta: { podcastId?: string; feedUrl?: string } | null;
  currentSong: any;
  isPlaying: boolean;
  fetchArtistSongs: (artist: string, filter: 'popular' | 'newest', isPodcast?: boolean, podcastId?: string, feedUrl?: string) => void;
  startPlayingFromList: (list: any[], startIndex: number) => void;
  playSingleSong: (song: any) => void;
  handleContextMenu: (e: React.MouseEvent, song: any) => void;
  setDraggedGlobalSong: (song: any | null) => void;
  formatTime: (sec: number) => string;
  toggleLike: (song: any) => void;
  isLiked: (id?: string) => boolean;
  t: (key: any) => string;
}

export const ArtistPage: React.FC<ArtistPageProps> = ({
  activeArtist,
  artistOfficialInfo,
  artistSongs,
  artistAlbums,
  selectedArtistAlbum,
  selectedAlbumTracks,
  isAlbumTracksLoading,
  openArtistAlbum,
  closeArtistAlbum,
  onSearchArtistTracks,
  playlists = [],
  onSaveAlbumAsPlaylist,
  onAddAlbumToPlaylist,
  onDownloadAlbum,
  isArtistFollowed = false,
  onToggleFollowArtist,
  isAlbumSaved,
  onToggleSaveAlbum,
  artistFilter,
  setArtistFilter,
  isArtistLoading,
  isArtistPodcast,
  activePodcastMeta,
  currentSong,
  isPlaying,
  fetchArtistSongs,
  startPlayingFromList,
  playSingleSong,
  handleContextMenu,
  setDraggedGlobalSong,
  formatTime,
  toggleLike,
  isLiked,
  t,
}) => {
  const [artistQuery, setArtistQuery] = useState('');
  const [remoteSearchSongs, setRemoteSearchSongs] = useState<any[]>([]);
  const [isRemoteSearching, setIsRemoteSearching] = useState(false);
  const [isAlbumsExpanded, setIsAlbumsExpanded] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isSavingAlbum, setIsSavingAlbum] = useState(false);
  const [isDownloadingAlbum, setIsDownloadingAlbum] = useState(false);
  const [savedAlbumId, setSavedAlbumId] = useState<string | null>(null);
  const [showAddAlbumMenu, setShowAddAlbumMenu] = useState(false);
  const [discographyTab, setDiscographyTab] = useState<'all' | 'albums' | 'singles'>('all');
  const addAlbumMenuRef = useRef<HTMLDivElement | null>(null);
  const albumsScrollRef = useRef<HTMLDivElement | null>(null);
  const searchSeqRef = useRef(0);

  useEffect(() => {
    setShowAddAlbumMenu(false);
    setIsSavingAlbum(false);
    setIsDownloadingAlbum(false);
  }, [selectedArtistAlbum?.id]);

  useEffect(() => {
    if (!showAddAlbumMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (addAlbumMenuRef.current && !addAlbumMenuRef.current.contains(e.target as Node)) {
        setShowAddAlbumMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showAddAlbumMenu]);

  const updateAlbumScrollState = () => {
    const el = albumsScrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  const scrollAlbums = (dir: 'left' | 'right') => {
    const el = albumsScrollRef.current;
    if (!el) return;
    const step = Math.max(360, el.clientWidth * 0.78);
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  // Reset in-artist search & album expansion whenever switching artist
  useEffect(() => {
    setArtistQuery('');
    setRemoteSearchSongs([]);
    setIsRemoteSearching(false);
    setIsAlbumsExpanded(false);
    setDiscographyTab('all');
    searchSeqRef.current++;
  }, [activeArtist]);

  // Debounced deep search for specific tracks by this artist (finds songs not in top 30)
  useEffect(() => {
    const trimmed = artistQuery.trim();
    if (!activeArtist || isArtistPodcast || trimmed.length < 2) {
      setRemoteSearchSongs([]);
      setIsRemoteSearching(false);
      return;
    }

    const seq = ++searchSeqRef.current;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsRemoteSearching(true);
      try {
        const found = await onSearchArtistTracks(activeArtist, trimmed);
        if (!cancelled && searchSeqRef.current === seq) {
          setRemoteSearchSongs(Array.isArray(found) ? found : []);
        }
      } catch {
        if (!cancelled && searchSeqRef.current === seq) {
          setRemoteSearchSongs([]);
        }
      } finally {
        if (!cancelled && searchSeqRef.current === seq) {
          setIsRemoteSearching(false);
        }
      }
    }, 380);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [artistQuery, activeArtist, isArtistPodcast, onSearchArtistTracks]);

  const trimmedQuery = artistQuery.trim().toLowerCase();

  // Songs to show in default artist view (instant local filter + merged remote matches)
  const displayedArtistSongs = useMemo(() => {
    if (!trimmedQuery) return artistSongs;
    const localMatches = artistSongs.filter((s) => {
      const title = (s.title || '').toLowerCase();
      const album = (s.album || '').toLowerCase();
      return title.includes(trimmedQuery) || album.includes(trimmedQuery);
    });
    if (remoteSearchSongs.length === 0) return localMatches;

    const seen = new Set(localMatches.map((s) => cleanBaseSongTitle(s.title || '')));
    const merged = [...localMatches];
    for (const rs of remoteSearchSongs) {
      const key = cleanBaseSongTitle(rs.title || '');
      if (key && !seen.has(key)) {
        seen.add(key);
        merged.push(rs);
      }
    }
    return merged;
  }, [artistSongs, remoteSearchSongs, trimmedQuery]);

  const hasFullAlbums = useMemo(
    () => artistAlbums.some((a) => a.isFullAlbum ?? ((a.trackCount || 0) >= 2 && !/\s*-\s*single$/i.test(a.name || ''))),
    [artistAlbums]
  );
  const hasSingles = useMemo(
    () => artistAlbums.some((a) => !(a.isFullAlbum ?? ((a.trackCount || 0) >= 2 && !/\s*-\s*single$/i.test(a.name || '')))),
    [artistAlbums]
  );

  // Albums filtered by search query & discography tab (All / Albums / Singles)
  const displayedAlbums = useMemo(() => {
    let list = artistAlbums;
    if (discographyTab === 'albums') {
      list = list.filter((a) => a.isFullAlbum ?? ((a.trackCount || 0) >= 2 && !/\s*-\s*single$/i.test(a.name || '')));
    } else if (discographyTab === 'singles') {
      list = list.filter((a) => !(a.isFullAlbum ?? ((a.trackCount || 0) >= 2 && !/\s*-\s*single$/i.test(a.name || ''))));
    }
    if (!trimmedQuery) return list;
    return list.filter((a) => (a.name || '').toLowerCase().includes(trimmedQuery));
  }, [artistAlbums, trimmedQuery, discographyTab]);

  // Keep left/right arrow visibility in sync with album list & window resize
  useEffect(() => {
    if (isAlbumsExpanded) return;
    if (albumsScrollRef.current) albumsScrollRef.current.scrollLeft = 0;
    const raf = requestAnimationFrame(updateAlbumScrollState);
    window.addEventListener('resize', updateAlbumScrollState);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateAlbumScrollState);
    };
  }, [displayedAlbums.length, discographyTab, isAlbumsExpanded, selectedArtistAlbum]);

  const albumTotalDurationLabel = useMemo(() => {
    const totalSec = selectedAlbumTracks.reduce((acc, tr) => acc + (Number(tr?.duration) || 0), 0);
    if (totalSec <= 0) return '';
    const totalMin = Math.round(totalSec / 60);
    if (totalMin < 60) return `${totalMin} min`;
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
  }, [selectedAlbumTracks]);

  // Songs inside currently opened album (also filterable via search box)
  const displayedAlbumTracks = useMemo(() => {
    if (!trimmedQuery) return selectedAlbumTracks;
    return selectedAlbumTracks.filter((s) => (s.title || '').toLowerCase().includes(trimmedQuery));
  }, [selectedAlbumTracks, trimmedQuery]);

  const handleOpenAlbumFromSong = (e: React.MouseEvent, song: any) => {
    e.stopPropagation();
    if (!song?.album && !song?.collectionId) return;
    const matched =
      artistAlbums.find(
        (a) =>
          (song.collectionId && a.id === String(song.collectionId)) ||
          (song.album && a.name.toLowerCase() === String(song.album).toLowerCase())
      ) ||
      (song.collectionId
        ? {
            id: String(song.collectionId),
            name: song.album || song.title,
            artist: song.artist || activeArtist || '',
            cover: getHighResImage(song.thumbnail) || song.thumbnail || '',
            year: song.releaseDate ? String(song.releaseDate).slice(0, 4) : '',
          }
        : null);
    if (matched) {
      setArtistQuery('');
      openArtistAlbum(matched);
    }
  };

  const playAllTarget = selectedArtistAlbum ? displayedAlbumTracks : displayedArtistSongs;

  const searchPlaceholderText = (t('artistSearchPlaceholder') || 'Search songs or albums by {artist}...').replace(
    '{artist}',
    activeArtist || ''
  );
  const searchingMoreText = (t('artistSearchingMore') || 'Searching more songs by {artist}...').replace(
    '{artist}',
    activeArtist || ''
  );

  const renderSongRow = (song: any, idx: number, showAlbumCol: boolean, listRef: any[]) => (
    <div
      key={`${song.id || song.title}-${idx}`}
      className={`song-row ${currentSong?.id && currentSong?.id === song.id ? 'active' : (currentSong?.title === song.title && currentSong?.artist === song.artist ? 'active' : '')}`}
      onClick={() => {
        if (selectedArtistAlbum) {
          startPlayingFromList(listRef, idx);
        } else {
          playSingleSong(song);
        }
      }}
      onContextMenu={(e) => handleContextMenu(e, song)}
      draggable={true}
      onDragStart={(e) => { setDraggedGlobalSong(song); applyDragGhost(e, song); }}
      onDragEnd={(e) => { setDraggedGlobalSong(null); (e.currentTarget as HTMLElement).classList.remove('dragging-origin'); }}
    >
      <div className="song-index">
        {currentSong?.title === song.title && currentSong?.artist === song.artist && isPlaying ? (
          <div className="playing-eq"><div /><div /><div /></div>
        ) : (
          <span>{idx + 1}</span>
        )}
        <div className="play-overlay"><Play size={12} fill="currentColor" /></div>
      </div>
      <div className="song-thumb-wrapper">
        <img src={(getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover))} alt={song.title} className="song-thumb" />
      </div>
      <div className="song-info">
        <div className="song-title">{song.title}</div>
        <div className="song-artist" onClick={(e) => e.stopPropagation()}>{song.artist}</div>
      </div>
      {showAlbumCol && !isArtistPodcast && (
        <div
          className={`song-album ${(song.collectionId || artistAlbums.some((a) => song.album && a.name.toLowerCase() === String(song.album).toLowerCase())) ? 'clickable' : ''}`}
          title={song.album || ''}
          onClick={(e) => handleOpenAlbumFromSong(e, song)}
        >
          {song.album || ''}
        </div>
      )}
      <div className="song-duration">{song.duration ? formatTime(song.duration) : ''}</div>
      <div className="song-actions">
        <button
          className={`action-btn dp-heart-btn ${isLiked(song.id) ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            const wasLiked = isLiked(song.id);
            pulseMotionClass(e.currentTarget, wasLiked ? 'dp-heart-unlike' : 'dp-heart-like', 400);
            toggleLike(song);
          }}
        >
          <Heart size={16} fill={isLiked(song.id) ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="main-scroll artist-page" style={{ position: 'relative' }}>
      {artistSongs.length > 0 && (
        <div className="artist-hero-mosaic">
          <div className="mosaic-grid">
            {Array.from({ length: 48 }, (_, i) => artistSongs[i % artistSongs.length]).map((song, i) => (
              <img key={i} src={(getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover))} alt="" />
            ))}
          </div>
          <div className="mosaic-overlay" />
        </div>
      )}
      <div className="artist-hero" style={{ position: 'relative', zIndex: 1 }}>
        <div className="artist-hero-info">
          <div className="artist-hero-identity">
            {!isArtistPodcast && artistOfficialInfo?.avatar && (
              <img
                src={artistOfficialInfo.avatar}
                alt={artistOfficialInfo.name || activeArtist || ''}
                className="artist-hero-avatar"
              />
            )}
            <div className="artist-hero-titles">
              <h1 className="artist-hero-name">{activeArtist}</h1>
              <p className="artist-hero-label">
                {isArtistPodcast
                  ? t('podcast')
                  : artistOfficialInfo?.subtitle
                    ? `${t('artistPage')} • ${artistOfficialInfo.subtitle}`
                    : t('artistPage')}
              </p>
            </div>
          </div>
          <div className="artist-hero-actions">
            <button
              className="btn-primary"
              onClick={() => {
                if (playAllTarget.length > 0) startPlayingFromList(playAllTarget, 0);
              }}
            >
              <Play size={20} fill="currentColor" /> {t('playAll')}
            </button>
            {onToggleFollowArtist && !selectedArtistAlbum && (
              <button
                type="button"
                className={`artist-follow-btn ${isArtistFollowed ? 'following' : ''}`}
                onClick={onToggleFollowArtist}
              >
                {isArtistFollowed ? (
                  <>
                    <UserCheck size={15} /> {t('artistFollowing') || 'Following'}
                  </>
                ) : (
                  <>
                    <UserPlus size={15} /> {t('artistFollow') || 'Follow'}
                  </>
                )}
              </button>
            )}
            {!selectedArtistAlbum && (
              <div className="artist-filters">
                <button
                  className={`filter-btn ${artistFilter === 'popular' ? 'active' : ''}`}
                  onClick={() => {
                    setArtistFilter('popular');
                    if (activeArtist) fetchArtistSongs(activeArtist, 'popular', isArtistPodcast, activePodcastMeta?.podcastId, activePodcastMeta?.feedUrl);
                  }}
                >
                  {t('filterPopular')}
                </button>
                <button
                  className={`filter-btn ${artistFilter === 'newest' ? 'active' : ''}`}
                  onClick={() => {
                    setArtistFilter('newest');
                    if (activeArtist) fetchArtistSongs(activeArtist, 'newest', isArtistPodcast, activePodcastMeta?.podcastId, activePodcastMeta?.feedUrl);
                  }}
                >
                  {t('filterNewest')}
                </button>
              </div>
            )}
            <div className="artist-search-box">
              <Search size={15} className="artist-search-icon" />
              <input
                type="text"
                value={artistQuery}
                onChange={(e) => setArtistQuery(e.target.value)}
                placeholder={searchPlaceholderText}
                className="artist-search-input"
              />
              {isRemoteSearching ? (
                <Loader2 size={14} className="spin-icon artist-search-clear" />
              ) : artistQuery ? (
                <button
                  type="button"
                  className="artist-search-clear-btn"
                  onClick={() => setArtistQuery('')}
                  aria-label="Clear"
                >
                  <X size={14} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="artist-content" style={{ position: 'relative', zIndex: 1 }}>
        {selectedArtistAlbum ? (
          <div className="artist-album-detail-view">
            <button
              type="button"
              className="artist-back-btn"
              onClick={() => {
                setArtistQuery('');
                closeArtistAlbum();
              }}
            >
              <ArrowLeft size={16} /> {t('artistBackToAll') || 'Back to all songs'}
            </button>

            <div className="artist-album-header">
              <img
                src={getHighResImage(selectedArtistAlbum.cover) || selectedArtistAlbum.cover}
                alt={selectedArtistAlbum.name}
                className="artist-album-header-cover"
              />
              <div className="artist-album-header-meta">
                <span className="artist-album-badge">
                  <Disc3 size={12} /> {t('artistAlbumLabel') || 'Album'}
                </span>
                <h2 className="artist-album-header-title">{selectedArtistAlbum.name}</h2>
                <div className="artist-album-header-sub">
                  <span>{selectedArtistAlbum.artist || activeArtist}</span>
                  {selectedArtistAlbum.year && <span>• {selectedArtistAlbum.year}</span>}
                  {(selectedAlbumTracks.length > 0 || selectedArtistAlbum.trackCount) && (
                    <span>
                      • {(t('artistAlbumTracksCount') || '{count} tracks').replace(
                        '{count}',
                        String(selectedAlbumTracks.length || selectedArtistAlbum.trackCount || 0)
                      )}
                    </span>
                  )}
                  {albumTotalDurationLabel && <span>• {albumTotalDurationLabel}</span>}
                </div>
              </div>
              <div className="artist-album-header-actions" ref={addAlbumMenuRef}>
                {onToggleSaveAlbum && (() => {
                  const albumIsSaved = Boolean(isAlbumSaved?.(selectedArtistAlbum.id));
                  return (
                    <button
                      type="button"
                      className={`artist-album-save-btn ${albumIsSaved ? 'saved' : ''}`}
                      onClick={() => onToggleSaveAlbum(selectedArtistAlbum, selectedAlbumTracks)}
                    >
                      {albumIsSaved ? (
                        <>
                          <Check size={15} /> {t('savedAlbumInLibrary') || 'Saved'}
                        </>
                      ) : (
                        <>
                          <Bookmark size={15} /> {t('saveAlbumToLibrary') || 'Save Album'}
                        </>
                      )}
                    </button>
                  );
                })()}
                {onSaveAlbumAsPlaylist && (
                  <button
                    type="button"
                    className={`artist-album-save-btn ${savedAlbumId === selectedArtistAlbum.id ? 'saved' : ''}`}
                    disabled={isAlbumTracksLoading || selectedAlbumTracks.length === 0 || isSavingAlbum}
                    onClick={async () => {
                      if (isSavingAlbum || selectedAlbumTracks.length === 0) return;
                      setIsSavingAlbum(true);
                      setShowAddAlbumMenu(false);
                      try {
                        const ok = await onSaveAlbumAsPlaylist(selectedArtistAlbum, selectedAlbumTracks);
                        if (ok) setSavedAlbumId(selectedArtistAlbum.id);
                      } finally {
                        setIsSavingAlbum(false);
                      }
                    }}
                  >
                    {isSavingAlbum ? (
                      <>
                        <Loader2 size={15} className="spin-icon" /> {t('savingAlbum') || 'Saving...'}
                      </>
                    ) : savedAlbumId === selectedArtistAlbum.id ? (
                      <>
                        <Check size={15} /> {t('saveAlbumAsPlaylist') || 'Save as Playlist'}
                      </>
                    ) : (
                      <>
                        <ListPlus size={16} /> {t('saveAlbumAsPlaylist') || 'Save as Playlist'}
                      </>
                    )}
                  </button>
                )}
                {onDownloadAlbum && (
                  <button
                    type="button"
                    className="artist-album-add-btn"
                    disabled={isAlbumTracksLoading || selectedAlbumTracks.length === 0 || isDownloadingAlbum}
                    title={isDownloadingAlbum ? (t('downloadingAlbum') || 'Downloading...') : (t('downloadAlbum') || 'Download Album')}
                    onClick={async () => {
                      if (isDownloadingAlbum || selectedAlbumTracks.length === 0) return;
                      setIsDownloadingAlbum(true);
                      try {
                        await onDownloadAlbum(selectedArtistAlbum, selectedAlbumTracks);
                      } finally {
                        setIsDownloadingAlbum(false);
                      }
                    }}
                  >
                    {isDownloadingAlbum ? <Loader2 size={15} className="spin-icon" /> : <Download size={16} />}
                  </button>
                )}
                {onAddAlbumToPlaylist && playlists.length > 0 && (
                  <div className="artist-album-add-menu-wrap">
                    <button
                      type="button"
                      className="artist-album-add-btn"
                      disabled={isAlbumTracksLoading || selectedAlbumTracks.length === 0 || isSavingAlbum}
                      title={t('addAlbumToPlaylist') || 'Add to Playlist'}
                      onClick={() => setShowAddAlbumMenu((prev) => !prev)}
                    >
                      <FolderPlus size={16} />
                    </button>
                    {showAddAlbumMenu && (
                      <div className="artist-album-playlist-popover">
                        <div className="artist-album-popover-title">
                          {t('addAlbumToPlaylist') || 'Add to Playlist'}
                        </div>
                        <div className="artist-album-popover-list">
                          {playlists.map((pl: any) => (
                            <button
                              key={pl.id}
                              type="button"
                              className="artist-album-popover-item"
                              onClick={async () => {
                                setShowAddAlbumMenu(false);
                                setIsSavingAlbum(true);
                                try {
                                  await onAddAlbumToPlaylist(pl.id, selectedArtistAlbum, selectedAlbumTracks);
                                } finally {
                                  setIsSavingAlbum(false);
                                }
                              }}
                            >
                              {pl.avatar ? (
                                <img src={pl.avatar} alt={pl.name} className="artist-album-popover-thumb" />
                              ) : (
                                <span className="artist-album-popover-thumb-fallback">
                                  <Music size={12} />
                                </span>
                              )}
                              <span className="artist-album-popover-name">{pl.name}</span>
                              <span className="artist-album-popover-count">{(pl.songs || []).length}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {isAlbumTracksLoading ? (
              <div className="dp-skeleton-track-list" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="dp-skeleton-track-row" style={{ animationDelay: `${i * 45}ms` }}>
                    <div className="dp-skeleton dp-skeleton-thumb" />
                    <div className="dp-skeleton-lines">
                      <div className="dp-skeleton dp-skeleton-line-lg" />
                      <div className="dp-skeleton dp-skeleton-line-sm" />
                    </div>
                    <div className="dp-skeleton dp-skeleton-dur" />
                  </div>
                ))}
              </div>
            ) : displayedAlbumTracks.length > 0 ? (
              <div className="song-list-container">
                {displayedAlbumTracks.map((song, idx) =>
                  renderSongRow(song, idx, false, displayedAlbumTracks)
                )}
              </div>
            ) : (
              <div className="empty-state">
                <Music size={40} />
                <p>{t('noResults')}</p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Albums & Singles Discography Section */}
            {!isArtistPodcast && artistAlbums.length > 0 && (
              <section className="artist-section artist-albums-section">
                <div className="artist-section-header">
                  <div className="artist-section-header-left">
                    <h2 className="artist-section-title">
                      <Disc3 size={18} /> {t('artistAlbums') || 'Albums & Singles'}
                    </h2>
                    {hasFullAlbums && hasSingles && (
                      <div className="artist-discography-tabs">
                        <button
                          type="button"
                          className={`artist-discography-tab ${discographyTab === 'all' ? 'active' : ''}`}
                          onClick={() => setDiscographyTab('all')}
                        >
                          {t('discographyAll') || 'All'}
                        </button>
                        <button
                          type="button"
                          className={`artist-discography-tab ${discographyTab === 'albums' ? 'active' : ''}`}
                          onClick={() => setDiscographyTab('albums')}
                        >
                          {t('discographyAlbums') || 'Albums'}
                        </button>
                        <button
                          type="button"
                          className={`artist-discography-tab ${discographyTab === 'singles' ? 'active' : ''}`}
                          onClick={() => setDiscographyTab('singles')}
                        >
                          {t('discographySingles') || 'Singles'}
                        </button>
                      </div>
                    )}
                  </div>
                  {displayedAlbums.length > 5 && (
                    <span
                      className="show-all"
                      onClick={() => setIsAlbumsExpanded((prev) => !prev)}
                    >
                      {isAlbumsExpanded ? t('showLess') : t('viewAll')}
                    </span>
                  )}
                </div>
                {isAlbumsExpanded ? (
                  <div className="artist-albums-expanded-grid">
                    {displayedAlbums.map((album) => (
                      <div
                        key={album.id}
                        className="artist-album-card artist-album-card-grid"
                        onClick={() => {
                          setArtistQuery('');
                          openArtistAlbum(album);
                        }}
                        title={album.name}
                      >
                        <div className="artist-album-cover-wrap">
                          <img
                            src={getCleanThumbnail(album.cover) || album.cover}
                            alt={album.name}
                            className="artist-album-cover"
                            loading="lazy"
                          />
                          <div className="artist-album-play-pill">
                            <Play size={16} fill="currentColor" />
                          </div>
                        </div>
                        <div className="artist-album-name">{album.name}</div>
                        <div className="artist-album-meta">
                          {album.year ? album.year : ''}
                          {album.year && album.trackCount ? ' • ' : ''}
                          {album.trackCount
                            ? (t('artistAlbumTracksCount') || '{count} tracks').replace(
                                '{count}',
                                String(album.trackCount)
                              )
                            : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="artist-albums-slider">
                    {canScrollLeft && (
                      <button
                        type="button"
                        className="artist-album-arrow artist-album-arrow-left"
                        onClick={() => scrollAlbums('left')}
                        aria-label="Scroll albums left"
                      >
                        <ChevronLeft size={18} />
                      </button>
                    )}
                    <div
                      className="artist-albums-grid"
                      ref={albumsScrollRef}
                      onScroll={updateAlbumScrollState}
                    >
                      {displayedAlbums.map((album) => (
                        <div
                          key={album.id}
                          className="artist-album-card"
                          onClick={() => {
                            setArtistQuery('');
                            openArtistAlbum(album);
                          }}
                          title={album.name}
                        >
                          <div className="artist-album-cover-wrap">
                            <img
                              src={getCleanThumbnail(album.cover) || album.cover}
                              alt={album.name}
                              className="artist-album-cover"
                              loading="lazy"
                            />
                            <div className="artist-album-play-pill">
                              <Play size={16} fill="currentColor" />
                            </div>
                          </div>
                          <div className="artist-album-name">{album.name}</div>
                          <div className="artist-album-meta">
                            {album.year ? album.year : ''}
                            {album.year && album.trackCount ? ' • ' : ''}
                            {album.trackCount
                              ? (t('artistAlbumTracksCount') || '{count} tracks').replace(
                                  '{count}',
                                  String(album.trackCount)
                                )
                              : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                    {canScrollRight && (
                      <button
                        type="button"
                        className="artist-album-arrow artist-album-arrow-right"
                        onClick={() => scrollAlbums('right')}
                        aria-label="Scroll albums right"
                      >
                        <ChevronRight size={18} />
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Songs Section */}
            {!isArtistPodcast && (displayedArtistSongs.length > 0 || isArtistLoading) && (
              <div className="artist-section-header">
                <h2 className="artist-section-title">{t('artistSongsHeader') || 'Popular Songs'}</h2>
                {isRemoteSearching && (
                  <span className="artist-searching-hint">
                    <Loader2 size={13} className="spin-icon" /> {searchingMoreText}
                  </span>
                )}
              </div>
            )}

            {isArtistLoading ? (
              <div className="dp-skeleton-artist-wrap" aria-busy="true">
                <div className="dp-skeleton-album-row">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="dp-skeleton-album-card" style={{ animationDelay: `${i * 55}ms` }}>
                      <div className="dp-skeleton dp-skeleton-album-cover" />
                      <div className="dp-skeleton dp-skeleton-line-lg" />
                      <div className="dp-skeleton dp-skeleton-line-sm" />
                    </div>
                  ))}
                </div>
                <div className="dp-skeleton-track-list">
                  {Array.from({ length: 7 }, (_, i) => (
                    <div key={i} className="dp-skeleton-track-row" style={{ animationDelay: `${i * 45}ms` }}>
                      <div className="dp-skeleton dp-skeleton-thumb" />
                      <div className="dp-skeleton-lines">
                        <div className="dp-skeleton dp-skeleton-line-lg" />
                        <div className="dp-skeleton dp-skeleton-line-sm" />
                      </div>
                      <div className="dp-skeleton dp-skeleton-dur" />
                    </div>
                  ))}
                </div>
              </div>
            ) : displayedArtistSongs.length > 0 ? (
              <div className="song-list-container">
                {displayedArtistSongs.map((song, idx) =>
                  renderSongRow(song, idx, true, displayedArtistSongs)
                )}
              </div>
            ) : !isArtistLoading && !isRemoteSearching ? (
              <div className="empty-state">
                {isArtistPodcast ? <Mic2 size={40} /> : <Music size={40} />}
                <p>{t('noResults')}</p>
              </div>
            ) : (
              <div className="loading-state">
                <Loader2 size={36} className="spin-icon" />
                <p>{searchingMoreText}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
