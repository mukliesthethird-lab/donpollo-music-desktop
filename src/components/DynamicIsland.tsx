import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Search,
  ExternalLink,
  Music,
  X,
  ListPlus,
  ListMusic,
  Library,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Plus,
  Loader2,
  GripVertical,
  MoreHorizontal,
  Mic2,
  CornerUpLeft,
  CheckCircle2,
} from 'lucide-react';
import {
  searchItunesTracks,
  fetchItunesArtistSongs,
  doesArtistMatch,
} from '../utils/audioRanking';
import { resolveAppFontFamily } from '../utils/fontConfig';
import { createTranslator, type Language } from '../translations';
import { XmasLogoSantaHat } from './XmasDecorations';
import './DynamicIsland.css';

interface IslandQueueItem {
  queueIndex: number;
  id?: string | null;
  title: string;
  artist: string;
  cover?: string;
  duration?: number;
  isCurrent?: boolean;
  isAutoplay?: boolean;
  isLiked?: boolean;
  isPodcast?: boolean;
  addedByName?: string;
  addedByAvatar?: string;
}

interface IslandPlaylistSong {
  index: number;
  id?: string | null;
  title: string;
  artist: string;
  cover?: string;
  duration?: number;
  isLiked?: boolean;
  isPodcast?: boolean;
}

interface IslandActionMenu {
  kind: 'queue' | 'playlist' | 'search';
  item: any;
  playlistId?: string;
  canEdit?: boolean;
  pos?: number;
  x?: number;
  y?: number;
  panelW?: number;
  panelH?: number;
}

interface IslandPlaylistItem {
  id: string;
  name: string;
  cover?: string;
  songCount: number;
  canEdit?: boolean;
  canDelete?: boolean;
  isLiked?: boolean;
  songs?: IslandPlaylistSong[];
}

interface IslandPayload {
  songId?: string | null;
  title?: string;
  artist?: string;
  cover?: string;
  isPlaying?: boolean;
  progress?: number;
  duration?: number;
  isLiked?: boolean;
  isShuffled?: boolean;
  loopMode?: 'off' | 'all' | 'one';
  volume?: number;
  isMuted?: boolean;
  theme?: string;
  accentColor?: string;
  isGuestParty?: boolean;
  fontFamily?: string;
  islandMode?: 'always' | 'auto-hide' | 'hide-when-paused';
  language?: 'id' | 'en' | 'ja' | 'ko';
  alertId?: number | null;
  alertText?: string | null;
  alertSub?: string | null;
  alertCover?: string | null;
  alertKicker?: string | null;
  alertDuration?: number | null;
  tourTrigger?: number | null;
  queue?: IslandQueueItem[];
  playlists?: IslandPlaylistItem[];
}

type IslandMode = 'compact' | 'peek' | 'expanded' | 'search' | 'artist' | 'queue' | 'playlists' | 'playlist-detail';

interface IslandNavEntry {
  mode: 'expanded' | 'search' | 'artist' | 'queue' | 'playlists' | 'playlist-detail';
  playlistId?: string | null;
  artistName?: string;
  artistAvatar?: string;
  artistFilter?: 'popular' | 'newest';
  searchIntent?: 'play' | 'queue';
}

interface IslandArtistResult {
  id: string;
  name: string;
  subtitle: string;
  avatar?: string;
  browseId?: string;
  verified?: boolean;
}

const APP_LOGO_URL = 'https://donpollobot.vercel.app/donpollo-icon.jpg';

const formatSec = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

const readInitialSettings = () => {
  try {
    const raw = localStorage.getItem('donpollo_settings');
    if (raw) return JSON.parse(raw);
  } catch { }
  return {};
};

const readInitialLanguage = (): Language => {
  try {
    const raw = localStorage.getItem('donpollo_language');
    if (raw === 'id' || raw === 'en' || raw === 'ja' || raw === 'ko') return raw;
  } catch { }
  return 'id';
};

const MarqueeText: React.FC<{
  text: string;
  className?: string;
  fontKey?: string;
  children?: React.ReactNode;
}> = ({
  text,
  className = '',
  fontKey = '',
  children,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const measure = () => {
      const wrap = wrapRef.current;
      const inner = textRef.current;
      if (!wrap || !inner) return;
      const overflow = Math.ceil(inner.scrollWidth - wrap.clientWidth);
      setShift(overflow > 2 ? overflow + 8 : 0);
    };

    const raf = requestAnimationFrame(measure);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && wrapRef.current) {
      ro = new ResizeObserver(measure);
      ro.observe(wrapRef.current);
    }
    const fontTimer = window.setTimeout(measure, 350);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fontTimer);
      ro?.disconnect();
    };
  }, [text, fontKey]);

  const dur = shift > 0 ? Math.max(7, Math.round(shift / 16) + 5) : 0;

  return (
    <div
      ref={wrapRef}
      className={`di-marquee ${shift > 0 ? 'is-overflow' : ''} ${className}`}
      title={shift > 0 ? text : undefined}
    >
      <span
        ref={textRef}
        className="di-marquee-track"
        style={
          shift > 0
            ? ({
              '--di-marquee-shift': `-${shift}px`,
              '--di-marquee-dur': `${dur}s`,
            } as React.CSSProperties)
            : undefined
        }
      >
        {children ?? text}
      </span>
    </div>
  );
};

