import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Home, Library, Plus, Mic2, Disc3, Settings, Play, Pause, SkipBack, SkipForward, Repeat, Repeat1, Shuffle, ListMusic, UserCircle, ChevronRight, Search, AlertCircle, Maximize2, X, ChevronLeft, Music, Trash2, Heart, LogOut, Check, FolderPlus, Download, DownloadCloud, WifiOff, CheckCircle2, Paintbrush, Map as MapIcon, FileText, Film, Keyboard, MessageSquare, Snowflake } from 'lucide-react';
import './index.css';
import './themes.css';
import { createTranslator } from './translations';
import type { Language } from './translations';

const API_BASE_URL = 'http://179.41.4.182:7097';
const SoundMap = React.lazy(() => import('./components/SoundMap').then(m => ({ default: m.SoundMap })));
const CommandPalette = React.lazy(() => import('./components/CommandPalette').then(m => ({ default: m.CommandPalette })));
const PartyChatOverlay = React.lazy(() => import('./components/PartyChatOverlay').then(m => ({ default: m.PartyChatOverlay })));
const WrappedStoryModal = React.lazy(() => import('./components/WrappedStoryModal').then(m => ({ default: m.WrappedStoryModal })));
const FullscreenPlayer = React.lazy(() => import('./components/FullscreenPlayer').then(m => ({ default: m.FullscreenPlayer })));
import { LoginScreen } from './components/LoginScreen';
import { BottomPlayerBar } from './components/BottomPlayerBar';
import { RightSidebar } from './components/RightSidebar';
import { AppModals } from './components/AppModals';
import { WhatsNewModal } from './components/WhatsNewModal';
import { FeatureTourCard } from './components/FeatureTourCard';
import { CURRENT_APP_VERSION } from './data/changelog';
import { FriendActivityPanel } from './components/FriendActivityPanel';
import { XmasDecorations, XmasLogoSantaHat, XmasMainCornerOrnaments, XmasPanelSnowTrim, XmasSidebarTree } from './components/XmasDecorations';
const LibraryPage = React.lazy(() => import('./pages/LibraryPage').then(m => ({ default: m.LibraryPage })));
const DownloadsPage = React.lazy(() => import('./pages/DownloadsPage').then(m => ({ default: m.DownloadsPage })));
const ArtistPage = React.lazy(() => import('./pages/ArtistPage').then(m => ({ default: m.ArtistPage })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const PlaylistPage = React.lazy(() => import('./pages/PlaylistPage').then(m => ({ default: m.PlaylistPage })));
import { HomePage } from './pages/HomePage';
const QaReviewPage = React.lazy(() => import('./pages/QaReviewPage').then(m => ({ default: m.QaReviewPage })));
import { useMediaSession } from './hooks/useMediaSession';
import { pulseMotionClass, pulseMotionTarget, spawnTrackArc } from './utils/actionMotion';
import {
  renderMixIcon,
  getHighResImage,
  getCleanThumbnail,
  setCompactThumbnailMode,
  type Page,
  type Playlist,
  type DiscordUser,
} from './utils/mediaHelpers';
import { parseEnhancedLrcLine, parseNetEaseYRC, injectInstrumentalCues, type LyricWord } from './utils/karaokeLyrics';
const WordLyricsEditorModal = React.lazy(() => import('./components/WordLyricsEditorModal').then(m => ({ default: m.WordLyricsEditorModal })));
import { rankAudioResults, buildSmartSearchQuery, getAudioBadge, searchItunesTracks, formatTrackLikeSpotify, isUnwantedTrackVariant, userExplicitlyWantsAcoustic, userExplicitlyWantsRemix, userExplicitlyWantsLive, deduplicateTracks, cleanBaseSongTitle, doesArtistMatch, pickBestOfficialAudioMatch } from './utils/audioRanking';
import { generateAlgorithmicMix, DEFAULT_MADE_FOR_YOU_PLAYLISTS, VIBE_CONFIGS } from './utils/vibeRecommendation';
import type { VibeType } from './utils/vibeRecommendation';
import { getMixPlaylistCover, isMixPlaylist } from './utils/spotifyMixCover';
import { isSongInPlaylist } from './utils/playlistUtils';
import { DEFAULT_PERFORMANCE_CONFIG, normalizePerformanceConfig, type PerformanceConfig } from './utils/performanceConfig';
import { resolveAppFontFamily } from './utils/fontConfig';
import { FEATURE_FLAGS } from './config/features';
// ⚠️ Ganti dengan Client ID dari Discord Developer Portal Anda
const DISCORD_CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || '';
// Redirect URI: otomatis pilih localhost (dev) atau Vercel (installed app)
const DISCORD_REDIRECT_URI = window.location.hostname === 'localhost'
  ? 'http://localhost:5173/callback.html'
  : 'https://donpollo-music-desktop.vercel.app/callback';

function App() {
  // ─── Page Navigation ────────────────────────────────────────
  const [activePage, setActivePage] = useState<Page>('home');
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [activeArtist, setActiveArtist] = useState<string | null>(null);
  const [activePodcastMeta, setActivePodcastMeta] = useState<{ podcastId?: string; feedUrl?: string } | null>(null);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showWhatsNewModal, setShowWhatsNewModal] = useState(false);
  const [hasUnreadChangelog, setHasUnreadChangelog] = useState<boolean>(() => {
    try {
      return localStorage.getItem('donpollo_last_seen_version') !== CURRENT_APP_VERSION;
    } catch { return false; }
  });
  const [showFeatureTour, setShowFeatureTour] = useState(false);
  const [featureTourMode, setFeatureTourMode] = useState<'all' | 'update'>('all');
  const [featureTourStep, setFeatureTourStep] = useState(0);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lyricsRequestIdRef = useRef(0);
  const [wrappedData, setWrappedData] = useState<any>(null);

  // Navigation history stack (browser-like back/forward)
  type NavEntry = { page: Page; playlistId?: string | null; profileId?: string | null; artistName?: string | null; };
  const [navHistory, setNavHistory] = useState<NavEntry[]>([{ page: 'home' }]);
  const [navIndex, setNavIndex] = useState(0);
  const [navDir, setNavDir] = useState<'push' | 'back' | 'forward'>('push');

  const canGoBack = navIndex > 0;
  const canGoForward = navIndex < navHistory.length - 1;

  const fetchArtistSongsRef = useRef<((artist: string, filter: 'popular' | 'newest', isPodcast?: boolean, podcastId?: string, feedUrl?: string) => void) | null>(null);

  const navigate = (page: Page, opts?: { playlistId?: string | null; profileId?: string | null; artistName?: string | null }) => {
    const entry: NavEntry = { page, playlistId: opts?.playlistId ?? null, profileId: opts?.profileId ?? null, artistName: opts?.artistName ?? null };
    setNavDir('push');
    setNavHistory(prev => {
      const trimmed = prev.slice(0, navIndex + 1);
      return [...trimmed, entry];
    });
    setNavIndex(prev => prev + 1);
    setActivePage(page);
    if (opts?.playlistId !== undefined) setActivePlaylistId(opts.playlistId ?? null);
    if (opts?.profileId !== undefined) setActiveProfileId(opts.profileId ?? null);
    if (opts?.artistName !== undefined) setActiveArtist(opts.artistName ?? null);
  };

  const goBack = () => {
    if (!canGoBack) return;
    const prev = navHistory[navIndex - 1];
    setNavDir('back');
    setNavIndex(i => i - 1);
    setActivePage(prev.page);
    if (prev.playlistId !== undefined) setActivePlaylistId(prev.playlistId ?? null);
    if (prev.profileId !== undefined) setActiveProfileId(prev.profileId ?? null);
    if (prev.artistName !== undefined) {
      setActiveArtist(prev.artistName ?? null);
      if (prev.page === 'artist' && prev.artistName) {
        fetchArtistSongsRef.current?.(prev.artistName, 'popular', false);
      }
    }
  };

  const goForward = () => {
    if (!canGoForward) return;
    const next = navHistory[navIndex + 1];
    setNavDir('forward');
    setNavIndex(i => i + 1);
    setActivePage(next.page);
    if (next.playlistId !== undefined) setActivePlaylistId(next.playlistId ?? null);
    if (next.profileId !== undefined) setActiveProfileId(next.profileId ?? null);
    if (next.artistName !== undefined) {
      setActiveArtist(next.artistName ?? null);
      if (next.page === 'artist' && next.artistName) {
        fetchArtistSongsRef.current?.(next.artistName, 'popular', false);
      }
    }
  };

  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setActivePage(prev => (prev === 'home' || prev === 'artist' ? 'library' : prev));
    };
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    if (!navigator.onLine) handleOffline();
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // ─── Artist Page State ──────────────────────────────────────
  const [artistSongs, setArtistSongs] = useState<any[]>([]);
  const [artistAlbums, setArtistAlbums] = useState<any[]>([]);
  const [artistOfficialInfo, setArtistOfficialInfo] = useState<{ name: string; avatar: string; subtitle: string; browseId?: string; verified?: boolean } | null>(null);
  const [searchArtists, setSearchArtists] = useState<{ name: string; avatar: string; subtitle: string; browseId?: string; verified?: boolean }[]>([]);
  const searchArtistsStripRef = useRef<HTMLDivElement | null>(null);
  const [selectedArtistAlbum, setSelectedArtistAlbum] = useState<any | null>(null);
  const [selectedAlbumTracks, setSelectedAlbumTracks] = useState<any[]>([]);
  const [isAlbumTracksLoading, setIsAlbumTracksLoading] = useState(false);
  const artistFetchIdRef = useRef<number>(0);
  const albumFetchIdRef = useRef<number>(0);
  const [artistFilter, setArtistFilter] = useState<'popular' | 'newest'>('popular');
  const [isArtistLoading, setIsArtistLoading] = useState(false);
  const [isRecentExpanded, setIsRecentExpanded] = useState(false);
  const [isIntExpanded, setIsIntExpanded] = useState(false);
  const [isIdExpanded, setIsIdExpanded] = useState(false);
  const [isJpExpanded, setIsJpExpanded] = useState(false);
  const [isKrExpanded, setIsKrExpanded] = useState(false);
  const [isLatinExpanded, setIsLatinExpanded] = useState(false);
  const [isLocalExpanded, setIsLocalExpanded] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);

  // ─── Settings ────────────────────────────────────────────────
  const [settings, setSettings] = useState<any>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('donpollo_settings') || '{}');
      const perf = normalizePerformanceConfig(saved.performance);
      setCompactThumbnailMode(perf.compactThumbnails);
      return {
        theme: 'default',
        layoutMode: 'left',
        fontFamily: 'Inter',
        borderRadiusMode: 'rounded',
        audioOutputDeviceId: 'default',
        searchCountry: 'auto',
        prioritizeOfficialAudio: true,
        vibeCheckEnabled: true,
        vibeCheckInterval: 15,
        autoplay: true,
        dynamicIslandMode: 'auto-hide',
        ...saved,
        performance: perf,
      };
    } catch {
      setCompactThumbnailMode(false);
      return {
        theme: 'default',
        audioOutputDeviceId: 'default',
        searchCountry: 'auto',
        prioritizeOfficialAudio: true,
        vibeCheckEnabled: true,
        vibeCheckInterval: 15,
        autoplay: true,
        dynamicIslandMode: 'auto-hide',
        performance: { ...DEFAULT_PERFORMANCE_CONFIG },
      };
    }
  });

  // ─── Search ─────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const [toastData, setToastData] = useState<{ id?: number; msg: string; icon: React.ReactNode; type: 'success' | 'error' } | null>(null);
  const toastIdRef = useRef(0);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [updateInfo, setUpdateInfo] = useState<{
    available: boolean;
    downloading: boolean;
    progress: number;
    ready: boolean;
    error: string;
    version?: string;
    transferred?: number;
    total?: number;
    bytesPerSecond?: number;
    isChecking?: boolean;
    checkMsg?: string;
  }>({ available: false, downloading: false, progress: 0, ready: false, error: '' });

  useEffect(() => {
    let unbind1: any, unbind2: any, unbind3: any, unbind4: any;
    if ((window as any).electronAPI && (window as any).electronAPI.onUpdateAvailable) {
      unbind1 = (window as any).electronAPI.onUpdateAvailable((_e: any, info: any) => {
        setUpdateInfo(prev => ({ ...prev, available: true, version: info?.version || prev.version, error: '' }));
        setToastData({ msg: 'Versi baru Don Pollo Music tersedia! Cek Pengaturan.', type: 'success', icon: <DownloadCloud size={20} /> });
      });
      unbind2 = (window as any).electronAPI.onDownloadProgress((_e: any, progressObj: any) => {
        setUpdateInfo(prev => ({
          ...prev,
          available: true,
          downloading: true,
          progress: progressObj?.percent || 0,
          transferred: progressObj?.transferred,
          total: progressObj?.total,
          bytesPerSecond: progressObj?.bytesPerSecond,
        }));
      });
      unbind3 = (window as any).electronAPI.onUpdateDownloaded((_e: any, info: any) => {
        setUpdateInfo(prev => ({ ...prev, available: true, downloading: false, progress: 100, ready: true, version: info?.version || prev.version }));
        setToastData({ msg: 'Pembaruan siap dipasang! Klik Restart untuk Update.', type: 'success', icon: <CheckCircle2 size={20} /> });
      });
      unbind4 = (window as any).electronAPI.onUpdateError((_e: any, err: string) => {
        console.warn('Updater background error:', err);
        let cleanErr = err;
        if (typeof err === 'string') {
          if (err.includes('500') || err.includes('Server Error')) {
            cleanErr = 'Server pembaruan sedang sibuk (HTTP 500). Silakan coba lagi nanti.';
          } else if (err.includes('<!DOCTYPE') || err.includes('<html')) {
            cleanErr = 'Respon server tidak valid.';
          } else if (err.length > 100) {
            cleanErr = err.slice(0, 100) + '...';
          }
        }
        setUpdateInfo(prev => ({ ...prev, error: cleanErr, downloading: false }));
      });
    }
    return () => {
      if (unbind1) unbind1();
      if (unbind2) unbind2();
      if (unbind3) unbind3();
      if (unbind4) unbind4();
    };
  }, []);




  // ─── Podcast State ────────────────────────────────────────────
  const [homeMode, setHomeMode] = useState<'music' | 'podcast'>('music');
  const [topPodcasts, setTopPodcasts] = useState<any[]>([]); // Used for Hero
  const [podcastsUs, setPodcastsUs] = useState<any[]>([]);
  const [podcastsId, setPodcastsId] = useState<any[]>([]);
  const [podcastsJp, setPodcastsJp] = useState<any[]>([]);
  const [podcastsKr, setPodcastsKr] = useState<any[]>([]);
  const [podcastsLatin, setPodcastsLatin] = useState<any[]>([]);
  const [podcastHeroIndex, setPodcastHeroIndex] = useState(0);
  const [isArtistPodcast, setIsArtistPodcast] = useState(false);

  // ─── Debounced Search ───────────────────────────────────────
  const searchCacheRef = useRef<Record<string, any[]>>({});
  const searchArtistCacheRef = useRef<Record<string, { name: string; avatar: string; subtitle: string; browseId?: string; verified?: boolean }[]>>({});

  const fetchOfficialArtists = useCallback(async (query: string, limit = 6) => {
    const cleanQ = (query || '').trim();
    if (cleanQ.length < 1) return [];
    const hl = settingsRef.current?.language || settings?.language || 'en';
    const api = (window as any).electronAPI;
    try {
      if (api?.searchYtmArtists) {
        const list = await api.searchYtmArtists(cleanQ, hl, limit);
        if (Array.isArray(list) && list.length > 0) return list;
      } else if (api?.searchYtmArtist) {
        const res = await api.searchYtmArtist(cleanQ, hl);
        if (res && res.name) return [res];
      }
      const httpRes = await fetch(`${API_BASE_URL}/api/artist/info?q=${encodeURIComponent(cleanQ)}&hl=${encodeURIComponent(hl)}`);
      if (httpRes.ok) {
        const d = await httpRes.json();
        if (Array.isArray(d?.artists) && d.artists.length > 0) return d.artists.slice(0, limit);
        if (d?.artist) return [d.artist];
      }
    } catch { }
    return [];
  }, [settings?.language]);

  const fetchOfficialArtistInfo = useCallback(async (query: string) => {
    const list = await fetchOfficialArtists(query, 1);
    return list[0] || null;
  }, [fetchOfficialArtists]);

  useEffect(() => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      setSearchArtists([]);
      return;
    }

    const cacheKey = `${searchQuery}_${homeMode}_${settings?.prioritizeOfficialAudio !== false}_${settings?.searchCountry || 'auto'}`;
    if (searchCacheRef.current[cacheKey]) {
      setSuggestions(searchCacheRef.current[cacheKey]);
      if (homeMode !== 'podcast' && cacheKey in searchArtistCacheRef.current) {
        setSearchArtists(searchArtistCacheRef.current[cacheKey]);
      } else {
        setSearchArtists([]);
      }
      return;
    }

    const controller = new AbortController();
    const handler = setTimeout(async () => {
      setIsFetchingSuggestions(true);
      try {
        const isPodcast = homeMode === 'podcast';
        const preferAudio = settings?.prioritizeOfficialAudio !== false;
        let results: any[] = [];

        if (isPodcast) {
          setSearchArtists([]);
          // Podcast mode: Search iTunes podcasts directly (100% iTunes)
          const itunesSearchUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=podcast&entity=podcast&limit=8`;
          let searchData: any = null;
          try {
            if ((window as any).electronAPI?.fetchUrl) {
              searchData = await (window as any).electronAPI.fetchUrl(itunesSearchUrl);
            } else {
              try {
                const res = await fetch(itunesSearchUrl, { signal: controller.signal });
                searchData = await res.json();
              } catch {
                const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(itunesSearchUrl)}`;
                const res = await fetch(proxyUrl, { signal: controller.signal });
                searchData = await res.json();
              }
            }
          } catch (e) {
            console.error('iTunes podcast search error:', e);
          }

          if (typeof searchData === 'string') {
            try { searchData = JSON.parse(searchData); } catch { }
          }

          if (searchData?.results && Array.isArray(searchData.results)) {
            results = searchData.results.map((p: any) => ({
              id: String(p.collectionId || p.trackId || ''),
              podcastId: String(p.collectionId || p.trackId || ''),
              title: p.collectionName || p.trackName,
              artist: p.artistName,
              thumbnail: (p.artworkUrl600 || p.artworkUrl100 || '').replace('100x100bb.jpg', '600x600bb.jpg'),
              feedUrl: p.feedUrl,
              genre: p.primaryGenreName || (p.genres && p.genres[0]) || 'Podcast',
              isPodcast: true,
              isPodcastShow: true,
            }));
          }
        } else {
          // Music mode: Search official YouTube Music audio + official Artist profiles in parallel
          const effectiveQuery = preferAudio ? buildSmartSearchQuery(searchQuery) : searchQuery;
          const artistsPromise = fetchOfficialArtists(searchQuery, 6);
          let res = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(effectiveQuery)}`, { signal: controller.signal });
          let data = await res.json();
          results = data.results || [];
          artistsPromise.then((artistList) => {
            if (!controller.signal.aborted) {
              searchArtistCacheRef.current[cacheKey] = artistList;
              setSearchArtists(artistList);
            }
          }).catch(() => { });

          // Fallback to plain query if audio query yielded zero results
          if (results.length === 0 && effectiveQuery !== searchQuery) {
            try {
              const fallbackRes = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(searchQuery)}`, { signal: controller.signal });
              const fallbackData = await fallbackRes.json();
              results = fallbackData.results || [];
            } catch { }
          }

          if (preferAudio) {
            results = rankAudioResults(results, searchQuery);
          }

          // Format clean like Spotify: clean title, real artist, direct playable ID
          const wantsVariant = userExplicitlyWantsAcoustic(searchQuery) || userExplicitlyWantsRemix(searchQuery) || userExplicitlyWantsLive(searchQuery);
          let cleanedResults = results
            .filter((r: any) => r.duration > 0)
            .map((r: any) => formatTrackLikeSpotify(r, searchQuery));

          if (!wantsVariant) {
            const studioOnly = cleanedResults.filter((r: any) => !isUnwantedTrackVariant(r.title, r.artist));
            // Only filter if we have enough studio results; preserve all results otherwise
            if (studioOnly.length >= 2) {
              cleanedResults = studioOnly;
            }
          }
          results = cleanedResults.slice(0, 5);

          // Fallback to iTunes if YouTube returned < 3 results for better coverage of regional music
          if (results.length < 3 && preferAudio) {
            try {
              const itunesResults = await searchItunesTracks(
                searchQuery,
                5,
                (window as any).electronAPI?.fetchUrl,
                settings?.searchCountry === 'auto' ? undefined : settings?.searchCountry
              );
              if (itunesResults && itunesResults.length > 0) {
                // Merge: prepend iTunes results that aren't already in YouTube results
                const ytIds = new Set(results.map((r: any) => r.id).filter(Boolean));
                const newFromItunes = itunesResults.filter((r: any) => !r.id || !ytIds.has(r.id));
                results = [...newFromItunes, ...results].slice(0, 5);
              }
            } catch (err) { }
          }
        }

        setSuggestions(results);
        if (settingsRef.current?.performance?.autoTrimMemory) {
          const searchKeys = Object.keys(searchCacheRef.current);
          if (searchKeys.length >= 40) {
            delete searchCacheRef.current[searchKeys[0]];
          }
        }
        searchCacheRef.current[cacheKey] = results;
      } catch (e: any) {
        if (e.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsFetchingSuggestions(false);
        }
      }
    }, 500);
    return () => {
      clearTimeout(handler);
      controller.abort();
    };
  }, [searchQuery, homeMode, settings?.prioritizeOfficialAudio, settings?.searchCountry]);

  // ─── Updater State ──────────────────────────────────────────
  const [updateStatus, setUpdateStatus] = useState<'none' | 'available' | 'downloading' | 'downloaded' | 'error'>('none');
  const [updateProgress, setUpdateProgress] = useState<number>(0);

  // ─── Listen Along State ─────────────────────────────────────
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
  const [activePartyId, setActivePartyId] = useState<string | null>(null);
  const [partySyncStatus, setPartySyncStatus] = useState<'synced' | 'syncing'>('synced');
  const [popupPartyId, setPopupPartyId] = useState<string | null>(null);
  const hostMissCountRef = useRef<number>(0);
  const syncingGuestSongIdRef = useRef<string | null>(null);
  const hostEndedAtRef = useRef<number>(0);
  const hostAcceptedAtRef = useRef<number>(0);
  const hostEmptyPollsRef = useRef<number>(0);
  const prevPartyGuestsRef = useRef<Map<string, { username: string; avatarUrl: string }>>(new Map());
  const prevPartyGuestsInitRef = useRef<boolean>(false);
  const notifiedIncomingReqIdsRef = useRef<Set<string>>(new Set());
  const recentlyKickedIdsRef = useRef<Set<string>>(new Set());
  const prevHostQueueRef = useRef<Array<{
    key: string;
    id: string;
    title: string;
    artist: string;
    addedById?: string;
    addedByName?: string;
    addedByAvatar?: string;
  }>>([]);
  const prevHostQueueInitRef = useRef<boolean>(false);
  const prevHostCurrentSongIdRef = useRef<string | null>(null);
  const pushIslandAlertRef = useRef<(kicker: string, title: string, sub: string, cover?: string, durationMs?: number) => void>(() => { });
  const onlineUsersRef = useRef<any[]>([]);
  const [cacheSize, setCacheSize] = useState<number>(0);
  const [cachePath, setCachePath] = useState<string>('');
  const [showClearCacheConfirm, setShowClearCacheConfirm] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const activePartyIdRef = useRef<string | null>(null);
  activePartyIdRef.current = activePartyId;
  const isGuestPartyRef = useRef<boolean>(false);
  isGuestPartyRef.current = isGuest && !!activePartyId;
  const savedGuestCrossfadeRef = useRef<string | null>(null);

  const joinPartyAsGuest = useCallback(async (targetHostId: string) => {
    if (!targetHostId) return;
    const me = discordUserRef.current;
    if (!isGuest && me && activePartyIdRef.current === me.id && targetHostId !== me.id) {
      hostEndedAtRef.current = Date.now();
      hostEmptyPollsRef.current = 0;
      await (window as any).electronAPI?.deleteParty?.(me.id);
    }
    // Consume any leftover 'ended' rows for this host BEFORE entering guest mode,
    // otherwise the very first syncPresence poll immediately kicks the user out with "Party ended".
    if (me?.id && (window as any).electronAPI?.pollJoinRequests && (window as any).electronAPI?.respondJoinRequest) {
      try {
        const existingReqs = await (window as any).electronAPI.pollJoinRequests(me.id);
        const staleEnded = Array.isArray(existingReqs?.outgoing)
          ? existingReqs.outgoing.filter((r: any) => r.status === 'ended' && r.hostId === targetHostId)
          : [];
        for (const r of staleEnded) {
          await (window as any).electronAPI.respondJoinRequest(r.id, 'consumed');
        }
      } catch { }
    }
    hostMissCountRef.current = 0;
    syncingGuestSongIdRef.current = null;
    prevHostQueueRef.current = [];
    prevHostQueueInitRef.current = false;
    prevHostCurrentSongIdRef.current = null;
    activePartyIdRef.current = targetHostId;
    isGuestPartyRef.current = true;
    setActivePartyId(targetHostId);
    setIsGuest(true);
    setPopupPartyId(null);

    const rawLang = localStorage.getItem('donpollo_language');
    const safeLang: Language = (rawLang === 'id' || rawLang === 'en' || rawLang === 'ja' || rawLang === 'ko') ? rawLang : 'id';
    const ti = createTranslator(safeLang);
    const hostInfo = onlineUsersRef.current.find((u: any) => u.discordId === targetHostId) || collabUserCacheRef.current[targetHostId];
    const hostName = hostInfo?.username || 'Host';
    const hostAvatar = hostInfo?.avatarUrl || getDefaultDiscordAvatar(targetHostId, hostName);
    pushIslandAlertRef.current(
      '',
      ti('diPartyJoinedHostTitle', { name: hostName }),
      ti('diPartyJoinedHostSub'),
      hostAvatar,
      5500
    );
  }, [isGuest]);

  const leaveCurrentParty = useCallback(async () => {
    if (isGuest) {
      activePartyIdRef.current = null;
      isGuestPartyRef.current = false;
      hostMissCountRef.current = 0;
      prevPartyGuestsRef.current.clear();
      prevPartyGuestsInitRef.current = false;
      prevHostQueueRef.current = [];
      prevHostQueueInitRef.current = false;
      prevHostCurrentSongIdRef.current = null;
      setIsGuest(false);
      setActivePartyId(null);
      setPopupPartyId(null);
      if (audioRef.current) audioRef.current.pause();
      setIsPlaying(false);
    } else if (discordUserRef.current) {
      const myId = discordUserRef.current.id;
      hostEndedAtRef.current = Date.now();
      hostEmptyPollsRef.current = 0;
      activePartyIdRef.current = null;
      prevPartyGuestsRef.current.clear();
      prevPartyGuestsInitRef.current = false;
      setActivePartyId(null);
      setPopupPartyId(null);
      // Optimistically clear partyId from local friends so UI & auto-promote immediately settle
      const cleaned = (onlineUsersRef.current || []).map((u: any) =>
        u.partyId === myId ? { ...u, partyId: null } : u
      );
      onlineUsersRef.current = cleaned;
      setOnlineUsers(cleaned);
      await (window as any).electronAPI?.deleteParty?.(myId);
    }
  }, [isGuest]);

  const markHostAcceptedGuest = useCallback(() => {
    hostAcceptedAtRef.current = Date.now();
    hostEmptyPollsRef.current = 0;
    if (discordUserRef.current) {
      setActivePartyId(discordUserRef.current.id);
    }
  }, []);
  // Cache Discord user info so offline collaborators still show username/avatar
  // Persisted in localStorage so it survives app restarts
  const collabUserCacheRef = useRef<Record<string, { username: string; avatarUrl: string }>>(
    (() => { try { return JSON.parse(localStorage.getItem('donpollo_collab_user_cache') || '{}'); } catch { return {}; } })()
  );

  // ─── Profile & Social State ────────────────────────────────
  const [profileData, setProfileData] = useState<any>(null);
  const [profileApprovedLyricsCount, setProfileApprovedLyricsCount] = useState(0);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [savedPlaylists, setSavedPlaylists] = useState<string[]>([]);
  const [playlistToRemove, setPlaylistToRemove] = useState<string | null>(null);
  const [userToKick, setUserToKick] = useState<{ id: string, name: string } | null>(null);
  const [showClearQueueConfirm, setShowClearQueueConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [showClearPlaylistsConfirm, setShowClearPlaylistsConfirm] = useState(false);
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);
  const [draggedQueueIdx, setDraggedQueueIdx] = useState<number | null>(null);
  const [dragOverQueueIdx, setDragOverQueueIdx] = useState<number | null>(null);
  const [dragOverQueueList, setDragOverQueueList] = useState(false);
  const [shareCodeResult, setShareCodeResult] = useState<{ code: string; expiresAt: string } | null>(null);
  const [following, setFollowing] = useState<string[]>([]);
  const [librarySidebarFilter, setLibrarySidebarFilter] = useState<'all' | 'playlists' | 'albums' | 'artists'>('all');
  const [followedArtists, setFollowedArtists] = useState<Array<{ name: string; avatar?: string; subtitle?: string; browseId?: string; followedAt: number }>>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('donpollo_user') || 'null');
      const suffix = user ? `_${user.id}` : '';
      return JSON.parse(localStorage.getItem(`donpollo_followed_artists${suffix}`) || '[]');
    } catch { return []; }
  });
  const [savedAlbums, setSavedAlbums] = useState<Array<{ id: string; name: string; artist: string; cover: string; year?: string; trackCount?: number; tracks?: any[]; savedAt: number }>>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('donpollo_user') || 'null');
      const suffix = user ? `_${user.id}` : '';
      return JSON.parse(localStorage.getItem(`donpollo_saved_albums${suffix}`) || '[]');
    } catch { return []; }
  });
  const [isEditingBanner, setIsEditingBanner] = useState(false);
  const [bannerInputUrl, setBannerInputUrl] = useState('');
  const [listenerPercentile, setListenerPercentile] = useState<number | null>(null);

  // ─── Real Data ──────────────────────────────────────────────
  const [playHistory, setPlayHistory] = useState<any[]>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('donpollo_user') || 'null');
      const suffix = user ? `_${user.id}` : '';
      return JSON.parse(localStorage.getItem(`donpollo_history${suffix}`) || '[]');
    } catch { return []; }
  });
  const [recommendations, setRecommendations] = useState<any[]>([]);

  // ─── Discord Auth ────────────────────────────────────────────
  const [discordUser, setDiscordUser] = useState<DiscordUser | null>(() => {
    try { return JSON.parse(localStorage.getItem('donpollo_user') || 'null'); } catch { return null; }
  });

  // ─── Collaborative Playlist State ────────────────────────────────
  const [showCollabModal, setShowCollabModal] = useState(false);
  const [collabInvites, setCollabInvites] = useState<any[]>([]);
  const [collabPlaylistId, setCollabPlaylistId] = useState<string | null>(null);

  // ─── Playlists ──────────────────────────────────────────────
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('donpollo_user') || 'null');
      const suffix = user ? `_${user.id}` : '';
      const data = localStorage.getItem(`donpollo_playlists${suffix}`);
      if (data) return JSON.parse(data);
      if (user) {
        const oldData = localStorage.getItem('donpollo_playlists');
        if (oldData) return JSON.parse(oldData);
      }
      return [];
    } catch { return []; }
  });

  const [selectedVibeMood, setSelectedVibeMood] = useState<VibeType>(() => {
    try {
      return (localStorage.getItem('donpollo_current_vibe') as VibeType) || 'chill';
    } catch {
      return 'chill';
    }
  });

  const [madeForYouPlaylists, setMadeForYouPlaylists] = useState<Playlist[]>(() => {
    if (!FEATURE_FLAGS.ENABLE_PLAYLIST_MIX) {
      return [];
    }
    try {
      const saved = localStorage.getItem('donpollo_made_for_you');
      if (saved) {
        const parsed: Playlist[] = JSON.parse(saved);
        return DEFAULT_MADE_FOR_YOU_PLAYLISTS.map(def => {
          const found = parsed.find(p => p.id === def.id);
          if (found) {
            const songs = Array.isArray(found.songs)
              ? deduplicateTracks(found.songs.map((s: any) => formatTrackLikeSpotify(s)), 4, 50)
              : [];
            const avatar = getMixPlaylistCover({ ...(def as any), ...found, songs });
            return { ...(def as any), ...found, avatar, songs };
          }
          return { ...(def as any), avatar: getMixPlaylistCover(def) };
        });
      }
      return DEFAULT_MADE_FOR_YOU_PLAYLISTS as any[];
    } catch {
      return DEFAULT_MADE_FOR_YOU_PLAYLISTS as any[];
    }
  });
  const [isMixGeneratingId, setIsMixGeneratingId] = useState<string | null>(null);
  const [hitsInternational, setHitsInternational] = useState<any[]>([]);
  const [hitsIndonesia, setHitsIndonesia] = useState<any[]>([]);
  const [hitsJapan, setHitsJapan] = useState<any[]>([]);
  const [hitsKorean, setHitsKorean] = useState<any[]>([]);
  const [hitsLatin, setHitsLatin] = useState<any[]>([]);
  const [hitsLocal, setHitsLocal] = useState<any[]>([]);
  const [localCountry, setLocalCountry] = useState<{ name: string, code: string, flag: string } | null>(null);
  const intScrollRef = useRef<HTMLDivElement>(null);
  const idScrollRef = useRef<HTMLDivElement>(null);
  const jpScrollRef = useRef<HTMLDivElement>(null);
  const krScrollRef = useRef<HTMLDivElement>(null);
  const latinScrollRef = useRef<HTMLDivElement>(null);
  const localScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchHits = async () => {
      try {
        const fetchItunesRSS = async (countryCode: string) => {
          const cc = countryCode.toLowerCase();
          try {
            const targetUrl = `https://rss.marketingtools.apple.com/api/v2/${cc}/music/most-played/25/songs.json`;
            const data = (window as any).electronAPI
              ? await (window as any).electronAPI.fetchUrl(targetUrl)
              : await (await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`)).json();

            let feedData = data;
            if (typeof data === 'string') {
              try { feedData = JSON.parse(data); } catch { }
            }
            if (feedData && feedData.contents) {
              try { feedData = JSON.parse(feedData.contents); } catch { }
            }

            if (feedData && feedData.feed && Array.isArray(feedData.feed.results) && feedData.feed.results.length > 0) {
              return feedData.feed.results
                .filter((t: any) => !isUnwantedTrackVariant(t.name, t.artistName))
                .map((t: any) => ({
                  id: null,
                  title: t.name,
                  artist: t.artistName,
                  thumbnail: t.artworkUrl100 ? t.artworkUrl100.replace('100x100bb.jpg', '300x300bb.jpg') : '',
                  duration: 0,
                  originalQuery: `${t.artistName} ${t.name} official audio`
                }));
            }
          } catch (e) { console.error('RSS fetch failed, trying iTunes fallback:', cc, e); }

          // Automatic fallback to iTunes Top Songs JSON feed
          try {
            const fallbackUrl = `https://itunes.apple.com/${cc}/rss/topsongs/limit=25/json`;
            const raw = (window as any).electronAPI
              ? await (window as any).electronAPI.fetchUrl(fallbackUrl)
              : await (await fetch(fallbackUrl)).json();
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            const entries = parsed?.feed?.entry;
            if (Array.isArray(entries) && entries.length > 0) {
              return entries
                .map((e: any) => {
                  const title = e?.['im:name']?.label || '';
                  const artist = e?.['im:artist']?.label || '';
                  const imgs = Array.isArray(e?.['im:image']) ? e['im:image'] : [];
                  const rawImg = imgs[imgs.length - 1]?.label || '';
                  return {
                    id: null,
                    title,
                    artist,
                    thumbnail: rawImg ? rawImg.replace(/\d+x\d+bb\.png|\d+x\d+bb\.jpg/i, '300x300bb.jpg') : '',
                    duration: 0,
                    originalQuery: `${artist} ${title} official audio`
                  };
                })
                .filter((t: any) => t.title && !isUnwantedTrackVariant(t.title, t.artist));
            }
          } catch (e) { console.error('iTunes RSS fallback failed:', cc, e); }
          return [];
        };

        const loadCategory = async (countryCode: string, setter: React.Dispatch<React.SetStateAction<any[]>>) => {
          const cacheKey = `donpollo_cached_hits_${countryCode.toLowerCase()}`;
          try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) setter(parsed);
            }
          } catch { }

          const songs = await fetchItunesRSS(countryCode);
          if (songs.length > 0) {
            setter(songs);
            try { localStorage.setItem(cacheKey, JSON.stringify(songs)); } catch { }

            // Background Mapping for YouTube ID (Disabled by default to prevent startup RAM spikes & server overload)
            if (FEATURE_FLAGS.ENABLE_BACKGROUND_HITS_MAPPING) {
              (async () => {
                for (let idx = 0; idx < songs.length; idx++) {
                  const song = songs[idx];
                  const cleanQ = buildSmartSearchQuery(song.originalQuery || `${song.artist || ''} ${song.title || ''}`);
                  const url = `${API_BASE_URL}/api/search?q=${encodeURIComponent(cleanQ)}`;
                  try {
                    const data = (window as any).electronAPI
                      ? await (window as any).electronAPI.fetchUrl(url)
                      : await (await fetch(url)).json();

                    if (data && data.results) {
                      const validYt = pickBestOfficialAudioMatch(
                        data.results,
                        song.title || '',
                        song.artist || '',
                        song.duration || 0
                      );
                      if (validYt) {
                        setter(prev => {
                          const next = [...prev];
                          if (next[idx] && next[idx].title === song.title) {
                            next[idx] = { ...next[idx], id: validYt.id, duration: validYt.duration };
                          }
                          return next;
                        });
                      }
                    }
                  } catch (e) {
                    console.error('BG mapping error:', e);
                  }
                  // Yield to allow on-the-fly requests to take priority
                  await new Promise(resolve => setTimeout(resolve, 300));
                }
              })();
            }
          }
        };

        // Fire all main country charts immediately in parallel (never blocked by ip-api.com)
        loadCategory('us', setHitsInternational);
        loadCategory('id', setHitsIndonesia);
        loadCategory('jp', setHitsJapan);
        loadCategory('kr', setHitsKorean);
        loadCategory('mx', setHitsLatin);

        let localCountryCode = 'us';
        try {
          const ipRes = await fetch('http://ip-api.com/json/', { signal: AbortSignal.timeout(3500) });
          const ipData = await ipRes.json();
          if (ipData && ipData.country && ipData.countryCode) {
            localCountryCode = ipData.countryCode.toLowerCase();
            const getFlagEmoji = (code: string) => {
              const codePoints = code.toUpperCase().split('').map(char => 127397 + char.charCodeAt(0));
              return String.fromCodePoint(...codePoints);
            };
            setLocalCountry({
              name: ipData.country,
              code: ipData.countryCode,
              flag: getFlagEmoji(ipData.countryCode)
            });
          }
        } catch (err) { }

        loadCategory(localCountryCode, setHitsLocal);

      } catch (e) {
        console.error("fetchHits error", e);
      }
    };
    fetchHits();
  }, []);
  // ─── Podcast Fetch (supports opt-in On-Demand loading when lazyLoadPodcasts is enabled) ───
  const podcastsFetchedRef = useRef(false);
  useEffect(() => {
    if (podcastsFetchedRef.current) return;
    if (settings?.performance?.lazyLoadPodcasts && homeMode !== 'podcast') return;
    podcastsFetchedRef.current = true;
    const fetchPodcasts = async () => {
      try {
        const loadPodcastCategory = async (region: string, setter: React.Dispatch<React.SetStateAction<any[]>>) => {
          // 1. Immediately hydrate from localStorage cache if available for instant display
          try {
            const cached = localStorage.getItem(`donpollo_cached_podcasts_${region}`);
            if (cached) {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setter(parsed);
              }
            }
          } catch { }

          try {
            const targetUrl = `https://rss.marketingtools.apple.com/api/v2/${region}/podcasts/top/25/podcasts.json?nocache=${Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000))}`;
            let data: any = null;
            try {
              data = (window as any).electronAPI?.fetchUrl
                ? await (window as any).electronAPI.fetchUrl(targetUrl)
                : await (await fetch(targetUrl)).json();
            } catch {
              try {
                data = await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`)).json();
              } catch { }
            }

            let feedData = data;
            if (typeof data === 'string') {
              try { feedData = JSON.parse(data); } catch { }
            }
            if (feedData && feedData.contents) {
              try { feedData = JSON.parse(feedData.contents); } catch { }
            }

            let items: any[] = [];
            if (feedData && feedData.feed && Array.isArray(feedData.feed.results) && feedData.feed.results.length > 0) {
              items = feedData.feed.results.map((p: any) => ({
                id: String(p.id || `podcast-${region}-${Math.random()}`),
                podcastId: String(p.id || ''),
                title: p.name,
                artist: p.artistName,
                thumbnail: p.artworkUrl100
                  ? p.artworkUrl100.replace('100x100bb.png', '500x500bb.png').replace('100x100bb.jpg', '500x500bb.jpg')
                  : '',
                duration: 0,
                genre: p.genres?.[0]?.name || 'Podcast',
                originalQuery: `${p.artistName} ${p.name} podcast`,
                feedUrl: p.feedUrl || null,
                isPodcast: true,
              }));
            }

            // Fallback: If Apple RSS returned 0 results, use iTunes Podcast Search API for this country
            if (items.length === 0) {
              const itunesFallbackUrl = `https://itunes.apple.com/search?term=podcast&country=${region}&media=podcast&entity=podcast&limit=25`;
              let itunesRes: any = null;
              try {
                itunesRes = (window as any).electronAPI?.fetchUrl
                  ? await (window as any).electronAPI.fetchUrl(itunesFallbackUrl)
                  : await (await fetch(itunesFallbackUrl)).json();
              } catch { }
              if (typeof itunesRes === 'string') {
                try { itunesRes = JSON.parse(itunesRes); } catch { }
              }
              if (itunesRes?.results && Array.isArray(itunesRes.results) && itunesRes.results.length > 0) {
                items = itunesRes.results.map((p: any) => ({
                  id: String(p.collectionId || p.trackId || `podcast-${region}-${Math.random()}`),
                  podcastId: String(p.collectionId || p.trackId || ''),
                  title: p.collectionName || p.trackName,
                  artist: p.artistName,
                  thumbnail: (p.artworkUrl600 || p.artworkUrl100 || '').replace('100x100bb.jpg', '600x600bb.jpg'),
                  duration: 0,
                  genre: p.primaryGenreName || 'Podcast',
                  originalQuery: `${p.artistName} ${p.collectionName || p.trackName} podcast`,
                  feedUrl: p.feedUrl || null,
                  isPodcast: true,
                }));
              }
            }

            if (items.length > 0) {
              setter(items);
              try {
                localStorage.setItem(`donpollo_cached_podcasts_${region}`, JSON.stringify(items));
              } catch { }
              return items;
            }
          } catch (e) {
            console.error(`loadPodcastCategory error for region ${region}:`, e);
          }
          return null;
        };

        const heroItems = await loadPodcastCategory('id', setTopPodcasts);
        if (heroItems && heroItems.length > 0) {
          setPodcastHeroIndex(Math.floor(Math.random() * heroItems.length));
        }

        loadPodcastCategory('us', setPodcastsUs);
        loadPodcastCategory('id', setPodcastsId);
        loadPodcastCategory('jp', setPodcastsJp);
        loadPodcastCategory('kr', setPodcastsKr);
        loadPodcastCategory('mx', setPodcastsLatin);
      } catch (e) {
        console.error('fetchPodcasts error', e);
      }
    };
    fetchPodcasts();
  }, [homeMode, settings?.performance?.lazyLoadPodcasts]);

  useEffect(() => {
    let unsubs: any[] = [];
    if ((window as any).electronAPI) {
      if ((window as any).electronAPI.onUpdateAvailable) {
        unsubs.push((window as any).electronAPI.onUpdateAvailable(() => {
          setUpdateStatus('available');
        }));
      }
      if ((window as any).electronAPI.onUpdateDownloaded) {
        unsubs.push((window as any).electronAPI.onUpdateDownloaded(() => {
          setUpdateStatus('downloaded');
        }));
      }
      if ((window as any).electronAPI.onDownloadProgress) {
        unsubs.push((window as any).electronAPI.onDownloadProgress((_event: any, progressObj: any) => {
          setUpdateStatus('downloading');
          if (progressObj && typeof progressObj.percent === 'number') {
            setUpdateProgress(Math.min(100, Math.max(0, Math.round(progressObj.percent))));
          }
        }));
      }
      if ((window as any).electronAPI.onUpdateError) {
        unsubs.push((window as any).electronAPI.onUpdateError((_event: any, errorMsg: string) => {
          console.error('Update error:', errorMsg);
          // Abaikan error palsu jika update sudah berhasil diunduh atau terjadi saat background check
          setUpdateStatus(prev => {
            if (prev === 'downloading') return 'error';
            return prev;
          });
        }));
      }
    }
    return () => unsubs.forEach(unsub => unsub && unsub());
  }, []);

  useEffect(() => {
    let unsub: any;
    const api = (window as any).electronAPI;
    if (api && api.onDiscordOAuthToken) {
      unsub = api.onDiscordOAuthToken(async (token: string) => {
        try {
          const res = await fetch('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) return;
          const user = await res.json();
          localStorage.setItem('donpollo_user', JSON.stringify(user));
          localStorage.setItem('donpollo_discord_token', token);
          const sessionRes = await api.exchangeSessionToken?.(token);
          if (sessionRes?.token) localStorage.setItem('donpollo_session_token', sessionRes.token);
          setDiscordUser(user);
          showToast('Login Discord berhasil!', 'success');
        } catch (e) {
          console.error('Discord deep-link login error:', e);
        }
      });
    }
    return () => {
      if (unsub) unsub();
    };
  }, []);

  // Restore & refresh signed session token in Electron main on startup
  useEffect(() => {
    const api = (window as any).electronAPI;
    if (!api) return;
    const savedSession = localStorage.getItem('donpollo_session_token');
    if (savedSession && api.setSessionToken) {
      api.setSessionToken(savedSession);
    }
    const discordTok = localStorage.getItem('donpollo_discord_token');
    if (discordTok && api.exchangeSessionToken) {
      api.exchangeSessionToken(discordTok).then((res: any) => {
        if (res?.token) {
          localStorage.setItem('donpollo_session_token', res.token);
        }
      }).catch(() => { });
    }
  }, []);

  // Handle Listen Along invite from deep link (donpollo://listen?u=xxx)
  useEffect(() => {
    const api = (window as any).electronAPI;
    if (!api?.onListenAlongInvite) return;
    const unsub = api.onListenAlongInvite(async ({ userId, username }: { userId: string; username: string | null }) => {
      if (!userId) return;
      const me = discordUserRef.current;
      if (!me) {
        showToast(t('loginRequired') || 'Please log in with Discord first.', 'error');
        return;
      }
      if (me.id === userId) return;
      const targetHost = onlineUsersRef.current.find((u: any) => u.discordId === userId);
      if (targetHost?.status === 'dnd') {
        showToast(t('joinDisabled') || 'Host has disabled Listen Along (DND).', 'error');
        return;
      }
      if (targetHost?.status === 'idle') {
        const sent = await api.sendJoinRequest?.(userId, me.id, me.global_name || me.username);
        if (sent) showToast(t('joinRequestSent') || 'Join request sent!', 'success');
        return;
      }
      await joinPartyAsGuest(userId);
      showToast(`${t('nowListeningWith') || 'Joining'} ${username || targetHost?.username || 'party'}...`, 'success');
    });
    return () => { if (unsub) unsub(); };
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchPlaylists = useCallback(async () => {
    try {
      if ((window as any).electronAPI) {
        const dbPlaylists = await (window as any).electronAPI.getPlaylists(discordUser?.id);
        if (dbPlaylists && Array.isArray(dbPlaylists)) {
          setPlaylists(dbPlaylists);
          const suffix = discordUser ? `_${discordUser.id}` : '';
          try {
            localStorage.setItem(`donpollo_playlists${suffix}`, JSON.stringify(dbPlaylists));
          } catch { }
        }
      }
    } catch (e) {
      console.error("Gagal mengambil playlist dari database", e);
    }
  }, [discordUser]);

  useEffect(() => {
    if (discordUser) fetchPlaylists();
  }, [discordUser, fetchPlaylists]);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistAvatar, setNewPlaylistAvatar] = useState('');
  const [showLogoutDropdown, setShowLogoutDropdown] = useState(false);
  const [addToPlaylistSong, setAddToPlaylistSong] = useState<any | null>(null);
  const [playlistToDelete, setPlaylistToDelete] = useState<string | null>(null);
  const [isEditingPlaylistName, setIsEditingPlaylistName] = useState(false);
  const [editPlaylistNameValue, setEditPlaylistNameValue] = useState('');

  // Feature: Drag and Drop
  const [draggedGlobalSong, setDraggedGlobalSong] = useState<any | null>(null);
  const [dragOverPlaylistId, setDragOverPlaylistId] = useState<string | null>(null);
  const [draggedPlaylistSongIdx, setDraggedPlaylistSongIdx] = useState<number | null>(null);
  const [dragOverPlaylistSongIdx, setDragOverPlaylistSongIdx] = useState<number | null>(null);

  // Feature: Download Manager
  const [activeDownloads, setActiveDownloads] = useState<Record<string, { progress: number, songData: any }>>({});
  const [playlistContextMenu, setPlaylistContextMenu] = useState<{ x: number, y: number, playlist: any } | null>(null);

  const [showImportPlaylist, setShowImportPlaylist] = useState(false);
  const [importPlaylistUrl, setImportPlaylistUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [showAvatarPrompt, setShowAvatarPrompt] = useState(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [playlistSearchQuery, setPlaylistSearchQuery] = useState('');
  const [playlistSearchResults, setPlaylistSearchResults] = useState<any[]>([]);
  const [isPlaylistSearching, setIsPlaylistSearching] = useState(false);
  const [likedSongs, setLikedSongs] = useState<any[]>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('donpollo_user') || 'null');
      const suffix = user ? `_${user.id}` : '';
      const data = localStorage.getItem(`donpollo_liked${suffix}`);
      if (data) return JSON.parse(data);
      if (user) {
        const oldData = localStorage.getItem('donpollo_liked');
        if (oldData) return JSON.parse(oldData);
      }
      return [];
    } catch { return []; }
  });

  // ─── Language ─────────────────────────────────────────────────
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('donpollo_language') as Language) || 'id';
  });
  const t = useMemo(() => createTranslator(language), [language]);

  useEffect(() => {
    localStorage.setItem('donpollo_language', language);
  }, [language]);

  // ─── Audio Output & System Settings ─────────────────────────

  const [audioOutputDevices, setAudioOutputDevices] = useState<MediaDeviceInfo[]>([]);
  const [isRefreshingAudioDevices, setIsRefreshingAudioDevices] = useState(false);

  useEffect(() => {
    if ((window as any).electronAPI) {
      if ((window as any).electronAPI.setCloseToTray) {
        (window as any).electronAPI.setCloseToTray(!!settings.closeToTray);
      }
    }
  }, []);

  // ─── Player State ────────────────────────────────────────────
  const [currentSong, setCurrentSong] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(settings.volume ?? 1);
  const [isMuted, setIsMuted] = useState(false);
  const [loopMode, setLoopMode] = useState<'off' | 'all' | 'one'>('off');
  const loopModeRef = useRef(loopMode);
  loopModeRef.current = loopMode;
  const [rightSidebarMode, setRightSidebarMode] = useState<'queue' | 'lyrics' | 'trending'>('queue');
  const [trendingCountry, setTrendingCountry] = useState<{ name: string, code: string } | null>(null);
  const [trendingSongs, setTrendingSongs] = useState<any[]>([]);
  const [isTrendingLoading, setIsTrendingLoading] = useState(false);
  const [trendingError, setTrendingError] = useState('');
  const [isWidgetMode, setIsWidgetMode] = useState(false);
  const hasOpenedFullscreenRef = useRef(false);
  if (isWidgetMode) hasOpenedFullscreenRef.current = true;

  const fetchTrendingSongs = async (code: string | undefined, countryName: string) => {
    setIsTrendingLoading(true);
    setTrendingError('');
    setTrendingSongs([]);
    setRightSidebarMode('trending');
    setIsRightSidebarOpen(true);
    try {
      if (!code) throw new Error('No code, skip to fallback');
      const targetUrl = `https://rss.marketingtools.apple.com/api/v2/${code.toLowerCase()}/music/most-played/25/songs.json`;
      const data = (window as any).electronAPI
        ? await (window as any).electronAPI.fetchUrl(targetUrl)
        : await (await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`)).json();

      let feedData = data;
      if (data && data.contents) {
        try { feedData = JSON.parse(data.contents); } catch { }
      }

      if (feedData?.feed?.results && feedData.feed.results.length > 0) {
        const fetched = feedData.feed.results.map((t: any) => ({
          id: null,
          title: t.name,
          artist: t.artistName,
          album: '',
          cover: t.artworkUrl100,
          url: '',
          youtubeId: null
        }));
        setTrendingSongs(fetched);
        setIsTrendingLoading(false);
        return;
      } else {
        throw new Error('No data');
      }
    } catch (err) {
      // Fallback to iTunes search API
      try {
        const fallbackUrl = `https://itunes.apple.com/search?term=popular+${encodeURIComponent(countryName)}&entity=song&limit=25`;
        const data = (window as any).electronAPI
          ? await (window as any).electronAPI.fetchUrl(fallbackUrl)
          : await (await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(fallbackUrl)}`)).json();

        let searchData = data;
        if (data && data.contents) {
          try { searchData = JSON.parse(data.contents); } catch { }
        }

        if (searchData?.results && searchData.results.length > 0) {
          const fetched = searchData.results.map((t: any) => ({
            id: null,
            title: t.trackName,
            artist: t.artistName,
            album: t.collectionName || '',
            cover: t.artworkUrl100,
            url: '',
            youtubeId: null
          }));
          setTrendingSongs(fetched);
        } else {
          setTrendingError(t('soundMapNoData'));
        }
      } catch (fallbackErr) {
        setTrendingError(t('soundMapNoData'));
      }
    }
    setIsTrendingLoading(false);
  };

  // ─── Theme Font & Radius Effect ────────────────────────────
  useEffect(() => {
    const root = document.documentElement;

    // Font Settings (applied globally regardless of theme)
    root.style.setProperty('--global-font', resolveAppFontFamily(settings.fontFamily));

    if (settings.borderRadiusMode === 'sharp') root.style.setProperty('--global-radius', '0px');
    else if (settings.borderRadiusMode === 'pill') root.style.setProperty('--global-radius', '24px');
    else root.style.setProperty('--global-radius', '8px');
  }, [
    settings.theme,
    settings.fontFamily,
    settings.borderRadiusMode,
  ]);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(() => {
    try {
      const s = localStorage.getItem('donpollo_settings');
      if (s) {
        const parsed = JSON.parse(s);
        if (parsed.autoSidebar === false) return false;
      }
    } catch (e) { }
    return true;
  });

  const wasClosedByResize = useRef(false);

  useEffect(() => {
    let lastWidth = window.innerWidth;
    const handleResize = () => {
      const currentWidth = window.innerWidth;

      if (currentWidth <= 1100 && lastWidth > 1100) {
        setIsRightSidebarOpen((prev) => {
          if (prev) {
            wasClosedByResize.current = true;
            return false;
          }
          return prev;
        });
      } else if (currentWidth > 1100 && lastWidth <= 1100) {
        if (wasClosedByResize.current) {
          setIsRightSidebarOpen(true);
          wasClosedByResize.current = false;
        }
      }

      lastWidth = currentWidth;
    };

    window.addEventListener('resize', handleResize);
    // Cek saat pertama kali dimuat
    if (window.innerWidth <= 1100) {
      setIsRightSidebarOpen((prev) => {
        if (prev) {
          wasClosedByResize.current = true;
          return false;
        }
        return prev;
      });
    }
    return () => window.removeEventListener('resize', handleResize);
  }, []);


  const [userStatus, setUserStatus] = useState<'online' | 'idle' | 'dnd'>(localStorage.getItem('donpollo_status') as any || 'online');
  const [myCustomStatus, setMyCustomStatus] = useState<string>(() => {
    const exp = localStorage.getItem('donpollo_custom_status_expires');
    if (exp && parseInt(exp, 10) < Date.now()) {
      localStorage.removeItem('donpollo_custom_status');
      localStorage.removeItem('donpollo_custom_status_expires');
      return '';
    }
    return localStorage.getItem('donpollo_custom_status') || '';
  });
  const [customStatusDuration, setCustomStatusDuration] = useState<number>(24);
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [customStatusInput, setCustomStatusInput] = useState<string>('');

  const handleSaveCustomStatus = async (newStatus: string, hours: number = 24) => {
    const trimmed = newStatus.trim().slice(0, 60);
    if (!trimmed) {
      localStorage.removeItem('donpollo_custom_status');
      localStorage.removeItem('donpollo_custom_status_expires');
      setMyCustomStatus('');
      if (discordUser?.id && (window as any).electronAPI?.setCustomStatus) {
        await (window as any).electronAPI.setCustomStatus({ discordId: discordUser.id, customStatus: '' });
      }
      setShowStatusModal(false);
      showToast('Status berhasil dihapus', 'success');
      return;
    }

    const expiresAt = Date.now() + (hours * 3600 * 1000);
    localStorage.setItem('donpollo_custom_status', trimmed);
    localStorage.setItem('donpollo_custom_status_expires', expiresAt.toString());
    setMyCustomStatus(trimmed);
    if (discordUser?.id && (window as any).electronAPI?.setCustomStatus) {
      await (window as any).electronAPI.setCustomStatus({ discordId: discordUser.id, customStatus: trimmed });
    }
    setShowStatusModal(false);
    showToast(`Status aktif selama ${hours} jam!`, 'success');
  };

  useEffect(() => {
    const checkExpiry = () => {
      const exp = localStorage.getItem('donpollo_custom_status_expires');
      if (exp && parseInt(exp, 10) < Date.now()) {
        localStorage.removeItem('donpollo_custom_status');
        localStorage.removeItem('donpollo_custom_status_expires');
        setMyCustomStatus('');
        if (discordUser?.id && (window as any).electronAPI?.setCustomStatus) {
          (window as any).electronAPI.setCustomStatus({ discordId: discordUser.id, customStatus: '' });
        }
      }
    };
    checkExpiry();
    const interval = setInterval(checkExpiry, 60000);
    return () => clearInterval(interval);
  }, [discordUser]);
  const [joinRequests, setJoinRequests] = useState<{ incoming: any[], outgoing: any[] }>({ incoming: [], outgoing: [] });
  const [showProfileStats, setShowProfileStats] = useState(false);
  const [totalListenSeconds, setTotalListenSeconds] = useState<number>(() => {
    try {
      const user = JSON.parse(localStorage.getItem('donpollo_user') || 'null');
      const suffix = user ? `_${user.id}` : '';
      const data = localStorage.getItem(`donpollo_listen_seconds${suffix}`);
      if (data) return parseInt(data, 10);
      if (user) {
        const oldData = localStorage.getItem('donpollo_listen_seconds');
        if (oldData) return parseInt(oldData, 10);
      }
      return 0;
    } catch { return 0; }
  });

  const [downloadedSongs, setDownloadedSongs] = useState<any[]>([]);
  // const [activeDownloads, setActiveDownloads] = useState<Record<string, { progress: number, songData: any }>>({});

  useEffect(() => {
    if ((window as any).electronAPI?.getDownloadedSongs) {
      (window as any).electronAPI.getDownloadedSongs().then(setDownloadedSongs);
    }
  }, [cacheSize, activePage]);

  useEffect(() => {
    const handleProgress = (_event: any, data: { songId: string, progress: number, songData: any }) => {
      setActiveDownloads(prev => ({ ...prev, [data.songId]: { progress: data.progress, songData: data.songData } }));
    };

    const handleComplete = (_event: any, songData: any) => {
      setActiveDownloads(prev => {
        const next = { ...prev };
        delete next[songData.id];
        return next;
      });
      if ((window as any).electronAPI?.getDownloadedSongs) {
        (window as any).electronAPI.getDownloadedSongs().then(setDownloadedSongs);
      }
      showToast(`${t('toastDownloadComplete') || 'Berhasil mengunduh'}: ${songData.title}`, 'success');
    };

    let unsub1: any;
    let unsub2: any;

    if ((window as any).electronAPI?.onDownloadCacheProgress) {
      unsub1 = (window as any).electronAPI.onDownloadCacheProgress(handleProgress);
    }
    if ((window as any).electronAPI?.onDownloadCacheComplete) {
      unsub2 = (window as any).electronAPI.onDownloadCacheComplete(handleComplete);
    }

    return () => {
      if (unsub1) unsub1();
      if (unsub2) unsub2();
    };
  }, []);

  // ─── System Tray & Lifecycle ──────────────────────────────────
  useEffect(() => {
    let unsub: any;
    if ((window as any).electronAPI?.onTrayControl) {
      unsub = (window as any).electronAPI.onTrayControl((action: string) => {
        if (action === 'play' || action === 'pause') {
          togglePlayRef.current();
        } else if (action === 'next') {
          handleNextRef.current();
        } else if (action === 'prev') {
          handlePrevRef.current();
        }
      });
    }

    const handleBeforeUnload = () => {
      if (discordUser && (window as any).electronAPI?.notifyClosing) {
        (window as any).electronAPI.notifyClosing(discordUser.id);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      if (unsub) unsub();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [discordUser]);

  useEffect(() => {
    // Generate Thumbar Icons via Canvas
    const createIcon = (type: 'play' | 'pause' | 'next' | 'prev') => {
      const canvas = document.createElement('canvas');
      canvas.width = 32; canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';
      ctx.fillStyle = 'white';

      if (type === 'play') {
        ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(26, 16); ctx.lineTo(8, 26); ctx.fill();
      } else if (type === 'pause') {
        ctx.fillRect(8, 6, 6, 20); ctx.fillRect(18, 6, 6, 20);
      } else if (type === 'next') {
        ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(20, 16); ctx.lineTo(6, 26); ctx.fill();
        ctx.fillRect(20, 6, 4, 20);
      } else if (type === 'prev') {
        ctx.beginPath(); ctx.moveTo(26, 6); ctx.lineTo(12, 16); ctx.lineTo(26, 26); ctx.fill();
        ctx.fillRect(8, 6, 4, 20);
      }
      return canvas.toDataURL('image/png');
    };

    if ((window as any).electronAPI?.setThumbarIcons) {
      (window as any).electronAPI.setThumbarIcons({
        play: createIcon('play'),
        pause: createIcon('pause'),
        next: createIcon('next'),
        prev: createIcon('prev')
      });
    }
  }, []);

  useEffect(() => {
    if ((window as any).electronAPI?.setTrayLabels) {
      (window as any).electronAPI.setTrayLabels({
        play: t('trayPlay' as any),
        pause: t('trayPause' as any),
        next: t('trayNext' as any),
        prev: t('trayPrev' as any),
        showApp: t('trayShow' as any),
        quit: t('trayQuit' as any)
      });
    }
  }, [language]);


  // ─── Queue ───────────────────────────────────────────────────
  const [queue, setQueue] = useState<any[]>([]);
  const [originalQueue, setOriginalQueue] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isShuffled, setIsShuffled] = useState(false);

  // ─── Pre-fetch (Pre-cache) Next Song ───
  useEffect(() => {
    if (settings?.performance?.disablePrefetch) return;
    if (queue.length > 0 && currentIndex >= 0 && currentIndex < queue.length - 1) {
      const nextSong = queue[currentIndex + 1];
      if (!nextSong || !nextSong.id || nextSong.id === 'null' || nextSong.id === 'undefined') return;

      const prepareNext = () => {
        const isStreamingOnly = !!nextSong.isPodcast || homeMode === 'podcast' || (nextSong.duration && nextSong.duration >= 900);
        if (isStreamingOnly) return;
        let prepareUrl = `${API_BASE_URL}/api/prepare?id=${nextSong.id}`;
        if (settings.audioQuality && settings.audioQuality !== 'auto') {
          prepareUrl += `&quality=${settings.audioQuality}`;
        }
        fetch(prepareUrl).catch(() => { });
      };

      const prefetch = async () => {
        if ((window as any).electronAPI?.checkCache) {
          const isCached = await (window as any).electronAPI.checkCache(nextSong.id);
          if (!isCached) {
            const isStreamingOnly = !!nextSong.isPodcast || homeMode === 'podcast' || (nextSong.duration && nextSong.duration >= 900);
            if (isStreamingOnly) {
              console.log(`[Prefetch] Lagu berikutnya adalah podcast/durasi panjang, di-skip agar streaming murni.`);
              return;
            }

            console.log(`[Prefetch] Memulai download diam-diam untuk lagu berikutnya: ${nextSong.title}`);
            let streamUrl = `${API_BASE_URL}/api/stream?id=${nextSong.id}`;
            if (settings.audioQuality && settings.audioQuality !== 'auto') {
              streamUrl += `&quality=${settings.audioQuality}`;
            }
            (window as any).electronAPI.cacheAudio(nextSong, streamUrl, true);
          }
        }
      };
      // Pre-resolve URL lebih awal (2.5s) dan download cache lokal setelah 8s agar tidak mengganggu playback utama
      const prepareTimer = setTimeout(prepareNext, 2500);
      const timer = setTimeout(prefetch, 8000);
      return () => {
        clearTimeout(prepareTimer);
        clearTimeout(timer);
      };
    }
  }, [currentIndex, queue]);

  // ─── Listen Along & Presence Sync ───
  const isSyncingRef = useRef(false);
  const pendingSyncRef = useRef(false);
  const syncPresenceRef = useRef<(() => void) | null>(null);
  const queueRef = useRef<any[]>(queue);
  queueRef.current = queue;
  const myCustomStatusRef = useRef(myCustomStatus);
  myCustomStatusRef.current = myCustomStatus;
  const lastHostPartySyncRef = useRef<{ time: number; songId: string | null; isPlaying: boolean }>({ time: 0, songId: null, isPlaying: false });
  const lastActivityRef = useRef<string>('');
  const syncGenRef = useRef(0);
  useEffect(() => {
    if (!discordUser) return;
    let cancelled = false;
    const myGen = ++syncGenRef.current;

    const syncPresence = async () => {
      if (cancelled) return;
      if (isSyncingRef.current) {
        pendingSyncRef.current = true;
        return;
      }
      isSyncingRef.current = true;

      const activeSong = currentSongRef.current;
      const liveIsGuest = isGuest && isGuestPartyRef.current;
      const liveActivePartyId = activePartyIdRef.current;
      const hostFallbackAddedBy = {
        id: discordUser.id,
        name: discordUser.global_name || discordUser.username,
        avatarUrl: getDiscordAvatar(discordUser) || getDefaultDiscordAvatar(discordUser.id, discordUser.username),
      };
      const activeQueue = liveIsGuest
        ? []
        : (queueRef.current || []).slice(0, 50).map((s: any) => {
          if (!s) return s;
          const existingName = s.addedBy?.name || s.addedBy?.username;
          if (s.addedBy && existingName && existingName !== 'undefined') {
            return {
              ...s,
              addedBy: {
                id: s.addedBy.id || hostFallbackAddedBy.id,
                name: existingName,
                avatarUrl: s.addedBy.avatarUrl || s.addedBy.avatar || hostFallbackAddedBy.avatarUrl,
              },
            };
          }
          return s.isAutoplay ? s : { ...s, addedBy: hostFallbackAddedBy };
        });

      if ((window as any).electronAPI) {
        try {
          const avatar = discordUser.avatar
            ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.${String(discordUser.avatar).startsWith('a_') ? 'gif' : 'png'}`
            : getDefaultDiscordAvatar(discordUser.id, discordUser.username);
          const isPlayingNow = audioRef.current ? !audioRef.current.paused : false;

          const progress = audioRef.current?.currentTime || 0;
          const duration = audioRef.current?.duration || 0;

          // Bucket to ~5s to avoid flooding IPC, but still keep progress bar accurate
          const bucket = activeSong
            ? (isPlayingNow ? `${activeSong.id}-${Math.floor(progress / 5)}` : `paused-${activeSong.id}-${Math.floor(progress)}`)
            : 'idle';

          const knownUsers = onlineUsersRef.current || [];
          const withinHostEndCooldown = Date.now() - hostEndedAtRef.current < 12000;
          const hasPartyGuestsNow = !liveIsGuest && !withinHostEndCooldown && !!discordUser && knownUsers.some((u: any) => u.partyId === discordUser.id);
          const isHosting = !liveIsGuest && !!discordUser && (liveActivePartyId === discordUser.id || hasPartyGuestsNow);
          const currentPartyId = liveIsGuest ? liveActivePartyId : (isHosting ? discordUser.id : null);
          const hostFriend = liveIsGuest && liveActivePartyId ? knownUsers.find((u: any) => u.discordId === liveActivePartyId) : null;
          const partyPeersCount = currentPartyId
            ? knownUsers.filter((u: any) => u.partyId === currentPartyId && u.discordId !== discordUser.id).length
            : 0;

          const extraData = {
            discordId: discordUser.id,
            username: discordUser.global_name || discordUser.username,
            partyId: currentPartyId,
            hostId: isGuest ? activePartyId : discordUser.id,
            hostUsername: hostFriend?.username || null,
            partyPeersCount,
            isGuest: isGuest,
            isPlaying: isPlayingNow,
            progress,
            duration,
          };

          if (settings.discordActivityEnabled === false) {
            if (lastActivityRef.current !== 'disabled') {
              (window as any).electronAPI.clearActivity();
              lastActivityRef.current = 'disabled';
            }
          } else {
            if (lastActivityRef.current !== bucket) {
              lastActivityRef.current = bucket;
              if (activeSong) {
                (window as any).electronAPI.setActivity(activeSong, extraData);
              } else {
                (window as any).electronAPI.setActivity(null, extraData);
              }
            }
          }

          if (settings?.performance?.disableSocialSync && !isGuest && !activePartyId) {
            return;
          }

          let users: any[] = [];
          let reqs: any = { incoming: [], outgoing: [] };
          let collabs: any[] = [];
          let queueReqs: any[] = [];
          let syncError = false;

          if ((window as any).electronAPI.unifiedPresenceSync) {
            const unified = await (window as any).electronAPI.unifiedPresenceSync({
              discordId: discordUser.id,
              presenceData: {
                username: discordUser.global_name || discordUser.username,
                avatarUrl: avatar,
                currentSong: activeSong ? {
                  ...activeSong,
                  currentTime: audioRef.current?.currentTime || 0,
                  isPlaying: isPlayingNow,
                  timestamp: Date.now(),
                  crossfade: parseInt(localStorage.getItem('donpollo_crossfade') || '0', 10),
                  loopMode: loopModeRef.current
                } : null,
                partyId: currentPartyId,
                status: userStatus,
                customStatus: myCustomStatusRef.current,
                queue: activeQueue
              },
              isGuest
            });

            syncError = !!unified?.syncError;
            users = unified.onlineUsers || [];
            reqs = unified.joinRequests || { incoming: [], outgoing: [] };
            collabs = unified.collabInvites || [];
            queueReqs = unified.queueRequests || [];
          } else {
            // Fallback for older electron main processes
            await (window as any).electronAPI.updatePresence({
              discordId: discordUser.id,
              username: discordUser.global_name || discordUser.username,
              avatarUrl: avatar,
              currentSong: activeSong ? {
                ...activeSong,
                currentTime: audioRef.current?.currentTime || 0,
                isPlaying: isPlayingNow,
                timestamp: Date.now(),
                crossfade: parseInt(localStorage.getItem('donpollo_crossfade') || '0', 10),
                loopMode: loopModeRef.current
              } : null,
              partyId: currentPartyId,
              status: userStatus,
              customStatus: myCustomStatusRef.current,
              queue: activeQueue
            });
            users = await (window as any).electronAPI.getOnlineUsers(discordUser.id);
            reqs = await (window as any).electronAPI.pollJoinRequests(discordUser.id);
            if ((window as any).electronAPI?.pollCollabInvites) {
              collabs = await (window as any).electronAPI.pollCollabInvites(discordUser.id);
            }
            if (!isGuest) {
              queueReqs = await (window as any).electronAPI.pollQueueRequests(discordUser.id);
            }
          }

          if (cancelled) return;

          const isSyncSuccess = !syncError;
          const postSyncWithinCooldown = Date.now() - hostEndedAtRef.current < 12000;
          const hasActiveGuests = !!discordUser && users.some((u: any) => u.partyId === discordUser.id);
          // Auto-promote Host when friends join directly (online status), respecting cooldown after Host leaves
          if (
            !liveIsGuest &&
            discordUser &&
            liveActivePartyId !== discordUser.id &&
            hasActiveGuests &&
            !postSyncWithinCooldown
          ) {
            hostEmptyPollsRef.current = 0;
            activePartyIdRef.current = discordUser.id;
            setActivePartyId(discordUser.id);
          } else if (!liveIsGuest && discordUser && liveActivePartyId === discordUser.id && isSyncSuccess) {
            // Auto-close empty Host party when all guests have left (with 10s grace after accepting a join request)
            if (hasActiveGuests || Date.now() - hostAcceptedAtRef.current < 10000) {
              hostEmptyPollsRef.current = 0;
            } else {
              hostEmptyPollsRef.current += 1;
              if (hostEmptyPollsRef.current >= 4) {
                hostEmptyPollsRef.current = 0;
                hostEndedAtRef.current = Date.now();
                activePartyIdRef.current = null;
                prevPartyGuestsRef.current.clear();
                prevPartyGuestsInitRef.current = false;
                setActivePartyId(null);
                (window as any).electronAPI?.deleteParty?.(discordUser.id);
              }
            }
          }

          if (isHosting && activeSong) {
            const nowMs = Date.now();
            const lastHp = lastHostPartySyncRef.current;
            const songOrStateChanged = lastHp.songId !== activeSong.id || lastHp.isPlaying !== isPlayingNow;
            if (songOrStateChanged || nowMs - lastHp.time >= 5000) {
              lastHostPartySyncRef.current = { time: nowMs, songId: activeSong.id, isPlaying: isPlayingNow };
              await (window as any).electronAPI.hostParty(
                discordUser.id,
                discordUser.id,
                {
                  ...activeSong,
                  crossfade: parseInt(localStorage.getItem('donpollo_crossfade') || '0', 10),
                  loopMode: loopModeRef.current
                },
                audioRef.current?.currentTime || 0,
                isPlayingNow
              );
            }
          }

          if (users.length > 0) {
            onlineUsersRef.current = users;
            setOnlineUsers(users);
          } else if (!isSyncSuccess && onlineUsersRef.current.length > 0) {
            // Keep previous online users during temporary sync error to avoid flickering / false disconnects
            users = onlineUsersRef.current;
          } else {
            onlineUsersRef.current = [];
            setOnlineUsers([]);
          }

          // Cache online users' info so we can display them even when offline
          let cacheUpdated = false;
          users.forEach((u: any) => {
            if (u.discordId && u.username) {
              collabUserCacheRef.current[u.discordId] = {
                username: u.username,
                avatarUrl: u.avatarUrl || ''
              };
              cacheUpdated = true;
            }
          });
          // Persist to localStorage for next session
          if (cacheUpdated) {
            try { localStorage.setItem('donpollo_collab_user_cache', JSON.stringify(collabUserCacheRef.current)); } catch { }
          }

          // ── Party join/leave notifications on DonPollo Island (for host AND other guests) ──
          const rawIslandLang = localStorage.getItem('donpollo_language');
          const islandLang: Language = (rawIslandLang === 'id' || rawIslandLang === 'en' || rawIslandLang === 'ja' || rawIslandLang === 'ko') ? rawIslandLang : 'id';
          const ti = createTranslator(islandLang);
          const getUserInfo = (userId?: string | null, fallbackName = 'Friend') => {
            const u = userId ? (users.find((x: any) => x.discordId === userId) || collabUserCacheRef.current[userId]) : null;
            const name = u?.username || fallbackName;
            const avatar = u?.avatarUrl || (userId ? getDefaultDiscordAvatar(userId, name) : '');
            return { name, avatar };
          };

          const watchedPartyId = discordUser && (!liveIsGuest ? (postSyncWithinCooldown ? null : liveActivePartyId) : liveActivePartyId);
          if (discordUser && watchedPartyId && isSyncSuccess) {
            const currentGuests = new Map<string, { username: string; avatarUrl: string }>();
            for (const u of users) {
              if (
                u.partyId === watchedPartyId &&
                u.discordId &&
                u.discordId !== discordUser.id &&
                u.discordId !== watchedPartyId
              ) {
                currentGuests.set(u.discordId, {
                  username: u.username || 'Friend',
                  avatarUrl: u.avatarUrl || getDefaultDiscordAvatar(u.discordId, u.username || 'Friend'),
                });
              }
            }
            if (prevPartyGuestsInitRef.current) {
              for (const [gid, info] of currentGuests.entries()) {
                if (!prevPartyGuestsRef.current.has(gid)) {
                  pushIslandAlertRef.current(
                    '',
                    ti('diPartyGuestJoinedTitle', { name: info.username }),
                    ti('diPartyGuestJoinedSub'),
                    info.avatarUrl,
                    5500
                  );
                }
              }
              for (const [gid, info] of prevPartyGuestsRef.current.entries()) {
                if (!currentGuests.has(gid)) {
                  if (recentlyKickedIdsRef.current.has(gid)) {
                    recentlyKickedIdsRef.current.delete(gid);
                    continue;
                  }
                  pushIslandAlertRef.current(
                    '',
                    ti('diPartyGuestLeftTitle', { name: info.username }),
                    ti('diPartyGuestLeftSub'),
                    info.avatarUrl,
                    5500
                  );
                }
              }
            }
            prevPartyGuestsRef.current = currentGuests;
            prevPartyGuestsInitRef.current = true;
          } else {
            prevPartyGuestsRef.current.clear();
            prevPartyGuestsInitRef.current = false;
          }

          // ── Guest-side 2-way queue diff notifications (host & peer additions/removals) ──
          if (liveIsGuest && liveActivePartyId && isSyncSuccess && discordUser) {
            const hostEntry = users.find((u: any) => u.discordId === liveActivePartyId);
            if (hostEntry && Array.isArray(hostEntry.queue)) {
              const hostName = hostEntry.username || 'Host';
              const hostAvatar = hostEntry.avatarUrl || getDefaultDiscordAvatar(liveActivePartyId, hostName);
              const hostCurId = hostEntry.currentSong?.id ? String(hostEntry.currentSong.id) : null;
              const prevCurId = prevHostCurrentSongIdRef.current;

              const currentItems = hostEntry.queue
                .filter((s: any) => s && !s.isAutoplay && (s.id || s.title))
                .map((s: any) => {
                  const sid = s.id ? String(s.id) : '';
                  const title = String(s.title || 'a song');
                  const artist = String(s.artist || '');
                  const rawBy = s.addedBy?.name || s.addedBy?.username;
                  const validBy = rawBy && rawBy !== 'undefined' && rawBy !== 'null' ? String(rawBy) : '';
                  return {
                    key: sid || `${title.toLowerCase()}::${artist.toLowerCase()}`,
                    id: sid,
                    title,
                    artist,
                    addedById: s.addedBy?.id ? String(s.addedBy.id) : undefined,
                    addedByName: validBy || undefined,
                    addedByAvatar: s.addedBy?.avatarUrl || s.addedBy?.avatar || undefined,
                  };
                });

              if (prevHostQueueInitRef.current) {
                const countByKey = (arr: typeof currentItems) => {
                  const m = new Map<string, number>();
                  for (const it of arr) m.set(it.key, (m.get(it.key) || 0) + 1);
                  return m;
                };
                const prevCounts = countByKey(prevHostQueueRef.current);
                const curCounts = countByKey(currentItems);

                const added: typeof currentItems = [];
                const seenAdded = new Map<string, number>();
                for (const it of currentItems) {
                  const extra = (curCounts.get(it.key) || 0) - (prevCounts.get(it.key) || 0);
                  const already = seenAdded.get(it.key) || 0;
                  if (extra > already) {
                    seenAdded.set(it.key, already + 1);
                    // Ignore the active song transitioning in on track change & our own request echo
                    if (it.id && hostCurId && it.id === hostCurId && hostCurId !== prevCurId) continue;
                    if (it.addedById && it.addedById === discordUser.id) continue;
                    added.push(it);
                  }
                }

                const removed: typeof currentItems = [];
                const seenRemoved = new Map<string, number>();
                for (const it of prevHostQueueRef.current) {
                  const deficit = (prevCounts.get(it.key) || 0) - (curCounts.get(it.key) || 0);
                  const already = seenRemoved.get(it.key) || 0;
                  if (deficit > already) {
                    seenRemoved.set(it.key, already + 1);
                    // Ignore songs that just started playing or just finished advancing
                    if (it.id && ((prevCurId && it.id === prevCurId) || (hostCurId && it.id === hostCurId))) continue;
                    removed.push(it);
                  }
                }

                if (added.length === 1) {
                  const item = added[0];
                  const adderName = item.addedByName || hostName;
                  const adderAvatar = item.addedByAvatar || (item.addedById ? getUserInfo(item.addedById, adderName).avatar : hostAvatar);
                  const sArtist = item.artist ? ` ${ti('diBy')} ${item.artist}` : '';
                  const titleText = ti('diPartyJustAdded', { name: adderName });
                  const subText = `${item.title}${sArtist}`;
                  showToast(`${titleText} ${subText}`, 'success');
                  pushIslandAlertRef.current('', titleText, subText, adderAvatar, 5500);
                } else if (added.length > 1) {
                  const titleText = ti('diPartyBulkAddedTitle', { name: hostName, count: String(added.length) });
                  const subText = ti('diPartyBulkAddedSub');
                  showToast(titleText, 'success');
                  pushIslandAlertRef.current('', titleText, subText, hostAvatar, 5500);
                } else if (removed.length >= 2 && currentItems.length <= 1) {
                  const titleText = ti('diPartyClearedTitle', { name: hostName });
                  const subText = ti('diPartyClearedSub');
                  showToast(titleText, 'error');
                  pushIslandAlertRef.current('', titleText, subText, hostAvatar, 5500);
                } else if (removed.length === 1) {
                  const item = removed[0];
                  const sArtist = item.artist ? ` ${ti('diBy')} ${item.artist}` : '';
                  const titleText = ti('diPartyRemovedTitle', { name: hostName });
                  const subText = `${item.title}${sArtist}`;
                  showToast(`${titleText} ${subText}`, 'error');
                  pushIslandAlertRef.current('', titleText, subText, hostAvatar, 5500);
                }
              }

              prevHostQueueRef.current = currentItems;
              prevHostQueueInitRef.current = true;
              prevHostCurrentSongIdRef.current = hostCurId;
            }
          } else {
            prevHostQueueRef.current = [];
            prevHostQueueInitRef.current = false;
            prevHostCurrentSongIdRef.current = null;
          }

          // ── Host-left detection with grace period ──
          // If this client is a guest and the host is no longer in the online user list, handle with grace period
          if (isGuest && activePartyId) {
            const hostStillOnline = users.some((u: any) => u.discordId === activePartyId);
            if (hostStillOnline) {
              hostMissCountRef.current = 0;
            } else if (!syncError) {
              // Increment miss counter even when users.length === 0 so guest doesn't get stuck in a ghost party
              hostMissCountRef.current += 1;
              // 6 consecutive cycles (~9s) of host missing before declaring party ended
              if (hostMissCountRef.current >= 6) {
                const { avatar: hostAvatar } = getUserInfo(activePartyId, 'Host');
                showToast(t('hostLeftParty'), 'error');
                pushIslandAlertRef.current('', ti('diPartyHostLeftTitle'), ti('diPartyHostLeftSub'), hostAvatar, 5500);
                setIsGuest(false);
                setActivePartyId(null);
                hostMissCountRef.current = 0;
                // Stop playback so the guest doesn't keep playing the host's song indefinitely
                if (audioRef.current) audioRef.current.pause();
                setIsPlaying(false);
              }
            }
          } else {
            hostMissCountRef.current = 0;
          }

          // Poll requests
          setJoinRequests(reqs);
          setCollabInvites(collabs);

          // Notify host on DonPollo Island for new incoming join requests
          if (!isGuest && Array.isArray(reqs.incoming)) {
            const liveIds = new Set<string>();
            for (const req of reqs.incoming) {
              if (!req?.id) continue;
              const reqId = String(req.id);
              liveIds.add(reqId);
              if (!notifiedIncomingReqIdsRef.current.has(reqId)) {
                notifiedIncomingReqIdsRef.current.add(reqId);
                const { name: gName, avatar: gAvatar } = getUserInfo(req.guestId, req.guestName || 'Friend');
                pushIslandAlertRef.current(
                  '',
                  ti('diPartyIncomingReqTitle', { name: gName }),
                  ti('diPartyIncomingReqSub'),
                  req.guestAvatar || gAvatar,
                  6000
                );
              }
            }
            for (const oldId of Array.from(notifiedIncomingReqIdsRef.current)) {
              if (!liveIds.has(oldId)) notifiedIncomingReqIdsRef.current.delete(oldId);
            }
          }

          // Handle Guest join/leave/kick/ended responses (process kicked/ended FIRST so stale accepted never re-joins)
          if (reqs.outgoing && reqs.outgoing.length > 0) {
            const allAccepted = reqs.outgoing.filter((r: any) => r.status === 'accepted');
            const allRejected = reqs.outgoing.filter((r: any) => r.status === 'rejected');
            const allKicked = reqs.outgoing.filter((r: any) => r.status === 'kicked');
            const allEnded = reqs.outgoing.filter((r: any) => r.status === 'ended');

            // If we're accepting a fresh request right now, stale 'ended' from an earlier party
            // should still win ONLY if we're currently a guest of that host; otherwise consume it silently.
            const blockedHostIds = new Set<string>([
              ...allKicked.map((r: any) => String(r.hostId || '')),
              ...allEnded.map((r: any) => String(r.hostId || '')),
            ].filter(Boolean));

            if (allKicked.length > 0) {
              if (liveIsGuest && allKicked.some((r: any) => !liveActivePartyId || r.hostId === liveActivePartyId)) {
                const { avatar: hostAvatar } = getUserInfo(allKicked[0].hostId || liveActivePartyId, 'Host');
                showToast(t('kickedFromParty') || 'You have been kicked from the party', 'error');
                pushIslandAlertRef.current('', ti('diPartyKickedTitle'), ti('diPartyKickedSub'), hostAvatar, 5500);
                activePartyIdRef.current = null;
                isGuestPartyRef.current = false;
                prevPartyGuestsRef.current.clear();
                prevPartyGuestsInitRef.current = false;
                prevHostQueueRef.current = [];
                prevHostQueueInitRef.current = false;
                prevHostCurrentSongIdRef.current = null;
                setIsGuest(false);
                setActivePartyId(null);
                if (audioRef.current) audioRef.current.pause();
                // Pause playback since they were kicked
                setIsPlaying(false);
              }
              for (const req of allKicked) {
                await (window as any).electronAPI.respondJoinRequest(req.id, 'consumed');
              }
            }

            if (allEnded.length > 0) {
              if (liveIsGuest && allEnded.some((r: any) => !liveActivePartyId || r.hostId === liveActivePartyId)) {
                const { avatar: hostAvatar } = getUserInfo(allEnded[0].hostId || liveActivePartyId, 'Host');
                showToast(t('hostLeftParty'), 'error');
                pushIslandAlertRef.current('', ti('diPartyHostLeftTitle'), ti('diPartyHostLeftSub'), hostAvatar, 5500);
                activePartyIdRef.current = null;
                isGuestPartyRef.current = false;
                prevPartyGuestsRef.current.clear();
                prevPartyGuestsInitRef.current = false;
                prevHostQueueRef.current = [];
                prevHostQueueInitRef.current = false;
                prevHostCurrentSongIdRef.current = null;
                setIsGuest(false);
                setActivePartyId(null);
                if (audioRef.current) audioRef.current.pause();
                setIsPlaying(false);
              }
              for (const req of allEnded) {
                await (window as any).electronAPI.respondJoinRequest(req.id, 'consumed');
              }
            }

            if (allAccepted.length > 0) {
              const validAccepted = allAccepted.filter((r: any) => !blockedHostIds.has(String(r.hostId || '')));
              if (!liveIsGuest && validAccepted.length > 0) {
                const targetHostId = validAccepted[0].hostId;
                const { name: hostName, avatar: hostAvatar } = getUserInfo(targetHostId, 'Host');
                hostMissCountRef.current = 0;
                syncingGuestSongIdRef.current = null;
                activePartyIdRef.current = targetHostId;
                isGuestPartyRef.current = true;
                setActivePartyId(targetHostId);
                setIsGuest(true);
                showToast(t('nowListeningWith') + '...', 'success');
                pushIslandAlertRef.current(
                  '',
                  ti('diPartyJoinedHostTitle', { name: hostName }),
                  ti('diPartyJoinedHostSub'),
                  hostAvatar,
                  5500
                );
              }
              for (const req of allAccepted) {
                await (window as any).electronAPI.respondJoinRequest(req.id, 'consumed');
              }
            }

            if (allRejected.length > 0) {
              const { name: hostName, avatar: hostAvatar } = getUserInfo(allRejected[0].hostId, 'Host');
              showToast(t('joinRequestRejected'), 'error');
              pushIslandAlertRef.current('', hostName, ti('diPartyReqRejectedSub'), hostAvatar, 5500);
              for (const req of allRejected) {
                await (window as any).electronAPI.respondJoinRequest(req.id, 'consumed');
              }
            }
          }

          // Handle Queue requests
          if (!isGuest && queueReqs && queueReqs.length > 0) {
            const newSongs = queueReqs.map((r: any) => {
              const guestUser = users.find((u: any) => u.discordId === r.guestId);
              return {
                ...r.songData,
                addedBy: {
                  id: r.guestId,
                  name: r.guestName,
                  avatarUrl: guestUser?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.guestName)}`
                }
              };
            });

            setQueue((prevQueue: any[]) => [...prevQueue, ...newSongs]);
            setOriginalQueue((prevQueue: any[]) => [...prevQueue, ...newSongs]);

            for (const req of queueReqs) {
              const sTitle = req.songData?.title || 'a song';
              const sArtist = req.songData?.artist ? ` ${ti('diBy')} ${req.songData.artist}` : '';
              const { avatar: gAvatar } = getUserInfo(req.guestId, req.guestName || 'Friend');
              showToast(`${ti('diPartyJustAdded', { name: req.guestName })} ${sTitle}${sArtist}`, 'success');
              pushIslandAlertRef.current('', ti('diPartyJustAdded', { name: req.guestName }), `${sTitle}${sArtist}`, gAvatar);
              await (window as any).electronAPI.respondQueueRequest(req.id, 'consumed');
            }
          }

        } catch (e) {
          console.error('Failed to sync presence', e);
        } finally {
          if (syncGenRef.current === myGen) {
            isSyncingRef.current = false;
            if (!cancelled && pendingSyncRef.current) {
              pendingSyncRef.current = false;
              syncPresence();
            }
          }
        }
      } else {
        if (syncGenRef.current === myGen) isSyncingRef.current = false;
      }
    };

    if (settings?.performance?.disableSocialSync && !isGuest && !activePartyId) {
      setOnlineUsers([]);
      (window as any).electronAPI?.notifyClosing?.(discordUser.id);
    }

    syncPresenceRef.current = syncPresence;
    syncPresence();
    let presenceInterval: ReturnType<typeof setInterval>;

    const setupInterval = () => {
      if (presenceInterval) clearInterval(presenceInterval);
      const isHosting = !isGuest && !!discordUser && activePartyId === discordUser.id;
      const isParty = isGuest || !!activePartyId || isHosting;
      if (settings?.performance?.disableSocialSync && !isParty) return;
      // Untuk Listen Along / Party: SELALU 1.5 detik (1500ms) agar sinkronisasi pemutaran dengan teman tetap instan dan presisi
      const isHidden = !isParty && typeof document !== 'undefined' && document.visibilityState === 'hidden';
      const intervalMs = isParty ? 1500 : (isHidden ? 20000 : 5000);
      presenceInterval = setInterval(syncPresence, intervalMs);
    };

    if (!settings?.performance?.disableSocialSync || isGuest || !!activePartyId) {
      setupInterval();
    }

    const handleVisibilityChange = () => {
      if (settings?.performance?.disableSocialSync && !isGuest && !activePartyId) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        syncPresence();
      }
      setupInterval();
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      cancelled = true;
      if (syncGenRef.current === myGen) {
        isSyncingRef.current = false;
        pendingSyncRef.current = false;
      }
      if (syncPresenceRef.current === syncPresence) {
        syncPresenceRef.current = null;
      }
      if (presenceInterval) clearInterval(presenceInterval);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [discordUser, activePartyId, userStatus, isGuest, settings.discordActivityEnabled, settings?.performance?.disableSocialSync]);

  useEffect(() => {
    if (discordUser && syncPresenceRef.current) {
      syncPresenceRef.current();
    }
  }, [isPlaying, currentSong?.id, discordUser?.id]);

  // Segera broadcast ke party saat Host ganti lagu atau play/pause tanpa mereset timer interval
  useEffect(() => {
    if (!isGuest && discordUser && activePartyId === discordUser.id) {
      syncPresenceRef.current?.();
    }
  }, [currentSong?.id, isPlaying, isGuest, discordUser, activePartyId]);

  // ─── Lyrics ──────────────────────────────────────────────────
  const [lyricsData, setLyricsData] = useState<{ time: number, text: string, romanizedText?: string, romanizedWords?: LyricWord[], isInstrumental?: boolean, words?: LyricWord[] }[] | null>(null);
  const [lyricsContributor, setLyricsContributor] = useState<string | null>(null);
  const [showRomanized, setShowRomanizedState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('donpollo_show_romanized');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });
  const romanizedReqIdRef = useRef<number>(-1);
  const setShowRomanized = useCallback((val: boolean) => {
    if (val && settingsRef.current?.performance?.disableAutoRomanization) {
      showToast(t('perfOptDisableRomanize'), 'error');
      return;
    }
    setShowRomanizedState(val);
    try { localStorage.setItem('donpollo_show_romanized', String(val)); } catch { }
  }, []);
  const [isLyricsOverlayOpen, setIsLyricsOverlayOpen] = useState(false);
  const [isLyricsOverlayLocked, setIsLyricsOverlayLocked] = useState(true);
  const [isDynamicIslandOpen, setIsDynamicIslandOpen] = useState<boolean>(() => {
    try {
      const s = JSON.parse(localStorage.getItem('donpollo_settings') || '{}');
      return Boolean(s?.dynamicIslandEnabled);
    } catch {
      return false;
    }
  });
  const [islandAlert, setIslandAlert] = useState<{
    id: number;
    kicker: string;
    title: string;
    sub: string;
    cover: string;
    durationMs: number;
  } | null>(null);
  const islandAlertTimerRef = useRef<number | null>(null);

  const pushIslandAlert = useCallback((kicker: string, title: string, sub: string, cover = '', durationMs = 5500) => {
    setIslandAlert({ id: Date.now() + Math.random(), kicker, title, sub, cover, durationMs });
    if (islandAlertTimerRef.current) window.clearTimeout(islandAlertTimerRef.current);
    islandAlertTimerRef.current = window.setTimeout(() => setIslandAlert(null), durationMs);
  }, []);
  pushIslandAlertRef.current = pushIslandAlert;
  const [showWordLyricsEditor, setShowWordLyricsEditor] = useState(false);
  const [isLyricsQaAdmin, setIsLyricsQaAdmin] = useState(false);
  const [pendingLyricsQaCount, setPendingLyricsQaCount] = useState(0);
  const isLyricsQaAdminRef = useRef(false);
  isLyricsQaAdminRef.current = isLyricsQaAdmin;
  const secretAdminClicksRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const handleSecretLogoClick = useCallback(() => {
    if (!isLyricsQaAdminRef.current) return;
    const now = Date.now();
    const cur = secretAdminClicksRef.current;
    const nextCount = now - cur.lastAt <= 1800 ? cur.count + 1 : 1;
    secretAdminClicksRef.current = { count: nextCount, lastAt: now };
    if (nextCount >= 5) {
      secretAdminClicksRef.current = { count: 0, lastAt: 0 };
      navigate('qa-review');
    }
  }, []);
  const [plainLyrics, setPlainLyrics] = useState<string>('');
  const [lyricsOffset, setLyricsOffset] = useState<number>(0);

  // ─── Podcast Speed & Custom EQ Presets ───────────────────────
  const [podcastSpeed, setPodcastSpeed] = useState<number>(() => {
    try { return parseFloat(localStorage.getItem('donpollo_podcast_speed') || '1') || 1; } catch { return 1; }
  });
  const [customEqPresets, setCustomEqPresets] = useState<{ name: string; bands: number[] }[]>(() => {
    try { return JSON.parse(localStorage.getItem('donpollo_custom_eq_presets') || '[]'); } catch { return []; }
  });
  const [newEqPresetName, setNewEqPresetName] = useState('');
  const lastPodcastSaveRef = useRef<number>(0);

  const getSavedLyricsOffset = (songId?: string | null): number | null => {
    if (!songId) return null;
    try {
      const map = JSON.parse(localStorage.getItem('donpollo_lyrics_offsets') || '{}');
      return typeof map[songId] === 'number' ? map[songId] : null;
    } catch { return null; }
  };

  const updateAndSaveLyricsOffset = (deltaOrZero: number, isReset = false) => {
    setLyricsOffset(prev => {
      const next = isReset ? 0 : Math.round((prev + deltaOrZero) * 10) / 10;
      const sid = currentSongRef.current?.id;
      if (sid) {
        try {
          const map = JSON.parse(localStorage.getItem('donpollo_lyrics_offsets') || '{}');
          if (next === 0) delete map[sid];
          else map[sid] = next;
          localStorage.setItem('donpollo_lyrics_offsets', JSON.stringify(map));
        } catch { }
      }
      return next;
    });
  };

  const getSavedPodcastProgress = (epId?: string | null): number => {
    if (!epId) return 0;
    try {
      const map = JSON.parse(localStorage.getItem('donpollo_podcast_progress') || '{}');
      const entry = map[epId];
      if (!entry || typeof entry.time !== 'number') return 0;
      if (entry.duration && entry.time >= entry.duration * 0.95) return 0;
      return entry.time > 5 ? entry.time : 0;
    } catch { return 0; }
  };

  const savePodcastProgress = (epId?: string | null, time?: number, dur?: number) => {
    if (!epId || typeof time !== 'number' || time < 5) return;
    try {
      const map = JSON.parse(localStorage.getItem('donpollo_podcast_progress') || '{}');
      map[epId] = { time: Math.floor(time), duration: dur || 0, updatedAt: Date.now() };
      const entries = Object.entries(map);
      if (entries.length > 60) {
        entries.sort((a: any, b: any) => (a[1].updatedAt || 0) - (b[1].updatedAt || 0));
        localStorage.setItem('donpollo_podcast_progress', JSON.stringify(Object.fromEntries(entries.slice(-60))));
      } else {
        localStorage.setItem('donpollo_podcast_progress', JSON.stringify(map));
      }
    } catch { }
  };
  const sidebarLyricsRef = useRef<HTMLDivElement>(null);
  const widgetLyricsRef = useRef<HTMLDivElement>(null);

  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const userScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showWidgetOverlay, setShowWidgetOverlay] = useState(false);
  const [showVibeCheck, setShowVibeCheck] = useState(false);
  const [showWrappedStory, setShowWrappedStory] = useState(false);
  const [wrappedStoryIndex, setWrappedStoryIndex] = useState(0);

  useEffect(() => {
    if (!showWrappedStory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Arrow/space navigation lives inside WrappedStoryModal (slide count is dynamic)
      if (e.key === 'Escape') {
        setShowWrappedStory(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showWrappedStory]);

  const songsPlayedInSessionRef = useRef<number>(0);
  const playTrackerRef = useRef<{
    sessionKey: string;
    song: any | null;
    accumulatedSec: number;
    counted: boolean;
    flushedSec: number;
    lastTickAt: number;
  }>({
    sessionKey: `${Date.now()}_init`,
    song: null,
    accumulatedSec: 0,
    counted: false,
    flushedSec: 0,
    lastTickAt: 0,
  });

  // ─── Queue State Moved Up

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeAudioRef = useRef<HTMLAudioElement | null>(null);
  const isCrossfadingRef = useRef(false);
  const fadeIntervalsRef = useRef<{ out: any, in: any }>({ out: null, in: null });
  const currentSongRef = useRef<any>(null);
  currentSongRef.current = currentSong;
  const executePlayRef = useRef<any>(null);
  const recoveryAttemptsRef = useRef<Record<string, number>>({});
  const playSessionIdRef = useRef<number>(0);
  const initialPlayHandlingRef = useRef<number>(0);
  const lastPausedAtRef = useRef<number>(0);
  const pendingResumeTimeRef = useRef<number | null>(null);
  const sessionRestoredForUserRef = useRef<string | null | undefined>(undefined);
  const lastSessionSaveAtRef = useRef<number>(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const filtersRef = useRef<BiquadFilterNode[]>([]);
  const compressorNodeRef = useRef<DynamicsCompressorNode | null>(null);
  const autoGainNodeRef = useRef<GainNode | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settingsRef = useRef<any>(settings);
  settingsRef.current = settings;

  const setupAudioContext = (audio: HTMLAudioElement) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = audioContextRef.current || new AudioContextClass();
      audioContextRef.current = ctx;

      if ((audio as any)._webaudio_connected) return;

      const source = ctx.createMediaElementSource(audio);
      (audio as any)._webaudio_connected = true;
      (audio as any)._webaudio_source = source;
      sourceNodeRef.current = source;

      if (!autoGainNodeRef.current) {
        const gainNode = ctx.createGain();
        gainNode.gain.value = settings.normalizeAudio ? 2.0 : 1.0;
        autoGainNodeRef.current = gainNode;
      }

      if (!compressorNodeRef.current) {
        const comp = ctx.createDynamicsCompressor();
        // Smooth soft-knee limiter for loudness normalization without harsh pumping
        if (settings.normalizeAudio) {
          comp.threshold.value = -14;
          comp.knee.value = 24;
          comp.ratio.value = 8;
          comp.attack.value = 0.005;
          comp.release.value = 0.2;
        } else {
          comp.threshold.value = 0;
          comp.ratio.value = 1;
        }
        compressorNodeRef.current = comp;
      }

      if (!filtersRef.current || filtersRef.current.length === 0) {
        const freqs = [60, 230, 910, 3600, 14000];
        const newFilters = freqs.map(freq => {
          const filter = ctx.createBiquadFilter();
          filter.type = 'peaking';
          filter.frequency.value = freq;
          filter.Q.value = 1.0;
          filter.gain.value = 0;
          return filter;
        });
        filtersRef.current = newFilters;

        let prevNode: AudioNode = source;
        for (const filter of newFilters) {
          prevNode.connect(filter);
          prevNode = filter;
        }
        prevNode.connect(autoGainNodeRef.current);
        autoGainNodeRef.current.connect(compressorNodeRef.current);

        if (!analyserNodeRef.current) {
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.8;
          analyserNodeRef.current = analyser;
        }

        compressorNodeRef.current.connect(analyserNodeRef.current);
        analyserNodeRef.current.connect(ctx.destination);
      } else {
        source.connect(filtersRef.current[0]);
        // compressor is already connected
      }

      const isEqEnabled = settings.eqEnabled;
      const bands = settings.eqBands || [0, 0, 0, 0, 0];
      filtersRef.current.forEach((f, i) => {
        f.gain.value = isEqEnabled ? bands[i] : 0;
      });

      if (settings.audioOutputDeviceId && typeof (ctx as any).setSinkId === 'function') {
        const targetId = settings.audioOutputDeviceId === 'default' ? '' : settings.audioOutputDeviceId;
        (ctx as any).setSinkId(targetId).catch((err: any) => console.warn('setSinkId ctx failed', err));
      }
    } catch (e) {
      console.error('AudioContext setup failed', e);
    }
  };

  const applyAudioOutputDevice = useCallback(async (deviceId?: string) => {
    const targetId = (!deviceId || deviceId === 'default') ? '' : deviceId;

    if (audioRef.current && typeof (audioRef.current as any).setSinkId === 'function') {
      try {
        await (audioRef.current as any).setSinkId(targetId);
      } catch (err) {
        console.warn('Failed to setSinkId on audio element:', err);
      }
    }

    if (audioContextRef.current && typeof (audioContextRef.current as any).setSinkId === 'function') {
      try {
        await (audioContextRef.current as any).setSinkId(targetId);
      } catch (err) {
        console.warn('Failed to setSinkId on AudioContext:', err);
      }
    }
  }, []);

  const loadAudioOutputDevices = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      setIsRefreshingAudioDevices(true);
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioOutputs = devices.filter(d => d.kind === 'audiooutput');

      // Deduplicate by deviceId
      const uniqueOutputs = audioOutputs.filter((dev, idx, arr) =>
        arr.findIndex(d => d.deviceId === dev.deviceId) === idx
      );
      setAudioOutputDevices(uniqueOutputs);

      // Check if selected device still exists
      const savedDeviceId = settings.audioOutputDeviceId;
      if (savedDeviceId && savedDeviceId !== 'default') {
        const stillConnected = uniqueOutputs.some(d => d.deviceId === savedDeviceId);
        if (!stillConnected) {
          setSettings((prev: any) => {
            const updated = { ...prev, audioOutputDeviceId: 'default' };
            localStorage.setItem('donpollo_settings', JSON.stringify(updated));
            return updated;
          });
          applyAudioOutputDevice('default');
        }
      }
    } catch (err) {
      console.warn('Failed to enumerate audio devices:', err);
    } finally {
      setIsRefreshingAudioDevices(false);
    }
  }, [settings.audioOutputDeviceId, applyAudioOutputDevice]);

  const loadAudioOutputDevicesRef = useRef(loadAudioOutputDevices);
  loadAudioOutputDevicesRef.current = loadAudioOutputDevices;

  useEffect(() => {
    loadAudioOutputDevicesRef.current();

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
      const handleDeviceChange = () => {
        loadAudioOutputDevicesRef.current();
      };
      navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
      };
    }
  }, []);

  useEffect(() => {
    if (settings.audioOutputDeviceId !== undefined) {
      applyAudioOutputDevice(settings.audioOutputDeviceId);
    }
  }, [settings.audioOutputDeviceId, applyAudioOutputDevice]);
  const recentScrollRef = useRef<HTMLDivElement>(null);

  const scrollSlider = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const amount = direction === 'right' ? 480 : -480;
      ref.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  // ─── Context Menu ──────────────────────────────────────────────
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; song: any; mode?: 'default' | 'queue'; queueIndex?: number } | null>(null);

  useEffect(() => {
    const closeAllContextMenus = () => {
      setContextMenu(prev => prev ? null : prev);
      setPlaylistContextMenu(prev => prev ? null : prev);
    };

    const handlePointerDown = (e: MouseEvent | PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.context-menu')) {
        return;
      }
      closeAllContextMenus();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllContextMenus();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('.context-menu')) {
        closeAllContextMenus();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('click', handlePointerDown, true);
    window.addEventListener('contextmenu', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { capture: true, passive: true });
    window.addEventListener('blur', closeAllContextMenus);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('click', handlePointerDown, true);
      window.removeEventListener('contextmenu', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel, true);
      window.removeEventListener('blur', closeAllContextMenus);
    };
  }, []);

  // ─── Persist Data ────────────────────────────────────────────
  const userRef = useRef(discordUser);
  userRef.current = discordUser;
  const loadedUserIdRef = useRef<string | null | undefined>(undefined);

  const safeSetStorage = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      console.warn(`localStorage write failed [${key}]:`, err);
    }
  };

  useEffect(() => {
    const activeId = discordUser?.id || null;
    const suffix = activeId ? `_${activeId}` : '';

    try {
      const hist = localStorage.getItem(`donpollo_history${suffix}`);
      setPlayHistory(hist ? JSON.parse(hist) : []);
    } catch { setPlayHistory([]); }

    try {
      const liked = localStorage.getItem(`donpollo_liked${suffix}`);
      setLikedSongs(liked ? JSON.parse(liked) : []);
    } catch { setLikedSongs([]); }

    // Immediately hydrate playlists from cache (always reset when switching to an account with no cache)
    try {
      const pl = localStorage.getItem(`donpollo_playlists${suffix}`);
      const parsed = pl ? JSON.parse(pl) : [];
      setPlaylists(Array.isArray(parsed) ? parsed : []);
    } catch { setPlaylists([]); }

    try {
      const fa = localStorage.getItem(`donpollo_followed_artists${suffix}`);
      setFollowedArtists(fa ? JSON.parse(fa) : []);
    } catch { setFollowedArtists([]); }

    try {
      const sa = localStorage.getItem(`donpollo_saved_albums${suffix}`);
      setSavedAlbums(sa ? JSON.parse(sa) : []);
    } catch { setSavedAlbums([]); }

    loadedUserIdRef.current = activeId;
  }, [discordUser?.id]);

  useEffect(() => {
    const activeId = userRef.current?.id || null;
    if (loadedUserIdRef.current !== activeId) return;
    const suffix = activeId ? `_${activeId}` : '';
    safeSetStorage(`donpollo_history${suffix}`, JSON.stringify(playHistory));
  }, [playHistory]);

  useEffect(() => {
    const activeId = userRef.current?.id || null;
    if (loadedUserIdRef.current !== activeId) return;
    const suffix = activeId ? `_${activeId}` : '';
    safeSetStorage(`donpollo_playlists${suffix}`, JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    const activeId = userRef.current?.id || null;
    if (loadedUserIdRef.current !== activeId) return;
    const suffix = activeId ? `_${activeId}` : '';
    safeSetStorage(`donpollo_liked${suffix}`, JSON.stringify(likedSongs));
  }, [likedSongs]);

  useEffect(() => {
    const activeId = userRef.current?.id || null;
    if (loadedUserIdRef.current !== activeId) return;
    const suffix = activeId ? `_${activeId}` : '';
    safeSetStorage(`donpollo_followed_artists${suffix}`, JSON.stringify(followedArtists));
  }, [followedArtists]);

  // Backfill or upgrade avatar for followed artists once ArtistPage info/tracks load
  useEffect(() => {
    if (!activeArtist || isArtistPodcast) return;
    const bestAvatar =
      artistOfficialInfo?.avatar ||
      artistAlbums[0]?.cover ||
      artistSongs[0]?.thumbnail ||
      artistSongs[0]?.cover ||
      '';
    if (!bestAvatar) return;
    const norm = activeArtist.trim().toLowerCase();
    setFollowedArtists((prev) => {
      let changed = false;
      const next = prev.map((a) => {
        if (
          a.name.trim().toLowerCase() === norm &&
          (!a.avatar || (artistOfficialInfo?.avatar && a.avatar !== artistOfficialInfo.avatar))
        ) {
          changed = true;
          return {
            ...a,
            avatar: bestAvatar,
            subtitle: a.subtitle || artistOfficialInfo?.subtitle,
            browseId: a.browseId || artistOfficialInfo?.browseId,
          };
        }
        return a;
      });
      return changed ? next : prev;
    });
  }, [activeArtist, isArtistPodcast, artistOfficialInfo, artistAlbums, artistSongs]);

  useEffect(() => {
    const activeId = userRef.current?.id || null;
    if (loadedUserIdRef.current !== activeId) return;
    const suffix = activeId ? `_${activeId}` : '';
    safeSetStorage(`donpollo_saved_albums${suffix}`, JSON.stringify(savedAlbums));
  }, [savedAlbums]);

  // --- Profile Syncing ---
  const syncPayloadRef = useRef({ likedSongs, playHistory, totalListenSeconds, settings, savedPlaylists, following });
  useEffect(() => {
    syncPayloadRef.current = { likedSongs, playHistory, totalListenSeconds, settings, savedPlaylists, following };
  }, [likedSongs, playHistory, totalListenSeconds, settings, savedPlaylists, following]);

  useEffect(() => {
    if (!discordUser || !(window as any).electronAPI?.updateProfile) return;
    let hasLoaded = false;

    // Fetch own profile on mount to get saved playlists and following
    if ((window as any).electronAPI?.getProfile) {
      (window as any).electronAPI.getProfile(discordUser.id).then((p: any) => {
        if (p) {
          if (p.savedPlaylists) setSavedPlaylists(p.savedPlaylists);
          if (p.following) setFollowing(p.following);
          if (p.stats && typeof p.stats.totalListenSeconds === 'number') {
            setTotalListenSeconds(prev => {
              const next = Math.max(prev, p.stats.totalListenSeconds);
              const suffix = discordUser ? `_${discordUser.id}` : '';
              try {
                localStorage.setItem(`donpollo_listen_seconds${suffix}`, String(next));
                localStorage.setItem('donpollo_listen_seconds', String(next));
              } catch (e) { }
              return next;
            });
          }
        }
        hasLoaded = true;
      });
    } else {
      hasLoaded = true;
    }

    let lastSyncedJson = '';
    const syncProfile = async () => {
      if (!hasLoaded) return;
      const payload = syncPayloadRef.current;
      // Dirty check: only send update if user profile data meaningfully changed!
      const currentJson = JSON.stringify({
        likedCount: payload.likedSongs.length,
        histCount: payload.playHistory.length,
        listenMinutes: Math.floor(payload.totalListenSeconds / 60),
        saved: payload.savedPlaylists,
        following: payload.following
      });
      if (currentJson === lastSyncedJson) return;
      lastSyncedJson = currentJson;

      const stats = { playHistory: payload.playHistory.slice(0, 100), totalListenSeconds: payload.totalListenSeconds };
      await (window as any).electronAPI.updateProfile({
        discordId: discordUser.id,
        username: discordUser.global_name || discordUser.username,
        avatarUrl: discordUser.avatar ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png` : '',
        likedSongs: payload.likedSongs,
        stats,
        privacySettings: payload.settings.privacySettings || { publicLikedSongs: true, publicStats: true },
        savedPlaylists: payload.savedPlaylists,
        following: payload.following
      });
    };

    const interval = setInterval(syncProfile, 30000); // Sync every 30 seconds
    return () => clearInterval(interval);
  }, [discordUser]);

  const profileCacheRef = useRef<Record<string, { data: any; percentile: any; ts: number }>>({});

  useEffect(() => {
    if (activePage !== 'profile' || !activeProfileId) return;
    fetch(`${API_BASE_URL}/api/lyrics/contributor/stats?discord_id=${encodeURIComponent(activeProfileId)}`)
      .then((r) => (r.ok ? r.json() : { approvedCount: 0 }))
      .then((d) => setProfileApprovedLyricsCount(Number(d?.approvedCount || 0)))
      .catch(() => setProfileApprovedLyricsCount(0));
    const cached = profileCacheRef.current[activeProfileId];
    const isFresh = cached && Date.now() - cached.ts < 20000;
    if (cached) {
      setProfileData(cached.data);
      setListenerPercentile(cached.percentile);
      setIsLoadingProfile(false);
    } else {
      setIsLoadingProfile(true);
    }

    if ((window as any).electronAPI?.getProfile) {
      if (isFresh) return;
      let cancelled = false;
      const profilePromise = (window as any).electronAPI.getProfile(activeProfileId);
      const percPromise = (window as any).electronAPI.getUserPercentile
        ? (window as any).electronAPI.getUserPercentile(activeProfileId).catch(() => null)
        : Promise.resolve(null);

      Promise.all([profilePromise, percPromise]).then(([data, perc]) => {
        if (cancelled) return;
        if (settingsRef.current?.performance?.autoTrimMemory) {
          const profKeys = Object.keys(profileCacheRef.current);
          if (profKeys.length >= 30) {
            delete profileCacheRef.current[profKeys[0]];
          }
        }
        profileCacheRef.current[activeProfileId] = { data, percentile: perc, ts: Date.now() };
        setProfileData(data);
        if (perc !== null) setListenerPercentile(perc);
        setIsLoadingProfile(false);
      }).catch(() => {
        if (cancelled) return;
        if (!cached) setProfileData(null);
        setIsLoadingProfile(false);
      });
      return () => { cancelled = true; };
    } else {
      setIsLoadingProfile(false);
    }
  }, [activePage, activeProfileId]);

  useEffect(() => {
    const persistedSettings = (isGuest && savedGuestCrossfadeRef.current !== null)
      ? { ...settings, crossfade: savedGuestCrossfadeRef.current, volume }
      : { ...settings, volume };
    localStorage.setItem('donpollo_settings', JSON.stringify(persistedSettings));
  }, [settings, volume, isGuest]);

  // Sync opt-in Performance & RAM Saver modes (completely inactive in Normal mode)
  useEffect(() => {
    const perf: PerformanceConfig = normalizePerformanceConfig(settings?.performance);
    setCompactThumbnailMode(perf.compactThumbnails);
    document.body.classList.toggle('ram-reduced-gpu', perf.reducedGpuEffects);
    document.body.classList.toggle('ram-pause-hidden', perf.pauseWhenHidden);
    document.body.classList.toggle('ram-no-animations', perf.disableAnimations);

    const syncVisibility = () => {
      document.body.classList.toggle('app-hidden', document.hidden);
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      document.body.classList.remove('app-hidden');
    };
  }, [settings?.performance]);

  // Pull authoritative performance config from Electron config.json on startup
  useEffect(() => {
    const api = (window as any).electronAPI;
    if (!api?.getPerformanceConfig) return;
    api.getPerformanceConfig().then((diskCfg: any) => {
      if (!diskCfg) return;
      const normalized = normalizePerformanceConfig(diskCfg);
      setSettings((prev: any) => ({ ...prev, performance: normalized }));
    }).catch(() => { });
  }, []);

  const handleApplyPerformanceConfig = async (nextPerf: PerformanceConfig, shouldRestart: boolean) => {
    const normalized = normalizePerformanceConfig(nextPerf);
    const updatedSettings = { ...settings, volume, performance: normalized };
    setSettings(updatedSettings);
    try {
      localStorage.setItem('donpollo_settings', JSON.stringify(updatedSettings));
    } catch { }
    const api = (window as any).electronAPI;
    if (api?.setPerformanceConfig) {
      await api.setPerformanceConfig(normalized);
    }
    if (shouldRestart) {
      if (api?.relaunchApp) {
        await api.relaunchApp();
      } else {
        window.location.reload();
      }
    }
  };

  //   // --- Listen time tracker (batched to avoid 1Hz full-App re-renders)
  const listenSecondsRef = useRef(totalListenSeconds);
  useEffect(() => {
    listenSecondsRef.current = totalListenSeconds;
  }, [totalListenSeconds]);

  useEffect(() => {
    if (!isPlaying) return;
    let lastTick = Date.now();
    const suffix = discordUser?.id ? `_${discordUser.id}` : '';

    const flushListenTime = () => {
      const now = Date.now();
      const elapsedSec = Math.floor((now - lastTick) / 1000);
      if (elapsedSec <= 0) return;
      lastTick += elapsedSec * 1000;
      const next = listenSecondsRef.current + elapsedSec;
      listenSecondsRef.current = next;
      setTotalListenSeconds(next);
      try {
        localStorage.setItem(`donpollo_listen_seconds${suffix}`, String(next));
      } catch { }
    };

    const interval = setInterval(flushListenTime, 10000);
    window.addEventListener('beforeunload', flushListenTime);
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', flushListenTime);
      flushListenTime();
    };
  }, [isPlaying, discordUser?.id]);

  // ─── Recommendations ─────────────────────────────────────────
  const lastRecQueryRef = useRef<string>('');
  useEffect(() => {
    if (!FEATURE_FLAGS.ENABLE_DAILY_MIX_SHELF) return;
    const fetchRecs = async () => {
      let query = 'Pop Hits 2024';
      if (playHistory.length > 0) {
        const item = playHistory[0];
        let realArtist = item.artist || '';
        if (item.title && item.title.includes(' - ')) {
          realArtist = item.title.split(' - ')[0].trim();
        }
        query = realArtist || item.title;
      }
      if (query === lastRecQueryRef.current && recommendations.length > 0) {
        return;
      }
      lastRecQueryRef.current = query;
      try {
        const queries = [
          `${query} official audio`,
          `${query} popular songs`
        ];
        const responses = await Promise.all(queries.map(q => fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(q)}`).catch(() => null)));
        const dataArrays = await Promise.all(responses.filter(r => r !== null).map((r: any) => r.json().catch(() => ({}))));

        let combined: any[] = [];
        dataArrays.forEach(data => {
          if (data && data.results) combined = [...combined, ...data.results];
        });

        // Remove duplicates by id
        const unique = combined.filter((item, index, self) => index === self.findIndex((t) => t.id === item.id));
        setRecommendations(unique.slice(0, 25));
      } catch { }
    };
    fetchRecs();
  }, [playHistory]);

  // ─── Discord OAuth Callback Handler ─────────────────────────
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('access_token')) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get('access_token');
      if (token) {
        fetch('https://discord.com/api/users/@me', {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(r => r.json())
          .then((user: DiscordUser) => {
            setDiscordUser(user);
            localStorage.setItem('donpollo_user', JSON.stringify(user));
            localStorage.setItem('donpollo_discord_token', token);
            showToast(`${t('toastWelcome')}, ${user.global_name || user.username}!`, 'user');
            window.history.replaceState(null, '', window.location.pathname);
            setActivePage('home');
          })
          .catch(() => showToast(t('toastDiscordError'), 'error'));
      }
    }
  }, []);

  const discordUserRef = useRef(discordUser);
  discordUserRef.current = discordUser;

  const refreshWrappedData = useCallback(async () => {
    const api = (window as any).electronAPI;
    if (!api?.getAnalytics) return;
    try {
      const uid = discordUserRef.current?.id;
      const data = await api.getAnalytics(uid ? { userId: uid } : undefined);
      if (data) setWrappedData(data);
    } catch { }
  }, []);

  useEffect(() => {
    refreshWrappedData();
  }, [discordUser?.id, refreshWrappedData]);

  const flushPlayTracking = useCallback((forceRefresh = false) => {
    const tracker = playTrackerRef.current;
    if (!tracker.song || !tracker.counted) return;
    const maxDur = tracker.song.duration > 0 ? Math.round(tracker.song.duration * 1.1) : 7200;
    const listenedSeconds = Math.min(Math.max(1, Math.round(tracker.accumulatedSec)), maxDur);
    if (listenedSeconds > tracker.flushedSec) {
      tracker.flushedSec = listenedSeconds;
      const api = (window as any).electronAPI;
      if (api?.trackSong) {
        api.trackSong({
          ...tracker.song,
          playSessionKey: tracker.sessionKey,
          listenedSeconds,
          userId: discordUserRef.current?.id,
        });
      }
      if (forceRefresh) {
        refreshWrappedData();
      }
    }
  }, [refreshWrappedData]);

  const resetPlayTracker = useCallback(() => {
    flushPlayTracking(true);
    playTrackerRef.current = {
      sessionKey: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      song: null,
      accumulatedSec: 0,
      counted: false,
      flushedSec: 0,
      lastTickAt: 0,
    };
  }, [flushPlayTracking]);

  useEffect(() => {
    const handleUnload = () => flushPlayTracking(false);
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [flushPlayTracking]);

  const openWrappedStory = useCallback(() => {
    refreshWrappedData();
    setWrappedStoryIndex(0);
    setShowWrappedStory(true);
  }, [refreshWrappedData]);

  // ─── Audio Setup ─────────────────────────────────────────────
  const setupAudioListeners = useCallback((audio: HTMLAudioElement) => {
    const handleTimeUpdate = () => {
      if (audioRef.current !== audio) return;
      setProgress(audio.currentTime);

      if (currentSongRef.current?.isPodcast) {
        const now = Date.now();
        if (now - lastPodcastSaveRef.current > 5000) {
          lastPodcastSaveRef.current = now;
          savePodcastProgress(currentSongRef.current.id, audio.currentTime, audio.duration);
        }
      }

      if (!audio.paused && currentSongRef.current) {
        const tracker = playTrackerRef.current;
        const now = performance.now();
        if (!tracker.song) {
          tracker.song = currentSongRef.current;
        }
        if (tracker.lastTickAt > 0) {
          const deltaSec = (now - tracker.lastTickAt) / 1000;
          if (deltaSec > 0 && deltaSec < 2.0) {
            tracker.accumulatedSec += deltaSec;
          }
        }
        tracker.lastTickAt = now;

        const dur = currentSongRef.current.duration || audio.duration || 0;
        const threshold = dur > 0 && dur < 50 ? Math.max(10, dur * 0.5) : 30;
        if (!tracker.counted && tracker.accumulatedSec >= threshold) {
          tracker.counted = true;
          songsPlayedInSessionRef.current += 1;
          flushPlayTracking(true);

          const interval = settingsRef.current?.vibeCheckInterval !== undefined ? settingsRef.current.vibeCheckInterval : 15;
          const isEnabled = settingsRef.current?.vibeCheckEnabled !== false;

          if (isEnabled && interval > 0 && songsPlayedInSessionRef.current > 0 && songsPlayedInSessionRef.current % interval === 0) {
            setShowVibeCheck(true);
          }
        }
      } else {
        playTrackerRef.current.lastTickAt = 0;
      }
    };
    const handleEnded = () => {
      if (audioRef.current !== audio) return;
      flushPlayTracking(true);
      handleNextRef.current(true);
    };
    const handleError = async () => {
      if (audioRef.current !== audio) return;
      // Jangan tabrakan dengan recovery awal di play().catch() untuk sesi pemutaran yang sama
      if (initialPlayHandlingRef.current === playSessionIdRef.current) return;
      if (audio.error && currentSongRef.current && executePlayRef.current) {
        const song = currentSongRef.current;
        const songId = song.id;
        const wasLocalCache = (audio.currentSrc || audio.src || '').startsWith('donpollo-cache://');
        if (wasLocalCache && songId && (window as any).electronAPI?.deleteDownloadedSong) {
          console.warn('Corrupt local cache detected, removing:', songId);
          try {
            await (window as any).electronAPI.deleteDownloadedSong(songId);
          } catch { }
        }
        const attempts = recoveryAttemptsRef.current[songId] || 0;
        if (attempts < 1) {
          recoveryAttemptsRef.current[songId] = attempts + 1;
          console.warn("Audio error, attempting auto-recovery...", audio.error);
          executePlayRef.current(song, audio.currentTime);
        } else {
          console.error("Auto-recovery failed. Skipping to next song.");
          setIsPlaying(false);
          handleNextRef.current();
        }
      } else {
        setIsPlaying(false);
      }
    };
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    (audio as any)._donpollo_cleanup = () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const cleanupOldAudioIfTrimEnabled = useCallback((audio: HTMLAudioElement | null) => {
    if (!audio) return;
    audio.pause();
    const cleanup = (audio as any)._donpollo_cleanup;
    if (typeof cleanup === 'function') {
      try { cleanup(); } catch { }
      delete (audio as any)._donpollo_cleanup;
    }
    const sourceNode = (audio as any)._webaudio_source as MediaElementAudioSourceNode | undefined;
    if (sourceNode) {
      try { sourceNode.disconnect(); } catch { }
      delete (audio as any)._webaudio_source;
    }
    audio.removeAttribute('src');
    audio.load();
  }, []);

  const ensureAudioType = (isPodcast: boolean, forceRecreate = false) => {
    const currentIsPodcast = audioRef.current?.dataset.isPodcast === 'true';
    if (!forceRecreate && audioRef.current && currentIsPodcast === isPodcast) return;

    if (audioRef.current) {
      if (audioRef.current !== fadeAudioRef.current) {
        cleanupOldAudioIfTrimEnabled(audioRef.current);
      }
    }

    const audio = new Audio();
    audio.volume = isMuted ? 0 : volume;
    audio.loop = false;
    audio.dataset.isPodcast = isPodcast ? 'true' : 'false';

    if (settings.audioOutputDeviceId && typeof (audio as any).setSinkId === 'function') {
      const targetId = settings.audioOutputDeviceId === 'default' ? '' : settings.audioOutputDeviceId;
      (audio as any).setSinkId(targetId).catch((err: any) => console.warn('setSinkId audio failed', err));
    }

    audioRef.current = audio;
    if (!isPodcast) {
      setupAudioContext(audio);
    }
    setupAudioListeners(audio);
  };

  useEffect(() => {
    ensureAudioType(false);
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, [setupAudioListeners]);

  useEffect(() => {
    if (filtersRef.current.length === 5) {
      const isEqEnabled = settings.eqEnabled;
      const bands = settings.eqBands || [0, 0, 0, 0, 0];
      filtersRef.current.forEach((f, i) => {
        f.gain.value = isEqEnabled ? bands[i] : 0;
      });
    }
  }, [settings.eqEnabled, settings.eqBands]);

  useEffect(() => {
    if (compressorNodeRef.current && autoGainNodeRef.current) {
      const comp = compressorNodeRef.current;
      const gainNode = autoGainNodeRef.current;
      if (settings.normalizeAudio) {
        gainNode.gain.value = 2.0;
        comp.threshold.value = -14;
        comp.knee.value = 24;
        comp.ratio.value = 8;
        comp.attack.value = 0.005;
        comp.release.value = 0.2;
      } else {
        gainNode.gain.value = 1.0;
        comp.threshold.value = 0;
        comp.ratio.value = 1;
      }
    }
  }, [settings.normalizeAudio]);

  // ─── Crossfade Monitor (runs for both Host/solo AND Party Guests following Host's crossfade) ───
  useEffect(() => {
    return () => {
      if (fadeIntervalsRef.current.out) {
        clearInterval(fadeIntervalsRef.current.out);
        fadeIntervalsRef.current.out = undefined;
      }
      if (fadeIntervalsRef.current.in) {
        clearInterval(fadeIntervalsRef.current.in);
        fadeIntervalsRef.current.in = undefined;
      }
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const audio = audioRef.current;
      if (!audio || audio.paused || isCrossfadingRef.current) return;

      const isPartyGuest = isGuest && Boolean(activePartyIdRef.current);
      const effectiveLoopMode = isPartyGuest
        ? (onlineUsersRef.current.find((u: any) => u.discordId === activePartyIdRef.current)?.currentSong?.loopMode || 'off')
        : loopMode;
      if (effectiveLoopMode === 'one') return;

      const hasNext = currentIndex < queue.length - 1 || (effectiveLoopMode === 'all' && queue.length > 0);
      if (!hasNext) return;

      // For Party Guests, read Host's synced crossfade from React state so personal localStorage is never overwritten
      const cfDurRaw = isPartyGuest
        ? (settingsRef.current?.crossfade ?? '0')
        : (localStorage.getItem('donpollo_crossfade') ?? settingsRef.current?.crossfade ?? '0');
      const cfDuration = parseInt(String(cfDurRaw), 10) || 0;

      if (cfDuration > 0 && audio.duration > 0 && audio.currentTime >= audio.duration - cfDuration) {
        isCrossfadingRef.current = true;
        const oldAudio = audio;
        fadeAudioRef.current = oldAudio;

        if (fadeIntervalsRef.current.out) clearInterval(fadeIntervalsRef.current.out);
        if (fadeIntervalsRef.current.in) clearInterval(fadeIntervalsRef.current.in);

        const fadeStep = oldAudio.volume / (cfDuration * 10);
        fadeIntervalsRef.current.out = setInterval(() => {
          if (oldAudio.volume - fadeStep > 0) {
            oldAudio.volume -= fadeStep;
          } else {
            oldAudio.volume = 0;
            cleanupOldAudioIfTrimEnabled(oldAudio);
            clearInterval(fadeIntervalsRef.current.out);
            fadeIntervalsRef.current.out = undefined;
            if (fadeAudioRef.current === oldAudio) fadeAudioRef.current = null;
            isCrossfadingRef.current = false;
          }
        }, 100);

        const nextSong = currentIndex < queue.length - 1 ? queue[currentIndex + 1] : queue[0];
        ensureAudioType(!!nextSong?.isPodcast, true);
        const newAudio = audioRef.current!;
        newAudio.volume = 0;

        const targetVol = isMuted ? 0 : volume;
        if (targetVol > 0) {
          const fadeInStep = targetVol / (cfDuration * 10);
          fadeIntervalsRef.current.in = setInterval(() => {
            if (newAudio.volume + fadeInStep < targetVol) {
              newAudio.volume = Math.min(newAudio.volume + fadeInStep, targetVol);
            } else {
              newAudio.volume = targetVol;
              clearInterval(fadeIntervalsRef.current.in);
              fadeIntervalsRef.current.in = undefined;
            }
          }, 100);
        } else {
          newAudio.volume = 0;
        }

        handleNextRef.current(true);
      }
    }, 500);
    return () => {
      clearInterval(interval);
    };
  }, [isGuest, activePartyId, queue, currentIndex, volume, isMuted, loopMode, setupAudioListeners]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.loop = false;
    }
  }, [volume, isMuted, loopMode]);

  useEffect(() => {
    if (activePage === 'settings' && (window as any).electronAPI?.getCacheSize) {
      (window as any).electronAPI.getCacheSize().then(setCacheSize);
      if ((window as any).electronAPI.getCachePath) {
        (window as any).electronAPI.getCachePath().then(setCachePath);
      }
    }
  }, [activePage]);

  useEffect(() => {
    let unsub: any;
    const api = (window as any).electronAPI;
    if (api && api.onMiniPlayerMode) {
      unsub = api.onMiniPlayerMode((_event: any, mode: boolean) => {
        setIsWidgetMode(mode);
        if (mode) setActivePage('home');
      });
    }
    return () => {
      if (unsub) unsub();
    };
  }, []);

  useEffect(() => {
    if (isWidgetMode) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => { });
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
      }
    }
  }, [isWidgetMode]);

  // ─── Lyrics Auto-Scroll (runs only when active line changes) ────
  const activeAutoScrollLyricIdx = useMemo(() => {
    if (isUserScrolling || !lyricsData || (rightSidebarMode !== 'lyrics' && !isWidgetMode)) {
      return -1;
    }
    const effectiveProgress = progress - lyricsOffset;
    return lyricsData.findIndex((line, i) => {
      const nextTime = i < lyricsData.length - 1 ? lyricsData[i + 1].time : duration;
      return effectiveProgress >= line.time && effectiveProgress < nextTime;
    });
  }, [progress, lyricsData, duration, rightSidebarMode, lyricsOffset, isWidgetMode, isUserScrolling]);

  useEffect(() => {
    if (activeAutoScrollLyricIdx === -1 || isUserScrolling || !lyricsData) return;
    if (rightSidebarMode === 'lyrics' && sidebarLyricsRef.current) {
      const c = sidebarLyricsRef.current;
      const el = c.querySelector(`[data-lyric-idx="${activeAutoScrollLyricIdx}"]`) as HTMLElement;
      if (el) c.scrollTo({ top: el.offsetTop - c.clientHeight / 2 + el.clientHeight / 2, behavior: 'smooth' });
    }
    if (isWidgetMode && widgetLyricsRef.current) {
      const c = widgetLyricsRef.current;
      const el = c.querySelector(`[data-lyric-idx="${activeAutoScrollLyricIdx}"]`) as HTMLElement;
      if (el) c.scrollTo({ top: el.offsetTop - c.clientHeight / 2 + el.clientHeight / 2, behavior: 'smooth' });
    }
  }, [activeAutoScrollLyricIdx, lyricsData, rightSidebarMode, isWidgetMode, isUserScrolling]);

  // ─── Helpers ─────────────────────────────────────────────────
  const showToast = (msg: string, iconType: 'success' | 'error' | 'music' | 'playlist' | 'user' = 'success') => {
    let IconComponent = <Check size={20} />;
    let type: 'success' | 'error' = 'success';

    if (msg.toLowerCase().includes('gagal') || msg.toLowerCase().includes('error')) {
      IconComponent = <AlertCircle size={20} />;
      type = 'error';
    } else if (iconType === 'error') {
      IconComponent = <AlertCircle size={20} />;
      type = 'error';
    } else if (iconType === 'music') {
      IconComponent = <Music size={20} />;
    } else if (iconType === 'playlist') {
      IconComponent = <ListMusic size={20} />;
    } else if (iconType === 'user') {
      IconComponent = <UserCircle size={20} />;
    }

    setToastData({ id: ++toastIdRef.current, msg, icon: IconComponent, type });
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToastData(null), 1500);
  };

  const handleUserScroll = () => {
    userScrollingRef.current = true;
    setIsUserScrolling(true);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      userScrollingRef.current = false;
      setIsUserScrolling(false);
    }, 3000);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t('goodMorning');
    if (h < 17) return t('goodAfternoon');
    return t('goodEvening');
  };

  const isLiked = (songOrId: any) => {
    if (!songOrId) return false;
    if (typeof songOrId === 'string') {
      return likedSongs.some(s => s.id === songOrId);
    }
    return likedSongs.some(s => (songOrId.id && s.id === songOrId.id) || (s.title && s.title === songOrId.title && s.artist === songOrId.artist));
  };

  const toggleLike = (song: any) => {
    if (!song) return;
    const isCurrentlyLiked = likedSongs.some(s => (song.id && s.id === song.id) || (s.title && s.title === song.title && s.artist === song.artist));
    if (isCurrentlyLiked) {
      showToast(t('toastUnliked') || 'Dihapus dari Disukai');
      setLikedSongs(prev => prev.filter(s => !((song.id && s.id === song.id) || (s.title && s.title === song.title && s.artist === song.artist))));
    } else {
      pulseMotionTarget('liked-songs');
      showToast(t('toastLiked') || 'Ditambahkan ke Disukai');
      setLikedSongs(prev => [song, ...prev]);
    }
  };

  // ─── Playlist Functions ──────────────────────────────────────
  const createPlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    const ownerAvatar = discordUser
      ? (getDiscordAvatar(discordUser) || getDefaultDiscordAvatar(discordUser.id, discordUser.username))
      : undefined;
    const newPl: any = {
      id: Date.now().toString(),
      name: newPlaylistName.trim(),
      avatar: newPlaylistAvatar.trim() || undefined,
      songs: [],
      createdAt: Date.now(),
      discordId: discordUser?.id || '',
      authorName: discordUser?.global_name || discordUser?.username || undefined,
      authorAvatar: ownerAvatar,
    };

    if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(newPl);

    setPlaylists(prev => [newPl, ...prev]);
    setNewPlaylistName('');
    setNewPlaylistAvatar('');
    setShowCreatePlaylist(false);
    showToast(`Playlist "${newPl.name}" ${t('toastPlaylistCreated')}`, 'playlist');
  };

  const confirmLogoutAction = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setCurrentSong(null);
    setQueue([]);
    setOriginalQueue([]);
    setCurrentIndex(-1);
    setLyricsData(null);
    setLyricsContributor(null);
    if (discordUser && activePartyId === discordUser.id && (window as any).electronAPI?.deleteParty) {
      (window as any).electronAPI.deleteParty(discordUser.id).catch?.(() => { });
    }
    if (discordUser && (window as any).electronAPI?.notifyClosing) {
      (window as any).electronAPI.notifyClosing(discordUser.id);
    }
    setIsGuest(false);
    setActivePartyId(null);
    setPopupPartyId(null);
    setSavedPlaylists([]);
    setFollowing([]);
    setTotalListenSeconds(0);
    setDiscordUser(null);
    const activeId = discordUser?.id || null;
    const suffix = activeId ? `_${activeId}` : '';
    localStorage.removeItem('donpollo_user');
    localStorage.removeItem('donpollo_discord_token');
    localStorage.removeItem('donpollo_session_token');
    localStorage.removeItem(`donpollo_last_session${suffix}`);
    pendingResumeTimeRef.current = null;
    sessionRestoredForUserRef.current = undefined;
    (window as any).electronAPI?.setSessionToken?.(null);
    setShowLogoutConfirm(false);
    setActivePage('home');
    showToast(t('toastLogout'), 'success');
  };

  const handleLogout = () => {
    setShowLogoutDropdown(false);
    setShowLogoutConfirm(true);
  };

  const isArtistFollowed = useCallback((artistName?: string | null) => {
    const norm = String(artistName || '').trim().toLowerCase();
    if (!norm) return false;
    return followedArtists.some((a) => a.name.trim().toLowerCase() === norm);
  }, [followedArtists]);

  const toggleFollowArtist = useCallback((artistInfo: { name: string; avatar?: string; subtitle?: string; browseId?: string }) => {
    const cleanName = String(artistInfo?.name || '').trim();
    if (!cleanName) return;
    const norm = cleanName.toLowerCase();
    setFollowedArtists((prev) => {
      const exists = prev.some((a) => a.name.trim().toLowerCase() === norm);
      if (exists) {
        showToast(t('artistUnfollowedToast', { artist: cleanName }), 'success');
        return prev.filter((a) => a.name.trim().toLowerCase() !== norm);
      }
      showToast(t('artistFollowedToast', { artist: cleanName }), 'success');
      return [
        {
          name: cleanName,
          avatar: artistInfo.avatar,
          subtitle: artistInfo.subtitle,
          browseId: artistInfo.browseId,
          followedAt: Date.now(),
        },
        ...prev,
      ];
    });
  }, [showToast, t]);

  const isAlbumSaved = useCallback((albumId?: string | null) => {
    const idStr = String(albumId || '').trim();
    if (!idStr) return false;
    return savedAlbums.some((a) => String(a.id) === idStr);
  }, [savedAlbums]);

  const toggleSaveAlbum = useCallback((album: { id: string; name: string; artist: string; cover: string; year?: string; trackCount?: number }, tracks?: any[]) => {
    if (!album?.id) return;
    const idStr = String(album.id);
    setSavedAlbums((prev) => {
      const exists = prev.some((a) => String(a.id) === idStr);
      if (exists) {
        showToast(t('albumRemovedToast', { album: album.name }), 'success');
        return prev.filter((a) => String(a.id) !== idStr);
      }
      showToast(t('albumSavedToast', { album: album.name }), 'success');
      return [
        {
          id: idStr,
          name: album.name,
          artist: album.artist,
          cover: album.cover,
          year: album.year,
          trackCount: album.trackCount ?? (Array.isArray(tracks) ? tracks.length : undefined),
          tracks: Array.isArray(tracks) ? tracks : undefined,
          savedAt: Date.now(),
        },
        ...prev,
      ];
    });
  }, [showToast, t]);

  const addSongToPlaylist = async (playlistId: string, song: any, force = false) => {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) {
      setAddToPlaylistSong(null);
      return;
    }
    const isAlreadyIn = isSongInPlaylist(pl.songs, song);
    if (isAlreadyIn && !force) {
      setAddToPlaylistSong(null);
      showToast(t('toastAlreadyInPlaylist'), 'error');
      return;
    }

    const songWithAddedBy = {
      ...song,
      addedBy: discordUser ? {
        id: discordUser.id,
        name: discordUser.global_name || discordUser.username,
        username: discordUser.global_name || discordUser.username,
        avatarUrl: getDiscordAvatar(discordUser) || getDefaultDiscordAvatar(discordUser.id, discordUser.username),
        avatar: getDiscordAvatar(discordUser) || null
      } : null
    };
    const updated = { ...pl, songs: [...pl.songs, songWithAddedBy] };
    if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(updated);

    setPlaylists(prev => prev.map(p => p.id === playlistId ? updated : p));
    setAddToPlaylistSong(null);
    showToast(t('toastAddedToPlaylist', { playlist: pl.name }), 'playlist');
  };

  const removeSongFromPlaylist = async (playlistId: string, songToRemove: any, index?: number) => {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;

    let updatedSongs: any[];
    if (typeof index === 'number' && index >= 0 && index < pl.songs.length) {
      updatedSongs = pl.songs.filter((_, idx) => idx !== index);
    } else {
      const targetId = typeof songToRemove === 'string' ? songToRemove : songToRemove?.id;
      const targetTitle = typeof songToRemove === 'object' ? songToRemove?.title : null;
      const targetArtist = typeof songToRemove === 'object' ? songToRemove?.artist : null;

      updatedSongs = pl.songs.filter(s => {
        if (targetId && s.id === targetId) return false;
        if (targetTitle && targetArtist && s.title === targetTitle && s.artist === targetArtist) return false;
        return true;
      });
    }

    const updated = { ...pl, songs: updatedSongs };
    if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(updated);

    setPlaylists(prev => prev.map(p => p.id === playlistId ? updated : p));
    showToast(t('toastRemovedFromPlaylist') || 'Lagu dihapus dari playlist!', 'playlist');
  };

  const deletePlaylist = async (playlistId: string) => {
    if ((window as any).electronAPI) await (window as any).electronAPI.deletePlaylist(playlistId);
    setPlaylists(prev => prev.filter(pl => pl.id !== playlistId));
    navigate('playlist');
    setPlaylistToDelete(null);
    showToast(t('toastPlaylistDeleted'));
  };

  const handleClearCache = async () => {
    setShowClearCacheConfirm(true);
  };

  const confirmClearCacheAction = async () => {
    if ((window as any).electronAPI?.clearCache) {
      await (window as any).electronAPI.clearCache();
      setCacheSize(0);
      showToast(t('toastCacheCleared'));
    }
    setShowClearCacheConfirm(false);
  };

  const handleChangeCacheDir = async () => {
    if ((window as any).electronAPI?.selectCacheDir) {
      const newDir = await (window as any).electronAPI.selectCacheDir();
      if (newDir) {
        showToast(t('movingCache') || 'Moving cache files, please wait...', 'music');
        const success = await (window as any).electronAPI.setCacheDir(newDir);
        if (success) {
          setCachePath(newDir);
          showToast('Cache moved successfully', 'success');
        } else {
          showToast('Failed to move cache', 'error');
        }
      }
    }
  };

  const confirmClearQueueAction = () => {
    setQueue([]);
    setOriginalQueue([]);
    setCurrentIndex(-1);
    setShowClearQueueConfirm(false);
  };

  const simulateLoading = async (action: () => Promise<void> | void) => {
    setIsGlobalLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    try {
      await action();
    } finally {
      setIsGlobalLoading(false);
    }
  };

  const confirmKickAction = async () => {
    if (userToKick && discordUser) {
      const kickedId = userToKick.id;
      const kickedName = userToKick.name;
      recentlyKickedIdsRef.current.add(kickedId);
      window.setTimeout(() => recentlyKickedIdsRef.current.delete(kickedId), 15000);
      const kickedInfo = onlineUsersRef.current.find((u: any) => u.discordId === kickedId) || collabUserCacheRef.current[kickedId];
      const kickedAvatar = kickedInfo?.avatarUrl || getDefaultDiscordAvatar(kickedId, kickedName);
      // Broadcast structured event BEFORE clearing party_id so other guests receive "kicked" instead of "left"
      try {
        await (window as any).electronAPI?.sendPartyMessage?.({
          partyId: discordUser.id,
          senderId: discordUser.id,
          senderName: discordUser.global_name || discordUser.username || 'Host',
          senderAvatar: getDiscordAvatar(discordUser) || getDefaultDiscordAvatar(discordUser.id, discordUser.username),
          type: 'party_event',
          content: JSON.stringify({ event: 'kicked', userId: kickedId, name: kickedName, avatar: kickedAvatar }),
        });
      } catch { }
      await (window as any).electronAPI.kickUser(discordUser.id, kickedId);
      const rawLang = localStorage.getItem('donpollo_language');
      const safeLang: Language = (rawLang === 'id' || rawLang === 'en' || rawLang === 'ja' || rawLang === 'ko') ? rawLang : 'id';
      const ti = createTranslator(safeLang);
      showToast(`${kickedName} ${t('hasBeenKicked') || 'has been kicked'}`, 'success');
      pushIslandAlertRef.current('', ti('diPartyYouKickedTitle', { name: kickedName }), ti('diPartyYouKickedSub'), kickedAvatar, 5500);
      setUserToKick(null);
    }
  };

  const handleImportPlaylist = async () => {
    if (!importPlaylistUrl.trim()) return;
    setIsImporting(true);
    const input = importPlaylistUrl.trim();
    // Check if it's a DP share code (format: DP-XXXXXX)
    const isShareCode = /^DP-[A-Z0-9]{6}$/i.test(input);
    if (!isShareCode) {
      let isValidYtMusicPlaylist = false;
      try {
        const parsed = new URL(input);
        isValidYtMusicPlaylist =
          parsed.hostname.toLowerCase() === 'music.youtube.com' &&
          Boolean(parsed.searchParams.get('list'));
      } catch {
        isValidYtMusicPlaylist = false;
      }
      if (!isValidYtMusicPlaylist) {
        showToast(t('importYtMusicOnlyError'), 'error');
        setIsImporting(false);
        return;
      }
    }
    if (isShareCode && (window as any).electronAPI?.resolveShareCode) {
      try {
        const shared = await (window as any).electronAPI.resolveShareCode(input);
        if (!shared) {
          showToast('Kode share tidak valid atau sudah kadaluarsa.', 'error');
          setIsImporting(false);
          return;
        }
        // Keep the original playlist data intact (original id and discordId)
        // so it opens in view mode (read-only), just like saving from a profile
        const sharedPlaylist = { ...shared };

        // Save the original playlist to the DB so it's accessible locally
        if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(sharedPlaylist);

        // Add to local playlists state if not already there
        setPlaylists((prev: any) => prev.some((p: any) => p.id === sharedPlaylist.id) ? prev : [...prev, sharedPlaylist]);

        // Add playlist ID to savedPlaylists (like "Save to Library")
        if (discordUser && (window as any).electronAPI?.toggleSavePlaylist && !savedPlaylists.includes(sharedPlaylist.id)) {
          const newSaved = await (window as any).electronAPI.toggleSavePlaylist(discordUser.id, sharedPlaylist.id);
          if (newSaved) setSavedPlaylists(newSaved);
        }

        showToast(`"${sharedPlaylist.name}" ditambahkan ke library!`, 'success');
        setShowImportPlaylist(false);
        setImportPlaylistUrl('');
        navigate('playlist-detail', { playlistId: sharedPlaylist.id });
      } catch (e: any) {
        showToast(e.message || 'Import gagal', 'error');
      } finally {
        setIsImporting(false);
      }
      return;
    }
    showToast(t('importing'));
    try {
      const res = await fetch(`${API_BASE_URL}/api/playlist?url=${encodeURIComponent(importPlaylistUrl)}`);
      if (!res.ok) throw new Error('Failed to connect to backend');
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      let finalSongs = data.songs || [];
      if ((window as any).electronAPI && (window as any).electronAPI.fetchUrl) {
        finalSongs = await Promise.all(finalSongs.map(async (s: any) => {
          let artist = s.artist;
          let title = s.title;
          if (!artist || artist === 'Unknown') {
            if (title && title.includes(' - ')) {
              const parts = title.split(' - ');
              artist = parts[0].trim();
              title = parts.slice(1).join(' - ').trim();
            } else if (title && title.includes('-')) {
              const parts = title.split('-');
              artist = parts[0].trim();
              title = parts.slice(1).join('-').trim();
            } else {
              try {
                const oembedUrl = `https://www.youtube.com/oembed?url=http://www.youtube.com/watch?v=${s.id}&format=json`;
                const oembedData = await (window as any).electronAPI.fetchUrl(oembedUrl);
                if (oembedData && oembedData.author_name) {
                  artist = oembedData.author_name.replace(/ - Topic$/, '').trim();
                } else {
                  artist = 'Unknown';
                }
              } catch (e) {
                artist = 'Unknown';
              }
            }
          }
          return { ...s, artist, title };
        }));
      } else {
        finalSongs = finalSongs.map((s: any) => {
          let artist = s.artist;
          let title = s.title;
          if (!artist || artist === 'Unknown') {
            if (title && title.includes(' - ')) {
              const parts = title.split(' - ');
              artist = parts[0].trim();
              title = parts.slice(1).join(' - ').trim();
            } else if (title && title.includes('-')) {
              const parts = title.split('-');
              artist = parts[0].trim();
              title = parts.slice(1).join('-').trim();
            } else {
              artist = 'Unknown';
            }
          }
          return { ...s, artist, title };
        });
      }

      const newPlaylist: Playlist = {
        id: `playlist-${Date.now()}`,
        name: data.name || 'Imported Playlist',
        avatar: data.cover || '',
        songs: finalSongs,
        createdAt: Date.now(),
        discordId: discordUser?.id || '',
      };

      if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(newPlaylist);
      setPlaylists((prev: any) => [...prev, newPlaylist]);
      showToast(`"${newPlaylist.name}" ${t('toastImportSuccess')}`);
      setShowImportPlaylist(false);
      setImportPlaylistUrl('');
      navigate('playlist', { playlistId: newPlaylist.id });
    } catch (e: any) {
      showToast(e.message || 'Import failed', 'error');
    } finally {
      setIsImporting(false);
    }
  };

  const handleEditPlaylistName = async (playlistId: string) => {
    if (!editPlaylistNameValue.trim()) {
      setIsEditingPlaylistName(false);
      return;
    }
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;

    const updated = { ...pl, name: editPlaylistNameValue.trim() };
    if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(updated);

    setPlaylists(prev => prev.map(p => p.id === playlistId ? updated : p));
    setIsEditingPlaylistName(false);
  };

  const handleUpdatePlaylistAvatar = async (playlistId: string) => {
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) return;

    const updated = { ...pl, avatar: avatarUrlInput.trim() };
    if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(updated);

    setPlaylists(prev => prev.map(p => p.id === playlistId ? updated : p));
    setShowAvatarPrompt(false);
    setAvatarUrlInput('');
  };

  const handlePlaylistSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistSearchQuery.trim()) return;
    setIsPlaylistSearching(true);
    try {
      const preferAudio = settings?.prioritizeOfficialAudio !== false;
      const q = preferAudio ? buildSmartSearchQuery(playlistSearchQuery) : playlistSearchQuery;
      const response = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(q)}`);
      const data = await response.json();
      let ytResults = data.results || [];
      if (ytResults.length === 0 && q !== playlistSearchQuery) {
        try {
          const fallbackRes = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(playlistSearchQuery)}`);
          const fallbackData = await fallbackRes.json();
          ytResults = fallbackData.results || [];
        } catch { }
      }
      if (preferAudio) {
        ytResults = rankAudioResults(ytResults, playlistSearchQuery);
      }
      const wantsVariant = userExplicitlyWantsAcoustic(playlistSearchQuery) || userExplicitlyWantsRemix(playlistSearchQuery) || userExplicitlyWantsLive(playlistSearchQuery);
      let results = ytResults
        .filter((r: any) => r.duration > 0)
        .map((r: any) => formatTrackLikeSpotify(r, playlistSearchQuery));

      if (!wantsVariant) {
        const studioOnly = results.filter((r: any) => !isUnwantedTrackVariant(r.title, r.artist));
        if (studioOnly.length > 0) {
          results = studioOnly;
        }
      }

      setPlaylistSearchResults(results);
    } catch (err) {
      console.error(err);
      showToast(t('toastSearchFail'), 'error');
    }
    setIsPlaylistSearching(false);
  };

  // ─── Discord Auth Functions ──────────────────────────────────
  const loginWithDiscord = async () => {
    const scope = encodeURIComponent('identify');
    const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(DISCORD_REDIRECT_URI)}&response_type=token&scope=${scope}`;

    const api = (window as any).electronAPI;
    if (api && api.discordLogin) {
      // Electron: open a popup window, never navigate away from main window
      const token = await api.discordLogin(authUrl);
      if (token) {
        try {
          const res = await fetch('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) { showToast('Gagal mengambil info Discord.', 'error'); return; }
          const user = await res.json();
          localStorage.setItem('donpollo_user', JSON.stringify(user));
          localStorage.setItem('donpollo_discord_token', token);
          const sessionRes = await api.exchangeSessionToken?.(token);
          if (sessionRes?.token) localStorage.setItem('donpollo_session_token', sessionRes.token);
          setDiscordUser(user);
          showToast(`Selamat datang, ${user.global_name || user.username}!`, 'success');
        } catch (e) {
          showToast('Login gagal, coba lagi.', 'error');
        }
      }
    } else {
      // Browser fallback (dev without Electron)
      window.location.href = authUrl;
    }
  };

  const logoutDiscord = () => {
    setShowLogoutConfirm(true);
  };

  const getDefaultDiscordAvatar = (discordId?: string | null, username?: string) => {
    if (discordId) {
      try {
        const idBig = BigInt(discordId);
        const index = Number((idBig >> 22n) % 6n);
        return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
      } catch { }
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(username || 'User')}&background=5865F2&color=fff&bold=true`;
  };

  const handleAvatarError = (e: React.SyntheticEvent<HTMLImageElement>, discordId?: string | null, username?: string) => {
    const target = e.currentTarget;
    const fallback = getDefaultDiscordAvatar(discordId, username);

    // Prevent infinite error loops if live URL also fails
    if (target.dataset.avatarRetried === '1') {
      if (target.src !== fallback) {
        target.src = fallback;
      }
      return;
    }
    target.dataset.avatarRetried = '1';

    if (discordId && (window as any).electronAPI?.getLiveDiscordAvatar) {
      (window as any).electronAPI.getLiveDiscordAvatar(discordId).then((liveUrl: string | null) => {
        if (liveUrl && liveUrl !== target.src) {
          target.src = liveUrl;
          return;
        }
        if (target.src !== fallback) {
          target.src = fallback;
        }
      }).catch(() => {
        if (target.src !== fallback) {
          target.src = fallback;
        }
      });
      return;
    }

    if (target.src !== fallback) {
      target.src = fallback;
    }
  };

  const getDiscordAvatar = (user: DiscordUser | null) => {
    if (!user) return null;
    if (user.avatar) {
      const ext = String(user.avatar).startsWith('a_') ? 'gif' : 'png';
      return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}`;
    }
    return getDefaultDiscordAvatar(user.id, user.username);
  };

  const [isRefreshingProfile, setIsRefreshingProfile] = useState(false);
  const lastProfileSyncTimeRef = useRef<number>(0);
  const tRef = useRef(t);
  tRef.current = t;

  const refreshDiscordProfile = useCallback(async (showNotification = false) => {
    const user = discordUserRef.current;
    if (!user?.id) return;

    // Throttle automatic refreshes to at most once per minute
    if (!showNotification && Date.now() - lastProfileSyncTimeRef.current < 60000) {
      return;
    }
    lastProfileSyncTimeRef.current = Date.now();

    try {
      setIsRefreshingProfile(true);

      // 1. Primary: Auto-sync live profile via Bot API (always works, never expires)
      if ((window as any).electronAPI?.getLiveDiscordUser) {
        const live = await (window as any).electronAPI.getLiveDiscordUser(user.id);
        if (live && live.avatarUrl) {
          const hashMatch = live.avatarUrl.match(/avatars\/[^/]+\/((?:a_)?[a-f0-9]+)\./i);
          const isEmbedDefault = /embed\/avatars\//i.test(live.avatarUrl);
          const freshAvatarHash = typeof live.avatar !== 'undefined'
            ? (live.avatar || null)
            : (isEmbedDefault ? null : (hashMatch ? hashMatch[1] : user.avatar));

          setDiscordUser(prev => {
            if (!prev) return null;
            if (prev.avatar === freshAvatarHash && prev.username === (live.username || prev.username) && prev.global_name === (live.globalName || prev.global_name)) {
              return prev; // No change, skip re-render
            }
            const updated = {
              ...prev,
              avatar: freshAvatarHash,
              global_name: live.globalName || prev.global_name,
              username: live.username || prev.username
            };
            localStorage.setItem('donpollo_user', JSON.stringify(updated));
            return updated;
          });

          if ((window as any).electronAPI?.updateProfile) {
            await (window as any).electronAPI.updateProfile({
              discordId: user.id,
              username: live.globalName || live.username || user.username,
              avatarUrl: live.avatarUrl
            });
          }

          if (showNotification) {
            showToast(tRef.current('profileUpdated'), 'success');
          }
          return;
        }
      }

      // 2. Secondary fallback: check OAuth @me if token is in localStorage
      const token = localStorage.getItem('donpollo_discord_token');
      if (token) {
        const res = await fetch('https://discord.com/api/users/@me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const freshUser: DiscordUser = await res.json();
          setDiscordUser(prev => {
            if (!prev) return freshUser;
            if (JSON.stringify(prev) === JSON.stringify(freshUser)) return prev;
            localStorage.setItem('donpollo_user', JSON.stringify(freshUser));
            return freshUser;
          });

          const avatar = freshUser.avatar
            ? `https://cdn.discordapp.com/avatars/${freshUser.id}/${freshUser.avatar}.${String(freshUser.avatar).startsWith('a_') ? 'gif' : 'png'}`
            : getDefaultDiscordAvatar(freshUser.id, freshUser.username);

          if ((window as any).electronAPI?.updateProfile) {
            await (window as any).electronAPI.updateProfile({
              discordId: freshUser.id,
              username: freshUser.global_name || freshUser.username,
              avatarUrl: avatar
            });
          }
          if (showNotification) {
            showToast(tRef.current('profileUpdated'), 'success');
          }
        }
      }
    } catch (e) {
      console.warn('Failed to refresh Discord profile:', e);
      if (showNotification) {
        showToast('Gagal memperbarui profil Discord.', 'error');
      }
    } finally {
      setIsRefreshingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (discordUser?.id) {
      refreshDiscordProfile(false);
      const onFocus = () => refreshDiscordProfile(false);
      window.addEventListener('focus', onFocus);
      const interval = setInterval(() => {
        refreshDiscordProfile(false);
      }, 2 * 60 * 1000);
      return () => {
        window.removeEventListener('focus', onFocus);
        clearInterval(interval);
      };
    }
  }, [discordUser?.id]);

  // ─── Audio Functions ─────────────────────────────────────────
  const parseLRC = (lrc: string) => {
    const lines = lrc.split('\n');
    const regex = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/;
    const result = [];
    const rawLines = [];
    for (const line of lines) {
      const match = line.match(regex);
      if (match) {
        const min = parseInt(match[1]);
        const sec = parseInt(match[2]);
        const ms = parseInt(match[3].padEnd(3, '0'));
        const time = min * 60 + sec + ms / 1000;
        const { cleanText, words } = parseEnhancedLrcLine(match[4].trim());
        rawLines.push({ time, text: cleanText, words });
      }
    }
    if (rawLines.length === 0) return null;
    for (let i = 0; i < rawLines.length; i++) {
      const { time, text, words } = rawLines[i];
      if (text === '' || text === '♪' || text === '♩') {
        result.push({ time, text: '', isInstrumental: true });
      } else {
        result.push({ time, text, words });
      }
    }
    return result;
  };

  const fetchLyrics = async (title: string, artist: string, songDuration = 0, songId = '') => {
    const reqId = ++lyricsRequestIdRef.current;
    setPlainLyrics(t('lyricsSearching'));
    setLyricsData(null);
    setLyricsContributor(null);
    try {
      let cleanTitle = title.replace(/\(.*?\)|\[.*?\]|【.*?】/g, '').replace(/(official|music|video|audio|lyric|lyrics|remastered|remaster|hd|hq|m\/v|mv|live|performance|teaser|dance|practice)/gi, '').replace(/\|/g, '').trim();
      let finalArtist = artist.replace(/VEVO|Official|Topic/gi, '').trim();
      if (cleanTitle.includes('-')) {
        const parts = cleanTitle.split('-');
        finalArtist = parts[0].trim();
        cleanTitle = parts[1].trim();
      } else {
        const quoteMatch = cleanTitle.match(/(.+?)\s*['"“”‘’](.+?)['"“”‘’]/);
        if (quoteMatch) {
          finalArtist = quoteMatch[1].trim();
          cleanTitle = quoteMatch[2].trim();
        }
      }
      cleanTitle = cleanTitle.replace(/['"“”‘’]/g, '').trim();
      if (!cleanTitle) cleanTitle = title.replace(/['"“”‘’]/g, '').trim();

      // 1. Check Community MySQL word-synced lyrics FIRST (so songs without LRCLIB base lyrics still load!)
      const songIdForSync = songId || currentSongRef.current?.id || '';
      let prefetchedYrc: string | null = null;
      try {
        const wordRes = await fetch(
          `${API_BASE_URL}/api/lyrics/word_synced?id=${encodeURIComponent(songIdForSync)}&title=${encodeURIComponent(cleanTitle)}&artist=${encodeURIComponent(finalArtist)}&raw_title=${encodeURIComponent(title)}&raw_artist=${encodeURIComponent(artist)}&duration=${Math.round(songDuration || 0)}`
        );
        if (wordRes.ok && lyricsRequestIdRef.current === reqId) {
          const wordData = await wordRes.json();
          if (wordData?.available) {
            if (wordData.source === 'community' && Array.isArray(wordData.lines) && wordData.lines.length > 0) {
              const savedUserOffset = getSavedLyricsOffset(songIdForSync);
              setLyricsOffset(savedUserOffset !== null ? savedUserOffset : 0);
              const communityLines = injectInstrumentalCues(wordData.lines);
              setLyricsData(communityLines);
              setLyricsContributor(wordData.contributor || 'Community');
              return;
            } else if (wordData.yrc) {
              prefetchedYrc = wordData.yrc;
            }
          }
        }
      } catch { }

      if (lyricsRequestIdRef.current !== reqId) return;

      const queriesToTry = [
        `track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(finalArtist)}`,
        `q=${encodeURIComponent(`${cleanTitle} ${finalArtist}`)}`,
        `q=${encodeURIComponent(`${title} ${artist}`)}`,
        `q=${encodeURIComponent(`${cleanTitle} ${artist}`)}`,
        `q=${encodeURIComponent(cleanTitle)}`
      ];

      let allResults: any[] = [];

      for (const q of queriesToTry) {
        if (lyricsRequestIdRef.current !== reqId) return;
        try {
          const res = await fetch(`https://lrclib.net/api/search?${q}`);
          const resData = await res.json();
          if (resData && Array.isArray(resData) && resData.length > 0) {
            allResults = [...allResults, ...resData];

            // Smart Early Break: If we find a highly confident match, stop querying
            const hasGoodMatch = resData.some(item =>
              item.syncedLyrics &&
              titleSimilarity(item.trackName || '', cleanTitle) > 0.9 &&
              titleSimilarity(item.artistName || '', finalArtist) > 0.9
            );

            if (hasGoodMatch) {
              break;
            }
          }
        } catch (e) { }
      }

      if (lyricsRequestIdRef.current !== reqId) return;

      // Remove duplicate results based on LRCLib ID
      const uniqueResults = Array.from(new Map(allResults.map(item => [item.id, item])).values());

      if (uniqueResults.length > 0) {
        // Scoring system
        const scoredMatches = uniqueResults.map((item: any) => {
          let score = 0;

          if (item.syncedLyrics) score += 50;
          else if (item.plainLyrics) score += 10;

          const tSim = titleSimilarity(item.trackName || '', cleanTitle);
          score += tSim * 20;

          const aSim = titleSimilarity(item.artistName || '', finalArtist);
          score += aSim * 20;

          if (songDuration > 0 && item.duration) {
            const diff = Math.abs(item.duration - songDuration);
            if (diff <= 5) score += 10;
            else if (diff <= 15) score += 5;
            else score -= diff * 0.1;
          }

          return { ...item, score };
        }).sort((a, b) => b.score - a.score);

        let bestMatch = scoredMatches[0];

        const savedUserOffset = getSavedLyricsOffset(songIdForSync);
        if (savedUserOffset !== null) {
          setLyricsOffset(savedUserOffset);
        } else if (songDuration > 0 && bestMatch.duration) {
          const diff = songDuration - bestMatch.duration;
          if (Math.abs(diff) > 2 && Math.abs(diff) < 30) {
            setLyricsOffset(Math.round(diff * 10) / 10);
          } else {
            setLyricsOffset(0);
          }
        } else {
          setLyricsOffset(0);
        }

        if (bestMatch && bestMatch.syncedLyrics) {
          const parsed = parseLRC(bestMatch.syncedLyrics);
          if (parsed) {
            if (lyricsRequestIdRef.current !== reqId) return;
            const hasEnhancedWords = parsed.some((p: any) => p.words && p.words.length > 0);
            if (!hasEnhancedWords && prefetchedYrc) {
              const yrcParsed = parseNetEaseYRC(prefetchedYrc);
              if (yrcParsed && yrcParsed.length > 0) {
                setLyricsData(yrcParsed);
                return;
              }
            }
            setLyricsData(parsed);
          } else {
            if (lyricsRequestIdRef.current === reqId) {
              setPlainLyrics(bestMatch.plainLyrics || t('lyricsNotLRC'));
            }
          }
        } else if (prefetchedYrc) {
          const yrcParsed = parseNetEaseYRC(prefetchedYrc);
          if (yrcParsed && yrcParsed.length > 0 && lyricsRequestIdRef.current === reqId) {
            setLyricsData(yrcParsed);
          } else if (bestMatch && bestMatch.plainLyrics && lyricsRequestIdRef.current === reqId) {
            setPlainLyrics(bestMatch.plainLyrics);
          } else if (lyricsRequestIdRef.current === reqId) {
            setPlainLyrics(t('lyricsNotFound'));
          }
        } else if (bestMatch && bestMatch.plainLyrics) {
          if (lyricsRequestIdRef.current === reqId) setPlainLyrics(bestMatch.plainLyrics);
        } else {
          if (lyricsRequestIdRef.current === reqId) setPlainLyrics(t('lyricsNotFound'));
        }
      } else if (prefetchedYrc) {
        const yrcParsed = parseNetEaseYRC(prefetchedYrc);
        if (yrcParsed && yrcParsed.length > 0 && lyricsRequestIdRef.current === reqId) {
          const savedUserOffset = getSavedLyricsOffset(songIdForSync);
          setLyricsOffset(savedUserOffset !== null ? savedUserOffset : 0);
          setLyricsData(yrcParsed);
        } else if (lyricsRequestIdRef.current === reqId) {
          setPlainLyrics(t('lyricsNotFound'));
        }
      } else {
        if (lyricsRequestIdRef.current === reqId) setPlainLyrics(t('lyricsNotFound'));
      }
    } catch {
      if (lyricsRequestIdRef.current === reqId) setPlainLyrics(t('lyricsFailed'));
    }
  };

  // --- Title Similarity Helper ---
  const titleSimilarity = (a: string, b: string): number => {
    const STOP = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'is', 'it', 'to', 'for', 'ft', 'feat', 'featuring', 'episode', 'eps', 'ep', 'with', 'by', 'part', 'pt', 'vol', 'vs']);
    const norm = (s: string) => s.toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 1 && !STOP.has(w));
    const wa = norm(a), wb = new Set(norm(b));
    if (wa.length === 0) return 0;
    const hits = wa.filter(w => wb.has(w)).length;
    return hits / wa.length;
  };

  // --- Smart Podcast Query Builder ---
  const buildPodcastQuery = (artist: string, title: string): string => {
    // Remove episode number prefix: "Eps 17 -", "Ep. 5:", "#10 -", "Episode 3 -"
    let cleaned = title
      .replace(/^(eps?\.?\s*\d+\s*[-:–—]?\s*|episode\s*\d+\s*[-:–—]?\s*|#\s*\d+\s*[-:–—]?\s*)/i, '')
      .trim();
    // Extract guest names from (Ft. X) / (feat. X) to keep as keywords
    const guestMatch = cleaned.match(/\(?(?:ft|feat|featuring|with)[.\s]+([^)]+)\)?/i);
    const guests = guestMatch ? guestMatch[1].replace(/[()]/g, '').trim() : '';
    // Remove the ft./feat. clause from the main title to shorten it
    cleaned = cleaned.replace(/\(?(?:ft|feat|featuring|with)[.\s]+[^)]+\)?/gi, '').trim();
    // Build final query: artist + cleaned title + guests
    const parts = [artist, cleaned, guests].filter(Boolean);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  };

  const executePlay = async (inputSong: any, startTime?: number) => {
    const sessionId = ++playSessionIdRef.current;
    pendingResumeTimeRef.current = null;
    try {
      resetPlayTracker();
      let song = { ...inputSong };
      // Guard: treat string "null" / "undefined" / empty as missing ID
      if (song.id && (String(song.id) === 'null' || String(song.id) === 'undefined' || String(song.id).trim() === '')) {
        song.id = null;
      }

      // PODCAST STREAMING: If it's a podcast with direct audio stream URL, play directly without touching YouTube
      if (song.isPodcast && song.audioUrl) {
        lyricsRequestIdRef.current += 1;
        const cleanSong = formatTrackLikeSpotify(song);
        cleanSong.isPodcast = true;
        cleanSong.audioUrl = song.audioUrl;
        cleanSong.id = song.id || song.audioUrl;

        currentSongRef.current = cleanSong;
        setCurrentSong(cleanSong);
        addToHistory(cleanSong);
        setDuration(cleanSong.duration || song.duration || 0);
        setIsPlaying(true);
        setLyricsData(null);
        setPlainLyrics('');
        setLyricsContributor(null);
        setLyricsOffset(0);

        const resumeTime = startTime !== undefined ? startTime : getSavedPodcastProgress(cleanSong.id);

        ensureAudioType(true);
        if (audioRef.current) {
          audioRef.current.src = song.audioUrl;
          audioRef.current.playbackRate = podcastSpeed;
          audioRef.current.load();
          if (resumeTime > 0) {
            const targetAudio = audioRef.current;
            const seekOnMetadata = () => {
              try {
                if (targetAudio.duration && resumeTime < targetAudio.duration) {
                  targetAudio.currentTime = resumeTime;
                  if (startTime === undefined) {
                    showToast(t('podcastResumedToast', { time: formatTime(resumeTime) }));
                  }
                }
              } catch (e) { }
            };
            targetAudio.addEventListener('loadedmetadata', seekOnMetadata, { once: true });
          }
          if (!isCrossfadingRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
          }
          audioRef.current.play().catch((err) => {
            console.warn("Podcast audio play error:", err);
          });
        }
        return;
      }

      if (!song.id) {
        // Build smart query
        let query: string;
        if (song.isPodcast) {
          query = buildPodcastQuery(song.artist || '', song.title || '');
        } else {
          if (rightSidebarMode !== 'lyrics') {
            setRightSidebarMode('lyrics');
          }
          const baseQuery = song.originalQuery || (`${song.artist} ${song.title}`);
          query = settings?.prioritizeOfficialAudio !== false ? buildSmartSearchQuery(baseQuery) : baseQuery;
        }
        let url = `${API_BASE_URL}/api/search?q=${encodeURIComponent(query)}`;
        try {
          let resData = (window as any).electronAPI
            ? await (window as any).electronAPI.fetchUrl(url)
            : await (await fetch(url)).json();
          if (playSessionIdRef.current !== sessionId) return;

          if (typeof resData === 'string') {
            try { resData = JSON.parse(resData); } catch (e) { }
          }

          if (resData && resData.results && resData.results.length > 0) {
            let validYt: any;
            if (song.isPodcast) {
              // Score each result by title similarity to the episode title
              const scored = resData.results
                .filter((item: any) => item.duration >= 60) // at least 1 min
                .map((item: any) => ({
                  item,
                  score: titleSimilarity(song.title || '', item.title || '')
                }))
                .sort((a: any, b: any) => b.score - a.score);
              // Pick the best match, but only if score > 0 (at least one word matched)
              validYt = scored.length > 0 && scored[0].score > 0
                ? scored[0].item
                : resData.results.find((item: any) => item.duration >= 120) || resData.results[0];
            } else {
              const wantsVariant = userExplicitlyWantsAcoustic(song.title || query) || userExplicitlyWantsRemix(song.title || query) || userExplicitlyWantsLive(song.title || query);
              validYt = pickBestOfficialAudioMatch(
                resData.results,
                song.title || query,
                song.artist || '',
                song.duration || 0,
                wantsVariant
              );
            }

            if (validYt) {
              song.id = validYt.id;
              song.duration = validYt.duration;

              // Update queue dynamically to fix future plays
              setQueue(prev => prev.map(q => q.title === song.title ? { ...q, id: song.id, duration: song.duration } : q));
              setOriginalQueue(prev => prev.map(q => q.title === song.title ? { ...q, id: song.id, duration: song.duration } : q));
              setTopPodcasts(prev => prev.map(p => p.title === song.title ? { ...p, id: song.id, duration: song.duration } : p));
              setArtistSongs(prev => prev.map(a => a.title === song.title ? { ...a, id: song.id, duration: song.duration } : a));
              setSelectedAlbumTracks(prev => prev.map(a => a.title === song.title ? { ...a, id: song.id, duration: song.duration } : a));
            } else {
              showToast('Audio source not found.', 'error');
              return;
            }
          } else {
            showToast('Audio source not found.', 'error');
            return;
          }
        } catch (e) {
          showToast('Failed to resolve audio.', 'error');
          return;
        }
      }


      setLyricsData(null);
      setLyricsContributor(null);
      setLyricsOffset(getSavedLyricsOffset(song.id) ?? 0);

      // 1. Update UI langsung agar terasa lebih cepat
      const cleanSong = formatTrackLikeSpotify(song);
      currentSongRef.current = cleanSong;
      setCurrentSong(cleanSong);
      addToHistory(cleanSong);

      setDuration(cleanSong.duration || song.duration || 0);
      setIsPlaying(true);
      if (settings.autoLyrics) {
        setIsRightSidebarOpen(true);
        setRightSidebarMode('lyrics');
      }

      // 2. Fetch lyrics berjalan di background
      fetchLyrics(cleanSong.title, cleanSong.artist, cleanSong.duration || song.duration || 0, cleanSong.id || song.id || '');

      // 3. Stream audio
      ensureAudioType(!!song.isPodcast);

      if (audioRef.current) {
        // PODCAST with direct RSS audio URL → stream directly (no YouTube)
        if (song.isPodcast && song.audioUrl) {
          audioRef.current.src = song.audioUrl;
          audioRef.current.load();
          audioRef.current.play().catch(() => { });
          return;
        }

        const isStreamingOnly = !!song.isPodcast || homeMode === 'podcast' || (song.duration && song.duration >= 900);
        const forceStream = isStreamingOnly;

        let streamUrl = `${API_BASE_URL}/api/stream?id=${song.id}`;
        if (settings.audioQuality && settings.audioQuality !== 'auto') {
          streamUrl += `&quality=${settings.audioQuality}`;
        }

        if (isStreamingOnly) {
          streamUrl += '&nocache=true';
        }

        let isCached = false;

        if ((window as any).electronAPI?.checkCache) {
          isCached = await (window as any).electronAPI.checkCache(song.id);
          if (playSessionIdRef.current !== sessionId) return;
        }

        if ((window as any).electronAPI?.clearTempCache) {
          (window as any).electronAPI.clearTempCache(song.id);
        }

        const cacheMode = settings.cacheMode || 'smart';

        if (isCached && !forceStream) {
          audioRef.current.src = `donpollo-cache://${song.id}`;
        } else {
          const targetAudio = audioRef.current;
          targetAudio.src = streamUrl;
          if (cacheMode !== 'stream' && !forceStream) {
            // Tunggu sampai stream utama selesai buffer (canplaythrough) agar tidak double-download ke server saat klik pertama
            const scheduleLocalCache = () => {
              setTimeout(() => {
                if (
                  (window as any).electronAPI?.cacheAudio &&
                  playSessionIdRef.current === sessionId &&
                  currentSongRef.current?.id === song.id
                ) {
                  const isTemp = cacheMode === 'temp';
                  (window as any).electronAPI.cacheAudio(song, streamUrl, true, isTemp);
                }
              }, 1500);
            };
            targetAudio.addEventListener('canplaythrough', scheduleLocalCache, { once: true });
          }
        }

        if (startTime !== undefined && startTime > 0) {
          const targetAudio = audioRef.current;
          try {
            targetAudio.currentTime = startTime;
          } catch (e) { }
          const seekOnMetadata = () => {
            try {
              if (targetAudio.duration && startTime < targetAudio.duration) {
                targetAudio.currentTime = startTime;
              }
            } catch (e) { }
          };
          targetAudio.addEventListener('loadedmetadata', seekOnMetadata, { once: true });
        }

        if (!isCrossfadingRef.current) {
          audioRef.current.volume = isMuted ? 0 : volume;
        }

        audioRef.current.play().catch(async (err) => {
          console.warn("Primary play interrupted or delayed:", err.name, err.message);
          if (err.name === 'AbortError' || playSessionIdRef.current !== sessionId) return;

          initialPlayHandlingRef.current = sessionId;

          // Retry 1: Minta backend refresh URL stream (hindari raw=true yang terkena IP-lock VPS)
          try {
            await new Promise(r => setTimeout(r, 400));
            if (playSessionIdRef.current !== sessionId || !audioRef.current) return;
            const refreshSep = streamUrl.includes('?') ? '&' : '?';
            audioRef.current.src = `${streamUrl}${refreshSep}refresh=true`;
            await audioRef.current.play();
            initialPlayHandlingRef.current = 0;
            setIsPlaying(true);
            return;
          } catch (retryErr) {
            console.warn("Stream refresh retry failed:", retryErr);
          }

          if (playSessionIdRef.current !== sessionId) return;

          // Cek alasan kegagalan dari backend agar pesan toast akurat
          let isRestricted = false;
          try {
            const probeRes = await fetch(`${API_BASE_URL}/api/prepare?id=${song.id}`);
            if (probeRes.status === 403 || probeRes.status === 404 || probeRes.status === 410) {
              isRestricted = true;
            }
          } catch { }

          showToast(isRestricted ? t('toastVideoLocked') : 'Gagal memutar audio dari server. Mencoba lagu berikutnya...', 'error');
          setIsPlaying(false);
          if (!(isGuest && activePartyId) && handleNextRef.current) setTimeout(() => handleNextRef.current(), 1500);
        });
      }
    } catch (err: any) {
      showToast(err.message, 'error');
      setIsPlaying(false);
      if (!(isGuest && activePartyId) && handleNextRef.current) setTimeout(() => handleNextRef.current(), 1500);
    }
  };

  // ─── Listen Along Sync Effect ───
  useEffect(() => {
    if (isGuest && activePartyId) {
      const hostUser = onlineUsers.find(u => u.discordId === activePartyId);
      if (hostUser) {
        // Otomatis sinkronkan settingan Crossfade Host ke state Guest (tanpa menimpa localStorage permanen)
        const hostCrossfadeVal = hostUser.currentSong?.crossfade ?? (hostUser as any).crossfade;
        if (hostCrossfadeVal !== undefined && hostCrossfadeVal !== null) {
          const hostCfStr = String(hostCrossfadeVal);
          if (savedGuestCrossfadeRef.current === null) {
            savedGuestCrossfadeRef.current = String(settingsRef.current?.crossfade ?? localStorage.getItem('donpollo_crossfade') ?? '0');
          }
          setSettings((prev: any) => (String(prev.crossfade ?? '0') === hostCfStr ? prev : { ...prev, crossfade: hostCfStr }));
        }

        if (hostUser.currentSong) {
          const hs = hostUser.currentSong;

          // Calculate exact time based on elapsed time since host reported it
          // Priority 1: Use serverAge (accurate to milliseconds calculated by MySQL, immune to local clock skew)
          // Priority 2: Fallback to client timestamp
          let elapsed = 0;
          if (typeof (hostUser as any).serverAge === 'number' && !isNaN((hostUser as any).serverAge)) {
            elapsed = Math.max(0, (hostUser as any).serverAge);
          } else if (hs.timestamp) {
            elapsed = Math.max(0, (Date.now() - hs.timestamp) / 1000);
          }

          let targetTime = (hs.currentTime || 0);
          if (hs.isPlaying) {
            targetTime += elapsed;
          }

          if (!currentSong || currentSong.id !== hs.id) {
            // Abaikan broadcast host jika host masih tertinggal (lagging) dari eager advance kita (maks 5s)
            const lastAdvance = (window as any).lastGuestAdvance || 0;
            const isStaleHost = (Date.now() - lastAdvance < 5000) && queue[currentIndex - 1]?.id === hs.id;

            if (!isStaleHost && syncingGuestSongIdRef.current !== hs.id) {
              syncingGuestSongIdRef.current = hs.id;
              Promise.resolve(executePlay(hs, targetTime)).finally(() => {
                if (syncingGuestSongIdRef.current === hs.id) {
                  syncingGuestSongIdRef.current = null;
                }
              });
              const hostQueue = hostUser.queue || queue;
              const idx = hostQueue.findIndex((q: any) => q.id === hs.id || q.title === hs.title);
              if (idx !== -1) {
                setCurrentIndex(idx);
              }
            }
          } else if (syncingGuestSongIdRef.current === hs.id) {
            // executePlay is still awaiting checkCache/src setup — don't race it with premature play()/pause()
            return;
          } else {
            syncingGuestSongIdRef.current = null;
            // If currentSong matches (e.g., restored via Resume Last Session) but <audio> has no loaded src yet, run executePlay
            const audioEl = audioRef.current;
            const hasLoadedSrc = Boolean(audioEl && (audioEl.currentSrc || audioEl.src));
            if (hs.isPlaying && !hasLoadedSrc) {
              syncingGuestSongIdRef.current = hs.id;
              Promise.resolve(executePlay(hs, targetTime)).finally(() => {
                if (syncingGuestSongIdRef.current === hs.id) {
                  syncingGuestSongIdRef.current = null;
                }
              });
              return;
            }
            // If already playing the same song, check if we need to sync time or play/pause state
            if (audioEl) {
              if (hs.isPlaying && audioEl.paused) {
                audioEl.play().catch((err) => {
                  if (err?.name === 'NotSupportedError' && syncingGuestSongIdRef.current !== hs.id) {
                    syncingGuestSongIdRef.current = hs.id;
                    Promise.resolve(executePlay(hs, targetTime)).finally(() => {
                      if (syncingGuestSongIdRef.current === hs.id) {
                        syncingGuestSongIdRef.current = null;
                      }
                    });
                  }
                });
                setIsPlaying(true);
              } else if (!hs.isPlaying && !audioEl.paused) {
                audioEl.pause();
                setIsPlaying(false);
              } else {
                setIsPlaying(Boolean(hs.isPlaying));
              }

              if (hs.isPlaying) {
                const diff = audioEl.currentTime - targetTime;
                const absDiff = Math.abs(diff);

                if (absDiff > 5.0) {
                  setPartySyncStatus('syncing');
                  // Large desync (> 5s, e.g. host scrubbed or network stall): hard seek
                  audioEl.currentTime = targetTime;
                  audioEl.playbackRate = 1.0;
                } else if (absDiff > 1.8) {
                  setPartySyncStatus('syncing');
                  // Gentle catch-up only when noticeably off (> 1.8s); manual resync handles tight sync
                  audioEl.playbackRate = diff > 0 ? 0.97 : 1.03;
                } else {
                  setPartySyncStatus('synced');
                  // Within 1.8s: leave playback completely untouched so audio never warbles
                  if (audioEl.playbackRate !== 1.0) {
                    audioEl.playbackRate = 1.0;
                  }
                }
              } else {
                setPartySyncStatus('synced');
                if (audioEl.playbackRate !== 1.0) {
                  audioEl.playbackRate = 1.0;
                }
                if (Math.abs(audioEl.currentTime - targetTime) > 2.5) {
                  audioEl.currentTime = targetTime;
                  setProgress(targetTime);
                }
              }
            }
          }

          // Sync queue for guest secara ringan tanpa JSON.stringify tiap 1.5 detik
          if (hostUser.queue && hostUser.queue.length > 0) {
            const hq = hostUser.queue;
            const isSameQueue = (prev: any[]) =>
              prev.length === hq.length &&
              prev.every((s, idx) =>
                s?.id === hq[idx]?.id &&
                s?.title === hq[idx]?.title &&
                (s?.addedBy?.name || s?.addedBy?.username || '') === (hq[idx]?.addedBy?.name || hq[idx]?.addedBy?.username || '')
              );
            setQueue(prev => (isSameQueue(prev) ? prev : hq));
            setOriginalQueue(prev => (isSameQueue(prev) ? prev : hq));
          }
        } else {
          // Host menghentikan pemutaran (currentSong === null) -> ikut pause guest
          syncingGuestSongIdRef.current = null;
          if (audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
          }
          setIsPlaying(false);
        }
      }
    }
  }, [onlineUsers, isGuest, activePartyId, currentSong]);

  // Restore personal crossfade and playback rate setting when guest leaves party
  useEffect(() => {
    if (!isGuest || !activePartyId) {
      if (audioRef.current) {
        const targetRate = currentSong?.isPodcast ? podcastSpeed : 1.0;
        if (audioRef.current.playbackRate !== targetRate) {
          audioRef.current.playbackRate = targetRate;
        }
      }
      if (savedGuestCrossfadeRef.current !== null) {
        const originalCf = savedGuestCrossfadeRef.current;
        savedGuestCrossfadeRef.current = null;
        localStorage.setItem('donpollo_crossfade', originalCf);
        setSettings((prev: any) => ({ ...prev, crossfade: originalCf }));
      }
    }
  }, [isGuest, activePartyId, currentSong?.isPodcast, podcastSpeed]);

  // ─── On-Demand Romanization Effect (only runs when Romanize toggle is ON & not disabled in RAM Saver) ───
  useEffect(() => {
    if (!showRomanized) return;
    if (settings?.performance?.disableAutoRomanization) return;
    if (!lyricsData || lyricsData.length === 0) return;

    const capturedReqId = lyricsRequestIdRef.current;
    if (romanizedReqIdRef.current === capturedReqId) return;

    const textSample = lyricsData.map((p) => p.text || '').join(' ');
    let lang: 'ko' | 'ja' | null = null;
    if (/[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/.test(textSample)) lang = 'ko';
    else if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(textSample)) lang = 'ja';

    if (!lang) {
      romanizedReqIdRef.current = capturedReqId;
      return;
    }

    const api = (window as any).electronAPI;
    if (!api) return;

    let cancelled = false;
    let completed = false;
    romanizedReqIdRef.current = capturedReqId;

    const timer = setTimeout(async () => {
      if (cancelled || lyricsRequestIdRef.current !== capturedReqId) return;
      if (settingsRef.current?.performance?.disableAutoRomanization) return;
      try {
        if (api.romanizeLyricsLines) {
          const payload = lyricsData.map((l) => ({
            text: l.text,
            time: l.time,
            isInstrumental: l.isInstrumental,
            words: l.words,
          }));
          const romResults = await api.romanizeLyricsLines(payload, lang);
          if (cancelled || !Array.isArray(romResults) || lyricsRequestIdRef.current !== capturedReqId) return;
          completed = true;
          setLyricsData((prev) => {
            if (!prev || lyricsRequestIdRef.current !== capturedReqId) return prev;
            return prev.map((item, i) => ({
              ...item,
              romanizedText: romResults[i]?.romanizedText || item.romanizedText,
              romanizedWords: romResults[i]?.romanizedWords || item.romanizedWords,
            }));
          });
        } else if (api.romanizeLyrics) {
          const combinedText = lyricsData.map((p) => p.text || '').join('\n');
          const romText = await api.romanizeLyrics(combinedText, lang);
          if (cancelled || !romText || lyricsRequestIdRef.current !== capturedReqId) return;
          completed = true;
          const romLines = romText.split('\n');
          setLyricsData((prev) => {
            if (!prev || lyricsRequestIdRef.current !== capturedReqId) return prev;
            return prev.map((item, i) => ({
              ...item,
              romanizedText: romLines[i] ? romLines[i].trim() : item.romanizedText,
            }));
          });
        }
      } catch (e) {
        console.error('Romanization failed', e);
        if (romanizedReqIdRef.current === capturedReqId) {
          romanizedReqIdRef.current = -1;
        }
      }
    }, 80);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (!completed && romanizedReqIdRef.current === capturedReqId) {
        romanizedReqIdRef.current = -1;
      }
    };
  }, [showRomanized, lyricsData, settings?.performance?.disableAutoRomanization]);

  const augmentSongWithUser = (song: any) => {
    if (!song) return song;
    const hostFallback = discordUser
      ? {
        id: discordUser.id,
        name: discordUser.global_name || discordUser.username,
        avatarUrl: getDiscordAvatar(discordUser) || getDefaultDiscordAvatar(discordUser.id, discordUser.username),
      }
      : null;

    const rawName = song.addedBy?.name || song.addedBy?.username;
    if (song.addedBy && rawName && rawName !== 'undefined') {
      const id = song.addedBy.id || hostFallback?.id;
      return {
        ...song,
        addedBy: {
          id,
          name: rawName,
          avatarUrl: song.addedBy.avatarUrl || song.addedBy.avatar || (id ? getDefaultDiscordAvatar(id, rawName) : hostFallback?.avatarUrl),
        },
      };
    }

    if (!hostFallback) return song;
    return {
      ...song,
      addedBy: hostFallback,
    };
  };

  const addToHistory = (song: any) => {
    if (!song || (!song.id && !song.title)) return;
    const formatted = formatTrackLikeSpotify(song) || song;
    const cleanSong = {
      id: formatted.id || song.id,
      title: formatted.title || song.title,
      artist: formatted.artist || song.artist || 'Unknown Artist',
      thumbnail: getCleanThumbnail(formatted.thumbnail || song.thumbnail) || getHighResImage(formatted.cover || song.cover) || formatted.thumbnail || song.thumbnail || '',
      cover: formatted.cover || song.cover || '',
      duration: formatted.duration || song.duration || 0,
      originalQuery: formatted.originalQuery || song.originalQuery,
      isPodcast: song.isPodcast,
      playedAt: Date.now()
    };
    setPlayHistory(prev => {
      const targetBase = cleanBaseSongTitle(cleanSong.title);
      const targetArtist = (cleanSong.artist || '').toLowerCase().trim();
      const filtered = prev.filter(item => {
        if (cleanSong.id && item.id && item.id === cleanSong.id) return false;
        if (targetBase && cleanBaseSongTitle(item.title) === targetBase) {
          const itemArtist = (item.artist || '').toLowerCase().trim();
          if (itemArtist === targetArtist) return false;
        }
        return true;
      });
      return [cleanSong, ...filtered].slice(0, 100);
    });
  };

  const startPlayingFromList = async (list: any[], startIndex: number) => {
    if (!list || list.length === 0) return;

    if (isGuest && activePartyId) {
      const chosenRaw = list[startIndex] || list[0];
      if (!chosenRaw) return;
      const chosen = formatTrackLikeSpotify(chosenRaw);
      await (window as any).electronAPI.sendQueueRequest(
        activePartyId,
        discordUser?.id,
        discordUser?.global_name || discordUser?.username,
        chosen
      );
      showToast(`Berhasil meminta Host untuk menambahkan "${chosen.title}" ke antrean!`, 'success');
      return;
    }

    const cleanedList = (list || []).map(s => augmentSongWithUser(formatTrackLikeSpotify(s)));
    let song = cleanedList[startIndex];

    // Reorder list so the clicked song is first, then wrapping around
    const reorderedList = [...cleanedList.slice(startIndex), ...cleanedList.slice(0, startIndex)];

    setOriginalQueue(reorderedList);

    if (isShuffled) {
      const shuffled = [...reorderedList].sort(() => Math.random() - 0.5);
      // Ensure the clicked song remains the first one even when shuffled
      const songIndex = shuffled.findIndex(s => s === song);
      if (songIndex !== -1) {
        shuffled.splice(songIndex, 1);
        shuffled.unshift(song);
      }
      setQueue(shuffled);
      setCurrentIndex(0);
    } else {
      setQueue(reorderedList);
      setCurrentIndex(0);
    }

    executePlay(song);
  };

  const handleNextRef = useRef<(isAutomatic?: boolean) => void>(() => { });
  const handlePrevRef = useRef<() => void>(() => { });
  const togglePlayRef = useRef<() => void>(() => { });

  // Check whether logged-in Discord user is a Lyrics QA Admin
  useEffect(() => {
    if (!discordUser?.id) {
      setIsLyricsQaAdmin(false);
      setPendingLyricsQaCount(0);
      return;
    }
    fetch(`${API_BASE_URL}/api/lyrics/qa/check?discord_id=${encodeURIComponent(discordUser.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setIsLyricsQaAdmin(!!d.isAdmin);
          setPendingLyricsQaCount(Number(d.pendingCount || 0));
        }
      })
      .catch(() => { });
  }, [discordUser?.id]);

  // Floating Lyrics Overlay listeners & active-line sync
  useEffect(() => {
    const api = (window as any).electronAPI;
    if (!api) return;
    const unsubState = api.onLyricsOverlayState?.((isOpen: boolean) => setIsLyricsOverlayOpen(isOpen));
    const unsubLock = api.onLyricsOverlayLockState?.((locked: boolean) => setIsLyricsOverlayLocked(locked));
    const unsubIsland = api.onDynamicIslandState?.((isOpen: boolean) => setIsDynamicIslandOpen(isOpen));
    if (settings.dynamicIslandEnabled && api.setDynamicIslandEnabled) {
      api.setDynamicIslandEnabled(true);
    }
    return () => {
      unsubState?.();
      unsubLock?.();
      unsubIsland?.();
    };
  }, []);

  const activeOverlayLyricIdx = useMemo(() => {
    if (!isLyricsOverlayOpen || !lyricsData || lyricsData.length === 0) return -1;
    const effectiveProgress = progress - lyricsOffset;
    return lyricsData.findIndex((line, i) => {
      const nextLineTime = i < lyricsData.length - 1 ? lyricsData[i + 1].time : duration;
      return effectiveProgress >= line.time && effectiveProgress < nextLineTime;
    });
  }, [isLyricsOverlayOpen, lyricsData, progress, lyricsOffset, duration]);

  useEffect(() => {
    if (!isLyricsOverlayOpen) return;
    const api = (window as any).electronAPI;
    if (!api?.syncLyricsOverlay) return;

    const appFontFamily = settings.fontFamily || 'Inter';

    if (!currentSong) {
      api.syncLyricsOverlay({ activeText: '♪ No song playing ♪', nextText: '', isPlaying: false, fontFamily: appFontFamily });
      return;
    }

    if (lyricsData && lyricsData.length > 0) {
      const idx = activeOverlayLyricIdx >= 0 ? activeOverlayLyricIdx : 0;
      const line = lyricsData[idx];
      const nextLine = lyricsData[idx + 1];
      const nextLineTime = idx < lyricsData.length - 1 ? lyricsData[idx + 1].time : duration;
      const effectiveProgress = progress - lyricsOffset;
      const getText = (l: any) => !l ? '' : (l.isInstrumental ? '• • •' : (showRomanized && l.romanizedText ? l.romanizedText : l.text));
      const isRomanizedActive = Boolean(showRomanized && line.romanizedText);
      const activeWords = isRomanizedActive ? line.romanizedWords : line.words;
      const hasRealWords = Boolean(activeWords && activeWords.length > 0);
      api.syncLyricsOverlay({
        activeText: getText(line) || `${currentSong.title} — ${currentSong.artist}`,
        nextText: getText(nextLine),
        songTitle: currentSong.title,
        artist: currentSong.artist,
        isPlaying,
        karaokeMode: hasRealWords && !line.isInstrumental,
        lineStartTime: line.time,
        lineEndTime: nextLineTime,
        currentTime: effectiveProgress,
        enhancedWords: hasRealWords ? activeWords : undefined,
        fontFamily: appFontFamily,
      });
    } else {
      api.syncLyricsOverlay({
        activeText: `${currentSong.title} — ${currentSong.artist}`,
        nextText: plainLyrics && plainLyrics !== 'Lyrics not found.' ? plainLyrics.split('\n')[0] : '',
        songTitle: currentSong.title,
        artist: currentSong.artist,
        isPlaying,
        karaokeMode: false,
        fontFamily: appFontFamily,
      });
    }
  }, [isLyricsOverlayOpen, currentSong?.id, activeOverlayLyricIdx, lyricsData, showRomanized, isPlaying, plainLyrics, duration, lyricsOffset, settings.fontFamily]);

  // ─── DonPollo Island (Dynamic Island) live sync & remote controls ───
  const islandActionRef = useRef<(payload: any) => void>(() => { });
  islandActionRef.current = (payload: any) => {
    const action = payload?.action;
    const resolveIslandSong = (data: any) => {
      if (!data) return null;
      if (data.source === 'queue' && Number.isInteger(Number(data.index))) {
        return queueRef.current[Number(data.index)] || data.song || null;
      }
      if (data.source === 'playlist' && data.playlistId && Number.isInteger(Number(data.index))) {
        if (data.playlistId === '__liked__') return likedSongs[Number(data.index)] || data.song || null;
        const pl = [...playlists, ...madeForYouPlaylists].find((p) => p.id === String(data.playlistId));
        return pl?.songs?.[Number(data.index)] || data.song || null;
      }
      return data.song || data || null;
    };

    if (action === 'request-full-sync') {
      setIslandSyncNonce((n) => n + 1);
      return;
    }

    if (action === 'play') {
      if (!isGuestPartyRef.current) togglePlayRef.current?.();
    } else if (action === 'prev') {
      if (!isGuestPartyRef.current) handlePrevRef.current?.();
    } else if (action === 'next') {
      if (!isGuestPartyRef.current) handleNextRef.current?.();
    } else if (action === 'seek') {
      if (isGuestPartyRef.current || !audioRef.current) return;
      const targetSec = Number(payload?.data);
      if (Number.isFinite(targetSec)) {
        const maxDur = Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0 ? audioRef.current.duration : targetSec;
        const clamped = Math.max(0, Math.min(targetSec, maxDur));
        audioRef.current.currentTime = clamped;
        setProgress(clamped);
        onHostSeekRef.current?.();
      }
    } else if (action === 'like') {
      if (currentSongRef.current) toggleLike(currentSongRef.current);
    } else if (action === 'toggle-like-song') {
      const song = resolveIslandSong(payload?.data);
      if (song) toggleLike(song);
    } else if (action === 'quick-play' && payload?.data) {
      if (isGuestPartyRef.current) {
        showToast(t('listenAlong'), 'error');
        return;
      }
      playSingleSong(payload.data);
    } else if (action === 'play-next-song' && payload?.data) {
      if (isGuestPartyRef.current) {
        showToast(t('listenAlong'), 'error');
        return;
      }
      const rawSong = resolveIslandSong(payload.data);
      if (!rawSong) return;
      const augSong = augmentSongWithUser(formatTrackLikeSpotify(rawSong) || rawSong);
      const q = queueRef.current;
      const insertAt = currentIndex >= 0 ? Math.min(currentIndex + 1, q.length) : 0;
      const newQ = [...q];
      newQ.splice(insertAt, 0, augSong);
      queueRef.current = newQ;
      setQueue(newQ);
      if (isShuffled) setOriginalQueue((prev) => [...prev, augSong]);
      else setOriginalQueue(newQ);
      if (currentIndex === -1) {
        setCurrentIndex(0);
        executePlay(augSong);
      } else {
        showToast(t('toastPlayNext'));
      }
    } else if (action === 'play-queue-index') {
      if (isGuestPartyRef.current) return;
      const idx = Number(payload?.data);
      const q = queueRef.current;
      if (Number.isInteger(idx) && idx >= 0 && idx < q.length) {
        setCurrentIndex(idx);
        executePlay(q[idx]);
      }
    } else if (action === 'remove-queue-item') {
      if (isGuestPartyRef.current) return;
      const q = queueRef.current;
      const raw = payload?.data;
      const isObj = raw && typeof raw === 'object';
      const requestedIdx = Number(isObj ? raw.index : raw);
      const matchSong = (s: any) => {
        if (!s || !isObj) return true;
        if (raw.id && s.id) return String(s.id) === String(raw.id);
        return (s.title || '') === (raw.title || '') && (s.artist || '') === (raw.artist || '');
      };
      let idx = -1;
      if (Number.isInteger(requestedIdx) && requestedIdx >= 0 && requestedIdx < q.length && matchSong(q[requestedIdx])) {
        idx = requestedIdx;
      } else if (isObj) {
        idx = q.findIndex((s, i) => i !== currentIndex && matchSong(s));
      }
      if (idx < 0 || idx >= q.length || (currentIndex >= 0 && idx === currentIndex)) return;
      const [removed] = [q[idx]];
      const newQ = [...q];
      newQ.splice(idx, 1);
      queueRef.current = newQ;
      setQueue(newQ);
      if (isShuffled) {
        setOriginalQueue((prev) => {
          const origIdx = prev.findIndex((s) => s === removed || (removed?.id && s?.id === removed.id) || (s?.title === removed?.title && s?.artist === removed?.artist));
          if (origIdx === -1) return prev;
          const nextOrig = [...prev];
          nextOrig.splice(origIdx, 1);
          return nextOrig;
        });
      } else {
        setOriginalQueue(newQ);
      }
      if (idx < currentIndex) setCurrentIndex((prev) => Math.max(0, prev - 1));
    } else if (action === 'move-queue-item' && payload?.data) {
      if (isGuestPartyRef.current) return;
      const from = Number(payload.data.from);
      const to = Number(payload.data.to);
      const q = queueRef.current;
      const minEditable = currentIndex >= 0 ? currentIndex + 1 : 0;
      if (
        !Number.isInteger(from) || !Number.isInteger(to) ||
        from === to || from < minEditable || to < minEditable ||
        from >= q.length || to >= q.length
      ) return;
      const newQ = [...q];
      const [moved] = newQ.splice(from, 1);
      newQ.splice(to, 0, moved);
      queueRef.current = newQ;
      setQueue(newQ);
      if (!isShuffled) setOriginalQueue(newQ);
    } else if (action === 'play-next-queue-item') {
      if (isGuestPartyRef.current) return;
      const from = Number(payload?.data);
      const q = queueRef.current;
      const target = currentIndex >= 0 ? currentIndex + 1 : 0;
      if (!Number.isInteger(from) || from <= target || from >= q.length) return;
      const newQ = [...q];
      const [moved] = newQ.splice(from, 1);
      newQ.splice(target, 0, moved);
      queueRef.current = newQ;
      setQueue(newQ);
      if (!isShuffled) setOriginalQueue(newQ);
      showToast(t('toastPlayNext'));
    } else if (action === 'repeat-queue-item') {
      const idx = Number(payload?.data);
      const q = queueRef.current;
      if (!Number.isInteger(idx) || idx < 0 || idx >= q.length) return;
      const targetSong = q[idx];
      if (isGuestPartyRef.current && activePartyIdRef.current) {
        (window as any).electronAPI?.sendQueueRequest?.(
          activePartyIdRef.current,
          discordUserRef.current?.id,
          discordUserRef.current?.global_name || discordUserRef.current?.username,
          targetSong
        );
        showToast(t('toastRepeatOneMore'), 'success');
        return;
      }
      const repeatedSong = { ...augmentSongWithUser(targetSong), isAutoplay: false };
      const newQ = [...q];
      newQ.splice(Math.min(idx + 1, newQ.length), 0, repeatedSong);
      queueRef.current = newQ;
      setQueue(newQ);
      if (isShuffled) setOriginalQueue((prev) => [...prev, repeatedSong]);
      else setOriginalQueue(newQ);
      if (!isGuest && discordUser && activePartyId === discordUser.id) {
        setTimeout(() => syncPresenceRef.current?.(), 0);
      }
      showToast(t('toastRepeatOneMore'));
    } else if (action === 'clear-queue') {
      if (isGuestPartyRef.current) return;
      if (currentSongRef.current) {
        const cur = currentSongRef.current;
        queueRef.current = [cur];
        setQueue([cur]);
        setOriginalQueue([cur]);
        setCurrentIndex(0);
      } else {
        queueRef.current = [];
        setQueue([]);
        setOriginalQueue([]);
        setCurrentIndex(-1);
      }
      showToast(t('toastQueueCleared') || 'Queue cleared', 'success');
    } else if (action === 'shuffle') {
      if (!isGuestPartyRef.current) toggleShuffle();
    } else if (action === 'loop') {
      if (!isGuestPartyRef.current) toggleLoopMode();
    } else if (action === 'mute') {
      setIsMuted((prev) => !prev);
    } else if (action === 'volume') {
      const nextV = Number(payload?.data);
      if (Number.isFinite(nextV)) {
        const clamped = Math.max(0, Math.min(1, nextV));
        setVolume(clamped);
        if (clamped > 0 && isMuted) setIsMuted(false);
      }
    } else if (action === 'play-playlist' && payload?.data) {
      if (isGuestPartyRef.current) return;
      const plId = String(payload.data);
      if (plId === '__liked__') {
        if (likedSongs.length > 0) startPlayingFromList(likedSongs, 0);
        return;
      }
      const all = [...playlists, ...madeForYouPlaylists];
      const pl = all.find((p) => p.id === plId);
      if (pl && Array.isArray(pl.songs) && pl.songs.length > 0) {
        startPlayingFromList(pl.songs, 0);
      } else if (pl && (pl as any).isTemporary) {
        playMadeForYouPlaylist(pl);
      }
    } else if (action === 'shuffle-play-playlist' && payload?.data) {
      if (isGuestPartyRef.current) return;
      const shuffleFisherYates = <T,>(arr: T[]): T[] => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };
      const plId = String(payload.data);
      const pl = plId === '__liked__'
        ? null
        : [...playlists, ...madeForYouPlaylists].find((p) => p.id === plId) || null;
      const source = plId === '__liked__' ? likedSongs : (pl?.songs || []);
      if (source.length > 0) {
        startPlayingFromList(shuffleFisherYates(source), 0);
      } else if (pl && (pl as any).isTemporary) {
        (async () => {
          const rawTracks = await generateOrGetMixTracks(pl);
          const tracks = deduplicateTracks(rawTracks, 4, 50);
          if (!isGuestPartyRef.current && tracks.length > 0) {
            startPlayingFromList(shuffleFisherYates(tracks), 0);
          }
        })();
      }
    } else if (action === 'play-playlist-track' && payload?.data) {
      if (isGuestPartyRef.current) return;
      const { playlistId, index } = payload.data;
      const song = playlistId === '__liked__'
        ? likedSongs[index]
        : [...playlists, ...madeForYouPlaylists].find((p) => p.id === playlistId)?.songs?.[index];
      if (song) {
        playSingleSong(formatTrackLikeSpotify(song) || song);
      }
    } else if (action === 'open-playlist-in-app' && payload?.data) {
      const plId = String(payload.data);
      if (plId === '__liked__') {
        navigate('library');
      } else {
        setActivePlaylistId(plId);
        navigate('playlist-detail', { playlistId: plId });
      }
    } else if (action === 'open-artist-in-app' && payload?.data) {
      const song = resolveIslandSong(payload.data);
      const rawArtist = String(payload.data.artist || song?.artist || '').trim();
      if (!rawArtist || /^unknown(\s+artist)?$/i.test(rawArtist)) return;
      const primaryArtist = rawArtist.split(/\s*,\s*/)[0]?.trim() || rawArtist;
      if (song?.isPodcast) {
        openArtistPage(`${rawArtist} ${song.title}__podcast__`, song.podcastId || song.id, song.feedUrl);
      } else {
        openArtistPage(primaryArtist);
      }
    } else if (action === 'quick-queue' && payload?.data) {
      const rawSong = resolveIslandSong(payload.data);
      if (!rawSong) return;
      const aug = augmentSongWithUser(formatTrackLikeSpotify(rawSong) || rawSong);
      if (isGuestPartyRef.current && activePartyIdRef.current) {
        (window as any).electronAPI?.sendQueueRequest?.(
          activePartyIdRef.current,
          discordUserRef.current?.id,
          discordUserRef.current?.global_name || discordUserRef.current?.username,
          aug
        );
        showToast(t('toastAddedToQueue'), 'success');
      } else {
        const nextQ = [...queueRef.current, aug];
        queueRef.current = nextQ;
        setQueue(nextQ);
        setOriginalQueue(prev => [...prev, aug]);
        if (currentIndex === -1) {
          setCurrentIndex(0);
          executePlay(aug);
        } else {
          showToast(t('toastAddedToQueue'), 'success');
        }
      }
    }
  };

  useEffect(() => {
    const api = (window as any).electronAPI;
    if (!api?.onDynamicIslandAction) return;
    return api.onDynamicIslandAction((payload: any) => islandActionRef.current(payload));
  }, []);

  const hasGreetedIslandRef = useRef(false);
  const languageRef = useRef<Language>(language);
  languageRef.current = language;

  // Welcome greeting peek once per app launch when DonPollo Island is already enabled
  useEffect(() => {
    if (!settings.dynamicIslandEnabled || !isDynamicIslandOpen || hasGreetedIslandRef.current) return;
    const timer = window.setTimeout(() => {
      if (hasGreetedIslandRef.current) return;
      hasGreetedIslandRef.current = true;
      const h = new Date().getHours();
      const lang = languageRef.current || (localStorage.getItem('donpollo_language') as Language) || 'id';
      let greeting = 'Selamat Malam';
      if (lang === 'en') {
        greeting = h >= 5 && h < 12 ? 'Good Morning' : h >= 12 && h < 17 ? 'Good Afternoon' : h >= 17 && h < 21 ? 'Good Evening' : 'Good Night';
      } else if (lang === 'ja') {
        greeting = h >= 5 && h < 11 ? 'おはようございます' : h >= 11 && h < 18 ? 'こんにちは' : 'こんばんは';
      } else if (lang === 'ko') {
        greeting = h >= 5 && h < 12 ? '좋은 아침이에요' : h >= 12 && h < 18 ? '좋은 오후예요' : h >= 18 && h < 22 ? '좋은 저녁이에요' : '편안한 밤이에요';
      } else {
        greeting = h >= 5 && h < 11 ? 'Selamat Pagi' : h >= 11 && h < 15 ? 'Selamat Siang' : h >= 15 && h < 18 ? 'Selamat Sore' : 'Selamat Malam';
      }
      const user = discordUserRef.current;
      const displayName = user?.global_name || user?.username || '';
      const title = displayName ? `${greeting}, ${displayName}` : greeting;
      const sub =
        lang === 'en' ? 'Welcome back to Don Pollo Music'
          : lang === 'ja' ? 'Don Pollo Music へようこそ'
            : lang === 'ko' ? 'Don Pollo Music에 오신 것을 환영합니다'
              : 'Selamat datang kembali';
      const avatar = user
        ? (getDiscordAvatar(user) || getDefaultDiscordAvatar(user.id, displayName || 'User'))
        : 'https://donpollobot.vercel.app/donpollo-icon.jpg';
      pushIslandAlert('Don Pollo Music', title, sub, avatar, 6800);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [settings.dynamicIslandEnabled, isDynamicIslandOpen, pushIslandAlert]);

  // Precomputed O(1) liked lookup for Dynamic Island serialization
  const [islandSyncNonce, setIslandSyncNonce] = useState(0);
  const [islandTourNonce, setIslandTourNonce] = useState(0);
  const likedLookup = useMemo(() => {
    const ids = new Set<string>();
    const keys = new Set<string>();
    for (const s of likedSongs) {
      if (s?.id) ids.add(String(s.id));
      if (s?.title && s?.artist) keys.add(`${s.title}::${s.artist}`);
    }
    return { ids, keys };
  }, [likedSongs]);

  const isLikedFast = (s: any) => {
    if (!s) return false;
    if (s.id && likedLookup.ids.has(String(s.id))) return true;
    return Boolean(s.title && s.artist && likedLookup.keys.has(`${s.title}::${s.artist}`));
  };

  // Heavy Dynamic Island sync: queue & playlists only when collections actually change
  const isInIslandParty = Boolean(activePartyId || (discordUser && onlineUsers.some((u) => u.partyId === discordUser.id)));
  useEffect(() => {
    if (!isDynamicIslandOpen) return;
    const api = (window as any).electronAPI;
    if (!api?.syncDynamicIsland) return;

    const timer = window.setTimeout(() => {
      const start = Math.max(0, currentIndex);
      const hostId = isGuest ? activePartyId : discordUser?.id;
      const hostUser = hostId ? onlineUsersRef.current.find((u: any) => u.discordId === hostId) : null;
      const upcomingQueue = queue
        .slice(start, start + 40)
        .map((s, offset) => {
          let addedByName: string | undefined;
          let addedByAvatar: string | undefined;
          if (isInIslandParty && s && !s.isAutoplay) {
            const rawReqName = s.addedBy?.name || s.addedBy?.username;
            const validReqName = rawReqName && rawReqName !== 'undefined' && rawReqName !== 'null' ? rawReqName : '';
            const requesterName = validReqName || hostUser?.username || (discordUser && !isGuest ? (discordUser.global_name || discordUser.username) : '') || 'Host';
            const requesterId = s.addedBy?.id || hostId || undefined;
            const requesterAvatar =
              s.addedBy?.avatarUrl ||
              s.addedBy?.avatar ||
              hostUser?.avatarUrl ||
              (requesterId ? getDefaultDiscordAvatar(requesterId, requesterName) : getDefaultDiscordAvatar(undefined, requesterName));
            addedByName = requesterName;
            addedByAvatar = requesterAvatar;
          }
          return {
            queueIndex: start + offset,
            id: s?.id || null,
            title: s?.title || '',
            artist: s?.artist || '',
            cover: s ? (getCleanThumbnail(s.thumbnail) || getHighResImage(s.cover)) : '',
            duration: Number(s?.duration || 0),
            isCurrent: currentIndex >= 0 && start + offset === currentIndex,
            isAutoplay: Boolean(s?.isAutoplay),
            isLiked: isLikedFast(s),
            isPodcast: Boolean(s?.isPodcast),
            addedByName,
            addedByAvatar,
          };
        });

      const compactSongList = (list: any[]) =>
        (Array.isArray(list) ? list : []).slice(0, 120).map((s: any, idx: number) => ({
          index: idx,
          id: s?.id || null,
          title: s?.title || '',
          artist: s?.artist || '',
          cover: s ? (getCleanThumbnail(s.thumbnail) || getHighResImage(s.cover)) : '',
          duration: Number(s?.duration || 0),
          isLiked: isLikedFast(s),
          isPodcast: Boolean(s?.isPodcast),
        }));

      const myId = discordUser?.id || '';
      const likedEntry = {
        id: '__liked__',
        name: t('likedSongs') || 'Liked Songs',
        cover: likedSongs[0] ? (getCleanThumbnail(likedSongs[0].thumbnail) || getHighResImage(likedSongs[0].cover)) : '',
        songCount: likedSongs.length,
        canEdit: true,
        canDelete: false,
        isLiked: true,
        songs: compactSongList(likedSongs),
      };

      const islandPlaylists = [
        likedEntry,
        ...playlists.slice(0, 20).map((pl) => {
          const isOwner = !pl.discordId || pl.discordId === myId;
          const isCollab = Boolean(myId && pl.collaborators?.includes(myId));
          return {
            id: pl.id,
            name: pl.name,
            cover: pl.avatar || (pl.songs?.[0] ? (getCleanThumbnail(pl.songs[0].thumbnail) || getHighResImage(pl.songs[0].cover)) : ''),
            songCount: Array.isArray(pl.songs) ? pl.songs.length : 0,
            canEdit: Boolean((isOwner || isCollab) && !(pl as any).isTemporary),
            canDelete: Boolean(isOwner && !(pl as any).isTemporary),
            songs: compactSongList(pl.songs || []),
          };
        }),
        ...madeForYouPlaylists.slice(0, 6).map((pl) => ({
          id: pl.id,
          name: pl.name,
          cover: pl.avatar || (pl.songs?.[0] ? (getCleanThumbnail(pl.songs[0].thumbnail) || getHighResImage(pl.songs[0].cover)) : ''),
          songCount: Array.isArray(pl.songs) ? pl.songs.length : 0,
          canEdit: false,
          canDelete: false,
          songs: compactSongList(pl.songs || []),
        })),
      ];

      api.syncDynamicIsland({
        queue: upcomingQueue,
        playlists: islandPlaylists,
      });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [isDynamicIslandOpen, isInIslandParty, isGuest, activePartyId, likedSongs, likedLookup, queue, currentIndex, playlists, madeForYouPlaylists, discordUser?.id, language, islandSyncNonce]);

  // Resolve live computed accent color when theme/accent changes (never blocked by backgrounded rAF)
  const [islandAccentColor, setIslandAccentColor] = useState<string>(() => settings.accentColor || '#5865f2');
  useEffect(() => {
    const readAccent = () => {
      const appRoot = document.querySelector('.app-layout') || document.documentElement;
      const computedAccent = getComputedStyle(appRoot).getPropertyValue('--accent-primary').trim();
      const activeTheme = settings.theme || 'default';
      const next = activeTheme === 'default'
        ? (settings.accentColor || computedAccent || '#5865f2')
        : (computedAccent || settings.accentColor || '');
      setIslandAccentColor(next);
    };
    const timer = window.setTimeout(readAccent, 24);
    return () => window.clearTimeout(timer);
  }, [settings.theme, settings.accentColor]);

  // Lightweight Dynamic Island sync: playback state & theme only (~300 bytes, synchronous so Play/Pause updates even when main window is behind another app)
  useEffect(() => {
    if (!isDynamicIslandOpen) return;
    const api = (window as any).electronAPI;
    if (!api?.syncDynamicIsland) return;

    const roundedProgress = Math.floor(progress * 2) / 2;

    api.syncDynamicIsland({
      songId: currentSong?.id || null,
      title: currentSong?.title || 'Don Pollo Music',
      artist: currentSong?.artist || '',
      cover: currentSong ? (getCleanThumbnail(currentSong.thumbnail) || getHighResImage(currentSong.cover)) : '',
      isPlaying,
      progress: roundedProgress,
      duration,
      isLiked: currentSong ? isLikedFast(currentSong) : false,
      isShuffled,
      loopMode,
      volume,
      isMuted,
      theme: settings.theme || 'default',
      accentColor: islandAccentColor,
      isGuestParty: Boolean(isGuest && activePartyId),
      fontFamily: settings.fontFamily || 'Inter',
      islandMode: settings.dynamicIslandMode || 'auto-hide',
      language,
      alertId: islandAlert ? islandAlert.id : null,
      alertKicker: islandAlert ? islandAlert.kicker : null,
      alertText: islandAlert ? islandAlert.title : null,
      alertSub: islandAlert ? islandAlert.sub : null,
      alertCover: islandAlert ? islandAlert.cover : null,
      alertDuration: islandAlert ? islandAlert.durationMs : null,
      tourTrigger: islandTourNonce || null,
    });
  }, [isDynamicIslandOpen, currentSong, isPlaying, Math.floor(progress * 2), duration, likedLookup, isShuffled, loopMode, volume, isMuted, settings.theme, islandAccentColor, settings.fontFamily, settings.dynamicIslandMode, language, isGuest, activePartyId, islandAlert, islandSyncNonce, islandTourNonce]);

  const onHostSeekRef = useRef<(() => void) | null>(null);
  onHostSeekRef.current = () => {
    if (!isGuestPartyRef.current && discordUserRef.current && activePartyIdRef.current === discordUserRef.current.id) {
      syncPresenceRef.current?.();
    }
  };

  useMediaSession({
    currentSong,
    isPlaying,
    progress,
    duration,
    podcastSpeed,
    audioRef,
    setProgress,
    togglePlayRef,
    handlePrevRef,
    handleNextRef,
    isGuestRef: isGuestPartyRef,
    onHostSeekRef,
  });

  const autoplayFetchingRef = useRef<string | null>(null);

  const fetchAutoplayTracks = useCallback(async (seedSong: any): Promise<any[]> => {
    if (!seedSong) return [];
    const existingIds = new Set(queueRef.current.map((s: any) => s?.id).filter(Boolean));
    const recentTitles = new Set(
      (playHistory || []).slice(0, 20).map((h: any) => cleanBaseSongTitle(h?.title || '').toLowerCase()).filter(Boolean)
    );
    queueRef.current.forEach((q: any) => {
      const base = cleanBaseSongTitle(q?.title || '').toLowerCase();
      if (base) recentTitles.add(base);
    });

    const filterCandidates = (list: any[]) => {
      const picked: any[] = [];
      for (const raw of list) {
        if (!raw || !raw.id || existingIds.has(raw.id)) continue;
        const base = cleanBaseSongTitle(raw.title || '').toLowerCase();
        if (base && recentTitles.has(base)) continue;
        if (raw.duration && (raw.duration < 45 || raw.duration > 720)) continue;
        if (isUnwantedTrackVariant(raw.title || '', raw.artist || '')) continue;
        const formatted = formatTrackLikeSpotify(raw);
        if (!formatted) continue;
        existingIds.add(formatted.id);
        if (base) recentTitles.add(base);
        picked.push({ ...formatted, isAutoplay: true });
        if (picked.length >= 3) break;
      }
      return picked;
    };

    try {
      let candidates: any[] = [];
      if (isOffline) {
        const pool = [...(downloadedSongs || [])];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        candidates = filterCandidates(pool);
      } else {
        if (seedSong.id) {
          try {
            const res = await fetch(`${API_BASE_URL}/api/autoplay?id=${encodeURIComponent(seedSong.id)}&limit=10`);
            if (res.ok) {
              const data = await res.json();
              if (Array.isArray(data?.results)) {
                candidates = filterCandidates(data.results);
              }
            }
          } catch { }
        }
        if (candidates.length === 0) {
          const query = seedSong.artist && seedSong.artist !== 'Unknown'
            ? `${seedSong.artist} songs`
            : seedSong.title;
          if (query) {
            try {
              const res = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(query)}&limit=10`);
              if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data?.results)) {
                  candidates = filterCandidates(data.results);
                }
              }
            } catch { }
          }
        }
      }

      if (candidates.length > 0) {
        setQueue(prev => [...prev, ...candidates]);
        setOriginalQueue(prev => [...prev, ...candidates]);
        // Pre-warm lagu autoplay pertama di background agar transisi instan
        if (!isOffline && candidates[0]?.id) {
          let prepareUrl = `${API_BASE_URL}/api/prepare?id=${candidates[0].id}`;
          if (settingsRef.current?.audioQuality && settingsRef.current.audioQuality !== 'auto') {
            prepareUrl += `&quality=${settingsRef.current.audioQuality}`;
          }
          fetch(prepareUrl).catch(() => { });
        }
      }
      return candidates;
    } catch {
      return [];
    }
  }, [isOffline, downloadedSongs, playHistory]);

  // Pre-fetch Autoplay saat lagu terakhir di antrean sedang diputar (loopMode === 'off')
  useEffect(() => {
    const canAutoplay =
      settings.autoplay !== false &&
      loopMode === 'off' &&
      !isGuest &&
      !!currentSong &&
      !currentSong.isPodcast &&
      homeMode !== 'podcast' &&
      !(currentSong.duration && currentSong.duration >= 900) &&
      queue.length > 0 &&
      currentIndex === queue.length - 1;

    if (!canAutoplay || !currentSong?.id) return;
    if (autoplayFetchingRef.current === currentSong.id) return;

    autoplayFetchingRef.current = currentSong.id;
    const timer = setTimeout(() => {
      if (
        settingsRef.current?.autoplay !== false &&
        queueRef.current.length > 0 &&
        currentSongRef.current?.id === currentSong.id
      ) {
        fetchAutoplayTracks(currentSong);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [currentSong?.id, currentIndex, queue.length, loopMode, settings.autoplay, isGuest, homeMode, fetchAutoplayTracks]);

  const handleNext = async (eOrAuto: boolean | React.MouseEvent = false) => {
    const isAutomatic = typeof eOrAuto === 'boolean' ? eOrAuto : false;
    if (isGuest && activePartyId && !isAutomatic) return;

    const isPartyGuest = isGuest && !!activePartyId;
    const hostLoopMode = isPartyGuest
      ? onlineUsersRef.current.find((u: any) => u.discordId === activePartyId)?.currentSong?.loopMode
      : undefined;

    // Mode: Loop 1 Lagu (Ulangi lagu ini terus-menerus) — untuk Guest, ikut loopMode Host!
    if (isAutomatic && ((!isPartyGuest && loopMode === 'one') || (isPartyGuest && hostLoopMode === 'one'))) {
      resetPlayTracker();
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => { });
        setProgress(0);
        setIsPlaying(true);
      } else if (currentSongRef.current) {
        executePlay(currentSongRef.current);
      }
      return;
    }

    if (currentIndex < queue.length - 1) {
      if (isGuest) {
        (window as any).lastGuestAdvance = Date.now();
      }

      let nextSong = queue[currentIndex + 1];
      setCurrentIndex(currentIndex + 1);
      executePlay(nextSong);
    } else if (queue.length > 0) {
      if (isGuest) {
        (window as any).lastGuestAdvance = Date.now();
      }
      if ((!isPartyGuest && loopMode === 'all') || (isPartyGuest && hostLoopMode === 'all')) {
        // Loop Playlist: kembali ke lagu pertama di antrean
        setCurrentIndex(0);
        executePlay(queue[0]);
      } else if (!isPartyGuest && settingsRef.current?.autoplay !== false && currentSongRef.current && !currentSongRef.current.isPodcast && homeMode !== 'podcast') {
        // Fallback jika user klik Next sebelum pre-fetch Autoplay selesai
        const seedSession = playSessionIdRef.current;
        const baseLen = queueRef.current.length;
        const added = await fetchAutoplayTracks(currentSongRef.current);
        if (playSessionIdRef.current !== seedSession || isGuestPartyRef.current) return;
        if (added.length > 0) {
          const foundIdx = queueRef.current.findIndex(s => s?.id && added[0]?.id && s.id === added[0].id);
          setCurrentIndex(foundIdx !== -1 ? foundIdx : baseLen);
          executePlay(added[0]);
        } else {
          setIsPlaying(false);
        }
      } else {
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(false);
    }
  };

  const toggleLoopMode = () => {
    if (isGuest && activePartyId) return;
    if (loopMode === 'off') setLoopMode('all');
    else if (loopMode === 'all') setLoopMode('one');
    else setLoopMode('off');
  };
  handleNextRef.current = handleNext;

  const playSingleSong = async (song: any) => {
    let finalSong = augmentSongWithUser(song);
    if (isGuest && activePartyId) {
      await (window as any).electronAPI.sendQueueRequest(activePartyId, discordUser?.id, discordUser?.global_name || discordUser?.username, finalSong);
      showToast(`Berhasil meminta Host untuk menambahkan "${finalSong.title}" ke antrean!`, 'success');
      return;
    }

    if (queue.length > 0) {
      const newQ = [...queue];
      newQ.splice(currentIndex + 1, 0, finalSong);
      setQueue(newQ);
      setOriginalQueue(newQ);
      setCurrentIndex(currentIndex + 1);
      executePlay(finalSong);
    } else {
      setQueue([finalSong]);
      setOriginalQueue([finalSong]);
      setCurrentIndex(0);
      executePlay(finalSong);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, song: any) => {
    e.preventDefault();
    setPlaylistContextMenu(null);
    setContextMenu({ x: e.clientX, y: e.clientY, song, mode: 'default' });
  };

  const handleQueueContextMenu = (e: React.MouseEvent, song: any, queueIndex: number) => {
    e.preventDefault();
    setPlaylistContextMenu(null);
    setContextMenu({ x: e.clientX, y: e.clientY, song, mode: 'queue', queueIndex });
  };

  const handlePrev = () => {
    if (isGuest && activePartyId) return;
    if (progress > 3) {
      if (audioRef.current) audioRef.current.currentTime = 0;
    } else if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      executePlay(queue[currentIndex - 1]);
    } else if (loopMode !== 'off' && queue.length > 0) {
      setCurrentIndex(queue.length - 1);
      executePlay(queue[queue.length - 1]);
    }
  };

  executePlayRef.current = executePlay;

  // ─── Resume Last Session (#3): restore paused queue/track/timestamp on reopen ───
  const buildLastSessionKey = (uid: string | null) => `donpollo_last_session${uid ? `_${uid}` : ''}`;

  const saveLastSession = useCallback((overrideTime?: number) => {
    if (isGuestPartyRef.current) return;
    const song = currentSongRef.current;
    const q = queueRef.current;
    if (!song || !Array.isArray(q) || q.length === 0) return;
    const activeId = userRef.current?.id || null;
    const safeQueue = q.slice(0, 150).map((item: any) => ({
      id: item?.id ?? null,
      title: item?.title || '',
      artist: item?.artist || '',
      album: item?.album || '',
      cover: item?.cover || '',
      thumbnail: item?.thumbnail || '',
      duration: typeof item?.duration === 'number' ? item.duration : 0,
      isPodcast: Boolean(item?.isPodcast),
      audioUrl: item?.audioUrl || undefined,
      feedUrl: item?.feedUrl || undefined,
      podcastId: item?.podcastId || undefined,
    }));
    const rawTime = overrideTime !== undefined
      ? overrideTime
      : (pendingResumeTimeRef.current !== null ? pendingResumeTimeRef.current : (audioRef.current?.currentTime || 0));
    const currentTime = Number.isFinite(rawTime) && rawTime > 0 ? Math.floor(rawTime) : 0;
    const payload = {
      currentSong: {
        id: song?.id ?? null,
        title: song?.title || '',
        artist: song?.artist || '',
        album: song?.album || '',
        cover: song?.cover || '',
        thumbnail: song?.thumbnail || '',
        duration: typeof song?.duration === 'number' ? song.duration : 0,
        isPodcast: Boolean(song?.isPodcast),
        audioUrl: song?.audioUrl || undefined,
        feedUrl: song?.feedUrl || undefined,
        podcastId: song?.podcastId || undefined,
      },
      queue: safeQueue,
      currentIndex: Math.max(0, Math.min(safeQueue.length - 1, currentIndex >= 0 ? currentIndex : 0)),
      currentTime,
      loopMode,
      isShuffled,
      savedAt: Date.now(),
    };
    safeSetStorage(buildLastSessionKey(activeId), JSON.stringify(payload));
  }, [currentIndex, loopMode, isShuffled]);

  // Restore once per active user when nothing is currently playing
  useEffect(() => {
    const activeId = discordUser?.id || null;
    if (sessionRestoredForUserRef.current === activeId) return;
    sessionRestoredForUserRef.current = activeId;
    if (isGuestPartyRef.current || currentSongRef.current) return;
    try {
      const raw = localStorage.getItem(buildLastSessionKey(activeId));
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved?.currentSong || !Array.isArray(saved.queue) || saved.queue.length === 0) return;
      const idx = Math.max(0, Math.min(saved.queue.length - 1, Number(saved.currentIndex) || 0));
      setQueue(saved.queue);
      setOriginalQueue(saved.queue);
      setCurrentIndex(idx);
      currentSongRef.current = saved.currentSong;
      setCurrentSong(saved.currentSong);
      setDuration(saved.currentSong.duration || 0);
      if (saved.loopMode === 'off' || saved.loopMode === 'all' || saved.loopMode === 'one') {
        setLoopMode(saved.loopMode);
      }
      if (typeof saved.isShuffled === 'boolean') {
        setIsShuffled(saved.isShuffled);
      }
      const savedSec = Number(saved.currentTime) || 0;
      const clampedSec = saved.currentSong.duration > 0
        ? Math.min(savedSec, Math.max(0, saved.currentSong.duration - 2))
        : savedSec;
      pendingResumeTimeRef.current = clampedSec > 0 ? clampedSec : 0;
      setProgress(clampedSec > 0 ? clampedSec : 0);
      setIsPlaying(false);
    } catch { }
  }, [discordUser?.id]);

  // Throttled save during playback (every 5s) + immediate save on pause / queue / unload
  useEffect(() => {
    if (!currentSong || isGuest) return;
    const now = Date.now();
    if (now - lastSessionSaveAtRef.current >= 5000 || !isPlaying) {
      lastSessionSaveAtRef.current = now;
      saveLastSession(progress);
    }
  }, [currentSong, queue.length, currentIndex, isPlaying, progress, loopMode, isShuffled, isGuest, saveLastSession]);

  useEffect(() => {
    const onUnload = () => saveLastSession();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [saveLastSession]);

  const togglePlay = () => {
    if (isGuest && activePartyId) return;
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        lastPausedAtRef.current = Date.now();
        saveLastSession(audioRef.current.currentTime);
        if (fadeAudioRef.current) fadeAudioRef.current.pause();
      } else {
        // Restored session (no audio src loaded yet): seamlessly resolve & seek to saved timestamp
        const hasLoadedSrc = Boolean(audioRef.current.currentSrc || audioRef.current.getAttribute('src'));
        if (!hasLoadedSrc && currentSongRef.current) {
          const resumeAt = pendingResumeTimeRef.current ?? 0;
          pendingResumeTimeRef.current = null;
          executePlay(currentSongRef.current, resumeAt > 0 ? resumeAt : undefined);
          return;
        }
        const timeSincePause = Date.now() - (lastPausedAtRef.current || Date.now());
        if (lastPausedAtRef.current > 0 && timeSincePause > 120000) {
          console.log("Paused for too long, forcing fresh stream connection...");
          const currentSrc = audioRef.current.src;
          const currentTime = audioRef.current.currentTime;

          // Clean up old cache busters so URL doesn't grow infinitely
          const cleanSrc = currentSrc.split('&cb=')[0].split('?cb=')[0];
          const separator = cleanSrc.includes('?') ? '&' : '?';
          audioRef.current.src = `${cleanSrc}${separator}cb=${Date.now()}`;

          audioRef.current.load();
          audioRef.current.currentTime = currentTime;
          audioRef.current.play().catch(e => console.error("Recovery play failed", e));
          lastPausedAtRef.current = 0;
          setIsPlaying(true);
          return;
        }

        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.error("Resume play failed", err);
            if (audioRef.current && currentSongRef.current && executePlayRef.current) {
              executePlayRef.current(currentSongRef.current, audioRef.current.currentTime);
            }
          });
        }
        if (fadeAudioRef.current) fadeAudioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  handlePrevRef.current = handlePrev;
  togglePlayRef.current = togglePlay;

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isGuest && activePartyId) return;
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
    if (discordUser && activePartyId === discordUser.id) {
      syncPresenceRef.current?.();
    }
  };

  const toggleShuffle = () => {
    if (isGuest && activePartyId) return;
    if (!isShuffled) {
      if (queue.length > 0) {
        const safeIdx = currentIndex >= 0 && currentIndex < queue.length ? currentIndex : -1;
        const played = safeIdx >= 0 ? queue.slice(0, safeIdx) : [];
        const current = safeIdx >= 0 ? queue[safeIdx] : null;
        const remaining = safeIdx >= 0 ? queue.slice(safeIdx + 1) : [...queue];

        for (let i = remaining.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
        }

        setQueue(current ? [...played, current, ...remaining] : remaining);
      }
    } else {
      setQueue([...originalQueue]);
      if (currentSong) {
        const idx = originalQueue.findIndex(s =>
          (currentSong.id && s.id && s.id === currentSong.id) ||
          (s.title && currentSong.title && s.title === currentSong.title && s.artist === currentSong.artist)
        );
        setCurrentIndex(idx !== -1 ? idx : 0);
      }
    }
    setIsShuffled(!isShuffled);
  };

  const jumpToLyric = (time: number) => {
    if (isGuest && activePartyId) return;
    if (audioRef.current) audioRef.current.currentTime = time + lyricsOffset;
    if (discordUser && activePartyId === discordUser.id) {
      syncPresenceRef.current?.();
    }
  };

  const goHome = () => { navigate('home'); setSearchQuery(''); setSearchResults([]); };

  const fetchArtistSongs = async (
    artist: string,
    filter: 'popular' | 'newest',
    isPodcast: boolean = false,
    podcastId?: string,
    feedUrlParam?: string,
    prefilledArtistInfo?: { name: string; avatar: string; subtitle: string; browseId?: string } | null
  ) => {
    const myFetchId = ++artistFetchIdRef.current;
    albumFetchIdRef.current++;
    setIsArtistLoading(true);
    setArtistSongs([]);
    setArtistAlbums([]);
    setArtistOfficialInfo(prefilledArtistInfo || null);
    setSelectedArtistAlbum(null);
    setSelectedAlbumTracks([]);
    setIsAlbumTracksLoading(false);
    try {
      let queries: string[] = [];

      // ============================================================
      // PODCAST PATH: Use Apple RSS Feed directly (100% iTunes native)
      // ============================================================
      if (isPodcast) {
        try {
          let feedUrl: string = feedUrlParam || '';
          let podcastArtwork: string = '';
          let podcastCollectionName: string = artist;

          // Step 1: Resolve RSS feedUrl
          if (!feedUrl && podcastId) {
            // Lookup podcast directly by Apple Podcast ID
            const lookupUrl = `https://itunes.apple.com/lookup?id=${podcastId}&entity=podcast`;
            let lookupData: any = null;
            try {
              lookupData = (window as any).electronAPI?.fetchUrl
                ? await (window as any).electronAPI.fetchUrl(lookupUrl)
                : await (await fetch(lookupUrl)).json();
            } catch {
              try {
                lookupData = await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(lookupUrl)}`)).json();
              } catch { }
            }
            if (typeof lookupData === 'string') {
              try { lookupData = JSON.parse(lookupData); } catch { }
            }
            if (lookupData?.results?.[0]) {
              const p = lookupData.results[0];
              feedUrl = p.feedUrl;
              podcastArtwork = (p.artworkUrl600 || p.artworkUrl100 || '').replace('100x100bb.jpg', '600x600bb.jpg');
              podcastCollectionName = p.collectionName || p.trackName || artist;
            }
          }

          if (!feedUrl) {
            // Search iTunes for the podcast to get its RSS feedUrl
            const searchUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&media=podcast&entity=podcast&limit=5`;
            let searchData: any = null;
            try {
              searchData = (window as any).electronAPI?.fetchUrl
                ? await (window as any).electronAPI.fetchUrl(searchUrl)
                : await (await fetch(searchUrl)).json();
            } catch {
              try {
                searchData = await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(searchUrl)}`)).json();
              } catch { }
            }
            if (typeof searchData === 'string') {
              try { searchData = JSON.parse(searchData); } catch { }
            }

            if (searchData?.results?.length) {
              const scored = searchData.results.map((p: any) => ({
                p,
                score: titleSimilarity(artist, p.collectionName || p.trackName || '')
              })).sort((a: any, b: any) => b.score - a.score);
              const podcast = scored[0].p;
              feedUrl = podcast.feedUrl;
              podcastArtwork = (podcast.artworkUrl600 || podcast.artworkUrl100 || '').replace('100x100bb.jpg', '600x600bb.jpg');
              podcastCollectionName = podcast.collectionName || podcast.trackName || artist;
            }
          }

          if (!feedUrl) throw new Error('No RSS feed URL found');

          // Step 2: Fetch and parse the RSS feed
          let xmlText: string = '';
          if ((window as any).electronAPI?.fetchText) {
            xmlText = await (window as any).electronAPI.fetchText(feedUrl);
          } else {
            try {
              xmlText = await (await fetch(feedUrl)).text();
            } catch {
              xmlText = await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}`)).text();
            }
          }

          const parser = new DOMParser();
          const xml = parser.parseFromString(xmlText, 'text/xml');
          const items = Array.from(xml.querySelectorAll('item'));

          if (items.length === 0) throw new Error('RSS has no episodes');

          // Step 3: Parse episodes from RSS
          const getTag = (item: Element, tag: string) => item.querySelector(tag)?.textContent?.trim() || '';
          const getAttr = (item: Element, tag: string, attr: string) => item.querySelector(tag)?.getAttribute(attr) || '';

          let episodes = items.map((item, idx) => {
            const enclosureUrl = getAttr(item, 'enclosure', 'url');
            const durationStr = getTag(item, 'itunes\\:duration') || getTag(item, 'duration');
            let durationSec = 0;
            if (durationStr) {
              const parts = durationStr.split(':').map(Number);
              if (parts.length === 3) durationSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
              else if (parts.length === 2) durationSec = parts[0] * 60 + parts[1];
              else durationSec = Number(durationStr) || 0;
            }
            const pubDate = getTag(item, 'pubDate');
            const image = getAttr(item, 'itunes\\:image', 'href') || getTag(item, 'itunes\\:image') || podcastArtwork;

            return {
              id: enclosureUrl || `podcast-ep-${idx}-${Math.random()}`,
              title: getTag(item, 'title'),
              artist: podcastCollectionName,
              thumbnail: image || podcastArtwork,
              duration: durationSec,
              audioUrl: enclosureUrl, // Direct MP3/M4A URL - 100% iTunes/RSS
              isPodcast: true,
              releaseDate: pubDate ? new Date(pubDate).getTime() : 0,
            };
          }).filter((ep: any) => ep.title && ep.audioUrl);

          if (filter === 'newest') {
            episodes.sort((a: any, b: any) => b.releaseDate - a.releaseDate);
          }

          setArtistSongs(episodes.slice(0, 50));
          setIsArtistLoading(false);
          return;
        } catch (rssErr) {
          console.warn('Apple RSS direct engine failed, trying iTunes episode search fallback:', rssErr);
        }

        // RSS Fallback: Use iTunes episode search (100% native iTunes episode streaming)
        try {
          const targetUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&media=podcast&entity=podcastEpisode&limit=30`;
          let itunesData: any = null;
          try {
            itunesData = (window as any).electronAPI?.fetchUrl
              ? await (window as any).electronAPI.fetchUrl(targetUrl)
              : await (await fetch(targetUrl)).json();
          } catch {
            try {
              itunesData = await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`)).json();
            } catch { }
          }
          if (typeof itunesData === 'string') {
            try { itunesData = JSON.parse(itunesData); } catch { }
          }

          if (itunesData?.results && itunesData.results.length > 0) {
            const tracks = itunesData.results;
            if (filter === 'newest') {
              tracks.sort((a: any, b: any) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
            }
            const initialSongs = tracks.slice(0, 30).map((t: any, idx: number) => {
              const directAudio = t.episodeUrl || t.previewUrl || '';
              return {
                id: directAudio || String(t.trackId || `itunes-ep-${idx}`),
                title: t.trackName,
                artist: t.artistName,
                thumbnail: (t.artworkUrl600 || t.artworkUrl160 || t.artworkUrl100 || '').replace('100x100bb.jpg', '600x600bb.jpg'),
                duration: (t.trackTimeMillis && t.trackTimeMillis > 0) ? Math.floor(t.trackTimeMillis / 1000) : 0,
                audioUrl: directAudio,
                originalQuery: `${t.artistName} ${t.trackName}`,
                isPodcast: true,
                releaseDate: t.releaseDate ? new Date(t.releaseDate).getTime() : 0,
              };
            });
            setArtistSongs(initialSongs);
            setIsArtistLoading(false);
            return;
          }
        } catch (err) {
          console.error('iTunes podcast episode fallback failed', err);
        }
        setIsArtistLoading(false);
        return;
      }

      // ============================================================
      // MUSIC PATH: iTunes + YouTube Music (merged for best coverage)
      // ============================================================
      const fetchItunesJson = async (url: string) => {
        const raw = (window as any).electronAPI?.fetchUrl
          ? await (window as any).electronAPI.fetchUrl(url)
          : await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`)).json();
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      };

      const preferredCountry =
        settingsRef.current?.searchCountry && settingsRef.current.searchCountry !== 'auto'
          ? String(settingsRef.current.searchCountry).toUpperCase()
          : 'ID';

      // Fetch official YouTube Music artist avatar & monthly audience in parallel (skip overwrite if user selected a specific artist card)
      if (!prefilledArtistInfo?.avatar) {
        fetchOfficialArtistInfo(artist).then((info) => {
          if (artistFetchIdRef.current === myFetchId && info) {
            setArtistOfficialInfo(info);
          }
        }).catch(() => { });
      }

      // Fetch official Artist Albums & EPs in parallel (non-blocking)
      (async () => {
        try {
          const countryList = preferredCountry === 'US' ? ['US'] : [preferredCountry, 'US'];
          const albumResponses = await Promise.all(
            countryList.map((c) =>
              fetchItunesJson(
                `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&entity=album&country=${c}&limit=25`
              ).catch(() => null)
            )
          );
          if (artistFetchIdRef.current !== myFetchId) return;

          const seenAlbums = new Map<string, any>();
          for (const resp of albumResponses) {
            if (!resp?.results || !Array.isArray(resp.results)) continue;
            for (const a of resp.results) {
              if (!a.collectionId || !a.collectionName || !a.artistName) continue;
              if (doesArtistMatch(a.artistName, artist) === 'none') continue;
              if (isUnwantedTrackVariant(a.collectionName, a.artistName)) continue;

              const cleanAlbumName = String(a.collectionName).trim();
              const normKey = cleanAlbumName.toLowerCase().replace(/\s*-\s*(single|ep)$/i, '').trim();
              const existing = seenAlbums.get(normKey);
              const trackCount = Number(a.trackCount || 0);
              const isFullAlbum = trackCount >= 2 && !/\s*-\s*single$/i.test(cleanAlbumName);
              const year = a.releaseDate ? String(a.releaseDate).slice(0, 4) : '';
              const cover = (a.artworkUrl600 || a.artworkUrl160 || a.artworkUrl100 || a.artworkUrl60 || '')
                .replace('100x100bb.jpg', '600x600bb.jpg')
                .replace('100x100bb.png', '600x600bb.png')
                .replace('160x160bb.jpg', '600x600bb.jpg');

              // Prefer the entry with more tracks (e.g. full album over single with same name)
              if (!existing || trackCount > existing.trackCount) {
                seenAlbums.set(normKey, {
                  id: String(a.collectionId),
                  name: cleanAlbumName,
                  artist: a.artistName,
                  cover,
                  year,
                  trackCount,
                  isFullAlbum,
                  releaseTs: a.releaseDate ? new Date(a.releaseDate).getTime() : 0,
                });
              }
            }
          }

          const sortedAlbums = Array.from(seenAlbums.values())
            .sort((a, b) => {
              if (a.isFullAlbum !== b.isFullAlbum) return a.isFullAlbum ? -1 : 1;
              return (b.releaseTs || 0) - (a.releaseTs || 0);
            })
            .slice(0, 20);

          if (artistFetchIdRef.current === myFetchId) {
            setArtistAlbums(sortedAlbums);
          }
        } catch (albErr) {
          console.warn('Artist albums fetch failed:', albErr);
        }
      })();

      let itunesInitialSongs: any[] = [];
      try {
        const primaryUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&entity=song&country=${preferredCountry}&limit=100`;
        let itunesData = await fetchItunesJson(primaryUrl).catch(() => null);
        if ((!itunesData?.results || itunesData.results.length === 0) && preferredCountry !== 'US') {
          itunesData = await fetchItunesJson(
            `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&entity=song&country=US&limit=100`
          ).catch(() => null);
        }

        if (itunesData?.results && itunesData.results.length > 0) {
          let tracks = itunesData.results;
          tracks = tracks.filter((t: any) =>
            t.artistName &&
            doesArtistMatch(t.artistName, artist) !== 'none' &&
            !isUnwantedTrackVariant(t.trackName, t.artistName)
          );

          if (filter === 'newest') {
            tracks.sort((a: any, b: any) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
          }

          const uniqueTracks = new Map<string, any>();
          for (const t of tracks) {
            if (!uniqueTracks.has(t.trackName)) uniqueTracks.set(t.trackName, t);
          }

          const topTracks = Array.from(uniqueTracks.values()).slice(0, 30);

          itunesInitialSongs = topTracks.map((t: any) => ({
            id: null,
            title: t.trackName,
            artist: t.artistName,
            album: t.collectionName || '',
            collectionId: t.collectionId ? String(t.collectionId) : undefined,
            releaseDate: t.releaseDate || '',
            thumbnail: (t.artworkUrl600 || t.artworkUrl160 || t.artworkUrl100 || t.artworkUrl60 || '').replace('100x100bb.jpg', '500x500bb.jpg').replace('100x100bb.png', '500x500bb.png').replace('160x160bb.jpg', '600x600bb.jpg'),
            duration: (t.trackTimeMillis && t.trackTimeMillis > 0) ? Math.floor(t.trackTimeMillis / 1000) : 0,
            originalQuery: `${t.artistName} ${t.trackName}`,
            isPodcast: false,
            _fromItunes: true
          }));
        }
      } catch (err) {
        console.error('iTunes API error', err);
      }
      if (artistFetchIdRef.current !== myFetchId) return;

      // ── Always also fetch YouTube Music to supplement ──
      // This is critical for artists with few or no iTunes results (e.g. Kerispatih)
      let ytSupplement: any[] = [];
      const ytSeenTitles = new Set<string>();
      try {
        // Clean artist query + "- Topic" targets YouTube Music official studio channels
        const ytMusicQueries = filter === 'popular'
          ? [artist, `${artist} - Topic`]
          : [artist, `${artist} - Topic`, `${artist} terbaru`];

        for (const ytQuery of ytMusicQueries) {
          const ytRes = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(ytQuery)}`);
          const ytData = await ytRes.json();
          if (ytData.results && ytData.results.length > 0) {
            let candidates = ytData.results.filter((item: any) => item.duration >= 50 && item.duration <= 720);
            candidates = rankAudioResults(candidates, '', 0, artist);
            const studioCandidates = candidates.filter((item: any) => !isUnwantedTrackVariant(item.title, item.artist));
            const exactArtistStudio = studioCandidates.filter((item: any) => doesArtistMatch(item.artist, artist) !== 'none');
            // Strictly keep official artist tracks when available so cover/unrelated artists never leak into Artist Page
            const pool = (exactArtistStudio.length > 0 ? exactArtistStudio : (itunesInitialSongs.length === 0 ? studioCandidates : [])).slice(0, 20);
            for (const item of pool) {
              const formatted = formatTrackLikeSpotify(item, artist);
              if (!formatted || !formatted.title) continue;
              // Deduplicate within YouTube results by normalized title (strips #music etc.)
              const cleanTitle = cleanBaseSongTitle(formatted.title);
              if (cleanTitle && !ytSeenTitles.has(cleanTitle)) {
                ytSeenTitles.add(cleanTitle);
                ytSupplement.push(formatted);
              }
            }
          }
          if (ytSupplement.length >= 20) break;
        }
      } catch (ytErr) {
        console.error('YouTube Music supplement fetch failed:', ytErr);
      }

      // u2500u2500 Merge: iTunes (HD covers) + YouTube Music (full catalog) u2500u2500
      const itunesTitleSet = new Set<string>(
        itunesInitialSongs.map(s => cleanBaseSongTitle(s.title))
      );
      // Only add YouTube songs not already represented by iTunes entries
      const ytOnlySongs = ytSupplement.filter(s => {
        const base = cleanBaseSongTitle(s.title);
        return base && !itunesTitleSet.has(base);
      });

      const mergedSongs = [...itunesInitialSongs, ...ytOnlySongs].slice(0, 30);

      if (mergedSongs.length > 0) {
        // Show all songs immediately (YouTube ones already have IDs, iTunes ones get mapped in background)
        setArtistSongs(mergedSongs);
        setIsArtistLoading(false);

        // Background YouTube ID mapping for iTunes-only songs (those without an id yet)
        (async () => {
          for (let idx = 0; idx < mergedSongs.length; idx++) {
            if (artistFetchIdRef.current !== myFetchId) return;
            const song = mergedSongs[idx];
            if (song.id) continue; // Already has YouTube ID (from YouTube supplement or prior mapping)
            const cleanQuery = buildSmartSearchQuery(song.originalQuery || `${song.artist || artist} ${song.title || ''}`);
            const url = `${API_BASE_URL}/api/search?q=${encodeURIComponent(cleanQuery)}`;
            try {
              const data = (window as any).electronAPI
                ? await (window as any).electronAPI.fetchUrl(url)
                : await (await fetch(url)).json();
              if (artistFetchIdRef.current !== myFetchId) return;
              if (data && data.results && data.results.length > 0) {
                const validYt = pickBestOfficialAudioMatch(
                  data.results,
                  song.title || '',
                  song.artist || artist,
                  song.duration || 0
                );
                if (validYt) {
                  setArtistSongs(prev => {
                    const next = [...prev];
                    if (next[idx] && next[idx].title === song.title) next[idx] = { ...next[idx], id: validYt.id, duration: validYt.duration };
                    return next;
                  });
                }
              }
            } catch (e) { console.error('BG mapping error:', e); }
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        })();

        return;
      }

      // ── YouTube Music fallback when iTunes returns no results ──
      // This handles artists not on iTunes (e.g. Indonesian indie bands)
      if (queries.length === 0) {
        try {
          const ytMusicQuery = filter === 'popular'
            ? artist
            : `${artist} new song`;
          const ytRes = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(ytMusicQuery)}`);
          const ytData = await ytRes.json();
          if (ytData.results && ytData.results.length > 0) {
            let ytCandidates = ytData.results.filter((item: any) =>
              item.duration >= 50 && item.duration <= 720
            );
            ytCandidates = rankAudioResults(ytCandidates, '', 0, artist);
            const studioYt = ytCandidates.filter((item: any) => !isUnwantedTrackVariant(item.title, item.artist));
            const exactYt = studioYt.filter((item: any) => doesArtistMatch(item.artist, artist) !== 'none');
            const finalYt = (exactYt.length > 0 ? exactYt : (studioYt.length > 0 ? studioYt : ytCandidates)).slice(0, 15);
            if (finalYt.length > 0) {
              // Deduplicate by clean title
              const seenTitles = new Set<string>();
              const uniqueYt: any[] = [];
              for (const item of finalYt) {
                const base = (item.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                if (!seenTitles.has(base)) {
                  seenTitles.add(base);
                  uniqueYt.push(formatTrackLikeSpotify(item, artist));
                }
              }
              if (uniqueYt.length > 0) {
                setArtistSongs(uniqueYt);
                setIsArtistLoading(false);
                return;
              }
            }
          }
        } catch (ytErr) {
          console.error('YouTube Music artist fallback failed:', ytErr);
        }
      }

      // Final fallback with broad queries
      if (queries.length === 0) {
        queries = filter === 'popular'
          ? [`${artist} official audio popular`, `${artist} hit songs audio`, `${artist} best songs`, `${artist} top hits`]
          : [`${artist} new release audio`, `${artist} newest songs`, `${artist} latest audio`, `${artist} new songs`];
      }

      // Progressive loading for fallback
      let firstBatchLoaded = false;

      const fetchPromises = queries.map((query) => {
        return fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(query)}`)
          .then(res => res.json())
          .then(data => {
            if (data.results) {
              const candidates = rankAudioResults(data.results.filter((item: any) => item.duration >= 60 && item.duration <= 480 && !isUnwantedTrackVariant(item.title, item.artist)), artist);
              const rawSong = candidates[0] || data.results.find((item: any) => item.duration >= 60 && item.duration <= 480 && !isUnwantedTrackVariant(item.title, item.artist)) || data.results[0];
              const validSong = rawSong ? formatTrackLikeSpotify(rawSong, artist) : null;

              if (validSong) {
                if (!firstBatchLoaded) {
                  setIsArtistLoading(false);
                  firstBatchLoaded = true;
                }

                setArtistSongs(prev => {
                  if (!prev.find(s => s.id === validSong.id)) {
                    return [...prev, validSong].slice(0, 30);
                  }
                  return prev;
                });
              }
            }
          })
          .catch(err => {
            console.error('Error fetching query:', query, err);
          });
      });

      await Promise.all(fetchPromises);
    } catch (e) {
      console.error('Failed to fetch artist songs', e);
    } finally {
      setIsArtistLoading(false);
    }
  };

  const openArtistPage = (
    artistName: string,
    podcastId?: string,
    feedUrl?: string,
    prefilledArtistInfo?: { name: string; avatar: string; subtitle: string; browseId?: string } | null
  ) => {
    const isPodcastMode = artistName.toLowerCase().endsWith('__podcast__');
    const cleanName = isPodcastMode ? artistName.slice(0, -11).trim() : artistName;
    setIsArtistPodcast(isPodcastMode);
    setActiveArtist(cleanName);
    if (isPodcastMode) {
      setActivePodcastMeta({ podcastId, feedUrl });
    } else {
      setActivePodcastMeta(null);
    }
    navigate('artist', { artistName: cleanName });
    setArtistFilter('popular');
    setShowSuggestions(false);
    fetchArtistSongs(cleanName, 'popular', isPodcastMode, podcastId, feedUrl, prefilledArtistInfo);
  };

  fetchArtistSongsRef.current = fetchArtistSongs;

  const openArtistAlbum = useCallback(async (album: any) => {
    if (!album || !album.id) return;
    const myAlbumFetchId = ++albumFetchIdRef.current;
    setSelectedArtistAlbum(album);
    setSelectedAlbumTracks([]);
    setIsAlbumTracksLoading(true);
    try {
      const fetchJson = async (url: string) => {
        const raw = (window as any).electronAPI?.fetchUrl
          ? await (window as any).electronAPI.fetchUrl(url)
          : await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`)).json();
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      };
      const preferredCountry =
        settingsRef.current?.searchCountry && settingsRef.current.searchCountry !== 'auto'
          ? String(settingsRef.current.searchCountry).toUpperCase()
          : 'ID';
      let lookupData = await fetchJson(
        `https://itunes.apple.com/lookup?id=${encodeURIComponent(album.id)}&entity=song&country=${preferredCountry}`
      ).catch(() => null);
      if ((!lookupData?.results || lookupData.results.length <= 1) && preferredCountry !== 'US') {
        lookupData = await fetchJson(
          `https://itunes.apple.com/lookup?id=${encodeURIComponent(album.id)}&entity=song&country=US`
        ).catch(() => null);
      }
      if (albumFetchIdRef.current !== myAlbumFetchId) return;

      const tracks = (lookupData?.results || [])
        .filter((r: any) => r.wrapperType === 'track' && r.trackName)
        .sort((a: any, b: any) => ((a.discNumber || 1) - (b.discNumber || 1)) || ((a.trackNumber || 0) - (b.trackNumber || 0)))
        .map((t: any) => ({
          id: null,
          title: t.trackName,
          artist: t.artistName || album.artist || activeArtist || '',
          album: t.collectionName || album.name || '',
          collectionId: String(album.id),
          trackNumber: t.trackNumber || 0,
          thumbnail: (t.artworkUrl600 || t.artworkUrl160 || t.artworkUrl100 || album.cover || '')
            .replace('100x100bb.jpg', '500x500bb.jpg')
            .replace('100x100bb.png', '500x500bb.png')
            .replace('160x160bb.jpg', '600x600bb.jpg'),
          duration: (t.trackTimeMillis && t.trackTimeMillis > 0) ? Math.floor(t.trackTimeMillis / 1000) : 0,
          originalQuery: `${t.artistName || album.artist || activeArtist || ''} ${t.trackName}`,
          isPodcast: false,
          _fromItunes: true,
        }));

      setSelectedAlbumTracks(tracks);
      setIsAlbumTracksLoading(false);

      // Gentle background YouTube ID resolution for album tracks
      (async () => {
        for (let idx = 0; idx < tracks.length; idx++) {
          if (albumFetchIdRef.current !== myAlbumFetchId) return;
          const song = tracks[idx];
          const cleanQ = buildSmartSearchQuery(song.originalQuery);
          const url = `${API_BASE_URL}/api/search?q=${encodeURIComponent(cleanQ)}`;
          try {
            const data = (window as any).electronAPI
              ? await (window as any).electronAPI.fetchUrl(url)
              : await (await fetch(url)).json();
            if (albumFetchIdRef.current !== myAlbumFetchId) return;
            if (data?.results && data.results.length > 0) {
              const validYt = pickBestOfficialAudioMatch(
                data.results,
                song.title,
                song.artist,
                song.duration || 0
              );
              if (validYt) {
                setSelectedAlbumTracks((prev) => {
                  const next = [...prev];
                  if (next[idx] && next[idx].title === song.title) {
                    next[idx] = { ...next[idx], id: validYt.id, duration: validYt.duration || next[idx].duration };
                  }
                  return next;
                });
              }
            }
          } catch { }
          await new Promise((r) => setTimeout(r, 300));
        }
      })();
    } catch (err) {
      console.error('Failed to load album tracks:', err);
      if (albumFetchIdRef.current === myAlbumFetchId) {
        setIsAlbumTracksLoading(false);
      }
    }
  }, [activeArtist]);

  const closeArtistAlbum = useCallback(() => {
    albumFetchIdRef.current++;
    setSelectedArtistAlbum(null);
    setSelectedAlbumTracks([]);
    setIsAlbumTracksLoading(false);
  }, []);

  // Resolve any unmapped YouTube IDs in an album tracklist in fast parallel batches of 4
  const resolveAlbumTrackIds = useCallback(async (tracks: any[]): Promise<any[]> => {
    const cloned = tracks.map((tr) => ({ ...tr }));
    const concurrency = 4;
    let cursor = 0;
    const worker = async () => {
      while (cursor < cloned.length) {
        const idx = cursor++;
        const song = cloned[idx];
        if (!song || song.id) continue;
        const cleanQ = buildSmartSearchQuery(song.originalQuery || `${song.artist || ''} ${song.title || ''}`);
        const url = `${API_BASE_URL}/api/search?q=${encodeURIComponent(cleanQ)}`;
        try {
          const raw = (window as any).electronAPI?.fetchUrl
            ? await (window as any).electronAPI.fetchUrl(url)
            : await (await fetch(url)).json();
          const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (data?.results && data.results.length > 0) {
            const validYt = pickBestOfficialAudioMatch(
              data.results,
              song.title || '',
              song.artist || '',
              song.duration || 0
            );
            if (validYt?.id) {
              cloned[idx] = { ...song, id: validYt.id, duration: validYt.duration || song.duration || 0 };
            }
          }
        } catch { }
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, cloned.length) }, () => worker()));
    return cloned;
  }, []);

  const saveAlbumAsPlaylist = useCallback(async (album: any, tracks: any[]): Promise<boolean> => {
    if (!album || !Array.isArray(tracks) || tracks.length === 0) return false;
    const resolvedTracks = await resolveAlbumTrackIds(tracks);
    // Sync resolved IDs back into current album view if still open
    setSelectedAlbumTracks((prev) =>
      prev.length === resolvedTracks.length
        ? prev.map((p, idx) => (p.title === resolvedTracks[idx]?.title && resolvedTracks[idx]?.id ? { ...p, id: resolvedTracks[idx].id, duration: resolvedTracks[idx].duration || p.duration } : p))
        : prev
    );

    const newPl: Playlist = {
      id: Date.now().toString(),
      name: String(album.name || 'Album').trim(),
      avatar: album.cover || resolvedTracks[0]?.thumbnail || undefined,
      songs: resolvedTracks.map((s) => augmentSongWithUser(s)),
      createdAt: Date.now(),
      discordId: discordUserRef.current?.id || '',
    };

    if ((window as any).electronAPI?.savePlaylist) {
      await (window as any).electronAPI.savePlaylist(newPl);
    }
    setPlaylists((prev) => [newPl, ...prev]);
    const msg = (t('albumSavedAsPlaylist') || 'Album "{album}" saved as playlist ({count} tracks)!')
      .replace('{album}', newPl.name)
      .replace('{count}', String(newPl.songs.length));
    showToast(msg, 'playlist');
    return true;
  }, [resolveAlbumTrackIds]);

  const addAlbumToExistingPlaylist = useCallback(async (playlistId: string, album: any, tracks: any[]): Promise<boolean> => {
    const targetPl = playlists.find((p) => p.id === playlistId);
    if (!targetPl || !album || !Array.isArray(tracks) || tracks.length === 0) return false;

    const resolvedTracks = await resolveAlbumTrackIds(tracks);
    const freshSongs = resolvedTracks.filter((song) => {
      const exists = targetPl.songs.some(
        (s: any) => (song.id && s.id === song.id) || (s.title === song.title && s.artist === song.artist)
      );
      return !exists;
    });

    if (freshSongs.length === 0) {
      showToast(t('albumAllAlreadyInPlaylist') || 'All tracks from this album are already in that playlist.', 'error');
      return false;
    }

    const updated: Playlist = {
      ...targetPl,
      songs: [...targetPl.songs, ...freshSongs.map((s) => augmentSongWithUser(s))],
    };

    if ((window as any).electronAPI?.savePlaylist) {
      await (window as any).electronAPI.savePlaylist(updated);
    }
    setPlaylists((prev) => prev.map((p) => (p.id === playlistId ? updated : p)));
    const msg = (t('albumAddedToPlaylist') || '{count} tracks from "{album}" added to "{playlist}"!')
      .replace('{count}', String(freshSongs.length))
      .replace('{album}', album.name || 'Album')
      .replace('{playlist}', targetPl.name);
    showToast(msg, 'playlist');
    return true;
  }, [playlists, resolveAlbumTrackIds]);

  const downloadArtistAlbum = useCallback(async (album: any, tracks: any[]): Promise<boolean> => {
    if (!album || !Array.isArray(tracks) || tracks.length === 0) return false;
    const api = (window as any).electronAPI;
    if (!api?.cacheAudio) return false;

    const resolvedTracks = await resolveAlbumTrackIds(tracks);
    const toDownload = resolvedTracks.filter((s) => s?.id && !downloadedSongs.some((ds) => ds.id === s.id));
    if (toDownload.length === 0) {
      showToast(t('availableOffline') || 'Available offline', 'success');
      return true;
    }

    showToast(
      (t('albumDownloadStarted') || 'Downloading {count} tracks from "{album}"...')
        .replace('{count}', String(toDownload.length))
        .replace('{album}', album.name || 'Album'),
      'music'
    );

    for (const song of toDownload) {
      let streamUrl = `${API_BASE_URL}/api/stream?id=${song.id}`;
      if (settingsRef.current?.audioQuality && settingsRef.current.audioQuality !== 'auto') {
        streamUrl += `&quality=${settingsRef.current.audioQuality}`;
      }
      api.cacheAudio(song, streamUrl);
    }
    return true;
  }, [resolveAlbumTrackIds, downloadedSongs]);

  const searchArtistSpecificTracks = useCallback(async (artist: string, query: string): Promise<any[]> => {
    const cleanQ = (query || '').trim();
    if (!artist || cleanQ.length < 2) return [];
    const wantsVariant =
      userExplicitlyWantsAcoustic(cleanQ) ||
      userExplicitlyWantsRemix(cleanQ) ||
      userExplicitlyWantsLive(cleanQ);

    const fetchJson = async (url: string) => {
      const raw = (window as any).electronAPI?.fetchUrl
        ? await (window as any).electronAPI.fetchUrl(url)
        : await (await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`)).json();
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    };

    const preferredCountry =
      settingsRef.current?.searchCountry && settingsRef.current.searchCountry !== 'auto'
        ? String(settingsRef.current.searchCountry).toUpperCase()
        : 'ID';

    const combinedQuery = `${artist} ${cleanQ}`;
    const [itunesRes, ytmRes] = await Promise.all([
      fetchJson(
        `https://itunes.apple.com/search?term=${encodeURIComponent(combinedQuery)}&entity=song&country=${preferredCountry}&limit=20`
      ).catch(() => null),
      fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(combinedQuery)}&limit=15`)
        .then((r) => r.json())
        .catch(() => null),
    ]);

    const seen = new Set<string>();
    const results: any[] = [];

    // 1. iTunes tracks strictly by this artist
    for (const t of itunesRes?.results || []) {
      if (!t.trackName || !t.artistName) continue;
      if (doesArtistMatch(t.artistName, artist) === 'none') continue;
      if (!wantsVariant && isUnwantedTrackVariant(t.trackName, t.artistName)) continue;
      const key = cleanBaseSongTitle(t.trackName);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      results.push({
        id: null,
        title: t.trackName,
        artist: t.artistName,
        album: t.collectionName || '',
        collectionId: t.collectionId ? String(t.collectionId) : undefined,
        thumbnail: (t.artworkUrl600 || t.artworkUrl160 || t.artworkUrl100 || t.artworkUrl60 || '')
          .replace('100x100bb.jpg', '500x500bb.jpg')
          .replace('100x100bb.png', '500x500bb.png')
          .replace('160x160bb.jpg', '600x600bb.jpg'),
        duration: (t.trackTimeMillis && t.trackTimeMillis > 0) ? Math.floor(t.trackTimeMillis / 1000) : 0,
        originalQuery: `${t.artistName} ${t.trackName}`,
        isPodcast: false,
      });
    }

    // 2. Supplement with YouTube Music songs strictly by this artist
    const ytmCandidates = rankAudioResults(
      (ytmRes?.results || []).filter((r: any) => r && r.id && r.duration >= 50 && r.duration <= 720),
      cleanQ,
      0,
      artist
    );
    for (const item of ytmCandidates) {
      if (doesArtistMatch(item.artist, artist) === 'none') continue;
      if (!wantsVariant && isUnwantedTrackVariant(item.title, item.artist)) continue;
      const formatted = formatTrackLikeSpotify(item, artist);
      if (!formatted?.title) continue;
      const key = cleanBaseSongTitle(formatted.title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      results.push(formatted);
    }

    return results.slice(0, 20);
  }, []);

  // ─── Global Keyboard Shortcuts & Post-Update / Onboarding Auto-Popup ───
  const hasCheckedWhatsNewRef = useRef(false);
  useEffect(() => {
    if (!discordUser || hasCheckedWhatsNewRef.current) return;
    hasCheckedWhatsNewRef.current = true;
    try {
      const lastSeenVersion = localStorage.getItem('donpollo_last_seen_version');
      if (lastSeenVersion !== CURRENT_APP_VERSION) {
        const timer = window.setTimeout(() => setShowWhatsNewModal(true), 600);
        return () => window.clearTimeout(timer);
      }
      const tipsSeen = localStorage.getItem('donpollo_feature_tips_seen_v144');
      if (!tipsSeen) {
        const timer = window.setTimeout(() => {
          setFeatureTourStep(0);
          setShowFeatureTour(true);
        }, 800);
        return () => window.clearTimeout(timer);
      }
    } catch { }
  }, [discordUser]);

  const closeWhatsNewModal = useCallback(() => {
    try {
      localStorage.setItem('donpollo_last_seen_version', CURRENT_APP_VERSION);
    } catch { }
    setHasUnreadChangelog(false);
    setShowWhatsNewModal(false);
    try {
      if (!localStorage.getItem('donpollo_feature_tips_seen_v144')) {
        setFeatureTourMode('all');
        setFeatureTourStep(0);
        setShowFeatureTour(true);
      }
    } catch { }
  }, []);

  const closeFeatureTour = useCallback(() => {
    try {
      localStorage.setItem('donpollo_feature_tips_seen_v144', '1');
    } catch { }
    setShowFeatureTour(false);
  }, []);

  const shortcutStateRef = useRef({
    goBack,
    goForward,
    goHome,
    isWidgetMode,
    showCommandPalette,
    isRightSidebarOpen,
    rightSidebarMode,
    showRomanized,
    showShortcutsModal,
    showWhatsNewModal,
    showFeatureTour,
    addToPlaylistSong,
    showCreatePlaylist,
    showImportPlaylist,
    showCollabModal,
    shareCodeResult,
    showAvatarPrompt,
    playlistToDelete,
    showClearCacheConfirm,
    showLogoutConfirm,
    showClearQueueConfirm,
    userToKick,
    showStatusModal,
    showProfileStats,
    playlistToRemove,
    showClearHistoryConfirm,
    showClearPlaylistsConfirm,
    showWrappedStory,
    wrappedStoryIndex,
  });
  shortcutStateRef.current = {
    goBack,
    goForward,
    goHome,
    isWidgetMode,
    showCommandPalette,
    isRightSidebarOpen,
    rightSidebarMode,
    showRomanized,
    showShortcutsModal,
    showWhatsNewModal,
    showFeatureTour,
    addToPlaylistSong,
    showCreatePlaylist,
    showImportPlaylist,
    showCollabModal,
    shareCodeResult,
    showAvatarPrompt,
    playlistToDelete,
    showClearCacheConfirm,
    showLogoutConfirm,
    showClearQueueConfirm,
    userToKick,
    showStatusModal,
    showProfileStats,
    playlistToRemove,
    showClearHistoryConfirm,
    showClearPlaylistsConfirm,
    showWrappedStory,
    wrappedStoryIndex,
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (showWordLyricsEditor) {
        if (e.key === 'Escape') {
          setShowWordLyricsEditor(false);
        }
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      const isInput = activeEl && (
        activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.isContentEditable ||
        activeEl.classList?.contains('search-input') ||
        activeEl.classList?.contains('chat-input')
      );

      // Secret Admin / QA Panel Shortcut (Ctrl+Shift+A) — only active for verified QA admins
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'a' || e.key === 'A')) {
        if (isLyricsQaAdminRef.current) {
          e.preventDefault();
          setActivePage((prev) => {
            if (prev === 'qa-review') return 'home';
            return 'qa-review';
          });
        }
        return;
      }

      // Command Palette (Ctrl+K or Cmd+K) — works everywhere
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
        return;
      }

      // Escape key behavior
      if (e.key === 'Escape') {
        const s = shortcutStateRef.current;
        if (s.showCommandPalette) {
          setShowCommandPalette(false);
          return;
        }
        if (s.showShortcutsModal) {
          setShowShortcutsModal(false);
          return;
        }
        if (s.showWhatsNewModal) {
          closeWhatsNewModal();
          return;
        }
        if (s.showFeatureTour) {
          closeFeatureTour();
          return;
        }
        if (s.showWrappedStory) {
          setShowWrappedStory(false);
          setWrappedStoryIndex(-1);
          return;
        }
        if (s.addToPlaylistSong) {
          setAddToPlaylistSong(null);
          return;
        }
        if (s.showCreatePlaylist) {
          setShowCreatePlaylist(false);
          return;
        }
        if (s.showImportPlaylist) {
          setShowImportPlaylist(false);
          return;
        }
        if (s.showCollabModal) {
          setShowCollabModal(false);
          return;
        }
        if (s.shareCodeResult) {
          setShareCodeResult(null);
          return;
        }
        if (s.showAvatarPrompt) {
          setShowAvatarPrompt(false);
          return;
        }
        if (s.playlistToDelete) {
          setPlaylistToDelete(null);
          return;
        }
        if (s.showClearCacheConfirm) {
          setShowClearCacheConfirm(false);
          return;
        }
        if (s.showLogoutConfirm) {
          setShowLogoutConfirm(false);
          return;
        }
        if (s.showClearQueueConfirm) {
          setShowClearQueueConfirm(false);
          return;
        }
        if (s.userToKick) {
          setUserToKick(null);
          return;
        }
        if (s.showStatusModal) {
          setShowStatusModal(false);
          return;
        }
        if (s.showProfileStats) {
          setShowProfileStats(false);
          return;
        }
        if (s.playlistToRemove) {
          setPlaylistToRemove(null);
          return;
        }
        if (s.showClearHistoryConfirm) {
          setShowClearHistoryConfirm(false);
          return;
        }
        if (s.showClearPlaylistsConfirm) {
          setShowClearPlaylistsConfirm(false);
          return;
        }
        if (s.isWidgetMode) {
          setIsWidgetMode(false);
          return;
        }
        if (isInput) {
          activeEl?.blur();
          return;
        }
      }

      // If user is currently typing in an input, do not capture shortcuts
      if (isInput) return;

      const hasModifier = e.ctrlKey || e.metaKey || e.altKey;

      // Toggle shortcuts modal (? or Ctrl+/)
      if (e.key === '?' || (e.key === '/' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        setShowShortcutsModal(prev => !prev);
        return;
      }

      // Focus search (/)
      if (e.key === '/' && !hasModifier) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // Space: Play / Pause
      if (e.key === ' ' && !hasModifier) {
        e.preventDefault();
        togglePlayRef.current?.();
        return;
      }

      // Seek, Next/Prev, or History Back/Forward (Alt+Arrow)
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.altKey && !e.ctrlKey && !e.metaKey) {
          shortcutStateRef.current.goForward();
        } else if (e.ctrlKey || e.metaKey || e.shiftKey) {
          handleNextRef.current?.();
        } else if (!isGuestPartyRef.current && audioRef.current) {
          audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + 5);
          setProgress(audioRef.current.currentTime);
          onHostSeekRef.current?.();
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.altKey && !e.ctrlKey && !e.metaKey) {
          shortcutStateRef.current.goBack();
        } else if (e.ctrlKey || e.metaKey || e.shiftKey) {
          handlePrevRef.current?.();
        } else if (!isGuestPartyRef.current && audioRef.current) {
          audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5);
          setProgress(audioRef.current.currentTime);
          onHostSeekRef.current?.();
        }
        return;
      }

      // Volume Up: ArrowUp
      if (e.key === 'ArrowUp' && !hasModifier) {
        e.preventDefault();
        setVolume((v: number) => {
          const next = Math.min(1, +(v + 0.05).toFixed(2));
          if (audioRef.current) audioRef.current.volume = next;
          return next;
        });
        return;
      }

      // Volume Down: ArrowDown
      if (e.key === 'ArrowDown' && !hasModifier) {
        e.preventDefault();
        setVolume((v: number) => {
          const next = Math.max(0, +(v - 0.05).toFixed(2));
          if (audioRef.current) audioRef.current.volume = next;
          return next;
        });
        return;
      }

      // Do not capture single-letter shortcuts when Ctrl/Alt/Meta is held (e.g., Ctrl+R, Ctrl+F, Ctrl+A)
      if (hasModifier) return;

      // F: Toggle Fullscreen Player
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setIsWidgetMode(prev => !prev);
        return;
      }

      // Q: Toggle Queue Sidebar / Switch to Queue
      if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        const { isRightSidebarOpen: open, rightSidebarMode: mode } = shortcutStateRef.current;
        if (!open || mode !== 'queue') {
          setRightSidebarMode('queue');
          setIsRightSidebarOpen(true);
        } else {
          setIsRightSidebarOpen(false);
        }
        return;
      }

      // Y: Toggle Lyrics Sidebar / Switch to Lyrics
      if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        const { isRightSidebarOpen: open, rightSidebarMode: mode } = shortcutStateRef.current;
        if (!open || mode !== 'lyrics') {
          setRightSidebarMode('lyrics');
          setIsRightSidebarOpen(true);
        } else {
          setIsRightSidebarOpen(false);
        }
        return;
      }

      // A: Toggle Romanization (A/文)
      if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setShowRomanized(!shortcutStateRef.current.showRomanized);
        return;
      }

      // H: Go Home
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        shortcutStateRef.current.goHome();
        return;
      }

      // M: Mute / Unmute
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setIsMuted(m => !m);
        return;
      }

      // L: Like current song
      if (e.key === 'l' || e.key === 'L') {
        if (currentSongRef.current) {
          e.preventDefault();
          toggleLike(currentSongRef.current);
        }
        return;
      }

      // S: Toggle Shuffle
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        toggleShuffle();
        return;
      }

      // R: Toggle Repeat
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        toggleLoopMode();
        return;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [showShortcutsModal, showWordLyricsEditor, toggleShuffle, toggleLoopMode, toggleLike]);

  // ═══════════════════════════════════════════════════════════════
  // PAGE RENDERERS
  // ═══════════════════════════════════════════════════════════════

  const renderLibraryPage = () => (
    <LibraryPage
      likedSongs={likedSongs}
      setLikedSongs={setLikedSongs}
      playHistory={playHistory}
      setPlayHistory={setPlayHistory}
      downloadedSongs={downloadedSongs}
      currentSong={currentSong}
      startPlayingFromList={startPlayingFromList}
      playSingleSong={playSingleSong}
      setDraggedGlobalSong={setDraggedGlobalSong}
      formatTime={formatTime}
      toggleLike={toggleLike}
      isLiked={isLiked}
      setAddToPlaylistSong={setAddToPlaylistSong}
      handleContextMenu={handleContextMenu}
      showToast={showToast}
      t={t}
    />
  );

  const generateOrGetMixTracks = async (pl: Playlist, forceRefresh = false): Promise<any[]> => {
    if (!FEATURE_FLAGS.ENABLE_PLAYLIST_MIX) {
      return pl.songs || [];
    }
    if (!forceRefresh && pl.songs && pl.songs.length >= 48) {
      return pl.songs;
    }
    setIsMixGeneratingId(pl.id);
    const mixType = pl.mixType || (pl.id.startsWith('vibe_temp_') ? 'vibe_mix' : 'discover_weekly');
    const mood = pl.mood || (pl.id.replace('vibe_temp_', '') as VibeType) || 'chill';
    try {
      const rawTracks = await generateAlgorithmicMix(
        mixType,
        mood,
        playHistory,
        likedSongs,
        API_BASE_URL,
        (window as any).electronAPI?.fetchUrl
      );
      const tracks = deduplicateTracks(rawTracks, 4, 50);
      if (tracks && tracks.length > 0) {
        const updatedPl: Playlist = {
          ...pl,
          avatar: getMixPlaylistCover(pl, { songs: tracks, playHistory, likedSongs }),
          songs: tracks
        };
        setMadeForYouPlaylists(prev => {
          const list = prev.map(p => p.id === pl.id ? updatedPl : p);
          localStorage.setItem('donpollo_made_for_you', JSON.stringify(list));
          return list;
        });
        return tracks;
      }
    } catch (err) {
      console.error('generateOrGetMixTracks error:', err);
      showToast(`Gagal meracik ${pl.name}`, 'error');
    } finally {
      setIsMixGeneratingId(null);
    }
    return [];
  };

  const openMadeForYouPlaylist = async (pl: Playlist) => {
    navigate('playlist-detail', { playlistId: pl.id });
    if (!pl.songs || pl.songs.length === 0) {
      await generateOrGetMixTracks(pl);
    }
  };

  const playMadeForYouPlaylist = async (pl: Playlist, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (pl.songs && pl.songs.length > 0) {
      const cleanTracks = deduplicateTracks(pl.songs, 4, 50);
      startPlayingFromList(cleanTracks, 0);
      showToast(`Memutar ${pl.name}`, 'success');
      return;
    }
    showToast(`Meracik & memutar ${pl.name}...`, 'success');
    const rawTracks = await generateOrGetMixTracks(pl);
    const tracks = deduplicateTracks(rawTracks, 4, 50);
    if (tracks && tracks.length > 0) {
      startPlayingFromList(tracks, 0);
      showToast(`Memutar ${pl.name}`, 'success');
    }
  };

  const regenerateMadeForYouMix = async (playlistId: string) => {
    const pl = madeForYouPlaylists.find(p => p.id === playlistId);
    if (!pl) return;
    showToast(`Meracik ulang ${pl.name}...`, 'success');
    await generateOrGetMixTracks(pl, true);
    showToast(`${pl.name} berhasil diperbarui!`, 'success');
  };

  useEffect(() => {
    if (!FEATURE_FLAGS.ENABLE_PLAYLIST_MIX) return;
    if (activePage === 'playlist-detail' && activePlaylistId) {
      const tempPl = madeForYouPlaylists.find(p => p.id === activePlaylistId);
      if (tempPl && tempPl.isTemporary && (!tempPl.songs || tempPl.songs.length === 0) && isMixGeneratingId !== tempPl.id) {
        generateOrGetMixTracks(tempPl);
      }
    }
  }, [activePage, activePlaylistId]);

  const renderPlaylistPage = () => (
    <PlaylistPage
      activePage={activePage}
      activePlaylistId={activePlaylistId}
      playlists={playlists}
      setPlaylists={setPlaylists}
      madeForYouPlaylists={madeForYouPlaylists}
      profilePlaylists={profileData?.playlists || []}
      discordUser={discordUser}
      settings={settings}
      playHistory={playHistory}
      likedSongs={likedSongs}
      downloadedSongs={downloadedSongs}
      savedPlaylists={savedPlaylists}
      activeDownloads={activeDownloads}
      currentSong={currentSong}
      isEditingPlaylistName={isEditingPlaylistName}
      setIsEditingPlaylistName={setIsEditingPlaylistName}
      editPlaylistNameValue={editPlaylistNameValue}
      setEditPlaylistNameValue={setEditPlaylistNameValue}
      handleEditPlaylistName={handleEditPlaylistName}
      setShowAvatarPrompt={setShowAvatarPrompt}
      setAvatarUrlInput={setAvatarUrlInput}
      setShowCreatePlaylist={setShowCreatePlaylist}
      setShowImportPlaylist={setShowImportPlaylist}
      setShowCollabModal={setShowCollabModal}
      setCollabPlaylistId={setCollabPlaylistId}
      setShareCodeResult={setShareCodeResult}
      setPlaylistToDelete={setPlaylistToDelete}
      setPlaylistToRemove={setPlaylistToRemove}
      setActivePage={setActivePage}
      setActiveProfileId={setActiveProfileId}
      navigate={navigate}
      getDefaultDiscordAvatar={getDefaultDiscordAvatar}
      handleAvatarError={handleAvatarError}
      startPlayingFromList={startPlayingFromList}
      playSingleSong={playSingleSong}
      handleContextMenu={handleContextMenu}
      setContextMenu={setContextMenu}
      draggedGlobalSong={draggedGlobalSong}
      setDraggedGlobalSong={setDraggedGlobalSong}
      draggedPlaylistSongIdx={draggedPlaylistSongIdx}
      setDraggedPlaylistSongIdx={setDraggedPlaylistSongIdx}
      dragOverPlaylistSongIdx={dragOverPlaylistSongIdx}
      setDragOverPlaylistSongIdx={setDragOverPlaylistSongIdx}
      isMixGeneratingId={isMixGeneratingId}
      regenerateMadeForYouMix={regenerateMadeForYouMix}
      toggleLike={toggleLike}
      isLiked={isLiked}
      addSongToPlaylist={addSongToPlaylist}
      removeSongFromPlaylist={removeSongFromPlaylist}
      formatTime={formatTime}
      showToast={showToast}
      playlistSearchQuery={playlistSearchQuery}
      setPlaylistSearchQuery={setPlaylistSearchQuery}
      playlistSearchResults={playlistSearchResults}
      isPlaylistSearching={isPlaylistSearching}
      handlePlaylistSearch={handlePlaylistSearch}
      setPlaylistContextMenu={setPlaylistContextMenu}
      API_BASE_URL={API_BASE_URL}
      t={t}
    />
  );

  const renderProfilePage = () => (
    <ProfilePage
      isLoadingProfile={isLoadingProfile}
      profileData={profileData}
      setProfileData={setProfileData}
      activeProfileId={activeProfileId}
      discordUser={discordUser}
      onlineUsers={onlineUsers}
      isEditingBanner={isEditingBanner}
      setIsEditingBanner={setIsEditingBanner}
      bannerInputUrl={bannerInputUrl}
      setBannerInputUrl={setBannerInputUrl}
      myCustomStatus={myCustomStatus}
      setCustomStatusInput={setCustomStatusInput}
      setShowStatusModal={setShowStatusModal}
      following={following}
      setFollowing={setFollowing}
      settings={settings}
      setSettings={setSettings}
      listenerPercentile={listenerPercentile}
      savedPlaylists={savedPlaylists}
      setSavedPlaylists={setSavedPlaylists}
      setActivePlaylistId={setActivePlaylistId}
      setActivePage={setActivePage}
      navigate={navigate}
      approvedLyricsCount={profileApprovedLyricsCount}
      wrappedData={wrappedData}
      onOpenWrapped={openWrappedStory}
      handleAvatarError={handleAvatarError}
      startPlayingFromList={startPlayingFromList}
      handleContextMenu={handleContextMenu}
      formatTime={formatTime}
      showToast={showToast}
      t={t}
    />
  );

  const renderSettingsPage = () => (
    <SettingsPage
      updateInfo={updateInfo}
      setUpdateInfo={setUpdateInfo}
      settings={settings}
      setSettings={setSettings}
      discordUser={discordUser}
      getDiscordAvatar={getDiscordAvatar}
      handleAvatarError={handleAvatarError}
      refreshDiscordProfile={refreshDiscordProfile}
      isRefreshingProfile={isRefreshingProfile}
      logoutDiscord={logoutDiscord}
      loginWithDiscord={loginWithDiscord}
      language={language}
      setLanguage={setLanguage}
      audioOutputDevices={audioOutputDevices}
      applyAudioOutputDevice={applyAudioOutputDevice}
      loadAudioOutputDevices={loadAudioOutputDevices}
      isRefreshingAudioDevices={isRefreshingAudioDevices}
      volume={volume}
      setVolume={setVolume}
      searchCacheRef={searchCacheRef}
      isGuest={isGuest}
      activePartyId={activePartyId}
      customEqPresets={customEqPresets}
      setCustomEqPresets={setCustomEqPresets}
      newEqPresetName={newEqPresetName}
      setNewEqPresetName={setNewEqPresetName}
      playHistoryCount={playHistory.length}
      playlistsCount={playlists.length}
      setShowClearHistoryConfirm={setShowClearHistoryConfirm}
      setShowClearPlaylistsConfirm={setShowClearPlaylistsConfirm}
      cachePath={cachePath}
      cacheSize={cacheSize}
      handleChangeCacheDir={handleChangeCacheDir}
      handleClearCache={handleClearCache}
      profileCacheRef={profileCacheRef}
      onApplyPerformanceConfig={handleApplyPerformanceConfig}
      showToast={showToast}
      onStartIslandTour={() => setIslandTourNonce((n) => n + 1)}
      t={t}
    />
  );

  const renderDownloadsPage = () => (
    <DownloadsPage
      downloadedSongs={downloadedSongs}
      setDownloadedSongs={setDownloadedSongs}
      cacheSize={cacheSize}
      currentSong={currentSong}
      startPlayingFromList={startPlayingFromList}
      handleContextMenu={handleContextMenu}
      setDraggedGlobalSong={setDraggedGlobalSong}
      formatTime={formatTime}
      toggleLike={toggleLike}
      isLiked={isLiked}
      t={t}
    />
  );

  const renderArtistPage = () => (
    <ArtistPage
      activeArtist={activeArtist}
      artistOfficialInfo={artistOfficialInfo}
      artistSongs={artistSongs}
      artistAlbums={artistAlbums}
      selectedArtistAlbum={selectedArtistAlbum}
      selectedAlbumTracks={selectedAlbumTracks}
      isAlbumTracksLoading={isAlbumTracksLoading}
      openArtistAlbum={openArtistAlbum}
      closeArtistAlbum={closeArtistAlbum}
      onSearchArtistTracks={searchArtistSpecificTracks}
      playlists={playlists}
      onSaveAlbumAsPlaylist={saveAlbumAsPlaylist}
      onAddAlbumToPlaylist={addAlbumToExistingPlaylist}
      onDownloadAlbum={downloadArtistAlbum}
      isArtistFollowed={isArtistFollowed(activeArtist)}
      onToggleFollowArtist={
        activeArtist && !isArtistPodcast
          ? () =>
            toggleFollowArtist({
              name: artistOfficialInfo?.name || activeArtist,
              avatar: artistOfficialInfo?.avatar || artistAlbums[0]?.cover || artistSongs[0]?.thumbnail || artistSongs[0]?.cover || '',
              subtitle: artistOfficialInfo?.subtitle,
              browseId: artistOfficialInfo?.browseId,
            })
          : undefined
      }
      isAlbumSaved={isAlbumSaved}
      onToggleSaveAlbum={toggleSaveAlbum}
      artistFilter={artistFilter}
      setArtistFilter={setArtistFilter}
      isArtistLoading={isArtistLoading}
      isArtistPodcast={isArtistPodcast}
      activePodcastMeta={activePodcastMeta}
      currentSong={currentSong}
      isPlaying={isPlaying}
      fetchArtistSongs={fetchArtistSongs}
      startPlayingFromList={startPlayingFromList}
      playSingleSong={playSingleSong}
      handleContextMenu={handleContextMenu}
      setDraggedGlobalSong={setDraggedGlobalSong}
      formatTime={formatTime}
      toggleLike={toggleLike}
      isLiked={isLiked}
      t={t}
    />
  );

  const renderHomePage = () => (
    <HomePage
      theme={settings.theme || 'default'}
      searchResults={searchResults}
      getGreeting={getGreeting}
      language={language}
      homeMode={homeMode}
      setHomeMode={setHomeMode}
      wrappedData={wrappedData}
      setWrappedStoryIndex={setWrappedStoryIndex}
      setShowWrappedStory={setShowWrappedStory}
      onOpenWrapped={openWrappedStory}
      selectedVibeMood={selectedVibeMood}
      setSelectedVibeMood={setSelectedVibeMood}
      madeForYouPlaylists={madeForYouPlaylists}
      isMixGeneratingId={isMixGeneratingId}
      generateOrGetMixTracks={generateOrGetMixTracks}
      playMadeForYouPlaylist={playMadeForYouPlaylist}
      regenerateMadeForYouMix={regenerateMadeForYouMix}
      openMadeForYouPlaylist={openMadeForYouPlaylist}
      playHistory={playHistory}
      setPlayHistory={setPlayHistory}
      likedSongs={likedSongs}
      recommendations={recommendations}
      hitsInternational={hitsInternational}
      hitsIndonesia={hitsIndonesia}
      hitsJapan={hitsJapan}
      hitsKorean={hitsKorean}
      hitsLatin={hitsLatin}
      hitsLocal={hitsLocal}
      localCountry={localCountry}
      topPodcasts={topPodcasts}
      podcastsUs={podcastsUs}
      podcastsId={podcastsId}
      podcastsJp={podcastsJp}
      podcastsKr={podcastsKr}
      podcastsLatin={podcastsLatin}
      podcastHeroIndex={podcastHeroIndex}
      currentSong={currentSong}
      isPlaying={isPlaying}
      isShuffled={isShuffled}
      togglePlay={togglePlay}
      toggleShuffle={toggleShuffle}
      playSingleSong={playSingleSong}
      startPlayingFromList={startPlayingFromList}
      toggleLike={toggleLike}
      isLiked={isLiked}
      handleContextMenu={handleContextMenu}
      setDraggedGlobalSong={setDraggedGlobalSong}
      openArtistPage={openArtistPage}
      setAddToPlaylistSong={setAddToPlaylistSong}
      setSearchQuery={setSearchQuery}
      setSuggestions={setSuggestions}
      isRecentExpanded={isRecentExpanded}
      setIsRecentExpanded={setIsRecentExpanded}
      isLocalExpanded={isLocalExpanded}
      setIsLocalExpanded={setIsLocalExpanded}
      isIntExpanded={isIntExpanded}
      setIsIntExpanded={setIsIntExpanded}
      isIdExpanded={isIdExpanded}
      setIsIdExpanded={setIsIdExpanded}
      isJpExpanded={isJpExpanded}
      setIsJpExpanded={setIsJpExpanded}
      isKrExpanded={isKrExpanded}
      setIsKrExpanded={setIsKrExpanded}
      isLatinExpanded={isLatinExpanded}
      setIsLatinExpanded={setIsLatinExpanded}
      intScrollRef={intScrollRef}
      idScrollRef={idScrollRef}
      jpScrollRef={jpScrollRef}
      krScrollRef={krScrollRef}
      latinScrollRef={latinScrollRef}
      localScrollRef={localScrollRef}
      recentScrollRef={recentScrollRef}
      scrollSlider={scrollSlider}
      formatTime={formatTime}
      showToast={showToast}
      t={t}
    />
  );




  // ─── LOGIN SCREEN ────────────────────────────────────────────
  // ─── LOGIN SCREEN (MODERN OBSIDIAN & AURORA) ──────────────────
  if (!discordUser) {
    const continueAsGuest = () => {
      const guestUser: DiscordUser = {
        id: 'guest_' + Math.random().toString(36).substring(2, 9),
        username: 'Tamu (Guest)',
        discriminator: '0000',
        avatar: null,
        global_name: 'Guest Listener'
      };
      setDiscordUser(guestUser);
      showToast('Masuk sebagai Tamu. Offline Vault & audio lokal siap digunakan!', 'music');
    };

    return (
      <LoginScreen
        toastData={toastData}
        language={language}
        setLanguage={setLanguage}
        loginWithDiscord={loginWithDiscord}
        continueAsGuest={continueAsGuest}
        t={t}
      />
    );
  }

  const glassBgUrl = currentSong ? (currentSong.cover || currentSong.thumbnail) : 'https://donpollobot.vercel.app/donpollo-icon.jpg';

  return (
    <div className={`app-layout theme-${settings.theme || 'default'}`} style={{ '--glass-bg': `url(${glassBgUrl})` } as any}>
      {settings.theme === 'xmas' && !isWidgetMode && (
        <XmasDecorations
          disableAnimations={Boolean(settings?.performance?.disableAnimations)}
          reducedGpu={Boolean(settings?.performance?.reducedGpuEffects)}
        />
      )}
      <AppModals
        t={t}
        toastData={toastData}
        showToast={showToast}
        playlistToDelete={playlistToDelete}
        setPlaylistToDelete={setPlaylistToDelete}
        deletePlaylist={deletePlaylist}
        showShortcutsModal={showShortcutsModal}
        setShowShortcutsModal={setShowShortcutsModal}
        showClearCacheConfirm={showClearCacheConfirm}
        setShowClearCacheConfirm={setShowClearCacheConfirm}
        confirmClearCacheAction={confirmClearCacheAction}
        showLogoutConfirm={showLogoutConfirm}
        setShowLogoutConfirm={setShowLogoutConfirm}
        confirmLogoutAction={confirmLogoutAction}
        userToKick={userToKick}
        setUserToKick={setUserToKick}
        confirmKickAction={confirmKickAction}
        showClearQueueConfirm={showClearQueueConfirm}
        setShowClearQueueConfirm={setShowClearQueueConfirm}
        confirmClearQueueAction={confirmClearQueueAction}
        showClearHistoryConfirm={showClearHistoryConfirm}
        setShowClearHistoryConfirm={setShowClearHistoryConfirm}
        setPlayHistory={setPlayHistory}
        showClearPlaylistsConfirm={showClearPlaylistsConfirm}
        setShowClearPlaylistsConfirm={setShowClearPlaylistsConfirm}
        setPlaylists={setPlaylists}
        isGlobalLoading={isGlobalLoading}
        playlistToRemove={playlistToRemove}
        setPlaylistToRemove={setPlaylistToRemove}
        discordUser={discordUser}
        setSavedPlaylists={setSavedPlaylists}
        activePlaylistId={activePlaylistId}
        setActivePage={setActivePage}
        showStatusModal={showStatusModal}
        setShowStatusModal={setShowStatusModal}
        customStatusInput={customStatusInput}
        setCustomStatusInput={setCustomStatusInput}
        customStatusDuration={customStatusDuration}
        setCustomStatusDuration={setCustomStatusDuration}
        myCustomStatus={myCustomStatus}
        handleSaveCustomStatus={handleSaveCustomStatus}
        showAvatarPrompt={showAvatarPrompt}
        setShowAvatarPrompt={setShowAvatarPrompt}
        avatarUrlInput={avatarUrlInput}
        setAvatarUrlInput={setAvatarUrlInput}
        handleUpdatePlaylistAvatar={handleUpdatePlaylistAvatar}
        showProfileStats={showProfileStats}
        setShowProfileStats={setShowProfileStats}
        getDiscordAvatar={getDiscordAvatar}
        getDefaultDiscordAvatar={getDefaultDiscordAvatar}
        handleAvatarError={handleAvatarError}
        userStatus={userStatus}
        playHistory={playHistory}
        totalListenSeconds={totalListenSeconds}
        likedSongs={likedSongs}
        playlists={playlists}
        downloadedSongs={downloadedSongs}
        shareCodeResult={shareCodeResult}
        setShareCodeResult={setShareCodeResult}
        showImportPlaylist={showImportPlaylist}
        setShowImportPlaylist={setShowImportPlaylist}
        isImporting={isImporting}
        importPlaylistUrl={importPlaylistUrl}
        setImportPlaylistUrl={setImportPlaylistUrl}
        handleImportPlaylist={handleImportPlaylist}
        showCreatePlaylist={showCreatePlaylist}
        setShowCreatePlaylist={setShowCreatePlaylist}
        newPlaylistName={newPlaylistName}
        setNewPlaylistName={setNewPlaylistName}
        newPlaylistAvatar={newPlaylistAvatar}
        setNewPlaylistAvatar={setNewPlaylistAvatar}
        createPlaylist={createPlaylist}
        addToPlaylistSong={addToPlaylistSong}
        setAddToPlaylistSong={setAddToPlaylistSong}
        addSongToPlaylist={addSongToPlaylist}
        showCollabModal={showCollabModal}
        setShowCollabModal={setShowCollabModal}
        collabPlaylistId={collabPlaylistId}
        onlineUsers={onlineUsers}
        collabUserCache={collabUserCacheRef.current}
        following={following}
      />


      {/* TOP SECTION */}
      <div className="app-top-section" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT SIDEBAR */}
        <div className="nav-sidebar">
          <div className="nav-top-box">
            {settings.theme === 'xmas' && <XmasPanelSnowTrim />}
            <div className="nav-logo-container" onClick={handleSecretLogoClick}>
              <div className="nav-logo-img-wrap">
                <img src="https://donpollobot.vercel.app/donpollo-icon.jpg" alt="Don Pollo" className="nav-logo-img" />
                {settings.theme === 'xmas' && <XmasLogoSantaHat />}
              </div>
              <span className="nav-logo-text">Don Pollo Music</span>
            </div>
            <div className="nav-menu">
              <div className={`nav-item ${activePage === 'home' ? 'active' : ''}`} onClick={goHome}>
                <Home size={24} /> <span className="nav-label">{t('home')}</span>
              </div>
              <div className={`nav-item ${activePage === 'sound-map' ? 'active' : ''}`} onClick={() => navigate('sound-map')}>
                <MapIcon size={24} /> <span className="nav-label">{t('soundMap')}</span>
              </div>
              <div className={`nav-item ${activePage === 'settings' ? 'active' : ''}`} onClick={() => navigate('settings')}>
                <Settings size={24} /> <span className="nav-label">{t('settings')}</span>
              </div>

            </div>
          </div>

          <div className="library-section">
            {settings.theme === 'xmas' && <XmasPanelSnowTrim />}
            <div className="library-header">
              <div className="library-header-left">
                <ListMusic size={24} />
                <span>{t('yourLibrary')}</span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button data-tour="create-playlist" className="library-header-btn" onClick={() => setShowCreatePlaylist(true)} title={t('createPlaylist')}>
                  <Plus size={20} />
                </button>
                <button data-tour="import-playlist" className="library-header-btn" onClick={() => setShowImportPlaylist(true)} title={t('importPlaylist')}>
                  <Download size={20} />
                </button>
              </div>
            </div>

            <div className="library-pills" data-tour="library-pills">
              <button
                type="button"
                className={`library-pill ${librarySidebarFilter === 'playlists' ? 'active' : ''}`}
                onClick={() => setLibrarySidebarFilter(prev => prev === 'playlists' ? 'all' : 'playlists')}
              >
                {t('playlists')}
              </button>
              <button
                type="button"
                className={`library-pill ${librarySidebarFilter === 'albums' ? 'active' : ''}`}
                onClick={() => setLibrarySidebarFilter(prev => prev === 'albums' ? 'all' : 'albums')}
              >
                {t('discographyAlbums')}
              </button>
              <button
                type="button"
                className={`library-pill ${librarySidebarFilter === 'artists' ? 'active' : ''}`}
                onClick={() => setLibrarySidebarFilter(prev => prev === 'artists' ? 'all' : 'artists')}
              >
                {t('libraryArtistsPill')}
              </button>
            </div>

            <div className="library-list-container">
              {(librarySidebarFilter === 'all' || librarySidebarFilter === 'playlists') && (
                <>
                  {/* Liked Songs Fixed Item */}
                  <button data-motion-target="liked-songs" className={`sidebar-list-item ${activePage === 'library' ? 'active' : ''}`} onClick={() => navigate('library')}>
                    <div className="sidebar-item-img" style={{ background: 'linear-gradient(135deg, var(--accent-primary), #2a2a2a)' }}>
                      <Heart size={20} color="white" fill="white" />
                    </div>
                    <div className="sidebar-item-info">
                      <div className="sidebar-item-title">{t('liked')}</div>
                      <div className="sidebar-item-subtitle">{t('playlist')} • {likedSongs.length} {t('songs')}</div>
                    </div>
                  </button>

                  <button data-motion-target="offline-vault" className={`sidebar-list-item ${activePage === 'downloads' ? 'active' : ''}`} onClick={() => navigate('downloads')}>
                    <div className="sidebar-item-img" style={{ background: 'linear-gradient(135deg, #00c6ff, #0072ff)' }}>
                      <FolderPlus size={20} color="white" />
                    </div>
                    <div className="sidebar-item-info">
                      <div className="sidebar-item-title">{t('offlineVault')}</div>
                      <div className="sidebar-item-subtitle">{downloadedSongs.length} {t('songsAvailable')}</div>
                    </div>
                  </button>


                  {/* Playlists */}
                  {playlists.filter(pl => pl.discordId === discordUser?.id || savedPlaylists.includes(pl.id) || pl.collaborators?.includes(discordUser?.id || '')).map(pl => (
                    <button key={pl.id} data-motion-target={`playlist:${pl.id}`} className={`sidebar-list-item ${(activePage === 'playlist-detail' && activePlaylistId === pl.id) ? 'active' : ''}`}
                      onClick={() => {
                        setActivePlaylistId(pl.id);
                        navigate('playlist-detail', { playlistId: pl.id });
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setContextMenu(null);
                        setPlaylistContextMenu({ x: e.clientX, y: e.clientY, playlist: pl });
                      }}
                      onDragOver={(e) => {
                        if (draggedGlobalSong && pl.discordId === discordUser?.id) {
                          e.preventDefault();
                          setDragOverPlaylistId(pl.id);
                        }
                      }}
                      onDragLeave={() => setDragOverPlaylistId(null)}
                      onDrop={async () => {
                        if (draggedGlobalSong && pl.discordId === discordUser?.id) {
                          if (!pl.songs.some(s => s.id === draggedGlobalSong.id)) {
                            const updated = { ...pl, songs: [...pl.songs, draggedGlobalSong] };
                            if ((window as any).electronAPI) await (window as any).electronAPI.savePlaylist(updated);
                            setPlaylists(prev => prev.map(p => p.id === pl.id ? updated : p));
                            pulseMotionTarget(`playlist:${pl.id}`);
                            showToast(t('toastAddedToPlaylist', { playlist: pl.name }), 'playlist');
                          } else {
                            showToast(t('toastAlreadyInPlaylist'), 'error');
                          }
                        }
                        setDragOverPlaylistId(null);
                        setDraggedGlobalSong(null);
                      }}
                      style={{
                        border: dragOverPlaylistId === pl.id ? '2px dashed var(--accent-primary)' : '2px solid transparent',
                        ...(dragOverPlaylistId === pl.id ? { background: 'rgba(255,255,255,0.1)' } : {}),
                        boxSizing: 'border-box'
                      }}
                    >
                      <div className="sidebar-item-img">
                        {isMixPlaylist(pl) ? (
                          <img
                            src={getMixPlaylistCover(pl, { songs: pl.songs, playHistory, likedSongs })}
                            alt="cover"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                          />
                        ) : pl.avatar ? (
                          <img
                            src={pl.avatar}
                            alt="cover"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                            onError={(e) => {
                              if (pl.songs.length > 0) {
                                e.currentTarget.src = (getCleanThumbnail(pl.songs[0].thumbnail) || getHighResImage(pl.songs[0].cover));
                              } else {
                                e.currentTarget.style.display = 'none';
                              }
                            }}
                          />
                        ) : (
                          pl.songs.length > 0 ? (
                            <img src={(getCleanThumbnail(pl.songs[0].thumbnail) || getHighResImage(pl.songs[0].cover))} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                          ) : (
                            <Music size={24} color="var(--text-secondary)" />
                          )
                        )}
                      </div>
                      <div className="sidebar-item-info">
                        <div className="sidebar-item-title">{pl.name}</div>
                        <div className="sidebar-item-subtitle">{t('playlist')} • {pl.discordId === discordUser?.id ? (discordUser?.global_name || discordUser?.username || t('myProfile')) : (pl as any).authorName || 'Saved'}</div>
                      </div>
                      {pl.discordId !== discordUser?.id && (
                        <div className="sidebar-item-actions" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                          <button style={{ background: 'transparent', border: 'none', padding: '0 4px', cursor: 'pointer', color: 'var(--text-secondary)' }} onMouseOver={e => e.currentTarget.style.color = '#ff5555'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-secondary)'} title={t('removeFromLibrary')} onClick={(e) => {
                            e.stopPropagation();
                            setPlaylistToRemove(pl.id);
                          }}>
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </button>
                  ))}
                </>
              )}

              {/* Saved Albums */}
              {(librarySidebarFilter === 'all' || librarySidebarFilter === 'albums') && (
                <>
                  {savedAlbums.map((album) => (
                    <button
                      key={`album-${album.id}`}
                      className={`sidebar-list-item ${activePage === 'artist' && selectedArtistAlbum?.id === album.id ? 'active' : ''}`}
                      onClick={() => {
                        openArtistPage(album.artist);
                        openArtistAlbum(album);
                      }}
                    >
                      <div className="sidebar-item-img">
                        {album.cover ? (
                          <img
                            src={getCleanThumbnail(album.cover) || getHighResImage(album.cover)}
                            alt={album.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                          />
                        ) : (
                          <Disc3 size={20} color="var(--text-secondary)" />
                        )}
                      </div>
                      <div className="sidebar-item-info">
                        <div className="sidebar-item-title">{album.name}</div>
                        <div className="sidebar-item-subtitle">{t('artistAlbumLabel')} • {album.artist}</div>
                      </div>
                      <div className="sidebar-item-actions" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                        <span
                          role="button"
                          tabIndex={0}
                          style={{ background: 'transparent', border: 'none', padding: '0 4px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center' }}
                          onMouseOver={e => e.currentTarget.style.color = '#ff5555'}
                          onMouseOut={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                          title={t('removeFromLibrary')}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaveAlbum(album);
                          }}
                        >
                          <X size={14} />
                        </span>
                      </div>
                    </button>
                  ))}
                  {librarySidebarFilter === 'albums' && savedAlbums.length === 0 && (
                    <div className="dp-library-empty-hint">{t('noSavedAlbumsHint')}</div>
                  )}
                </>
              )}

              {/* Followed Artists */}
              {(librarySidebarFilter === 'all' || librarySidebarFilter === 'artists') && (
                <>
                  {followedArtists.map((artist) => (
                    <button
                      key={`artist-${artist.name.toLowerCase()}`}
                      className={`sidebar-list-item ${activePage === 'artist' && !selectedArtistAlbum && activeArtist?.toLowerCase() === artist.name.toLowerCase() ? 'active' : ''}`}
                      onClick={() => {
                        closeArtistAlbum();
                        openArtistPage(artist.name, undefined, undefined, {
                          name: artist.name,
                          avatar: artist.avatar || '',
                          subtitle: artist.subtitle || '',
                          browseId: artist.browseId,
                        });
                      }}
                    >
                      <div className="sidebar-item-img" style={{ borderRadius: '50%' }}>
                        {artist.avatar ? (
                          <img
                            src={artist.avatar}
                            alt={artist.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                          />
                        ) : (
                          <Mic2 size={18} color="var(--text-secondary)" />
                        )}
                      </div>
                      <div className="sidebar-item-info">
                        <div className="sidebar-item-title">{artist.name}</div>
                        <div className="sidebar-item-subtitle">{t('artistPage')}</div>
                      </div>
                      <div className="sidebar-item-actions" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                        <span
                          role="button"
                          tabIndex={0}
                          style={{ background: 'transparent', border: 'none', padding: '0 4px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center' }}
                          onMouseOver={e => e.currentTarget.style.color = '#ff5555'}
                          onMouseOut={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                          title={t('removeFromLibrary')}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFollowArtist({ name: artist.name });
                          }}
                        >
                          <X size={14} />
                        </span>
                      </div>
                    </button>
                  ))}
                  {librarySidebarFilter === 'artists' && followedArtists.length === 0 && (
                    <div className="dp-library-empty-hint">{t('noFollowedArtistsHint')}</div>
                  )}
                </>
              )}
            </div>
            {settings.theme === 'xmas' && <XmasSidebarTree />}
          </div>

          {/* FRIEND ACTIVITY SIDEBAR - DEFAULT THEME */}
          {discordUser && settings.theme !== 'minimalist' && (
            <FriendActivityPanel
              variant="default"
              t={t}
              discordUser={discordUser}
              onlineUsers={onlineUsers}
              collabInvites={collabInvites}
              setCollabInvites={setCollabInvites}
              fetchPlaylists={fetchPlaylists}
              joinRequests={joinRequests}
              setJoinRequests={setJoinRequests}
              activePartyId={activePartyId}
              setActivePartyId={setActivePartyId}
              popupPartyId={popupPartyId}
              setPopupPartyId={setPopupPartyId}
              isGuest={isGuest}
              setIsGuest={setIsGuest}
              currentSong={currentSong}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              audioRef={audioRef}
              setUserToKick={setUserToKick}
              navigate={navigate}
              getDefaultDiscordAvatar={getDefaultDiscordAvatar}
              handleAvatarError={handleAvatarError}
              showToast={showToast}
              onJoinParty={joinPartyAsGuest}
              onLeaveParty={leaveCurrentParty}
              onHostAcceptGuest={markHostAcceptedGuest}
            />
          )}

          <div className="nav-bottom" style={{ position: 'relative' }}>
            {showLogoutDropdown && (
              <div className="logout-dropdown">
                {discordUser ? (
                  <>
                    <div className="dropdown-item" onClick={() => { setUserStatus('online'); localStorage.setItem('donpollo_status', 'online'); setShowLogoutDropdown(false); }}>
                      <div className="status-dot online"></div> {t('statusOnline')}
                    </div>
                    <div className="dropdown-item" onClick={() => { setUserStatus('idle'); localStorage.setItem('donpollo_status', 'idle'); setShowLogoutDropdown(false); }}>
                      <div className="status-dot idle"></div> {t('statusIdle')}
                    </div>
                    <div className="dropdown-item" onClick={() => { setUserStatus('dnd'); localStorage.setItem('donpollo_status', 'dnd'); setShowLogoutDropdown(false); }}>
                      <div className="status-dot dnd"></div> {t('statusDnd')}
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="dropdown-item" onClick={() => { setCustomStatusInput(myCustomStatus); setShowStatusModal(true); setShowLogoutDropdown(false); }}>
                      <MessageSquare size={16} style={{ marginRight: '8px', color: 'var(--text-secondary)' }} /> {myCustomStatus ? t('customStatusEdit') : t('customStatusSet')}
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="logout-item" onClick={handleLogout}>
                      <LogOut size={16} /> {t('logoutDropdown')}
                    </div>
                  </>
                ) : (
                  <div className="logout-item" onClick={() => { setShowLogoutDropdown(false); navigate('settings'); }} style={{ color: 'var(--text-primary)' }}>
                    <Settings size={16} /> {t('goToSettings')}
                  </div>
                )}
              </div>
            )}
            <button className="user-profile-btn" onClick={() => { if (discordUser) { navigate('profile', { profileId: discordUser.id }); setShowLogoutDropdown(false); } else { setShowLogoutDropdown(!showLogoutDropdown); } }} onContextMenu={(e) => { e.preventDefault(); setShowLogoutDropdown(!showLogoutDropdown); setShowProfileStats(false); }} title={discordUser ? `` : 'Login'}>
              <div className="user-avatar" style={{ position: 'relative' }}>
                {discordUser && getDiscordAvatar(discordUser) ? (
                  <img src={getDiscordAvatar(discordUser)!} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => handleAvatarError(e, discordUser.id, discordUser.username)} />
                ) : (
                  <span>{discordUser ? (discordUser.global_name || discordUser.username).charAt(0).toUpperCase() : 'DP'}</span>
                )}
                {discordUser && (
                  <div className={`status-dot-avatar status-dot ${userStatus}`}></div>
                )}
                {myCustomStatus && (
                  <>
                    <div className="friend-thought-badge" title={myCustomStatus}>
                      <MessageSquare size={10} color="var(--accent-primary)" />
                    </div>
                    <div className="friend-cloud-popover" style={{ left: '0', transform: 'translateY(4px) scale(0.92)' }}>
                      {myCustomStatus}
                    </div>
                  </>
                )}
              </div>
              <span className="nav-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {discordUser ? (discordUser.global_name || discordUser.username) : t('guest')}
              </span>
            </button>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="main-area" data-nav-dir={navDir}>
          {settings.theme === 'xmas' && <XmasMainCornerOrnaments />}
          {isOffline && (
            <div className="offline-banner" style={{ background: 'linear-gradient(90deg, #f59e0b, #ef4444)', color: 'white', textAlign: 'center', padding: '8px 16px', fontWeight: '600', fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)', zIndex: 10 }}>
              <WifiOff size={16} /> <span>{t('offlineMode')} — Mode Offline aktif. Memutar musik dari Offline Vault / Cache lokal.</span>
            </div>
          )}
          {/* Top Bar */}
          <div className="top-bar" style={settings.theme === 'minimalist' ? { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } : {}}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {settings.theme === 'minimalist' && (
                <div className="minimalist-nav" style={{ display: 'flex', gap: '8px', marginRight: '8px', alignItems: 'center' }}>
                  <button className="btn-icon" onClick={goHome} disabled={isOffline} style={{
                    color: activePage === 'home' ? (settings.theme === 'minimalist' ? 'var(--accent-text, black)' : 'var(--accent-primary)') : 'var(--text-primary)',
                    background: activePage === 'home' && settings.theme === 'minimalist' ? 'var(--accent-primary)' : '',
                    opacity: isOffline ? 0.5 : 1
                  }} title="Home"><Home size={20} /></button>
                  <button data-motion-target="liked-songs" className="btn-icon" onClick={() => navigate('library')} style={{
                    color: activePage === 'library' ? (settings.theme === 'minimalist' ? 'var(--accent-text, black)' : 'var(--accent-primary)') : 'var(--text-primary)',
                    background: activePage === 'library' && settings.theme === 'minimalist' ? 'var(--accent-primary)' : ''
                  }} title={t('likedSongs') || 'Liked Songs'}><Heart size={20} /></button>
                  <button className="btn-icon" onClick={() => navigate('playlist')} style={{
                    color: (activePage === 'playlist' || activePage === 'playlist-detail') ? (settings.theme === 'minimalist' ? 'var(--accent-text, black)' : 'var(--accent-primary)') : 'var(--text-primary)',
                    background: (activePage === 'playlist' || activePage === 'playlist-detail') && settings.theme === 'minimalist' ? 'var(--accent-primary)' : ''
                  }} title={t('playlist') || 'Playlists'}><ListMusic size={20} /></button>
                  <button data-motion-target="offline-vault" className="btn-icon" onClick={() => navigate('downloads')} style={{
                    color: activePage === 'downloads' ? (settings.theme === 'minimalist' ? 'var(--accent-text, black)' : 'var(--accent-primary)') : 'var(--text-primary)',
                    background: activePage === 'downloads' && settings.theme === 'minimalist' ? 'var(--accent-primary)' : ''
                  }} title={t('offlineVault') || 'Offline Vault'}><FolderPlus size={20} /></button>
                  <button className="btn-icon" onClick={() => navigate('settings')} style={{
                    color: activePage === 'settings' ? (settings.theme === 'minimalist' ? 'var(--accent-text, black)' : 'var(--accent-primary)') : 'var(--text-primary)',
                    background: activePage === 'settings' && settings.theme === 'minimalist' ? 'var(--accent-primary)' : ''
                  }} title="Pengaturan"><Settings size={20} /></button>
                  <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 8px' }}></div>
                </div>
              )}
              <div className="nav-arrows" style={settings.theme === 'minimalist' ? { margin: 0 } : {}}>
                <button
                  className="arrow-btn"
                  onClick={(e) => {
                    if (canGoBack) pulseMotionClass(e.currentTarget, 'dp-nudge-prev', 260);
                    goBack();
                  }}
                  disabled={!canGoBack}
                  style={{ opacity: canGoBack ? 1 : 0.3, cursor: canGoBack ? 'pointer' : 'default', transition: 'opacity 0.2s' }}
                  title="Back"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  className="arrow-btn"
                  onClick={(e) => {
                    if (canGoForward) pulseMotionClass(e.currentTarget, 'dp-nudge-next', 260);
                    goForward();
                  }}
                  disabled={!canGoForward}
                  style={{ opacity: canGoForward ? 1 : 0.3, cursor: canGoForward ? 'pointer' : 'default', transition: 'opacity 0.2s' }}
                  title="Forward"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="search-container" data-tour="search-bar" ref={searchContainerRef} style={settings.theme === 'minimalist' ? { marginLeft: 'auto' } : { position: 'relative' }}>
              <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', alignItems: 'center', position: 'relative', opacity: isOffline ? 0.5 : 1, pointerEvents: isOffline ? 'none' : 'auto' }}>
                <Search size={16} className="search-icon" />
                <input
                  ref={searchInputRef}
                  disabled={isOffline}
                  type="text"
                  className="search-input"
                  placeholder={homeMode === 'podcast' ? t('searchPodcastPlaceholder') : t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => { if (searchQuery.length >= 2) setShowSuggestions(true); }}
                />
              </form>

              {/* Live Search Dropdown */}
              {showSuggestions && searchQuery.length >= 2 && (
                <div className="search-suggestions-dropdown">
                  {homeMode !== 'podcast' && (() => {
                    const combinedArtists: { name: string; avatar: string; subtitle: string; browseId?: string; verified?: boolean }[] = [];
                    const seenKeys = new Set<string>();
                    const addArtist = (entry: { name: string; avatar: string; subtitle: string; browseId?: string; verified?: boolean }) => {
                      const cleanName = (entry.name || '').trim();
                      if (!cleanName || /^unknown(\s+artist)?$/i.test(cleanName)) return;
                      const key = entry.browseId ? `id:${entry.browseId}` : `name:${cleanName.toLowerCase()}`;
                      if (seenKeys.has(key)) return;
                      seenKeys.add(key);
                      combinedArtists.push({ ...entry, name: cleanName });
                    };

                    for (const a of searchArtists) {
                      addArtist(a);
                    }

                    // Only fall back to song-result artists when no verified/official artist was returned
                    if (combinedArtists.length === 0) {
                      for (const s of suggestions) {
                        if (!s?.artist) continue;
                        const parts = String(s.artist).split(/\s*,\s*/).filter(Boolean);
                        for (const p of parts) {
                          if (doesArtistMatch(p, searchQuery) !== 'none') {
                            addArtist({
                              name: p.trim(),
                              avatar: '',
                              subtitle: `${t('seeAllSongsBy')} "${p.trim()}"`,
                            });
                          }
                          if (combinedArtists.length >= 4) break;
                        }
                        if (combinedArtists.length >= 4) break;
                      }
                    }

                    if (combinedArtists.length === 0) {
                      const fallbackName = searchQuery.trim();
                      addArtist({
                        name: fallbackName,
                        avatar: '',
                        subtitle: `${t('seeAllSongsBy')} "${fallbackName}"`,
                      });
                    }

                    if (combinedArtists.length === 1) {
                      const top = combinedArtists[0];
                      return (
                        <div
                          className="suggestion-top-artist-card"
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => openArtistPage(top.name, undefined, undefined, top.avatar ? top : null)}
                        >
                          <div className="top-artist-avatar-wrap">
                            {top.avatar ? (
                              <img src={top.avatar} alt={top.name} className="top-artist-avatar" />
                            ) : (
                              <UserCircle size={24} />
                            )}
                          </div>
                          <div className="top-artist-info">
                            <div className="top-artist-name-row">
                              <span className="top-artist-name">{top.name}</span>
                              {top.verified && (
                                <CheckCircle2 size={14} className="artist-verified-badge" aria-label="Verified Artist" />
                              )}
                              <span className="top-artist-pill">{t('artistLabelShort') || 'Artist'}</span>
                            </div>
                            <span className="top-artist-sub">{top.subtitle || `${t('seeAllSongsBy')} "${top.name}"`}</span>
                          </div>
                          <ChevronRight size={18} className="top-artist-chevron" />
                        </div>
                      );
                    }

                    const slideArtists = (dir: -1 | 1) => {
                      const el = searchArtistsStripRef.current;
                      if (!el) return;
                      el.scrollBy({ left: dir * 220, behavior: 'smooth' });
                    };

                    return (
                      <div className="suggestion-artists-section" onMouseDown={e => e.preventDefault()}>
                        <div className="suggestion-artists-header">
                          <div className="suggestion-artists-header-left">
                            <span>{t('artistLabelShort') || 'Artist'}</span>
                            <span className="suggestion-artists-count">{combinedArtists.length}</span>
                          </div>
                          {combinedArtists.length > 2 && (
                            <div className="suggestion-artists-nav">
                              <button
                                type="button"
                                className="suggestion-artists-nav-btn"
                                onClick={(e) => { e.stopPropagation(); slideArtists(-1); }}
                                aria-label="Slide artists left"
                              >
                                <ChevronLeft size={14} />
                              </button>
                              <button
                                type="button"
                                className="suggestion-artists-nav-btn"
                                onClick={(e) => { e.stopPropagation(); slideArtists(1); }}
                                aria-label="Slide artists right"
                              >
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div
                          ref={searchArtistsStripRef}
                          className="suggestion-artists-strip"
                          onWheel={(e) => {
                            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                              e.currentTarget.scrollBy({ left: e.deltaY * 1.4, behavior: 'smooth' });
                            }
                          }}
                        >
                          {combinedArtists.map((artist, idx) => (
                            <div
                              key={artist.browseId || `${artist.name}-${idx}`}
                              className="suggestion-artist-chip"
                              title={artist.subtitle ? `${artist.name} • ${artist.subtitle}` : artist.name}
                              onClick={() => openArtistPage(artist.name, undefined, undefined, artist.avatar ? artist : null)}
                            >
                              <div className="suggestion-artist-chip-avatar">
                                {artist.avatar ? (
                                  <img src={artist.avatar} alt={artist.name} />
                                ) : (
                                  <UserCircle size={22} />
                                )}
                              </div>
                              <div className="suggestion-artist-chip-info">
                                <span className="suggestion-artist-chip-name-row">
                                  <span className="suggestion-artist-chip-name">{artist.name}</span>
                                  {artist.verified && (
                                    <CheckCircle2 size={12} className="artist-verified-badge" aria-label="Verified Artist" />
                                  )}
                                </span>
                                <span className="suggestion-artist-chip-sub">
                                  {artist.subtitle || (t('artistLabelShort') || 'Artist')}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                  {homeMode === 'podcast' && (
                    <div
                      className="suggestion-intent-row"
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => {
                        openArtistPage(`${searchQuery}__podcast__`);
                        setShowSuggestions(false);
                      }}
                    >
                      <div className="intent-icon"><Mic2 size={18} color="var(--accent-primary)" /></div>
                      <div className="intent-text">
                        <span className="intent-prefix" style={{ color: 'var(--accent-primary)' }}>{t('podcast')} —</span>
                        <span className="intent-keyword">"{searchQuery}"</span>
                      </div>
                    </div>
                  )}

                  {isFetchingSuggestions ? (
                    <div className="dp-skeleton-suggest-list" aria-busy="true">
                      {Array.from({ length: 4 }, (_, idx) => (
                        <div key={idx} className="dp-skeleton-suggest-row">
                          <div className="dp-skeleton dp-skeleton-thumb-sm" />
                          <div className="dp-skeleton-lines">
                            <div className="dp-skeleton dp-skeleton-line-lg" />
                            <div className="dp-skeleton dp-skeleton-line-sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="suggestion-empty">{t('noResults')} "{searchQuery}"</div>
                  ) : (
                    <>
                      {suggestions.map((song, i) => (
                        <div
                          key={i}
                          className="suggestion-item no-hover-play"
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => {
                            if (homeMode === 'podcast' || song.isPodcastShow) {
                              openArtistPage(`${song.artist} ${song.title}__podcast__`, song.podcastId || song.id, song.feedUrl);
                            } else {
                              playSingleSong(song);
                            }
                            setSearchQuery(song.title);
                            setShowSuggestions(false);
                          }}
                        >
                          <div className="suggestion-thumb">
                            <img src={(getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover))} alt={song.title} />
                          </div>
                          <div className="suggestion-info">
                            <div className="suggestion-title">{song.title}</div>
                            <div className="suggestion-artist-row">
                              {homeMode !== 'podcast' && !song.isPodcastShow && song.artist && !/^unknown(\s+artist)?$/i.test(String(song.artist).trim()) ? (
                                <span
                                  className="suggestion-artist suggestion-artist-link"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const firstArtist = String(song.artist).split(/\s*,\s*/)[0]?.trim() || song.artist;
                                    openArtistPage(firstArtist);
                                  }}
                                >
                                  {song.artist}
                                </span>
                              ) : (
                                <span className="suggestion-artist">{song.artist}</span>
                              )}
                              {homeMode === 'podcast' ? (
                                <span className="suggestion-badge" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
                                  <Mic2 size={10} strokeWidth={2.4} />
                                  <span>{song.genre || 'Podcast'}</span>
                                </span>
                              ) : (() => {
                                const badge = getAudioBadge(song);
                                if (!badge) return null;
                                return (
                                  <span className={`suggestion-badge badge-${badge.type}`}>
                                    {badge.type === 'audio' && <Music size={10} strokeWidth={2.4} />}
                                    {badge.type === 'lyrics' && <FileText size={10} strokeWidth={2.4} />}
                                    {badge.type === 'video' && <Film size={10} strokeWidth={2.4} />}
                                    <span>{badge.type === 'audio' ? t('badgeAudio') : badge.type === 'lyrics' ? t('badgeLyrics') : t('badgeVideo')}</span>
                                  </span>
                                );
                              })()}
                            </div>
                          </div>
                          <div className="suggestion-actions">
                            {homeMode === 'podcast' || song.isPodcastShow ? (
                              <button
                                className="suggestion-btn"
                                title="Episodes"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openArtistPage(`${song.artist} ${song.title}__podcast__`, song.podcastId || song.id, song.feedUrl);
                                  setSearchQuery(song.title);
                                  setShowSuggestions(false);
                                }}
                              >
                                <ListMusic size={15} />
                              </button>
                            ) : (
                              <>
                                <button
                                  className="suggestion-btn"
                                  title={t('playSong')}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    playSingleSong(song);
                                    setSearchQuery(song.title);
                                    setShowSuggestions(false);
                                  }}
                                >
                                  <Play size={15} fill="currentColor" />
                                </button>
                                <button
                                  className={`suggestion-btn dp-heart-btn ${isLiked(song) ? 'liked' : ''}`}
                                  title={isLiked(song) ? t('unlikeSong') : t('likeSong')}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const wasLiked = isLiked(song);
                                    pulseMotionClass(e.currentTarget, wasLiked ? 'dp-heart-unlike' : 'dp-heart-like', 400);
                                    toggleLike(song);
                                  }}
                                >
                                  <Heart size={15} fill={isLiked(song) ? 'currentColor' : 'none'} />
                                </button>
                                <button
                                  className="suggestion-btn"
                                  title={t('addToQueue')}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    spawnTrackArc(
                                      e.currentTarget,
                                      isRightSidebarOpen || settings.theme === 'minimalist' ? 'queue-tab' : 'queue-toggle-btn',
                                      getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover)
                                    );
                                    simulateLoading(async () => {
                                      if (isGuest && activePartyId) {
                                        await (window as any).electronAPI.sendQueueRequest(activePartyId, discordUser?.id, discordUser?.global_name || discordUser?.username, song);
                                        showToast(`Berhasil meminta Host untuk menambahkan "${song.title}" ke antrean!`, 'success');
                                        setShowSuggestions(false);
                                        return;
                                      }
                                      const augSong = augmentSongWithUser(song);
                                      setQueue(prev => [...prev, augSong]);
                                      if (currentIndex === -1) {
                                        setCurrentIndex(0);
                                        executePlay(song);
                                      } else {
                                        showToast(t('toastAddedToQueue'));
                                      }
                                      setShowSuggestions(false);
                                    });
                                  }}
                                >
                                  <ListMusic size={16} />
                                </button>
                                <button
                                  className="suggestion-btn"
                                  title={t('addToPlaylist')}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAddToPlaylistSong(song);
                                    setShowSuggestions(false);
                                  }}
                                >
                                  <Plus size={16} />
                                </button>
                                <button
                                  className="suggestion-btn"
                                  title={t('downloadSong')}
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    if ((window as any).electronAPI) {
                                      spawnTrackArc(
                                        e.currentTarget,
                                        'offline-vault',
                                        getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover)
                                      );
                                      let songToCache = { ...song };
                                      if (!songToCache.id) {
                                        showToast('Menyiapkan audio...', 'music');
                                        try {
                                          const q = buildSmartSearchQuery(songToCache.originalQuery || `${songToCache.artist || ''} ${songToCache.title || ''}`);
                                          const url = `${API_BASE_URL}/api/search?q=${encodeURIComponent(q)}`;
                                          const data = (window as any).electronAPI
                                            ? await (window as any).electronAPI.fetchUrl(url)
                                            : await (await fetch(url)).json();
                                          const resData = typeof data === 'string' ? JSON.parse(data) : data;
                                          if (resData && resData.results && resData.results.length > 0) {
                                            const validYt = pickBestOfficialAudioMatch(
                                              resData.results,
                                              songToCache.title || '',
                                              songToCache.artist || '',
                                              songToCache.duration || 0
                                            );
                                            if (validYt) {
                                              songToCache.id = validYt.id;
                                            }
                                          }
                                        } catch (err) { }
                                      }
                                      if (songToCache.id) {
                                        let streamUrl = `${API_BASE_URL}/api/stream?id=${songToCache.id}`;
                                        if (settings.audioQuality && settings.audioQuality !== 'auto') {
                                          streamUrl += `&quality=${settings.audioQuality}`;
                                        }
                                        (window as any).electronAPI.cacheAudio(songToCache, streamUrl);
                                        showToast(`${t('toastDownloadStarted')} "${songToCache.title}"...`, 'success');
                                      } else {
                                        showToast('Gagal menemukan audio untuk diunduh.', 'error');
                                      }
                                    }
                                  }}
                                >
                                  <Download size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="topbar-right-actions" data-tour="topbar-tools" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '60px', justifyContent: 'flex-end' }}>
              <button
                className="btn-icon"
                onClick={() => {
                  setHasUnreadChangelog(false);
                  try { localStorage.setItem('donpollo_last_seen_version', CURRENT_APP_VERSION); } catch { }
                  setShowWhatsNewModal(true);
                }}
                title={t('whatsNewTitle', { version: CURRENT_APP_VERSION })}
                style={{
                  position: 'relative',
                  color: 'var(--text-secondary)',
                  padding: '8px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'color 0.2s, background-color 0.2s',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <FileText size={18} />
                {hasUnreadChangelog && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#ef4444',
                      border: '1.5px solid var(--bg-primary, #0f172a)',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </button>
              <button
                className="btn-icon"
                onClick={() => setShowShortcutsModal(true)}
                title="Keyboard Shortcuts (?)"
                style={{
                  color: 'var(--text-secondary)',
                  padding: '8px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <Keyboard size={18} />
              </button>
              {discordUser && (
                <div
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    borderRadius: '50%', border: activePage === 'profile' && activeProfileId === discordUser.id ? '2px solid var(--accent-primary)' : '2px solid transparent',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => {
                    navigate('profile', { profileId: discordUser.id });
                  }}
                  title={t('myProfile')}
                >
                  <img src={getDiscordAvatar(discordUser) || getDefaultDiscordAvatar(discordUser.id, discordUser.username)} alt="Profile" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => handleAvatarError(e, discordUser.id, discordUser.username)} />
                </div>
              )}
              {updateStatus !== 'none' && (
                <button
                  className={`update-badge state-${updateStatus} ${updateStatus === 'downloaded' ? 'ready' : ''}`}
                  onClick={() => {
                    if (updateStatus === 'available') {
                      setUpdateStatus('downloading');
                      if ((window as any).electronAPI.downloadUpdate) (window as any).electronAPI.downloadUpdate();
                    } else if (updateStatus === 'downloaded') {
                      if ((window as any).electronAPI.installUpdate) (window as any).electronAPI.installUpdate();
                    }
                  }}
                  disabled={updateStatus === 'downloading'}
                  title={updateInfo.version ? `v${updateInfo.version}` : undefined}
                >
                  {updateStatus === 'downloading' && (
                    <span className="update-badge-fill" style={{ width: `${updateProgress}%` }} aria-hidden="true" />
                  )}
                  <span className="update-badge-content">
                    {updateStatus === 'downloaded' ? (
                      <span className="update-dot pulse" />
                    ) : (
                      <DownloadCloud size={15} className={updateStatus === 'downloading' ? 'update-icon-bounce' : undefined} />
                    )}
                    <span className="update-badge-label">
                      {updateStatus === 'available'
                        ? t('updateAvailable')
                        : updateStatus === 'downloading'
                          ? `${t('updateDownloading')} ${updateProgress}%`
                          : updateStatus === 'error'
                            ? 'Update Gagal'
                            : t('updateReady')}
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>



          {/* Page Router */}
          {activePage === 'home' && renderHomePage()}
          {activePage === 'artist' && (
            <React.Suspense fallback={null}>{renderArtistPage()}</React.Suspense>
          )}
          {activePage === 'profile' && (
            <React.Suspense fallback={null}>{renderProfilePage()}</React.Suspense>
          )}
          {activePage === 'sound-map' && (
            <div className="main-scroll" style={{ padding: '24px' }}>
              <React.Suspense fallback={null}>
                <SoundMap
                  t={t}
                  onPlaySong={startPlayingFromList}
                  theme={settings.theme || 'default'}
                  trendingSongs={trendingSongs}
                  isTrendingLoading={isTrendingLoading}
                  onCountrySelect={(alpha2, name) => {
                    setTrendingCountry({ code: alpha2, name });
                    fetchTrendingSongs(alpha2, name);
                  }}
                />
              </React.Suspense>
            </div>
          )}
          {activePage === 'library' && (
            <div className="main-scroll">
              <React.Suspense fallback={null}>{renderLibraryPage()}</React.Suspense>
            </div>
          )}
          {(activePage === 'playlist' || activePage === 'playlist-detail') && (
            <div className="main-scroll">
              <React.Suspense fallback={null}>{renderPlaylistPage()}</React.Suspense>
            </div>
          )}
          {activePage === 'qa-review' && isLyricsQaAdmin && (
            <div className="main-scroll">
              <React.Suspense fallback={null}>
                <QaReviewPage
                  apiBaseUrl={API_BASE_URL}
                  adminId={discordUser?.id}
                  theme={settings.theme || 'default'}
                  mainCurrentSong={currentSong}
                  mainIsPlaying={isPlaying}
                  onPlayList={startPlayingFromList}
                  onPlaySong={playSingleSong}
                  handleContextMenu={handleContextMenu}
                  handleAvatarError={handleAvatarError}
                  getDefaultDiscordAvatar={getDefaultDiscordAvatar}
                  pauseMainPlayer={() => {
                    if (audioRef.current && !audioRef.current.paused) {
                      audioRef.current.pause();
                      setIsPlaying(false);
                    }
                  }}
                  onQaCountChange={(cnt) => setPendingLyricsQaCount(cnt)}
                  showToast={(msg, type) => showToast(msg, type)}
                  t={t}
                />
              </React.Suspense>
            </div>
          )}
          {activePage === 'settings' && (
            <div className="main-scroll">
              <React.Suspense fallback={null}>{renderSettingsPage()}</React.Suspense>
            </div>
          )}
          {activePage === 'downloads' && (
            <div className="main-scroll">
              <React.Suspense fallback={null}>{renderDownloadsPage()}</React.Suspense>
            </div>
          )}

          {/* BOTTOM PLAYER BAR */}
          {!isWidgetMode && (
            <BottomPlayerBar
              currentSong={currentSong}
              isPlaying={isPlaying}
              isLiked={isLiked}
              toggleLike={toggleLike}
              isShuffled={isShuffled}
              toggleShuffle={toggleShuffle}
              isGuest={isGuest}
              activePartyId={activePartyId}
              audioRef={audioRef}
              progress={progress}
              setProgress={setProgress}
              duration={duration}
              handlePrev={handlePrev}
              togglePlay={togglePlay}
              handleNext={handleNext}
              loopMode={loopMode}
              toggleLoopMode={toggleLoopMode}
              currentIndex={currentIndex}
              queueLength={queue.length}
              podcastSpeed={podcastSpeed}
              setPodcastSpeed={setPodcastSpeed}
              handleSeek={handleSeek}
              formatTime={formatTime}
              settings={settings}
              setSettings={setSettings}
              analyser={analyserNodeRef.current}
              isRightSidebarOpen={isRightSidebarOpen}
              setIsRightSidebarOpen={setIsRightSidebarOpen}
              setIsWidgetMode={setIsWidgetMode}
              isMuted={isMuted}
              setIsMuted={setIsMuted}
              volume={volume}
              setVolume={setVolume}
              openArtistPage={openArtistPage}
              t={t}
            />
          )}
        </div>

        {/* FRIEND ACTIVITY SIDEBAR - MINIMALIST THEME */}
        {discordUser && settings.theme === 'minimalist' && (
          <FriendActivityPanel
            variant="minimalist"
            t={t}
            discordUser={discordUser}
            onlineUsers={onlineUsers}
            collabInvites={collabInvites}
            setCollabInvites={setCollabInvites}
            fetchPlaylists={fetchPlaylists}
            joinRequests={joinRequests}
            setJoinRequests={setJoinRequests}
            activePartyId={activePartyId}
            setActivePartyId={setActivePartyId}
            popupPartyId={popupPartyId}
            setPopupPartyId={setPopupPartyId}
            isGuest={isGuest}
            setIsGuest={setIsGuest}
            currentSong={currentSong}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            audioRef={audioRef}
            setUserToKick={setUserToKick}
            navigate={navigate}
            getDefaultDiscordAvatar={getDefaultDiscordAvatar}
            handleAvatarError={handleAvatarError}
            showToast={showToast}
            simulateLoading={simulateLoading}
            isFriendsOpen={isFriendsOpen}
            setIsFriendsOpen={setIsFriendsOpen}
            onJoinParty={joinPartyAsGuest}
            onLeaveParty={leaveCurrentParty}
            onHostAcceptGuest={markHostAcceptedGuest}
          />
        )}

        {/* RIGHT SIDEBAR */}
        <RightSidebar
          isRightSidebarOpen={isRightSidebarOpen}
          setIsRightSidebarOpen={setIsRightSidebarOpen}
          rightSidebarMode={rightSidebarMode}
          setRightSidebarMode={setRightSidebarMode}
          settings={settings}
          currentSong={currentSong}
          isPlaying={isPlaying}
          progress={progress}
          duration={duration}
          queue={queue}
          setQueue={setQueue}
          setOriginalQueue={setOriginalQueue}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
          executePlay={executePlay}
          startPlayingFromList={startPlayingFromList}
          playSingleSong={playSingleSong}
          handleContextMenu={handleContextMenu}
          handleQueueContextMenu={handleQueueContextMenu}
          formatTime={formatTime}
          lyricsData={lyricsData}
          plainLyrics={plainLyrics}
          lyricsOffset={lyricsOffset}
          updateAndSaveLyricsOffset={updateAndSaveLyricsOffset}
          lyricsContributor={lyricsContributor}
          showRomanized={showRomanized}
          setShowRomanized={setShowRomanized}
          isLyricsOverlayOpen={isLyricsOverlayOpen}
          isLyricsOverlayLocked={isLyricsOverlayLocked}
          setShowWordLyricsEditor={setShowWordLyricsEditor}
          isLyricsQaAdmin={isLyricsQaAdmin}
          pendingLyricsQaCount={pendingLyricsQaCount}
          sidebarLyricsRef={sidebarLyricsRef}
          handleUserScroll={handleUserScroll}
          jumpToLyric={jumpToLyric}
          trendingCountry={trendingCountry}
          isTrendingLoading={isTrendingLoading}
          trendingError={trendingError}
          trendingSongs={trendingSongs}
          draggedGlobalSong={draggedGlobalSong}
          setDraggedGlobalSong={setDraggedGlobalSong}
          dragOverQueueList={dragOverQueueList}
          setDragOverQueueList={setDragOverQueueList}
          draggedQueueIdx={draggedQueueIdx}
          setDraggedQueueIdx={setDraggedQueueIdx}
          dragOverQueueIdx={dragOverQueueIdx}
          setDragOverQueueIdx={setDragOverQueueIdx}
          isGuest={isGuest}
          activePartyId={activePartyId}
          discordUser={discordUser}
          onlineUsers={onlineUsers}
          augmentSongWithUser={augmentSongWithUser}
          getDefaultDiscordAvatar={getDefaultDiscordAvatar}
          handleAvatarError={handleAvatarError}
          setShowClearQueueConfirm={setShowClearQueueConfirm}
          showToast={showToast}
          t={t}
        />
      </div>

      {/* RIGHT SIDEBAR */}

      {/* VIBRANT THEME — BOTTOM NAVIGATION BAR */}
      {settings.theme === 'vibrant' && !isWidgetMode && (
        <nav className="vibrant-bottom-nav">
          <button
            className={`vibrant-nav-btn ${activePage === 'home' ? 'active' : ''}`}
            onClick={goHome}
            title={t('home')}
          >
            <Home size={22} />
            <span>{t('home')}</span>
          </button>
          <button
            className={`vibrant-nav-btn ${activePage === 'library' ? 'active' : ''}`}
            onClick={() => navigate('library')}
            title={t('yourLibrary')}
          >
            <Library size={22} />
            <span>{t('yourLibrary')}</span>
          </button>
          <button
            className={`vibrant-nav-btn ${(activePage === 'playlist' || activePage === 'playlist-detail') ? 'active' : ''}`}
            onClick={() => setShowCreatePlaylist(true)}
            title={t('createPlaylist')}
          >
            <Plus size={24} />
            <span>{t('createPlaylist')}</span>
          </button>
          <button
            className={`vibrant-nav-btn ${activePage === 'downloads' ? 'active' : ''}`}
            onClick={() => navigate('downloads')}
            title={t('downloads')}
          >
            <Download size={22} />
            <span>{t('downloads')}</span>
          </button>
          <button
            className={`vibrant-nav-btn ${activePage === 'settings' ? 'active' : ''}`}
            onClick={() => navigate('settings')}
            title={t('settings')}
          >
            <Settings size={22} />
            <span>{t('settings')}</span>
          </button>
        </nav>
      )}

      {/* FULLSCREEN PLAYER */}
      {showWordLyricsEditor && (
        <React.Suspense fallback={null}>
          <WordLyricsEditorModal
            isOpen={showWordLyricsEditor}
            t={t}
            onClose={() => setShowWordLyricsEditor(false)}
            currentSong={currentSong}
            audioSrc={audioRef.current?.src || ''}
            pauseMainPlayer={() => {
              if (audioRef.current && !audioRef.current.paused) {
                audioRef.current.pause();
                setIsPlaying(false);
              }
            }}
            lyricsData={lyricsData}
            plainLyrics={plainLyrics}
            apiBaseUrl={API_BASE_URL}
            contributorId={discordUser?.id}
            contributorName={discordUser?.username}
            isQaAdmin={isLyricsQaAdmin}
            onQaCountChange={(cnt) => setPendingLyricsQaCount(cnt)}
            onPublished={(newLines) => {
              romanizedReqIdRef.current = -1;
              setLyricsData(newLines);
              setLyricsContributor(discordUser?.username || 'Community');
            }}
            showToast={(msg, type) => showToast(msg, type)}
          />
        </React.Suspense>
      )}

      {(isWidgetMode || hasOpenedFullscreenRef.current) && (
        <React.Suspense fallback={null}>
          <FullscreenPlayer
            isOpen={isWidgetMode}
            onClose={() => setIsWidgetMode(false)}
            isGuest={isGuest}
            activePartyId={activePartyId}
            theme={settings.theme || 'default'}
            disableAnimations={Boolean(settings?.performance?.disableAnimations)}
            reducedGpu={Boolean(settings?.performance?.reducedGpuEffects)}
            currentSong={currentSong}
            isPlaying={isPlaying}
            progress={progress}
            duration={duration}
            isShuffled={isShuffled}
            loopMode={loopMode}
            showWidgetOverlay={showWidgetOverlay}
            setShowWidgetOverlay={setShowWidgetOverlay}
            lyricsData={lyricsData}
            lyricsContributor={lyricsContributor}
            plainLyrics={plainLyrics}
            lyricsOffset={lyricsOffset}
            updateAndSaveLyricsOffset={updateAndSaveLyricsOffset}
            showRomanized={showRomanized}
            setShowRomanized={setShowRomanized}
            widgetLyricsRef={widgetLyricsRef}
            handleUserScroll={handleUserScroll}
            jumpToLyric={jumpToLyric}
            isLiked={isLiked}
            toggleLike={toggleLike}
            toggleShuffle={toggleShuffle}
            togglePlay={togglePlay}
            handlePrev={handlePrev}
            handleNext={handleNext}
            toggleLoopMode={toggleLoopMode}
            handleSeek={handleSeek}
            formatTime={formatTime}
            openArtistPage={openArtistPage}
            t={t}
          />
        </React.Suspense>
      )}
      {contextMenu && (() => {
        const isQueueMenu = contextMenu.mode === 'queue';
        const left = Math.max(10, Math.min(contextMenu.x, window.innerWidth - 230));
        const top = Math.max(10, Math.min(contextMenu.y, window.innerHeight - (isQueueMenu ? 130 : 260)));
        return (
          <div className="context-menu" style={{ left: `${left}px`, top: `${top}px`, position: 'fixed', zIndex: 9999 }}>
            {isQueueMenu ? (
              <>
                <div className="context-menu-item" onClick={() => {
                  setAddToPlaylistSong(contextMenu.song);
                  setContextMenu(null);
                }}>
                  <FolderPlus size={16} /> {t('addToPlaylist')}
                </div>
                <div className="context-menu-item" onClick={async (e) => {
                  const queueTarget = isRightSidebarOpen || settings.theme === 'minimalist' ? 'queue-tab' : 'queue-toggle-btn';
                  spawnTrackArc(e.currentTarget, queueTarget, getCleanThumbnail(contextMenu.song.thumbnail) || getHighResImage(contextMenu.song.cover));
                  if (isGuest && activePartyId) {
                    await (window as any).electronAPI.sendQueueRequest(activePartyId, discordUser?.id, discordUser?.global_name || discordUser?.username, contextMenu.song);
                    showToast(`Berhasil meminta Host untuk memutar ulang "${contextMenu.song.title}"!`, 'success');
                    setContextMenu(null);
                    return;
                  }
                  const repeatedSong = { ...augmentSongWithUser(contextMenu.song), isAutoplay: false };
                  const baseIdx = typeof contextMenu.queueIndex === 'number' ? contextMenu.queueIndex : currentIndex;
                  const insertIdx = Math.max(0, baseIdx + 1);
                  setQueue(prev => {
                    const nextQ = [...prev];
                    nextQ.splice(Math.min(insertIdx, nextQ.length), 0, repeatedSong);
                    setOriginalQueue(nextQ);
                    return nextQ;
                  });
                  if (!isGuest && discordUser && activePartyId === discordUser.id) {
                    setTimeout(() => syncPresenceRef.current?.(), 0);
                  }
                  showToast(t('toastRepeatOneMore'));
                  setContextMenu(null);
                }}>
                  <Repeat1 size={16} /> {t('repeatOneMore')}
                </div>
                {(() => {
                  const rawArtist = String(contextMenu.song?.artist || '').trim();
                  if (!rawArtist || /^unknown(\s+artist)?$/i.test(rawArtist)) return null;
                  const primaryArtist = rawArtist.split(/\s*,\s*/)[0]?.trim() || rawArtist;
                  return (
                    <div
                      className="context-menu-item"
                      onClick={() => {
                        if (contextMenu.song.isPodcast) {
                          openArtistPage(`${rawArtist} ${contextMenu.song.title}__podcast__`, contextMenu.song.podcastId || contextMenu.song.id, contextMenu.song.feedUrl);
                        } else {
                          openArtistPage(primaryArtist);
                        }
                        setContextMenu(null);
                      }}
                    >
                      <Mic2 size={16} /> {t('goToArtist')}
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                {!(isGuest && activePartyId) && (
                  <div className="context-menu-item" onClick={(e) => {
                    const queueTarget = isRightSidebarOpen || settings.theme === 'minimalist' ? 'queue-tab' : 'queue-toggle-btn';
                    spawnTrackArc(e.currentTarget, queueTarget, getCleanThumbnail(contextMenu.song.thumbnail) || getHighResImage(contextMenu.song.cover));
                    const newQ = [...queue];
                    const augSong = augmentSongWithUser(contextMenu.song);
                    newQ.splice(currentIndex + 1, 0, augSong);
                    setQueue(newQ);
                    setOriginalQueue(newQ);
                    showToast(t('toastPlayNext'));
                    setContextMenu(null);
                  }}>
                    <Play size={16} /> {t('playNext')}
                  </div>
                )}
                <div className="context-menu-item" onClick={async (e) => {
                  const queueTarget = isRightSidebarOpen || settings.theme === 'minimalist' ? 'queue-tab' : 'queue-toggle-btn';
                  spawnTrackArc(e.currentTarget, queueTarget, getCleanThumbnail(contextMenu.song.thumbnail) || getHighResImage(contextMenu.song.cover));
                  if (isGuest && activePartyId) {
                    await (window as any).electronAPI.sendQueueRequest(activePartyId, discordUser?.id, discordUser?.global_name || discordUser?.username, contextMenu.song);
                    showToast(`Berhasil meminta Host untuk menambahkan "${contextMenu.song.title}" ke antrean!`, 'success');
                    setContextMenu(null);
                    return;
                  }
                  const augSong = augmentSongWithUser(contextMenu.song);
                  setQueue(prev => [...prev, augSong]);
                  setOriginalQueue(prev => [...prev, augSong]);
                  if (currentIndex === -1) {
                    setCurrentIndex(0);
                    executePlay(augSong);
                  } else {
                    showToast(t('toastAddedToQueue'));
                  }
                  setContextMenu(null);
                }}>
                  <ListMusic size={16} /> {t('addToQueue')}
                </div>
                <div className="context-menu-item" onClick={() => {
                  setAddToPlaylistSong(contextMenu.song);
                  setContextMenu(null);
                }}>
                  <FolderPlus size={16} /> {t('addToPlaylist')}
                </div>
                {!contextMenu.song.isPodcast && (
                  <div className="context-menu-item" onClick={(e) => {
                    if ((window as any).electronAPI?.cacheAudio) {
                      spawnTrackArc(e.currentTarget, 'offline-vault', getCleanThumbnail(contextMenu.song.thumbnail) || getHighResImage(contextMenu.song.cover));
                      let streamUrl = `${API_BASE_URL}/api/stream?id=${contextMenu.song.id}`;
                      if (settings.audioQuality && settings.audioQuality !== 'auto') {
                        streamUrl += `&quality=${settings.audioQuality}`;
                      }
                      (window as any).electronAPI.cacheAudio(contextMenu.song, streamUrl);
                      showToast(`${t('toastDownloadStarted')} "${contextMenu.song.title}"...`, 'success');
                    } else {
                      showToast(t('downloadDesktopOnly'), 'error');
                    }
                    setContextMenu(null);
                  }}>
                    <DownloadCloud size={16} /> {t('downloadSong')}
                  </div>
                )}
                {(() => {
                  const rawArtist = String(contextMenu.song?.artist || '').trim();
                  if (!rawArtist || /^unknown(\s+artist)?$/i.test(rawArtist)) return null;
                  const primaryArtist = rawArtist.split(/\s*,\s*/)[0]?.trim() || rawArtist;
                  return (
                    <div
                      className="context-menu-item"
                      onClick={() => {
                        if (contextMenu.song.isPodcast) {
                          openArtistPage(`${rawArtist} ${contextMenu.song.title}__podcast__`, contextMenu.song.podcastId || contextMenu.song.id, contextMenu.song.feedUrl);
                        } else {
                          openArtistPage(primaryArtist);
                        }
                        setContextMenu(null);
                      }}
                    >
                      <Mic2 size={16} /> {t('goToArtist')}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        );
      })()}

      {/* Playlist Context Menu */}
      {playlistContextMenu && (() => {
        const left = Math.max(10, Math.min(playlistContextMenu.x, window.innerWidth - 210));
        const top = Math.max(10, Math.min(playlistContextMenu.y, window.innerHeight - 120));
        return (
          <div className="context-menu" style={{ left: `${left}px`, top: `${top}px`, position: 'fixed', zIndex: 9999 }}>
            <div className="context-menu-item" onClick={() => {
              const pl = playlistContextMenu.playlist;
              if ((window as any).electronAPI?.cacheAudio) {
                const toDownload = pl.songs.filter((s: any) => !downloadedSongs.some(ds => ds.id === s.id) && !activeDownloads[s.id]);
                if (toDownload.length === 0) {
                  showToast(t('allSongsDownloaded'), 'success');
                } else {
                  showToast(t('startDownloadingSongs', { '0': String(toDownload.length) }), 'success');
                  toDownload.forEach((song: any) => {
                    let streamUrl = `${API_BASE_URL}/api/stream?id=${song.id}`;
                    if (settings.audioQuality && settings.audioQuality !== 'auto') {
                      streamUrl += `&quality=${settings.audioQuality}`;
                    }
                    (window as any).electronAPI.cacheAudio(song, streamUrl);
                  });
                }
              }
              setPlaylistContextMenu(null);
            }}>
              <DownloadCloud size={16} /> {t('downloadAll')}
            </div>
            {playlistContextMenu.playlist.discordId === discordUser?.id ? (
              <div className="context-menu-item" onClick={() => {
                setPlaylistToDelete(playlistContextMenu.playlist.id);
                setPlaylistContextMenu(null);
              }} style={{ color: '#ff5555' }}>
                <Trash2 size={16} /> {t('deletePlaylist')}
              </div>
            ) : (
              <div className="context-menu-item" onClick={() => {
                setPlaylistToRemove(playlistContextMenu.playlist.id);
                setPlaylistContextMenu(null);
              }} style={{ color: '#ff5555' }}>
                <Trash2 size={16} /> {t('removeFromLibrary')}
              </div>
            )}
          </div>
        );
      })()}

      {/* Floating Download Manager UI */}
      {Object.keys(activeDownloads).length > 0 && (
        <div className="dp-download-card" style={{
          position: 'fixed',
          bottom: currentSong ? '100px' : '20px',
          right: '24px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '16px',
          width: '280px',
          zIndex: 9999,
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
              {t('downloadingCount').replace('{0}', String(Object.keys(activeDownloads).length))}
            </span>
            <DownloadCloud size={16} color="var(--accent-primary)" />
          </div>
          <div style={{ maxHeight: '150px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {Object.values(activeDownloads).map((d, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {d.songData.title}
                </span>
                <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${d.progress}%`, background: 'var(--accent-primary)', transition: 'width 0.2s' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vibe Check Popup */}
      {showVibeCheck && (
        <div className="vibe-check-overlay" onClick={() => setShowVibeCheck(false)}>
          <div className="vibe-check-modal" onClick={e => e.stopPropagation()}>
            <button className="vibe-close-btn" onClick={() => setShowVibeCheck(false)}>
              <X size={20} />
            </button>

            <h3>{t('vibeCheckTitle')}</h3>
            <p>{t('vibeCheckPrompt')}</p>
            <div className="vibe-options">
              {(['chill', 'happy', 'energetic', 'sad'] as VibeType[]).map(mood => {
                const targetId = `vibe_temp_${mood}`;
                const vPl = madeForYouPlaylists.find(p => p.id === targetId);
                const cfg = VIBE_CONFIGS[mood];
                return (
                  <button
                    key={mood}
                    className="vibe-btn"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onClick={() => {
                      if ((window as any).electronAPI?.trackMood) {
                        (window as any).electronAPI.trackMood({ mood, userId: discordUserRef.current?.id });
                        refreshWrappedData();
                      }
                      setSelectedVibeMood(mood);
                      localStorage.setItem('donpollo_current_vibe', mood);
                      setShowVibeCheck(false);
                      if (FEATURE_FLAGS.ENABLE_PLAYLIST_MIX && vPl) {
                        openMadeForYouPlaylist(vPl);
                      } else {
                        showToast(t('moodSaved') || 'Mood tersimpan!', 'success');
                      }
                    }}
                  >
                    {renderMixIcon(cfg?.iconName || mood, 16)}
                    <span>{t(`mood${mood.charAt(0).toUpperCase() + mood.slice(1)}` as any)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wrapped Story Modal */}
      <React.Suspense fallback={null}>
        <WrappedStoryModal
          isOpen={showWrappedStory}
          wrappedData={wrappedData}
          wrappedStoryIndex={wrappedStoryIndex}
          setWrappedStoryIndex={setWrappedStoryIndex}
          onClose={() => setShowWrappedStory(false)}
          discordUser={discordUser}
          getDiscordAvatar={getDiscordAvatar}
          getDefaultDiscordAvatar={getDefaultDiscordAvatar}
          handleAvatarError={handleAvatarError}
          pauseMainPlayer={() => {
            if (audioRef.current && !audioRef.current.paused) {
              audioRef.current.pause();
            }
            if (fadeAudioRef.current && !fadeAudioRef.current.paused) {
              fadeAudioRef.current.pause();
            }
            setIsPlaying(false);
          }}
          isMuted={isMuted}
          apiBaseUrl={API_BASE_URL}
          showToast={showToast}
          t={t}
          startPlayingFromList={startPlayingFromList}
        />
      </React.Suspense>

      {/* Command Palette (Ctrl+K) */}
      {showCommandPalette && (
        <React.Suspense fallback={null}>
          <CommandPalette
            isOpen={showCommandPalette}
            onClose={() => setShowCommandPalette(false)}
            t={t}
            playlists={playlists}
            madeForYouPlaylists={madeForYouPlaylists}
            playHistory={playHistory}
            likedSongs={likedSongs}
            onPlaySong={(song) => playSingleSong(song)}
            onOpenPlaylist={(pl) => {
              if (pl.isTemporary) openMadeForYouPlaylist(pl);
              else navigate('playlist-detail', { playlistId: pl.id });
            }}
            onSearchQuery={(q) => {
              setSearchQuery(q);
              setShowSuggestions(true);
              navigate('home');
              setTimeout(() => searchInputRef.current?.focus(), 60);
            }}
            actions={[
              {
                id: 'act-play-pause',
                category: t('cmdCatActions'),
                title: isPlaying ? t('btnPause') : t('btnPlay'),
                subtitle: currentSong ? `${currentSong.title} — ${currentSong.artist}` : undefined,
                icon: isPlaying ? <Pause size={16} /> : <Play size={16} />,
                onSelect: () => togglePlay(),
              },
              {
                id: 'act-next',
                category: t('cmdCatActions'),
                title: t('btnNext'),
                icon: <SkipForward size={16} />,
                onSelect: () => handleNext(),
              },
              {
                id: 'act-prev',
                category: t('cmdCatActions'),
                title: t('btnPrevious'),
                icon: <SkipBack size={16} />,
                onSelect: () => handlePrev(),
              },
              {
                id: 'act-whats-new',
                category: t('cmdCatActions'),
                title: t('whatsNewTitle', { version: CURRENT_APP_VERSION }),
                icon: <AlertCircle size={16} />,
                onSelect: () => setShowWhatsNewModal(true),
              },
              {
                id: 'act-feature-tips',
                category: t('cmdCatActions'),
                title: t('whatsNewStartTour'),
                icon: <AlertCircle size={16} />,
                onSelect: () => {
                  setFeatureTourMode('all');
                  setFeatureTourStep(0);
                  setShowFeatureTour(true);
                },
              },
              {
                id: 'act-shuffle',
                category: t('cmdCatActions'),
                title: t('btnShuffle'),
                icon: <Shuffle size={16} />,
                onSelect: () => toggleShuffle(),
              },
              {
                id: 'act-repeat',
                category: t('cmdCatActions'),
                title: loopMode === 'all' ? t('loopPlaylist') : loopMode === 'one' ? t('loopOne') : t('loopOff'),
                icon: <Repeat size={16} />,
                onSelect: () => toggleLoopMode(),
              },
              {
                id: 'act-theater',
                category: t('cmdCatActions'),
                title: t('btnFullscreen'),
                icon: <Maximize2 size={16} />,
                onSelect: () => setIsWidgetMode(true),
              },
              {
                id: 'act-nav-home',
                category: t('cmdCatActions'),
                title: t('home'),
                icon: <Home size={16} />,
                onSelect: () => goHome(),
              },
              {
                id: 'act-nav-library',
                category: t('cmdCatActions'),
                title: t('yourLibrary'),
                icon: <Library size={16} />,
                onSelect: () => navigate('library'),
              },
              {
                id: 'act-nav-soundmap',
                category: t('cmdCatActions'),
                title: t('soundMap') || 'Sound Map',
                icon: <MapIcon size={16} />,
                onSelect: () => navigate('sound-map'),
              },
              {
                id: 'act-nav-downloads',
                category: t('cmdCatActions'),
                title: t('downloads'),
                icon: <Download size={16} />,
                onSelect: () => navigate('downloads'),
              },
              {
                id: 'act-nav-settings',
                category: t('cmdCatActions'),
                title: t('settings'),
                icon: <Settings size={16} />,
                onSelect: () => navigate('settings'),
              },
              {
                id: 'act-theme-default',
                category: t('themeDisplay'),
                title: `${t('themeDisplay')}: ${t('themeDefault')}`,
                icon: <Paintbrush size={16} />,
                onSelect: () => {
                  const next = { ...settings, theme: 'default' };
                  setSettings(next);
                  localStorage.setItem('donpollo_settings', JSON.stringify(next));
                },
              },
              {
                id: 'act-theme-minimalist',
                category: t('themeDisplay'),
                title: `${t('themeDisplay')}: ${t('themeMinimalist')}`,
                icon: <Paintbrush size={16} />,
                onSelect: () => {
                  const next = { ...settings, theme: 'minimalist' };
                  setSettings(next);
                  localStorage.setItem('donpollo_settings', JSON.stringify(next));
                },
              },
              {
                id: 'act-theme-vibrant',
                category: t('themeDisplay'),
                title: `${t('themeDisplay')}: ${t('themeVibrant')}`,
                icon: <Paintbrush size={16} />,
                onSelect: () => {
                  const next = { ...settings, theme: 'vibrant' };
                  setSettings(next);
                  localStorage.setItem('donpollo_settings', JSON.stringify(next));
                },
              },
              {
                id: 'act-theme-xmas',
                category: t('themeDisplay'),
                title: `${t('themeDisplay')}: ${t('themeXmas')}`,
                icon: <Snowflake size={16} />,
                onSelect: () => {
                  const next = { ...settings, theme: 'xmas' };
                  setSettings(next);
                  localStorage.setItem('donpollo_settings', JSON.stringify(next));
                },
              },
            ]}
          />
        </React.Suspense>
      )}

      {/* Live Party Chat & Smart Party Controls (Listen Along) */}
      {(() => {
        const isHostingParty = !!(discordUser && onlineUsers.some(u => u.partyId === discordUser.id));
        const effectivePartyId = activePartyId || (isHostingParty ? discordUser!.id : null);
        if (!effectivePartyId) return null;
        const isPartyHost = !isGuest && !!discordUser && effectivePartyId === discordUser.id;
        const memberIds = new Set<string>([effectivePartyId]);
        onlineUsers.forEach((u: any) => {
          if (u.partyId === effectivePartyId || u.discordId === effectivePartyId) {
            if (u.discordId) memberIds.add(String(u.discordId));
          }
        });
        if (discordUser?.id) memberIds.add(String(discordUser.id));
        const partyUser = discordUser
          ? { id: discordUser.id, name: discordUser.global_name || discordUser.username, avatar: getDiscordAvatar(discordUser) }
          : null;
        const handleManualPartyResync = async () => {
          const api = (window as any).electronAPI;
          if (!api?.getPartyState || !audioRef.current) return;
          setPartySyncStatus('syncing');
          try {
            const hs = await api.getPartyState(effectivePartyId);
            if (hs && typeof hs.currentTime === 'number') {
              audioRef.current.currentTime = hs.currentTime;
              audioRef.current.playbackRate = 1.0;
              setProgress(hs.currentTime);
            }
          } finally {
            setPartySyncStatus('synced');
          }
        };
        return (
          <React.Suspense fallback={null}>
            <PartyChatOverlay
              partyId={effectivePartyId}
              currentUser={partyUser}
              currentSong={currentSong}
              isHost={isPartyHost}
              partyMemberCount={memberIds.size}
              syncStatus={partySyncStatus}
              onVoteSkipReached={() => handleNext()}
              onManualResync={handleManualPartyResync}
              onPartyEvent={(ev) => {
                if (ev.event !== 'kicked' || !ev.userId) return;
                if (discordUser && (ev.userId === discordUser.id || ev.senderId === discordUser.id)) return;
                recentlyKickedIdsRef.current.add(ev.userId);
                window.setTimeout(() => recentlyKickedIdsRef.current.delete(ev.userId!), 15000);
                const rawLang = localStorage.getItem('donpollo_language');
                const safeLang: Language = (rawLang === 'id' || rawLang === 'en' || rawLang === 'ja' || rawLang === 'ko') ? rawLang : 'id';
                const ti = createTranslator(safeLang);
                const peerName = ev.name || 'Friend';
                const peerAvatar = ev.avatar || getDefaultDiscordAvatar(ev.userId, peerName);
                const kickedTitle = ti('diPartyPeerKickedTitle', { name: peerName });
                const kickedSub = ti('diPartyPeerKickedSub');
                showToast(`${kickedTitle} ${kickedSub}`, 'error');
                pushIslandAlertRef.current('', kickedTitle, kickedSub, peerAvatar, 5500);
              }}
              isLiked={isLiked}
              onToggleLike={toggleLike}
              onAddToPlaylist={setAddToPlaylistSong}
              t={t}
            />
          </React.Suspense>
        );
      })()}

      <WhatsNewModal
        isOpen={showWhatsNewModal}
        onClose={closeWhatsNewModal}
        onStartTour={() => {
          // Always show Settings → DonPollo Island toggle first so user knows where to turn it ON/OFF
          if (activePage !== 'settings') navigate('settings');
          setFeatureTourMode('update');
          setFeatureTourStep(0);
          setShowFeatureTour(true);
        }}
        language={language}
        t={t}
      />

      <FeatureTourCard
        isOpen={showFeatureTour}
        mode={featureTourMode}
        stepIndex={featureTourStep}
        onStepChange={setFeatureTourStep}
        onClose={closeFeatureTour}
        onNavigate={(page) => {
          if (activePage !== page) navigate(page as Page);
        }}
        onAfterStep={(stepId) => {
          // Right after showing where to enable/disable DonPollo Island, jump into the live in-island tour if enabled
          if (featureTourMode === 'update' && stepId === 'dynamic-island-setting' && settingsRef.current?.dynamicIslandEnabled) {
            setIslandTourNonce((n) => n + 1);
            return true;
          }
          return false;
        }}
        language={language}
        t={t}
      />
    </div>
  );
}

export default App;