export const DynamicIsland: React.FC = () => {
  const [payload, setPayload] = useState<IslandPayload>(() => {
    const s = readInitialSettings();
    return {
      title: 'Don Pollo Music',
      artist: '',
      isPlaying: false,
      progress: 0,
      duration: 0,
      theme: s?.theme || 'default',
      accentColor: s?.accentColor || undefined,
      fontFamily: s?.fontFamily || 'Inter',
      islandMode: s?.dynamicIslandMode || 'auto-hide',
      language: readInitialLanguage(),
    };
  });
  const [mode, setMode] = useState<IslandMode>('compact');
  const [isHovered, setIsHovered] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const tourStepRef = useRef<number | null>(null);
  tourStepRef.current = tourStep;
  const lastTourTriggerRef = useRef<number | null>(null);
  const ISLAND_TOUR_MODES: IslandMode[] = ['expanded', 'search', 'queue', 'playlists', 'compact'];

  // Quick-play search state
  const [query, setQuery] = useState('');
  const queryRef = useRef('');
  queryRef.current = query;
  const [results, setResults] = useState<any[]>([]);
  const [artistResults, setArtistResults] = useState<IslandArtistResult[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  // Minimalist artist view state
  const [activeArtistName, setActiveArtistName] = useState('');
  const [activeArtistAvatar, setActiveArtistAvatar] = useState('');
  const [artistFilter, setArtistFilter] = useState<'popular' | 'newest'>('popular');
  const [artistSearchQuery, setArtistSearchQuery] = useState('');
  const [artistSongs, setArtistSongs] = useState<any[]>([]);
  const [isArtistLoading, setIsArtistLoading] = useState(false);
  const artistSeqRef = useRef(0);
  const artistCacheRef = useRef<Map<string, any[]>>(new Map());

  // Browser-style Back / Forward navigation stack inside Dynamic Island
  const [navHistory, setNavHistory] = useState<IslandNavEntry[]>([{ mode: 'expanded' }]);
  const [navIdx, setNavIdx] = useState(0);
  const navHistoryRef = useRef<IslandNavEntry[]>([{ mode: 'expanded' }]);
  navHistoryRef.current = navHistory;
  const navIdxRef = useRef(0);
  navIdxRef.current = navIdx;

  // Queue & Playlist management state
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [confirmClearQueue, setConfirmClearQueue] = useState(false);
  const [searchIntent, setSearchIntent] = useState<'play' | 'queue'>('play');
  const [showPlaylistFilter, setShowPlaylistFilter] = useState(false);
  const [playlistFilter, setPlaylistFilter] = useState('');
  const [actionMenu, setActionMenu] = useState<IslandActionMenu | null>(null);

  // Pointer-based Queue reorder (works reliably in non-focusable transparent Electron windows)
  const [dragQueueIdx, setDragQueueIdx] = useState<number | null>(null);
  const [dropQueueIdx, setDropQueueIdx] = useState<number | null>(null);
  const dragQueueIdxRef = useRef<number | null>(null);
  dragQueueIdxRef.current = dragQueueIdx;
  const dropQueueIdxRef = useRef<number | null>(null);
  dropQueueIdxRef.current = dropQueueIdx;

  // Interactive scrub & volume tooltip state
  const [seekHoverPct, setSeekHoverPct] = useState<number | null>(null);
  const [seekDragPct, setSeekDragPct] = useState<number | null>(null);
  const [isVolHovering, setIsVolHovering] = useState(false);
  const [isVolDragging, setIsVolDragging] = useState(false);
  const isDraggingControlRef = useRef(false);
  isDraggingControlRef.current =
    seekDragPct !== null ||
    isVolDragging ||
    dragQueueIdx !== null ||
    showPlaylistFilter ||
    (mode === 'artist' && artistSearchQuery.length > 0) ||
    Boolean(actionMenu);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const artistSearchInputRef = useRef<HTMLInputElement | null>(null);
  const plFilterInputRef = useRef<HTMLInputElement | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const collapseTimerRef = useRef<number | null>(null);
  const unhoverTimerRef = useRef<number | null>(null);
  const lastSongIdRef = useRef<string | null | undefined>(undefined);
  const lastAlertIdRef = useRef<number | null>(null);
  const alertActiveUntilRef = useRef<number>(0);
  const searchSeqRef = useRef(0);
  const modeRef = useRef<IslandMode>('compact');
  modeRef.current = mode;
  const isPointerInsideRef = useRef(false);
  const goIslandBackRef = useRef<() => void>(() => { });
  const goIslandForwardRef = useRef<() => void>(() => { });
  const lastMouseNavAtRef = useRef(0);
  const actionMenuOpenRef = useRef(false);
  actionMenuOpenRef.current = Boolean(actionMenu);

  const api = (window as any).electronAPI;

  const setInteractive = (interactive: boolean, focus = false) => {
    api?.setDynamicIslandInteractive?.(interactive, focus);
  };

  const sendAction = (action: string, data?: any) => {
    api?.sendDynamicIslandAction?.({ action, data });
  };

  const triggerPeek = (ms = 2800) => {
    if (modeRef.current !== 'compact' && modeRef.current !== 'peek') return;
    setMode('peek');
    if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
    peekTimerRef.current = window.setTimeout(() => {
      if (modeRef.current === 'peek') setMode('compact');
    }, ms);
  };

  // Make page background fully transparent for floating island
  useEffect(() => {
    const prevHtml = document.documentElement.style.background;
    const prevBody = document.body.style.background;
    const prevOverflow = document.body.style.overflow;
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.background = prevHtml;
      document.body.style.background = prevBody;
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Listen for state updates from main app
  useEffect(() => {
    if (!api?.onDynamicIslandUpdate) return;
    const unsubUpdate = api.onDynamicIslandUpdate((next: IslandPayload) => {
      if (!next) return;
      setPayload((prev) => ({ ...prev, ...next }));

      let songChanged = false;
      if ('songId' in next) {
        songChanged = Boolean(
          next.songId &&
          lastSongIdRef.current !== undefined &&
          next.songId !== lastSongIdRef.current
        );
        lastSongIdRef.current = next.songId || null;
      }

      const newAlert = Boolean(next.alertId && next.alertId !== lastAlertIdRef.current);
      if (newAlert && next.alertId) {
        lastAlertIdRef.current = next.alertId;
      }

      const newTour = Boolean(next.tourTrigger && next.tourTrigger !== lastTourTriggerRef.current);
      if (newTour && next.tourTrigger) {
        lastTourTriggerRef.current = next.tourTrigger;
        if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
        if (collapseTimerRef.current) window.clearTimeout(collapseTimerRef.current);
        if (unhoverTimerRef.current) window.clearTimeout(unhoverTimerRef.current);
        setActionMenu(null);
        setQuery('');
        setResults([]);
        setArtistResults([]);
        setTourStep(0);
        setMode('expanded');
        setIsHovered(true);
        setInteractive(true, false);
        sendAction('request-full-sync');
        return;
      }

      if (tourStepRef.current !== null) return;

      if (newAlert) {
        const dur =
          next.alertDuration && Number.isFinite(next.alertDuration)
            ? Math.max(3000, next.alertDuration - 300)
            : next.alertKicker === 'Don Pollo Music'
              ? 6500
              : 5200;
        alertActiveUntilRef.current = Date.now() + dur;
        triggerPeek(dur);
      } else if (songChanged && Date.now() >= alertActiveUntilRef.current) {
        triggerPeek(3800);
      }
    });

    const unsubSearch = api.onDynamicIslandSearchMode?.(() => {
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
      if (collapseTimerRef.current) window.clearTimeout(collapseTimerRef.current);
      if (unhoverTimerRef.current) window.clearTimeout(unhoverTimerRef.current);
      if (modeRef.current === 'search') {
        setSearchIntent('play');
        setMode('compact');
        setIsHovered(false);
        isPointerInsideRef.current = false;
        setInteractive(false, false);
      } else {
        setQuery('');
        setResults([]);
        setSelectedIdx(0);
        setSearchIntent('play');
        setActionMenu(null);
        setNavHistory([{ mode: 'expanded' }, { mode: 'search', searchIntent: 'play' }]);
        setNavIdx(1);
        setMode('search');
        setInteractive(true, true);
        window.setTimeout(() => inputRef.current?.focus(), 60);
      }
    });

    // Request latest full state after React listener mounts (survives HMR & Suspense race)
    api.requestDynamicIslandSync?.();
    sendAction('request-full-sync');

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'donpollo_language' && e.newValue) {
        if (e.newValue === 'id' || e.newValue === 'en' || e.newValue === 'ja' || e.newValue === 'ko') {
          const langVal = e.newValue;
          setPayload((prev) => ({ ...prev, language: langVal }));
        }
        return;
      }
      if (e.key !== 'donpollo_settings' || !e.newValue) return;
      try {
        const s = JSON.parse(e.newValue);
        setPayload((prev) => ({
          ...prev,
          theme: s?.theme || 'default',
          accentColor: s?.accentColor || prev.accentColor,
          fontFamily: s?.fontFamily || prev.fontFamily,
          islandMode: s?.dynamicIslandMode || 'auto-hide',
        }));
      } catch { }
    };
    window.addEventListener('storage', onStorage);

    const onWindowBlur = () => {
      if (tourStepRef.current !== null) return;
      isPointerInsideRef.current = false;
      setSeekDragPct(null);
      setSeekHoverPct(null);
      setIsVolDragging(false);
      setIsVolHovering(false);
      setDragQueueIdx(null);
      setDropQueueIdx(null);
      setActionMenu(null);
      setShowPlaylistFilter(false);
      setPlaylistFilter('');
      setArtistSearchQuery('');
      if (modeRef.current === 'search') {
        setSearchIntent('play');
        setMode('compact');
        setIsHovered(false);
        setInteractive(false, false);
      } else if (modeRef.current === 'artist' || modeRef.current === 'playlist-detail') {
        setInteractive(false, false);
        schedulePanelCollapse();
      }
    };
    const onGlobalPointerUp = () => {
      setIsVolDragging(false);
      setSeekDragPct(null);
      setDragQueueIdx(null);
      setDropQueueIdx(null);
    };
    const triggerMouseNav = (dir: 'back' | 'forward') => {
      if (modeRef.current === 'compact' || modeRef.current === 'peek') return;
      const now = Date.now();
      if (now - lastMouseNavAtRef.current < 120) return;
      lastMouseNavAtRef.current = now;
      if (dir === 'back') {
        if (actionMenuOpenRef.current) {
          setActionMenu(null);
          return;
        }
        goIslandBackRef.current();
      } else {
        goIslandForwardRef.current();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 3 || e.button === 4) {
        e.preventDefault();
        e.stopPropagation();
        triggerMouseNav(e.button === 3 ? 'back' : 'forward');
      }
    };
    const onMouseUpAux = (e: MouseEvent) => {
      if (e.button === 3 || e.button === 4) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const unsubNav = api.onDynamicIslandNav?.((dir: 'back' | 'forward') => {
      triggerMouseNav(dir);
    });
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('pointerup', onGlobalPointerUp);
    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('mouseup', onMouseUpAux, true);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pointerup', onGlobalPointerUp);
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('mouseup', onMouseUpAux, true);
      unsubUpdate?.();
      unsubSearch?.();
      unsubNav?.();
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
      if (collapseTimerRef.current) window.clearTimeout(collapseTimerRef.current);
      if (unhoverTimerRef.current) window.clearTimeout(unhoverTimerRef.current);
    };
  }, []);

  // Debounced search matching the main app: official YTM artists + iTunes songs
  useEffect(() => {
    if (mode !== 'search') return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setArtistResults([]);
      setIsSearching(false);
      return;
    }
    const seq = ++searchSeqRef.current;
    // Keep artist lookup in 'en' only for Korean locale to avoid names like "Rihanna(리아나)"
    const activeLang = payload.language || readInitialLanguage();
    const hl = activeLang === 'ko' ? 'en' : activeLang;
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const artistsPromise = (async () => {
          try {
            if (api?.searchYtmArtists) {
              const list = await api.searchYtmArtists(trimmed, hl, 6);
              if (Array.isArray(list) && list.length > 0) return list;
            } else if (api?.searchYtmArtist) {
              const single = await api.searchYtmArtist(trimmed, hl);
              if (single && single.name) return [single];
            }
          } catch { }
          return [];
        })();

        const [tracks, officialArtists] = await Promise.all([
          searchItunesTracks(trimmed, 8, api?.fetchUrl),
          artistsPromise,
        ]);

        if (searchSeqRef.current !== seq) return;

        const safeTracks = Array.isArray(tracks) ? tracks : [];
        const combined: IslandArtistResult[] = [];
        const seenKeys = new Set<string>();
        const addArtist = (entry: {
          name: string;
          avatar?: string;
          subtitle?: string;
          browseId?: string;
          verified?: boolean;
        }) => {
          const cleanName = String(entry.name || '').trim();
          if (!cleanName || /^unknown(\s+artist)?$/i.test(cleanName)) return;
          const key = entry.browseId ? `id:${entry.browseId}` : `name:${cleanName.toLowerCase()}`;
          if (seenKeys.has(key)) return;
          seenKeys.add(key);
          combined.push({
            id: entry.browseId || key,
            name: cleanName,
            subtitle: String(entry.subtitle || ''),
            avatar: entry.avatar || '',
            browseId: entry.browseId,
            verified: Boolean(entry.verified),
          });
        };

        for (const a of officialArtists) {
          addArtist(a);
        }

        // Only fall back to song-result artists when no official/verified artist was returned
        if (combined.length === 0) {
          for (const s of safeTracks) {
            if (!s?.artist) continue;
            const parts = String(s.artist).split(/\s*,\s*/).filter(Boolean);
            for (const p of parts) {
              if (doesArtistMatch(p, trimmed) !== 'none') {
                addArtist({
                  name: p.trim(),
                  avatar: s.thumbnail || s.cover || '',
                  subtitle: 'Artist',
                });
              }
              if (combined.length >= 2) break;
            }
            if (combined.length >= 2) break;
          }
        }

        setResults(safeTracks);
        setArtistResults(combined);
        setSelectedIdx(0);
      } catch {
        if (searchSeqRef.current === seq) {
          setResults([]);
          setArtistResults([]);
        }
      } finally {
        if (searchSeqRef.current === seq) setIsSearching(false);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query, mode]);

  // Fetch minimalist artist tracks (Popular / Latest) with instant cache
  useEffect(() => {
    if (mode !== 'artist' || !activeArtistName) return;
    const cacheKey = `${activeArtistName.toLowerCase()}::${artistFilter}`;
    const cached = artistCacheRef.current.get(cacheKey);
    if (cached) {
      setArtistSongs(cached);
      setIsArtistLoading(false);
      if (!activeArtistAvatar && cached[0]?.thumbnail) {
        setActiveArtistAvatar(cached[0].thumbnail);
      }
      return;
    }
    const seq = ++artistSeqRef.current;
    setIsArtistLoading(true);
    fetchItunesArtistSongs(activeArtistName, artistFilter, 25, api?.fetchUrl)
      .then((songs) => {
        if (artistSeqRef.current !== seq) return;
        const list = Array.isArray(songs) ? songs : [];
        if (artistCacheRef.current.size >= 20) {
          const oldestKey = artistCacheRef.current.keys().next().value;
          if (oldestKey !== undefined) artistCacheRef.current.delete(oldestKey);
        }
        artistCacheRef.current.set(cacheKey, list);
        setArtistSongs(list);
        if (!activeArtistAvatar && list[0]?.thumbnail) {
          setActiveArtistAvatar(list[0].thumbnail);
        }
      })
      .catch(() => {
        if (artistSeqRef.current === seq) setArtistSongs([]);
      })
      .finally(() => {
        if (artistSeqRef.current === seq) setIsArtistLoading(false);
      });
  }, [mode, activeArtistName, artistFilter]);

  const applyNavEntry = (entry: IslandNavEntry) => {
    closeTrackMenu();
    setConfirmClearQueue(false);
    setShowPlaylistFilter(false);
    setPlaylistFilter('');
    if (entry.mode === 'artist') {
      setActiveArtistName(entry.artistName || '');
      setActiveArtistAvatar(entry.artistAvatar || '');
      setArtistFilter(entry.artistFilter || 'popular');
      setArtistSearchQuery('');
      setMode('artist');
      setInteractive(true, false);
    } else if (entry.mode === 'playlists' || entry.mode === 'queue') {
      if (!payload.playlists || payload.playlists.length === 0 || !payload.queue) {
        sendAction('request-full-sync');
      }
      setMode(entry.mode);
      setInteractive(true, false);
    } else if (entry.mode === 'playlist-detail') {
      setSelectedPlaylistId(entry.playlistId || null);
      setMode('playlist-detail');
      setInteractive(true, false);
    } else if (entry.mode === 'search') {
      setSearchIntent(entry.searchIntent || 'play');
      setMode('search');
      setInteractive(true, true);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setMode(entry.mode);
      setInteractive(true, false);
    }
  };

  const navigateIsland = (entry: IslandNavEntry) => {
    const cur = navHistoryRef.current[navIdxRef.current];
    const isSame =
      cur &&
      cur.mode === entry.mode &&
      (cur.playlistId || null) === (entry.playlistId || null) &&
      (cur.artistName || '') === (entry.artistName || '');
    if (isSame) {
      applyNavEntry(entry);
      return;
    }
    const nextHist = [...navHistoryRef.current.slice(0, navIdxRef.current + 1), entry].slice(-20);
    setNavHistory(nextHist);
    setNavIdx(nextHist.length - 1);
    applyNavEntry(entry);
  };

  const canGoBack = navIdx > 0;
  const canGoForward = navIdx < navHistory.length - 1;

  const goIslandBack = () => {
    if (navIdxRef.current <= 0) {
      setMode('expanded');
      setInteractive(true, false);
      return;
    }
    const nextIdx = navIdxRef.current - 1;
    setNavIdx(nextIdx);
    applyNavEntry(navHistoryRef.current[nextIdx]);
  };

  const goIslandForward = () => {
    if (navIdxRef.current >= navHistoryRef.current.length - 1) return;
    const nextIdx = navIdxRef.current + 1;
    setNavIdx(nextIdx);
    applyNavEntry(navHistoryRef.current[nextIdx]);
  };
  goIslandBackRef.current = goIslandBack;
  goIslandForwardRef.current = goIslandForward;

  const t = createTranslator(payload.language || readInitialLanguage());
  const tr = {
    nowPlaying: t('diNowPlaying'),
    noSongPlaying: t('diNoSongPlaying'),
    openSearchToPlay: t('diOpenSearchToPlay'),
    partyGuest: t('diPartyGuest'),
    by: t('diBy'),
    search: t('diSearch'),
    addToQueue: t('diAddToQueue'),
    typeSongOrArtist: t('diTypeSongOrArtist'),
    findSongToQueue: t('diFindSongToQueue'),
    partyGuestPlaceholder: t('diPartyGuestPlaceholder'),
    artists: t('diArtists'),
    songs: t('diSongs'),
    artistBadge: t('diArtistBadge'),
    seeAllSongs: t('diSeeAllSongs'),
    searching: t('diSearching'),
    noMatches: t('diNoMatches'),
    loadingTracks: t('diLoadingTracks'),
    noSongsFound: t('diNoSongsFound'),
    noMatchingTracks: t('diNoMatchingTracks'),
    popular: t('diPopular'),
    latest: t('diLatest'),
    searchInArtist: t('diSearchInArtist'),
    openArtistInApp: t('diOpenArtistInApp'),
    queue: t('diQueue'),
    queueEmpty: t('diQueueEmpty'),
    trackSingular: t('diTrackSingular'),
    trackPlural: t('diTrackPlural'),
    clear: t('diClear'),
    confirm: t('diConfirm'),
    auto: t('diAuto'),
    dragToReorder: t('diDragToReorder'),
    addSongToQueue: t('diAddSongToQueue'),
    removeFromQueue: t('diRemoveFromQueue'),
    playlists: t('diPlaylists'),
    noPlaylistsYet: t('diNoPlaylistsYet'),
    filterTracks: t('diFilterTracks'),
    playlistEmpty: t('diPlaylistEmpty'),
    openInApp: t('diOpenInApp'),
    shufflePlay: t('diShufflePlay'),
    playAll: t('diPlayAll'),
    filterSongs: t('diFilterSongs'),
    moveToPlayNext: t('diMoveToPlayNext'),
    playNext: t('diPlayNext'),
    repeatOneMore: t('diRepeatOneMore'),
    goToArtist: t('diGoToArtist'),
    like: t('diLike'),
    unlike: t('diUnlike'),
    moreOptions: t('diMoreOptions'),
    back: t('diBack'),
    forward: t('diForward'),
    close: t('diClose'),
    clearSearch: t('diClearSearch'),
    mute: t('diMute'),
    shuffle: t('diShuffle'),
    loop: t('diLoop'),
    openApp: t('diOpenApp'),
    quickSearch: t('diQuickSearch'),
  };

  const renderNavButtons = () => (
    <div className="di-nav-pair">
      <button
        className="di-mini-btn"
        disabled={!canGoBack}
        onClick={goIslandBack}
        title={tr.back}
      >
        <ChevronLeft size={15} />
      </button>
      <button
        className="di-mini-btn"
        disabled={!canGoForward}
        onClick={goIslandForward}
        title={tr.forward}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );

  const openArtistView = (artistName: string, avatar = '') => {
    const clean = String(artistName || '').split(/\s*,\s*/)[0]?.trim() || String(artistName || '').trim();
    if (!clean) return;
    navigateIsland({ mode: 'artist', artistName: clean, artistAvatar: avatar, artistFilter: 'popular' });
  };

  const closeSearch = () => {
    setActionMenu(null);
    if (searchIntent === 'queue') {
      setSearchIntent('play');
      navigateIsland({ mode: 'queue' });
      return;
    }
    setMode('compact');
    setInteractive(false, false);
  };

  const openSearchMode = (intent: 'play' | 'queue' = 'play', resetQuery = true) => {
    if (resetQuery) {
      setQuery('');
      setResults([]);
      setArtistResults([]);
      setSelectedIdx(0);
    }
    navigateIsland({ mode: 'search', searchIntent: intent });
  };

  const openTrackMenu = (menu: IslandActionMenu, e?: React.MouseEvent<HTMLElement>) => {
    let x = 240;
    let y = 64;
    let panelW = 456;
    let panelH = 344;
    if (e) {
      const target = e.currentTarget as HTMLElement;
      const panel = target.closest('.di-search') as HTMLElement | null;
      if (panel) {
        const pr = panel.getBoundingClientRect();
        panelW = pr.width || 456;
        panelH = pr.height || 344;
        if (e.type === 'contextmenu') {
          x = e.clientX - pr.left;
          y = e.clientY - pr.top;
        } else {
          const br = target.getBoundingClientRect();
          x = br.right - pr.left - 168;
          y = br.bottom - pr.top + 4;
        }
      }
    }
    setActionMenu({ ...menu, x, y, panelW, panelH });
  };

  const closeTrackMenu = () => {
    setActionMenu(null);
  };

  const handleQueueGripPointerDown = (e: React.PointerEvent<HTMLButtonElement>, fromIdx: number) => {
    if (locked) return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragQueueIdx(fromIdx);
    setDropQueueIdx(fromIdx);
  };

  const handleQueueGripPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragQueueIdxRef.current === null) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const row = el?.closest('[data-queue-idx]') as HTMLElement | null;
    if (!row) return;
    const targetIdx = Number(row.dataset.queueIdx);
    const isCurrent = row.dataset.isCurrent === 'true';
    if (!isCurrent && Number.isInteger(targetIdx)) {
      setDropQueueIdx(targetIdx);
    }
  };

  const handleQueueGripPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const from = dragQueueIdxRef.current;
    const to = dropQueueIdxRef.current;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch { }
    setDragQueueIdx(null);
    setDropQueueIdx(null);
    if (from !== null && to !== null && from !== to) {
      sendAction('move-queue-item', { from, to });
    }
  };

  const pickTrack = (song: any, queueOnly: boolean) => {
    if (!song) return;
    sendAction(queueOnly ? 'quick-queue' : 'quick-play', song);
    if (searchIntent === 'queue' && queueOnly) {
      return;
    }
    closeSearch();
  };

  const schedulePanelCollapse = (ms = 1350) => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    if (unhoverTimerRef.current) {
      window.clearTimeout(unhoverTimerRef.current);
      unhoverTimerRef.current = null;
    }
    collapseTimerRef.current = window.setTimeout(() => {
      if (isDraggingControlRef.current || isPointerInsideRef.current) return;
      if (
        modeRef.current === 'expanded' ||
        modeRef.current === 'search' ||
        modeRef.current === 'queue' ||
        modeRef.current === 'playlists' ||
        modeRef.current === 'playlist-detail' ||
        modeRef.current === 'artist'
      ) {
        setActionMenu(null);
        setSearchIntent('play');
        setInteractive(false, false);
        setMode('compact');
        unhoverTimerRef.current = window.setTimeout(() => {
          if (!isDraggingControlRef.current && !isPointerInsideRef.current && modeRef.current === 'compact') {
            setIsHovered(false);
          }
        }, 700);
      }
    }, ms);
  };

  const scheduleSearchIdleHide = (ms = 4000) => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    if (unhoverTimerRef.current) {
      window.clearTimeout(unhoverTimerRef.current);
      unhoverTimerRef.current = null;
    }
    collapseTimerRef.current = window.setTimeout(() => {
      if (isDraggingControlRef.current || isPointerInsideRef.current) return;
      if (modeRef.current === 'search') {
        setActionMenu(null);
        setSearchIntent('play');
        setInteractive(false, false);
        setMode('compact');
        unhoverTimerRef.current = window.setTimeout(() => {
          if (!isDraggingControlRef.current && !isPointerInsideRef.current && modeRef.current === 'compact') {
            setIsHovered(false);
          }
        }, 700);
      }
    }, ms);
  };

  const handleMouseEnter = () => {
    isPointerInsideRef.current = true;
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    if (unhoverTimerRef.current) {
      window.clearTimeout(unhoverTimerRef.current);
      unhoverTimerRef.current = null;
    }
    setIsHovered(true);
    setInteractive(true, false);
  };

  const endIslandTour = () => {
    setTourStep(null);
    setActionMenu(null);
    setSearchIntent('play');
    setMode('compact');
    setIsHovered(false);
    isPointerInsideRef.current = false;
    setInteractive(false, false);
  };

  const goTourStep = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= ISLAND_TOUR_MODES.length) {
      endIslandTour();
      return;
    }
    const targetMode = ISLAND_TOUR_MODES[nextIdx];
    setActionMenu(null);
    setSearchIntent('play');
    setTourStep(nextIdx);
    setMode(targetMode);
    setIsHovered(true);
    setInteractive(true, false);
    if (targetMode === 'queue' || targetMode === 'playlists') {
      if (!payload.playlists || payload.playlists.length === 0 || !payload.queue) {
        sendAction('request-full-sync');
      }
    }
  };

  const handleMouseLeave = () => {
    isPointerInsideRef.current = false;
    if (tourStepRef.current !== null) return;
    if (isDraggingControlRef.current) return;

    const hasSearchQuery =
      modeRef.current === 'search' &&
      queryRef.current.trim().length > 0;

    if (modeRef.current !== 'search') {
      setInteractive(false, false);
    }
    setConfirmClearQueue(false);
    setSeekHoverPct(null);
    setIsVolHovering(false);

    if (unhoverTimerRef.current) {
      window.clearTimeout(unhoverTimerRef.current);
      unhoverTimerRef.current = null;
    }
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }

    if (hasSearchQuery) {
      // Keep Search alive briefly after leaving with text, then auto-hide after 4s idle
      scheduleSearchIdleHide(4000);
      return;
    }

    const inPanel =
      modeRef.current === 'expanded' ||
      modeRef.current === 'search' ||
      modeRef.current === 'queue' ||
      modeRef.current === 'playlists' ||
      modeRef.current === 'playlist-detail' ||
      modeRef.current === 'artist';

    if (inPanel) {
      // Generous grace window so a small cursor whiff doesn't close your panel
      schedulePanelCollapse(1350);
    } else {
      // Forgiving delay before tucking back up into the top edge
      unhoverTimerRef.current = window.setTimeout(() => {
        if (!isDraggingControlRef.current && !isPointerInsideRef.current) {
          setIsHovered(false);
        }
      }, 1050);
    }
  };

  const handleIslandClick = () => {
    if (mode === 'compact' || mode === 'peek') {
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
      setMode('expanded');
      setInteractive(true, false);
    }
  };

  const getBarPct = (el: HTMLElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
  };

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (payload.isGuestParty || !payload.duration) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pct = getBarPct(e.currentTarget, e.clientX);
    setSeekDragPct(pct);
    setSeekHoverPct(pct);
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (payload.isGuestParty || !payload.duration) return;
    const pct = getBarPct(e.currentTarget, e.clientX);
    setSeekHoverPct(pct);
    if (seekDragPct !== null) {
      setSeekDragPct(pct);
    }
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (seekDragPct === null || !payload.duration) return;
    const pct = getBarPct(e.currentTarget, e.clientX);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch { }
    setSeekDragPct(null);
    sendAction('seek', (pct / 100) * payload.duration);
  };

  const handleSeekPointerCancel = () => {
    setSeekDragPct(null);
    setSeekHoverPct(null);
  };

  const theme = ['minimalist', 'vibrant', 'xmas'].includes(payload.theme || '')
    ? payload.theme!
    : 'default';
  const progressPct =
    payload.duration && payload.duration > 0
      ? Math.min(100, Math.max(0, ((payload.progress || 0) / payload.duration) * 100))
      : 0;
  const displayProgressPct = seekDragPct !== null ? seekDragPct : progressPct;
  const displayProgressSec =
    seekDragPct !== null && payload.duration
      ? (seekDragPct / 100) * payload.duration
      : (payload.progress || 0);
  const activeSeekTooltipPct = seekDragPct !== null ? seekDragPct : seekHoverPct;
  const locked = Boolean(payload.isGuestParty);
  const activePl = selectedPlaylistId ? (payload.playlists || []).find((p) => p.id === selectedPlaylistId) || null : null;
  const filteredPlSongs = activePl?.songs
    ? (playlistFilter.trim()
      ? activePl.songs.filter((s) =>
        `${s.title} ${s.artist}`.toLowerCase().includes(playlistFilter.trim().toLowerCase())
      )
      : activePl.songs)
    : [];
  const filteredArtistSongs = artistSearchQuery.trim()
    ? artistSongs.filter((s) =>
      `${s.title} ${s.artist}`.toLowerCase().includes(artistSearchQuery.trim().toLowerCase())
    )
    : artistSongs;
  const firstEditableQueuePos = (payload.queue || []).findIndex((q) => !q.isCurrent);
  const hasCurrentInQueue = (payload.queue || []).some((q) => q.isCurrent);
  const getSongRefPayload = (menu: IslandActionMenu) => {
    if (menu.kind === 'queue') {
      return { source: 'queue', index: menu.item.queueIndex, song: menu.item };
    }
    if (menu.kind === 'playlist') {
      return { source: 'playlist', playlistId: menu.playlistId, index: menu.item.index, song: menu.item };
    }
    return { source: 'search', song: menu.item };
  };
  const renderActionMenu = () => {
    if (!actionMenu) return null;
    const song = actionMenu.item;
    const refData = getSongRefPayload(actionMenu);
    const hasArtist = Boolean(song?.artist && !/^unknown(\s+artist)?$/i.test(String(song.artist).trim()));
    const menuW = 168;
    const estH = actionMenu.kind === 'queue' ? 140 : 108;
    const panelW = actionMenu.panelW || 456;
    const panelH = actionMenu.panelH || 344;
    const left = Math.max(8, Math.min(actionMenu.x ?? panelW - menuW - 10, panelW - menuW - 8));
    const top = Math.max(8, Math.min(actionMenu.y ?? 56, panelH - estH - 8));
    const showRemoveQueue = actionMenu.kind === 'queue' && !locked && !song.isCurrent;
    return (
      <div
        className="di-ctx-backdrop"
        onClick={(e) => { e.stopPropagation(); closeTrackMenu(); }}
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); closeTrackMenu(); }}
      >
        <div
          className="di-ctx-menu"
          style={{ left, top, width: menuW }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="di-action-list">
            {actionMenu.kind === 'queue' && !locked && !song.isCurrent && firstEditableQueuePos >= 0 && (actionMenu.pos ?? 0) > firstEditableQueuePos && (
              <button
                className="di-action-item"
                onClick={() => {
                  sendAction('play-next-queue-item', song.queueIndex);
                  closeTrackMenu();
                }}
              >
                <CornerUpLeft size={12.5} /> <span>{tr.moveToPlayNext}</span>
              </button>
            )}
            {actionMenu.kind !== 'queue' && !locked && (
              <button
                className="di-action-item"
                onClick={() => {
                  sendAction('play-next-song', refData);
                  closeTrackMenu();
                }}
              >
                <Play size={12.5} /> <span>{tr.playNext}</span>
              </button>
            )}
            {actionMenu.kind === 'queue' ? (
              <button
                className="di-action-item"
                onClick={() => {
                  sendAction('repeat-queue-item', song.queueIndex);
                  closeTrackMenu();
                }}
              >
                <Repeat1 size={12.5} /> <span>{tr.repeatOneMore}</span>
              </button>
            ) : (
              <button
                className="di-action-item"
                onClick={() => {
                  sendAction('quick-queue', refData);
                  closeTrackMenu();
                }}
              >
                <ListPlus size={12.5} /> <span>{tr.addToQueue}</span>
              </button>
            )}
            {hasArtist && (
              <button
                className="di-action-item"
                onClick={() => {
                  closeTrackMenu();
                  if (song?.isPodcast) {
                    sendAction('open-artist-in-app', { ...refData, artist: song.artist });
                  } else {
                    openArtistView(song.artist, song.cover || song.thumbnail || '');
                  }
                }}
              >
                <Mic2 size={12.5} /> <span>{tr.goToArtist}</span>
              </button>
            )}
            {showRemoveQueue && (
              <>
                <div className="di-ctx-divider" />
                <button
                  className="di-action-item is-danger"
                  onClick={() => {
                    sendAction('remove-queue-item', {
                      index: song.queueIndex,
                      id: song.id || null,
                      title: song.title || '',
                      artist: song.artist || '',
                    });
                    closeTrackMenu();
                  }}
                >
                  <Trash2 size={12.5} /> <span>{tr.removeFromQueue}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };
  const effVol = payload.isMuted ? 0 : (typeof payload.volume === 'number' ? payload.volume : 1);
  const volPct = Math.round(Math.max(0, Math.min(1, effVol)) * 100);
  const showVolTooltip = isVolHovering || isVolDragging;

  const islandStyle: React.CSSProperties = {
    fontFamily: resolveAppFontFamily(payload.fontFamily),
    ...(theme === 'default' && payload.accentColor
      ? ({ '--di-accent': payload.accentColor } as React.CSSProperties)
      : {}),
  };

  const isSearchEmpty = mode === 'search' && query.trim().length < 2 && !isSearching && results.length === 0 && artistResults.length === 0;
  const islandMode = payload.islandMode || 'auto-hide';
  const isTourActive = tourStep !== null;
  const shouldTuck =
    !isTourActive &&
    mode === 'compact' &&
    !isHovered &&
    (islandMode === 'auto-hide' || (islandMode === 'hide-when-paused' && !payload.isPlaying));

  const tourCopy = [
    { title: t('diTourStep1Title'), desc: t('diTourStep1Desc') },
    { title: t('diTourStep2Title'), desc: t('diTourStep2Desc') },
    { title: t('diTourStep3Title'), desc: t('diTourStep3Desc') },
    { title: t('diTourStep4Title'), desc: t('diTourStep4Desc') },
    { title: t('diTourStep5Title'), desc: t('diTourStep5Desc') },
  ];

  return (
    <div className="di-stage">
      {shouldTuck && (
        <div
          className="di-tuck-hotspot"
          onMouseEnter={handleMouseEnter}
          aria-hidden="true"
        />
      )}
      <div className={`di-island-wrap ${shouldTuck ? 'is-tucked' : ''}`}>
        {theme === 'xmas' && (
          <div className="di-santa-hat" aria-hidden="true">
            <XmasLogoSantaHat />
          </div>
        )}
        <div
          className={`di-island mode-${mode} theme-${theme} ${isHovered ? 'is-hovered' : ''} ${isSearchEmpty ? 'is-search-empty' : ''} ${isTourActive ? 'is-tour-active' : ''}`}
          style={islandStyle}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleIslandClick}
        >
          {mode === 'compact' && (
            <div className="di-compact">
              {payload.cover ? (
                <img
                  src={payload.cover}
                  alt=""
                  className={`di-compact-art ${payload.isPlaying ? 'is-spinning' : ''}`}
                />
              ) : (
                <img
                  src={APP_LOGO_URL}
                  alt="Don Pollo"
                  className="di-compact-art"
                />
              )}
              <MarqueeText
                text={`${payload.title || 'Don Pollo Music'}${payload.artist ? ` ${tr.by} ${payload.artist}` : ''}`}
                className="di-compact-title"
                fontKey={payload.fontFamily}
              >
                {payload.title || 'Don Pollo Music'}
                {payload.artist && <span className="di-compact-artist"> {tr.by} {payload.artist}</span>}
              </MarqueeText>
              <div className={`di-wave ${payload.isPlaying ? 'is-playing' : ''}`}>
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {mode === 'peek' && (() => {
            const isWelcomePeek = payload.alertKicker === 'Don Pollo Music';
            const peekKicker = payload.alertId ? (payload.alertKicker || '') : tr.nowPlaying;
            return (
              <div className={`di-peek ${isWelcomePeek ? 'is-welcome' : ''}`}>
                {(payload.alertCover || payload.cover) ? (
                  <img
                    src={payload.alertCover || payload.cover}
                    alt=""
                    className={`di-peek-art ${isWelcomePeek ? 'is-round' : ''}`}
                  />
                ) : (
                  <img
                    src={APP_LOGO_URL}
                    alt="Don Pollo"
                    className={`di-peek-art ${isWelcomePeek ? 'is-round' : ''}`}
                  />
                )}
                <div className="di-peek-meta">
                  {peekKicker && <span className="di-peek-kicker">{peekKicker}</span>}
                  <MarqueeText
                    text={payload.alertText || payload.title || 'Don Pollo Music'}
                    className="di-peek-title"
                    fontKey={payload.fontFamily}
                  />
                  <span className="di-peek-sub">{payload.alertSub || payload.artist || ''}</span>
                </div>
                {isWelcomePeek ? (
                  <div className="di-wink-face" aria-hidden="true">
                    <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
                      <circle className="di-wink-eye-right" cx="18.2" cy="11.2" r="2.1" fill="currentColor" />
                      <g className="di-wink-eye-left-group">
                        <circle cx="9.8" cy="11.2" r="2.1" fill="currentColor" />
                      </g>
                      <path
                        className="di-wink-lid"
                        d="M7.3 11.4 Q9.8 8.9 12.3 11.4"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                      <path
                        d="M9.6 16.4 Q14 20.4 18.4 16.4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                ) : (
                  <div className={`di-wave ${payload.isPlaying ? 'is-playing' : ''}`}>
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                )}
              </div>
            );
          })()}

          {mode === 'expanded' && (
            <div className="di-expanded" onClick={(e) => e.stopPropagation()}>
              <div className="di-exp-top">
                {payload.cover ? (
                  <img src={payload.cover} alt="" className="di-exp-art" />
                ) : (
                  <img src={APP_LOGO_URL} alt="Don Pollo" className="di-exp-art" />
                )}
                <div className="di-exp-info">
                  <MarqueeText
                    text={payload.title || tr.noSongPlaying}
                    className="di-exp-title"
                    fontKey={payload.fontFamily}
                  />
                  <MarqueeText
                    text={payload.artist || tr.openSearchToPlay}
                    className="di-exp-artist"
                    fontKey={payload.fontFamily}
                  />
                </div>
                <div className="di-exp-top-actions">
                  <button
                    className={`di-icon-btn ${payload.isLiked ? 'is-liked' : ''}`}
                    disabled={!payload.songId}
                    onClick={() => sendAction('like')}
                    title={tr.like}
                  >
                    <Heart size={15} fill={payload.isLiked ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    className="di-icon-btn"
                    onClick={() => navigateIsland({ mode: 'queue' })}
                    title={tr.queue}
                  >
                    <ListMusic size={15} />
                  </button>
                  <button
                    className="di-icon-btn"
                    onClick={() => navigateIsland({ mode: 'playlists' })}
                    title={tr.playlists}
                  >
                    <Library size={14} />
                  </button>
                  <button
                    className="di-icon-btn"
                    onClick={() => openSearchMode('play')}
                    title={tr.quickSearch}
                  >
                    <Search size={15} />
                  </button>
                  <button
                    className="di-icon-btn"
                    onClick={() => sendAction('open-app')}
                    title={tr.openApp}
                  >
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>

              <div className="di-progress-wrap">
                <span className={seekDragPct !== null ? 'is-scrubbing' : ''}>{formatSec(displayProgressSec)}</span>
                <div
                  className={`di-progress-hit ${locked || !payload.duration ? 'is-locked' : ''} ${seekDragPct !== null ? 'is-dragging' : ''}`}
                  onPointerDown={handleSeekPointerDown}
                  onPointerMove={handleSeekPointerMove}
                  onPointerUp={handleSeekPointerUp}
                  onPointerCancel={handleSeekPointerCancel}
                  onPointerLeave={() => {
                    if (seekDragPct === null) setSeekHoverPct(null);
                  }}
                >
                  {activeSeekTooltipPct !== null && !locked && Boolean(payload.duration) && (
                    <div
                      className={`di-floating-tooltip ${seekDragPct !== null ? 'is-active' : ''}`}
                      style={{ left: `${Math.max(5, Math.min(95, activeSeekTooltipPct))}%` }}
                    >
                      {formatSec((activeSeekTooltipPct / 100) * (payload.duration || 0))}
                    </div>
                  )}
                  <div className={`di-progress-bar ${locked ? 'is-locked' : ''}`}>
                    {seekHoverPct !== null && seekDragPct === null && !locked && Boolean(payload.duration) && (
                      <div className="di-progress-hover" style={{ width: `${seekHoverPct}%` }} />
                    )}
                    <div className="di-progress-fill" style={{ width: `${displayProgressPct}%` }} />
                  </div>
                </div>
                <span>{formatSec(payload.duration || 0)}</span>
              </div>

              <div className="di-controls">
                <button
                  className={`di-icon-btn ${payload.isShuffled ? 'is-accent' : ''}`}
                  disabled={locked}
                  onClick={() => sendAction('shuffle')}
                  title={tr.shuffle}
                >
                  <Shuffle size={13} />
                </button>
                <button className="di-icon-btn" disabled={locked} onClick={() => sendAction('prev')}>
                  <SkipBack size={15} fill="currentColor" />
                </button>
                <button className="di-play-btn" disabled={locked || !payload.songId} onClick={() => sendAction('play')}>
                  {payload.isPlaying ? (
                    <Pause size={14} fill="currentColor" />
                  ) : (
                    <Play size={14} fill="currentColor" style={{ marginLeft: '1.5px' }} />
                  )}
                </button>
                <button className="di-icon-btn" disabled={locked} onClick={() => sendAction('next')}>
                  <SkipForward size={15} fill="currentColor" />
                </button>
                <button
                  className={`di-icon-btn ${payload.loopMode && payload.loopMode !== 'off' ? 'is-accent' : ''}`}
                  disabled={locked}
                  onClick={() => sendAction('loop')}
                  title={tr.loop}
                >
                  {payload.loopMode === 'one' ? <Repeat1 size={13} /> : <Repeat size={13} />}
                </button>
              </div>

              <div className="di-volume-row">
                <button className="di-icon-btn" style={{ width: 22, height: 22 }} onClick={() => sendAction('mute')} title={tr.mute}>
                  {effVol === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
                <div
                  className={`di-volume-wrap ${isVolDragging ? 'is-dragging' : ''}`}
                  onPointerEnter={() => setIsVolHovering(true)}
                  onPointerLeave={() => {
                    setIsVolHovering(false);
                    if (!isVolDragging) setIsVolDragging(false);
                  }}
                >
                  {showVolTooltip && (
                    <div
                      className={`di-floating-tooltip di-vol-tooltip ${isVolDragging ? 'is-active' : ''}`}
                      style={{ left: `calc(${volPct}% + ${5.5 - (volPct / 100) * 11}px)` }}
                    >
                      {volPct === 0 ? tr.mute : `${volPct}%`}
                    </div>
                  )}
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={effVol}
                    onPointerDown={() => setIsVolDragging(true)}
                    onPointerUp={() => setIsVolDragging(false)}
                    onPointerCancel={() => setIsVolDragging(false)}
                    onBlur={() => setIsVolDragging(false)}
                    onChange={(e) => sendAction('volume', parseFloat(e.target.value))}
                    className="di-volume-slider"
                    style={{ '--di-vol-pct': `${volPct}%` } as React.CSSProperties}
                    aria-label="Volume"
                  />
                </div>
                {locked && <span className="di-guest-tag">{tr.partyGuest}</span>}
              </div>
            </div>
          )}

          {mode === 'search' && (
            <div className={`di-search di-spotlight ${isSearchEmpty ? 'is-empty' : ''}`} onClick={(e) => e.stopPropagation()}>
              <div className="di-panel-header di-spotlight-header is-centered">
                <div className="di-header-slot-left">{renderNavButtons()}</div>
                <span className="di-panel-title">
                  {searchIntent === 'queue' ? tr.addToQueue : tr.search}
                </span>
                <div className="di-header-slot-right">
                  <button className="di-mini-btn di-header-pill-btn" onClick={closeSearch} title={tr.close}>
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="di-spotlight-bar">
                {isSearching ? (
                  <Loader2 size={16} color="var(--di-accent)" style={{ animation: 'diSpin 0.8s linear infinite', flexShrink: 0 }} />
                ) : (
                  <Search size={16} color="var(--di-accent)" style={{ flexShrink: 0, opacity: 0.9 }} />
                )}
                <input
                  ref={inputRef}
                  className="di-spotlight-input"
                  spellCheck={false}
                  placeholder={
                    locked
                      ? tr.partyGuestPlaceholder
                      : searchIntent === 'queue'
                        ? tr.findSongToQueue
                        : tr.typeSongOrArtist
                  }
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (!isPointerInsideRef.current && modeRef.current === 'search') {
                      scheduleSearchIdleHide(4000);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      if (actionMenuOpenRef.current) {
                        closeTrackMenu();
                        return;
                      }
                      closeSearch();
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      if (!isPointerInsideRef.current && modeRef.current === 'search') {
                        scheduleSearchIdleHide(4000);
                      }
                      setSelectedIdx((i) => (results.length > 0 ? (i + 1) % results.length : 0));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      if (!isPointerInsideRef.current && modeRef.current === 'search') {
                        scheduleSearchIdleHide(4000);
                      }
                      setSelectedIdx((i) => (results.length > 0 ? (i - 1 + results.length) % results.length : 0));
                    } else if (e.key === 'Enter' && results[selectedIdx]) {
                      e.preventDefault();
                      pickTrack(results[selectedIdx], searchIntent === 'queue' || e.shiftKey);
                    } else if (!isPointerInsideRef.current && modeRef.current === 'search') {
                      scheduleSearchIdleHide(4000);
                    }
                  }}
                />
                {query && (
                  <button
                    className="di-mini-btn"
                    style={{ width: 20, height: 20 }}
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    title={tr.clearSearch}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {!isSearchEmpty && (
                <div className="di-search-results">
                  {results.length > 0 || artistResults.length > 0 ? (
                    <>
                      {artistResults.length === 1 && (
                        <div
                          className="di-top-artist-card"
                          onClick={() => openArtistView(artistResults[0].name, artistResults[0].avatar || '')}
                        >
                          {artistResults[0].avatar ? (
                            <img
                              src={artistResults[0].avatar}
                              alt=""
                              className="di-top-artist-avatar"
                              onError={(e) => {
                                const fallback = results.find((t) => t?.artist && doesArtistMatch(t.artist, artistResults[0].name) !== 'none')?.thumbnail;
                                if (fallback && e.currentTarget.src !== fallback) {
                                  e.currentTarget.src = fallback;
                                } else {
                                  e.currentTarget.style.display = 'none';
                                }
                              }}
                            />
                          ) : (
                            <div className="di-artist-avatar-fallback" style={{ width: 40, height: 40 }}><Mic2 size={16} /></div>
                          )}
                          <div className="di-search-meta">
                            <div className="di-top-artist-name-row">
                              <span className="di-top-artist-name">{artistResults[0].name}</span>
                              {artistResults[0].verified && (
                                <CheckCircle2 size={13} className="di-verified-badge" aria-label="Verified Artist" />
                              )}
                              <span className="di-artist-pill">{tr.artistBadge}</span>
                            </div>
                            <div className="di-search-artist">
                              {artistResults[0].subtitle || tr.seeAllSongs}
                            </div>
                          </div>
                          <ChevronRight size={15} color="var(--di-sub)" />
                        </div>
                      )}

                      {artistResults.length > 1 && (
                        <div className="di-artists-section">
                          <div className="di-artists-header">
                            <div className="di-artists-header-left">
                              <span className="di-section-label" style={{ padding: 0 }}>{tr.artists}</span>
                              <span className="di-artists-count">{artistResults.length}</span>
                            </div>
                          </div>
                          <div
                            className="di-artists-strip"
                            onWheel={(e) => {
                              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                                e.stopPropagation();
                                e.currentTarget.scrollBy({ left: e.deltaY * 1.3, behavior: 'smooth' });
                              }
                            }}
                          >
                            {artistResults.map((artist) => (
                              <div
                                key={artist.id}
                                className="di-artist-chip"
                                title={artist.subtitle ? `${artist.name} • ${artist.subtitle}` : artist.name}
                                onClick={() => openArtistView(artist.name, artist.avatar || '')}
                              >
                                {artist.avatar ? (
                                  <img
                                  src={artist.avatar}
                                  alt=""
                                  className="di-artist-avatar"
                                  style={{ width: 32, height: 32 }}
                                  onError={(e) => {
                                    const fallback = results.find((t) => t?.artist && doesArtistMatch(t.artist, artist.name) !== 'none')?.thumbnail;
                                    if (fallback && e.currentTarget.src !== fallback) {
                                      e.currentTarget.src = fallback;
                                    } else {
                                      e.currentTarget.style.display = 'none';
                                    }
                                  }}
                                />
                                ) : (
                                  <div className="di-artist-avatar-fallback" style={{ width: 32, height: 32 }}><Mic2 size={14} /></div>
                                )}
                                <div className="di-search-meta">
                                  <div className="di-top-artist-name-row">
                                    <span className="di-search-title">{artist.name}</span>
                                    {artist.verified && <CheckCircle2 size={11} className="di-verified-badge" />}
                                  </div>
                                  <div className="di-search-artist">{artist.subtitle || tr.artistBadge}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {results.length > 0 && (
                        <>
                          {artistResults.length > 0 && <div className="di-section-label" style={{ marginTop: 4 }}>{tr.songs}</div>}
                          {results.map((song, idx) => (
                            <div
                              key={`${song.id || song.title}-${idx}`}
                              className={`di-search-row ${idx === selectedIdx ? 'is-selected' : ''}`}
                              onMouseEnter={() => setSelectedIdx(idx)}
                              onClick={() => pickTrack(song, searchIntent === 'queue')}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                openTrackMenu({ kind: 'search', item: song }, e);
                              }}
                            >
                              <img src={song.thumbnail || song.cover} alt="" className="di-search-art" />
                              <div className="di-search-meta">
                                <div className="di-search-title">{song.title}</div>
                                <div className="di-search-artist">{song.artist}</div>
                              </div>
                              <div className="di-row-actions" onClick={(e) => e.stopPropagation()}>
                                <button
                                  className="di-mini-btn"
                                  title={`${tr.addToQueue} (Shift+Enter)`}
                                  onClick={() => pickTrack(song, true)}
                                >
                                  <ListPlus size={13} />
                                </button>
                                <button
                                  className="di-mini-btn"
                                  title={tr.moreOptions}
                                  onClick={(e) => openTrackMenu({ kind: 'search', item: song }, e)}
                                >
                                  <MoreHorizontal size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </>
                      )}
                    </>
                  ) : (
                    <div className="di-search-empty">
                      <Loader2 size={18} color="var(--di-accent)" style={{ animation: 'diSpin 0.8s linear infinite', display: isSearching ? 'block' : 'none' }} />
                      <span>{isSearching ? tr.searching : tr.noMatches}</span>
                    </div>
                  )}
                </div>
              )}

              {renderActionMenu()}
            </div>
          )}

          {mode === 'artist' && (
            <div className="di-search" onClick={(e) => e.stopPropagation()}>
              <div className="di-panel-header">
                {renderNavButtons()}
                {activeArtistAvatar ? (
                  <img src={activeArtistAvatar} alt="" className="di-artist-avatar" style={{ width: 26, height: 26 }} />
                ) : (
                  <div className="di-artist-avatar-fallback" style={{ width: 26, height: 26 }}><Mic2 size={12} /></div>
                )}
                <div className="di-artist-head-info">
                  <span className="di-panel-title">{activeArtistName}</span>
                </div>
                <button
                  className="di-mini-btn"
                  title={tr.openArtistInApp}
                  onClick={() => sendAction('open-artist-in-app', { artist: activeArtistName })}
                >
                  <ExternalLink size={12} />
                </button>
              </div>

              <div className="di-artist-toolbar">
                <div className="di-inline-form" style={{ flex: 1 }}>
                  <Search size={12} color="var(--di-sub)" />
                  <input
                    ref={artistSearchInputRef}
                    className="di-inline-input"
                    placeholder={`${tr.searchInArtist} ${activeArtistName}...`}
                    value={artistSearchQuery}
                    onFocus={() => setInteractive(true, true)}
                    onChange={(e) => setArtistSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        if (actionMenuOpenRef.current) {
                          closeTrackMenu();
                          return;
                        }
                        setArtistSearchQuery('');
                        setInteractive(true, false);
                        if (!isPointerInsideRef.current) schedulePanelCollapse(1350);
                      }
                    }}
                  />
                  {artistSearchQuery && (
                    <button
                      className="di-mini-btn"
                      style={{ width: 18, height: 18 }}
                      onClick={() => {
                        setArtistSearchQuery('');
                        if (!isPointerInsideRef.current) schedulePanelCollapse(1350);
                      }}
                      title={tr.clear}
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
                <div className="di-segmented">
                  <button
                    className={`di-seg-btn ${artistFilter === 'popular' ? 'is-active' : ''}`}
                    onClick={() => setArtistFilter('popular')}
                  >
                    {tr.popular}
                  </button>
                  <button
                    className={`di-seg-btn ${artistFilter === 'newest' ? 'is-active' : ''}`}
                    onClick={() => setArtistFilter('newest')}
                  >
                    {tr.latest}
                  </button>
                </div>
              </div>

              <div className="di-search-results">
                {isArtistLoading ? (
                  <div className="di-search-empty">
                    <Loader2 size={20} color="var(--di-accent)" style={{ animation: 'diSpin 0.8s linear infinite' }} />
                    <span>{tr.loadingTracks}</span>
                  </div>
                ) : filteredArtistSongs.length > 0 ? (
                  filteredArtistSongs.map((song, idx) => (
                    <div
                      key={`${song.title}-${idx}`}
                      className="di-search-row"
                      onClick={() => {
                        if (!locked) sendAction('quick-play', song);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        openTrackMenu({ kind: 'search', item: song }, e);
                      }}
                      style={{ cursor: locked ? 'default' : 'pointer' }}
                    >
                      {song.thumbnail ? (
                        <img src={song.thumbnail} alt="" className="di-search-art" />
                      ) : (
                        <div className="di-search-art-fallback"><Music size={14} /></div>
                      )}
                      <div className="di-search-meta">
                        <div className="di-search-title">{song.title}</div>
                        <div className="di-search-artist">
                          {artistFilter === 'newest' && song.releaseDate
                            ? `${String(song.releaseDate).slice(0, 4)} · ${song.artist}`
                            : song.artist}
                        </div>
                      </div>
                      {song.duration ? <span className="di-row-dur">{formatSec(song.duration)}</span> : null}
                      <div className="di-row-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="di-mini-btn"
                          title={tr.addToQueue}
                          onClick={() => sendAction('quick-queue', song)}
                        >
                          <ListPlus size={13} />
                        </button>
                        <button
                          className="di-mini-btn"
                          title={tr.moreOptions}
                          onClick={(e) => openTrackMenu({ kind: 'search', item: song }, e)}
                        >
                          <MoreHorizontal size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="di-search-empty">
                    <Music size={22} opacity={0.45} />
                    <span>{artistSearchQuery.trim() ? tr.noMatchingTracks : tr.noSongsFound}</span>
                  </div>
                )}
              </div>
              {renderActionMenu()}
            </div>
          )}

          {mode === 'queue' && (
            <div className="di-search" onClick={(e) => e.stopPropagation()}>
              <div className="di-panel-header is-centered">
                <div className="di-header-slot-left">{renderNavButtons()}</div>
                <span className="di-panel-title">{tr.queue}</span>
                <div className="di-header-slot-right">
                  <button
                    className="di-mini-btn di-header-pill-btn"
                    title={tr.addSongToQueue}
                    onClick={() => openSearchMode('queue')}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <div className="di-search-results">
                {payload.queue && payload.queue.length > 0 ? (
                  payload.queue.map((item, pos) => {
                    const isDraggingRow = dragQueueIdx === item.queueIndex;
                    const isDropTarget = dropQueueIdx === item.queueIndex && dragQueueIdx !== null && dragQueueIdx !== item.queueIndex;
                    return (
                      <div
                        key={`${item.id || item.title}-${item.queueIndex}`}
                        data-queue-idx={item.queueIndex}
                        data-is-current={item.isCurrent ? 'true' : 'false'}
                        className={`di-search-row ${item.isCurrent ? 'is-current' : ''} ${isDraggingRow ? 'is-dragging-row' : ''} ${isDropTarget ? 'is-drop-target' : ''}`}
                        onClick={() => {
                          if (!locked && dragQueueIdx === null) sendAction('play-queue-index', item.queueIndex);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          openTrackMenu({ kind: 'queue', item, pos }, e);
                        }}
                        style={{ cursor: locked ? 'default' : 'pointer' }}
                      >
                        {!locked && !item.isCurrent && (
                          <button
                            className="di-grip"
                            title={tr.dragToReorder}
                            onClick={(e) => e.stopPropagation()}
                            onPointerDown={(e) => handleQueueGripPointerDown(e, item.queueIndex)}
                            onPointerMove={handleQueueGripPointerMove}
                            onPointerUp={handleQueueGripPointerUp}
                            onPointerCancel={handleQueueGripPointerUp}
                          >
                            <GripVertical size={13} />
                          </button>
                        )}
                        {item.cover ? (
                          <img src={item.cover} alt="" className="di-search-art" />
                        ) : (
                          <div className="di-search-art-fallback"><Music size={14} /></div>
                        )}
                        <div className="di-search-meta">
                          <div className="di-search-title di-title-row">
                            <span className="di-title-text">{item.title}</span>
                            {item.isAutoplay && <span className="di-badge-mini">{tr.auto}</span>}
                          </div>
                          <div className="di-search-artist">{item.artist}</div>
                        </div>
                        {item.duration ? <span className="di-row-dur">{formatSec(item.duration)}</span> : null}
                        {item.addedByAvatar && !item.isAutoplay && (
                          <img
                            src={item.addedByAvatar}
                            alt={item.addedByName || ''}
                            className="di-queue-added-by"
                            title={`${t('addedByUser')} ${item.addedByName || 'Host'}`}
                          />
                        )}
                        {item.isCurrent ? (
                          <div className="di-row-actions" onClick={(e) => e.stopPropagation()}>
                            <div className={`di-wave ${payload.isPlaying ? 'is-playing' : ''}`} style={{ marginRight: 2 }}>
                              <span /><span /><span /><span />
                            </div>
                            <button
                              className={`di-mini-btn ${item.isLiked ? 'is-liked' : ''}`}
                              title={item.isLiked ? tr.unlike : tr.like}
                              onClick={() => sendAction('toggle-like-song', { source: 'queue', index: item.queueIndex, song: item })}
                            >
                              <Heart size={12} fill={item.isLiked ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              className="di-mini-btn"
                              title={tr.moreOptions}
                              onClick={(e) => openTrackMenu({ kind: 'queue', item, pos }, e)}
                            >
                              <MoreHorizontal size={13} />
                            </button>
                          </div>
                        ) : (
                          <div className="di-row-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              className={`di-mini-btn ${item.isLiked ? 'is-liked' : ''}`}
                              title={item.isLiked ? tr.unlike : tr.like}
                              onClick={() => sendAction('toggle-like-song', { source: 'queue', index: item.queueIndex, song: item })}
                            >
                              <Heart size={12} fill={item.isLiked ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              className="di-mini-btn"
                              title={tr.moreOptions}
                              onClick={(e) => openTrackMenu({ kind: 'queue', item, pos }, e)}
                            >
                              <MoreHorizontal size={13} />
                            </button>
                            {!locked && (
                              <button
                                className="di-mini-btn is-danger"
                                title={tr.removeFromQueue}
                                onClick={() => sendAction('remove-queue-item', {
                                  index: item.queueIndex,
                                  id: item.id || null,
                                  title: item.title || '',
                                  artist: item.artist || '',
                                })}
                              >
                                <X size={13} />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="di-search-empty">
                    <ListMusic size={22} opacity={0.45} />
                    <span>{tr.queueEmpty}</span>
                  </div>
                )}
              </div>
              <div className="di-queue-footer">
                <div />
                <span className="di-queue-footer-count">
                  {(payload.queue?.length || 0)} {(payload.queue?.length || 0) === 1 ? tr.trackSingular : tr.trackPlural}
                </span>
                <div className="di-queue-footer-right">
                  {!locked && (payload.queue?.length || 0) > (hasCurrentInQueue ? 1 : 0) && (
                    <button
                      className={`di-chip-btn ${confirmClearQueue ? 'is-danger' : ''}`}
                      onClick={() => {
                        if (confirmClearQueue) {
                          sendAction('clear-queue');
                          setConfirmClearQueue(false);
                        } else {
                          setConfirmClearQueue(true);
                        }
                      }}
                    >
                      <Trash2 size={11} /> {confirmClearQueue ? tr.confirm : tr.clear}
                    </button>
                  )}
                </div>
              </div>
              {renderActionMenu()}
            </div>
          )}

          {mode === 'playlists' && (
            <div className="di-search di-vinyl-view" onClick={(e) => e.stopPropagation()}>
              <div className="di-panel-header is-centered">
                <div className="di-header-slot-left">{renderNavButtons()}</div>
                <span className="di-panel-title">{tr.playlists}</span>
                <div className="di-header-slot-right">
                  <span className="di-panel-count">{payload.playlists?.length || 0}</span>
                </div>
              </div>

              {payload.playlists && payload.playlists.length > 0 ? (
                <>
                  <div
                    className="di-vinyl-shelf"
                    onWheel={(e) => {
                      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                        e.stopPropagation();
                        e.currentTarget.scrollBy({ left: e.deltaY * 1.4, behavior: 'smooth' });
                      }
                    }}
                  >
                    {payload.playlists.map((pl) => (
                      <div
                        key={pl.id}
                        className="di-vinyl-card"
                        onClick={() => navigateIsland({ mode: 'playlist-detail', playlistId: pl.id })}
                      >
                        <div className="di-vinyl-stage">
                          <div className={`di-vinyl-disc ${pl.isLiked ? 'is-liked' : ''}`}>
                            <div className="di-vinyl-label">
                              {pl.cover && !pl.isLiked ? (
                                <img src={pl.cover} alt="" />
                              ) : null}
                              <span className="di-vinyl-hole" />
                            </div>
                          </div>
                          <div className={`di-vinyl-sleeve ${pl.isLiked ? 'is-liked' : ''}`}>
                            {pl.isLiked ? (
                              <Heart size={26} fill="currentColor" />
                            ) : pl.cover ? (
                              <img src={pl.cover} alt={pl.name} />
                            ) : (
                              <ListMusic size={24} opacity={0.7} />
                            )}
                            {!locked && pl.songCount > 0 && (
                              <button
                                className="di-vinyl-play-fab"
                                title={tr.playAll}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  sendAction('play-playlist', pl.id);
                                  setMode('expanded');
                                }}
                              >
                                <Play size={12} fill="currentColor" style={{ marginLeft: 1 }} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="di-vinyl-caption">
                          <span className="di-vinyl-name">{pl.name}</span>
                          <span className="di-vinyl-count">{pl.songCount} {pl.songCount === 1 ? tr.trackSingular : tr.trackPlural}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="di-search-empty">
                  <Library size={22} opacity={0.45} />
                  <span>{tr.noPlaylistsYet}</span>
                </div>
              )}
            </div>
          )}

          {mode === 'playlist-detail' && activePl && (
            <div className="di-search" onClick={(e) => e.stopPropagation()}>
              <div className="di-panel-header">
                {renderNavButtons()}
                <span className="di-panel-title" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activePl.name}</span>
                <div className="di-header-actions">
                  <button
                    className={`di-mini-btn ${showPlaylistFilter ? 'is-accent' : ''}`}
                    title={tr.filterSongs}
                    onClick={() => {
                      const next = !showPlaylistFilter;
                      setShowPlaylistFilter(next);
                      if (!next) {
                        setPlaylistFilter('');
                        if (!isPointerInsideRef.current) schedulePanelCollapse(1350);
                      }
                      setInteractive(true, next);
                      if (next) window.setTimeout(() => plFilterInputRef.current?.focus(), 40);
                    }}
                  >
                    <Search size={12} />
                  </button>
                  <button
                    className="di-mini-btn"
                    disabled={locked || activePl.songCount === 0}
                    title={tr.shufflePlay}
                    onClick={() => { sendAction('shuffle-play-playlist', activePl.id); setMode('expanded'); }}
                  >
                    <Shuffle size={12} />
                  </button>
                  <button
                    className="di-mini-btn"
                    disabled={locked || activePl.songCount === 0}
                    title={tr.playAll}
                    onClick={() => { sendAction('play-playlist', activePl.id); setMode('expanded'); }}
                  >
                    <Play size={12} fill="currentColor" />
                  </button>
                  <button
                    className="di-mini-btn"
                    title={tr.openInApp}
                    onClick={() => sendAction('open-playlist-in-app', activePl.id)}
                  >
                    <ExternalLink size={12} />
                  </button>
                </div>
              </div>

              {showPlaylistFilter && (
                <div className="di-inline-form">
                  <Search size={12} color="var(--di-sub)" />
                  <input
                    ref={plFilterInputRef}
                    className="di-inline-input"
                    placeholder={tr.filterTracks}
                    value={playlistFilter}
                    onFocus={() => setInteractive(true, true)}
                    onChange={(e) => setPlaylistFilter(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        if (actionMenuOpenRef.current) {
                          closeTrackMenu();
                          return;
                        }
                        setShowPlaylistFilter(false);
                        setPlaylistFilter('');
                        setInteractive(true, false);
                        if (!isPointerInsideRef.current) schedulePanelCollapse(1350);
                      }
                    }}
                  />
                  {playlistFilter && (
                    <button className="di-mini-btn" onClick={() => setPlaylistFilter('')} title={tr.clear}>
                      <X size={12} />
                    </button>
                  )}
                </div>
              )}

              <div className="di-search-results">
                {filteredPlSongs.length > 0 ? (
                  filteredPlSongs.map((song) => (
                    <div
                      key={`${song.id || song.title}-${song.index}`}
                      className="di-search-row"
                      onClick={() => {
                        if (!locked) sendAction('play-playlist-track', { playlistId: activePl.id, index: song.index });
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        openTrackMenu({ kind: 'playlist', item: song, playlistId: activePl.id }, e);
                      }}
                      style={{ cursor: locked ? 'default' : 'pointer' }}
                    >
                      {song.cover ? (
                        <img src={song.cover} alt="" className="di-search-art" />
                      ) : (
                        <div className="di-search-art-fallback"><Music size={14} /></div>
                      )}
                      <div className="di-search-meta">
                        <div className="di-search-title">{song.title}</div>
                        <div className="di-search-artist">{song.artist}</div>
                      </div>
                      {song.duration ? <span className="di-row-dur">{formatSec(song.duration)}</span> : null}
                      <div className="di-row-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          className={`di-mini-btn ${song.isLiked ? 'is-liked' : ''}`}
                          title={song.isLiked ? tr.unlike : tr.like}
                          onClick={() => sendAction('toggle-like-song', { source: 'playlist', playlistId: activePl.id, index: song.index, song })}
                        >
                          <Heart size={12} fill={song.isLiked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          className="di-mini-btn"
                          title={tr.moreOptions}
                          onClick={(e) => openTrackMenu({ kind: 'playlist', item: song, playlistId: activePl.id }, e)}
                        >
                          <MoreHorizontal size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="di-search-empty">
                    <Music size={22} opacity={0.45} />
                    <span>{playlistFilter.trim() ? tr.noMatchingTracks : tr.playlistEmpty}</span>
                  </div>
                )}
              </div>
              {renderActionMenu()}
            </div>
          )}
        </div>
      </div>

      {isTourActive && tourStep !== null && tourCopy[tourStep] && (
        <div
          className={`di-tour-card theme-${theme}`}
          style={islandStyle}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="di-tour-card-head">
            <span className="di-tour-card-title">{tourCopy[tourStep].title}</span>
            <span className="di-tour-card-step">{tourStep + 1} / {tourCopy.length}</span>
          </div>
          <p className="di-tour-card-desc">{tourCopy[tourStep].desc}</p>
          <div className="di-tour-card-foot">
            <button type="button" className="di-tour-skip" onClick={endIslandTour}>
              {t('diTourSkip')}
            </button>
            <div className="di-tour-dots" aria-hidden="true">
              {tourCopy.map((_, idx) => (
                <span key={idx} className={`di-tour-dot ${idx === tourStep ? 'is-active' : idx < tourStep ? 'is-done' : ''}`} />
              ))}
            </div>
            <div className="di-tour-nav">
              {tourStep > 0 && (
                <button type="button" className="di-tour-btn" onClick={() => goTourStep(tourStep - 1)}>
                  {t('diTourPrev')}
                </button>
              )}
              <button
                type="button"
                className="di-tour-btn is-primary"
                onClick={() => (tourStep === tourCopy.length - 1 ? endIslandTour() : goTourStep(tourStep + 1))}
              >
                {tourStep === tourCopy.length - 1 ? t('diTourDone') : t('diTourNext')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
