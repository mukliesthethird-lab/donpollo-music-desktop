import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Pause, Volume2, VolumeX, Download, Copy, Check, Loader2, ImageDown } from 'lucide-react';
import { getCleanThumbnail, getHighResImage, type DiscordUser } from '../utils/mediaHelpers';
import {
  getMoodDotColor,
  renderWrappedShareCardPng,
  renderWrappedSlideCardPng,
  extractAccentFromImage,
  type WrappedSlideCardInput,
} from '../utils/wrappedCardExporter';

interface WrappedStoryModalProps {
  isOpen: boolean;
  wrappedData: any;
  wrappedStoryIndex: number;
  setWrappedStoryIndex: React.Dispatch<React.SetStateAction<number>>;
  onClose: () => void;
  discordUser: DiscordUser | null;
  getDiscordAvatar?: (user: DiscordUser | null) => string | null;
  getDefaultDiscordAvatar?: (id?: string, name?: string) => string;
  handleAvatarError?: (e: any, userId?: string | null, username?: string) => void;
  pauseMainPlayer?: () => void;
  isMuted?: boolean;
  apiBaseUrl: string;
  showToast?: (msg: string, type?: any) => void;
  t: (key: any) => string;
  startPlayingFromList: (list: any[], startIndex: number) => void;
}

type SlideId =
  | 'cover'
  | 'intro'
  | 'uniqueSongs'
  | 'uniqueArtists'
  | 'time'
  | 'quizClock'
  | 'clock'
  | 'receipt'
  | 'streak'
  | 'quizSong'
  | 'topSong'
  | 'topSongs'
  | 'quiz'
  | 'topArtist'
  | 'topArtists'
  | 'status'
  | 'final';

const SLIDE_DURATION: Partial<Record<SlideId, number>> = {
  cover: 5500,
  intro: 6500,
  uniqueSongs: 5500,
  uniqueArtists: 5500,
  time: 7000,
  clock: 7500,
  receipt: 9000,
  streak: 7500,
  topSong: 7500,
  topSongs: 9000,
  topArtist: 8000,
  topArtists: 8500,
  status: 8000,
};

type SoundStatus = 'loyal' | 'triangle' | 'repeat' | 'explorer' | 'balanced';
type Tier = 'bronze' | 'silver' | 'gold' | 'platinum';

const TIER_COLORS: Record<Tier, string> = {
  bronze: '#B0814F',
  silver: '#AEB4BC',
  gold: '#D9A441',
  platinum: '#9FC9D6',
};

function resolvePreviewAudioSrc(song: any, apiBaseUrl: string): string | null {
  if (!song) return null;
  if (typeof song.audioUrl === 'string' && song.audioUrl.trim()) {
    return song.audioUrl.trim();
  }
  const candidate = song.youtubeId || song.id;
  if (!candidate || candidate === 'null' || candidate === 'undefined') return null;
  const raw = String(candidate).trim();
  const ytId = raw.startsWith('yt_') ? raw.slice(3) : raw;
  if (/^[a-zA-Z0-9_-]{11}$/.test(ytId)) {
    return `${apiBaseUrl}/api/stream?id=${encodeURIComponent(ytId)}&quality=auto`;
  }
  return null;
}

function songCover(song: any): string {
  if (!song) return '';
  return getCleanThumbnail(song.thumbnail) || getHighResImage(song.cover) || song.cover || '';
}

function splitTemplateAtZero(template: string): [string, string] {
  const idx = template.indexOf('{0}');
  if (idx === -1) return [template, ''];
  return [template.slice(0, idx).trim(), template.slice(idx + 3).trim()];
}

function sentenceCase(text: string): string {
  const s = String(text || '').trim();
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function fmt(template: string, ...values: (string | number)[]): string {
  return values.reduce<string>((acc, v, i) => acc.split(`{${i}}`).join(String(v)), template);
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Animated number that eases from 0 to its value when mounted. */
const CountUp: React.FC<{ value: number; duration?: number; className?: string }> = ({ value, duration = 1100, className }) => {
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    if (prefersReducedMotion() || !value) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={className}>{display.toLocaleString()}</span>;
};

/** Circular rubber-stamp ornament. */
const LinerStamp: React.FC<{ text: string; center: string; className?: string }> = ({ text, center, className }) => {
  const id = useMemo(() => `stamp-${Math.random().toString(36).slice(2, 8)}`, []);
  const unit = `${text.toUpperCase()} · ${center} · `;
  const ring = unit.length <= 24 ? `${unit}${unit}` : unit;
  return (
    <svg className={`liner-stamp ${className || ''}`} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id={id} d="M60,60 m-47.5,0 a47.5,47.5 0 1,1 95,0 a47.5,47.5 0 1,1 -95,0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="none" strokeWidth="2" />
      <circle cx="60" cy="60" r="38" fill="none" strokeWidth="1" />
      <text className="liner-stamp-ring" dominantBaseline="central">
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{ring}</textPath>
      </text>
      <text x="60" y="60" textAnchor="middle" dominantBaseline="central" className="liner-stamp-center">{center}</text>
    </svg>
  );
};

export const WrappedStoryModal: React.FC<WrappedStoryModalProps> = ({
  isOpen,
  wrappedData,
  wrappedStoryIndex,
  setWrappedStoryIndex,
  onClose,
  discordUser,
  getDiscordAvatar,
  getDefaultDiscordAvatar,
  handleAvatarError,
  pauseMainPlayer,
  isMuted: appMuted = false,
  apiBaseUrl,
  showToast,
  t,
  startPlayingFromList,
}) => {
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const [previewMuted, setPreviewMuted] = useState(appMuted);
  const [exportStatus, setExportStatus] = useState<'idle' | 'saving' | 'copying' | 'saved' | 'copied'>('idle');
  const [slideExporting, setSlideExporting] = useState(false);
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string | null>(null);
  const [accent, setAccent] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [manualPreviewSong, setManualPreviewSong] = useState<any>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const prevIndexRef = useRef(wrappedStoryIndex);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const locale = t('wrappedLocale') || 'en-US';
  const yearLabel = String(wrappedData?.year || new Date().getFullYear());
  const topSongEntry = wrappedData?.topSongs?.[0];
  const topSong = topSongEntry?.song;
  const topArtist = wrappedData?.topArtists?.[0];

  const displayName = discordUser?.global_name || discordUser?.username || 'User';
  const avatarSrc = getDiscordAvatar?.(discordUser)
    || (discordUser?.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.${String(discordUser.avatar).startsWith('a_') ? 'gif' : 'png'}`
      : (getDefaultDiscordAvatar?.(discordUser?.id, displayName)
        || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`));

  const getMoodLabel = (mood?: string | null) => {
    if (!mood) return t('storyNoMood');
    const key = `mood${mood.charAt(0).toUpperCase() + mood.slice(1)}` as any;
    return String(t(key) || mood).replace(/☀️ |🌧️ |☕ |⚡ /g, '');
  };

  const formatDate = useCallback((input: number | string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => {
    if (input === null || input === undefined) return '';
    let d: Date;
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
      const [y, m, day] = input.split('-').map(Number);
      d = new Date(y, m - 1, day);
    } else {
      d = new Date(input);
    }
    if (Number.isNaN(d.getTime())) return '';
    try { return d.toLocaleDateString(locale, opts); } catch { return d.toDateString(); }
  }, [locale]);

  const monthName = useCallback((month: number | null | undefined, style: 'long' | 'short' = 'long') => {
    if (month === null || month === undefined) return '—';
    try { return new Date(2000, month, 1).toLocaleDateString(locale, { month: style }); } catch { return String(month + 1); }
  }, [locale]);

  // ---------- Derived insights ----------
  const topSongsList = (wrappedData?.topSongs || []).slice(0, 5);
  const topArtistsList = (wrappedData?.topArtists || []).slice(0, 5);
  const maxSongCount = Math.max(1, topSongsList[0]?.count || 1);
  const maxArtistCount = Math.max(1, topArtistsList[0]?.count || 1);
  const plays = Math.max(0, wrappedData?.historyCount || 0);

  const artistFeaturedTracks = topArtist?.artist
    ? (wrappedData?.topSongs || [])
        .filter((s: any) => String(s.song?.artist || '').toLowerCase().includes(topArtist.artist.toLowerCase()))
        .slice(0, 3)
    : [];

  const hourCounts: number[] = Array.isArray(wrappedData?.hourCounts) ? wrappedData.hourCounts : [];
  const hourTotal = hourCounts.reduce((a, b) => a + (b || 0), 0);
  const maxHour = Math.max(1, ...hourCounts);
  const peakHour: number | null = typeof wrappedData?.peakHour === 'number' ? wrappedData.peakHour : null;
  const weekdayCounts: number[] = Array.isArray(wrappedData?.weekdayCounts) ? wrappedData.weekdayCounts : [];
  const maxWeekday = Math.max(1, ...weekdayCounts);

  type PersonaKey = 'morning' | 'day' | 'evening' | 'night';
  const personaKey: PersonaKey | null = useMemo(() => {
    if (peakHour === null) return null;
    if (peakHour >= 5 && peakHour < 11) return 'morning';
    if (peakHour >= 11 && peakHour < 17) return 'day';
    if (peakHour >= 17 && peakHour < 22) return 'evening';
    return 'night';
  }, [peakHour]);

  const persona = useMemo(() => {
    if (!personaKey) return null;
    return {
      morning: t('wrappedPersonaMorning'),
      day: t('wrappedPersonaDay'),
      evening: t('wrappedPersonaEvening'),
      night: t('wrappedPersonaNight'),
    }[personaKey];
  }, [personaKey, t]);

  const monthly: any[] = Array.isArray(wrappedData?.monthly) ? wrappedData.monthly : [];
  const monthlyActive = monthly.filter(m => (m?.plays || 0) > 0);
  const maxMonthPlays = Math.max(1, ...monthly.map(m => m?.plays || 0));
  const peakMonth: number | null = typeof wrappedData?.peakMonth === 'number' ? wrappedData.peakMonth : null;
  const peakMonthEntry = peakMonth !== null ? monthly[peakMonth] : null;

  const streak = wrappedData?.longestStreak || { days: 0 };
  const obsession = wrappedData?.obsessionDay || null;
  const introTrack = wrappedData?.introTrack || null;
  const artistDetails = wrappedData?.topArtistDetails || null;

  const tier: Tier = useMemo(() => {
    const mins = (topArtist?.listenSeconds || 0) / 60;
    if (mins >= 1000) return 'platinum';
    if (mins >= 300) return 'gold';
    if (mins >= 60) return 'silver';
    return 'bronze';
  }, [topArtist?.listenSeconds]);
  const tierLabel = t(`wrappedTier${tier.charAt(0).toUpperCase() + tier.slice(1)}` as any);

  const soundStatus: SoundStatus = useMemo(() => {
    if (plays <= 0) return 'balanced';
    const a1 = (wrappedData?.topArtists?.[0]?.count || 0) / plays;
    const a2 = (wrappedData?.topArtists?.[1]?.count || 0) / plays;
    const s1 = (wrappedData?.topSongs?.[0]?.count || 0) / plays;
    const uniqueSongRatio = (wrappedData?.uniqueSongsCount || 0) / plays;
    const uniqueArtistRatio = (wrappedData?.uniqueArtistsCount || 0) / plays;
    if (a1 >= 0.35) return 'loyal';
    if (a1 >= 0.18 && a2 >= 0.15 && a1 - a2 < 0.1) return 'triangle';
    if (s1 >= 0.15 || uniqueSongRatio < 0.3) return 'repeat';
    if (uniqueArtistRatio >= 0.45) return 'explorer';
    return 'balanced';
  }, [plays, wrappedData]);

  const statusLabel = {
    loyal: t('wrappedStatusLoyal'),
    triangle: t('wrappedStatusTriangle'),
    repeat: t('wrappedStatusRepeat'),
    explorer: t('wrappedStatusExplorer'),
    balanced: t('wrappedStatusBalanced'),
  }[soundStatus];

  const statusDesc = (() => {
    const a1 = wrappedData?.topArtists?.[0];
    const a2 = wrappedData?.topArtists?.[1];
    switch (soundStatus) {
      case 'loyal': return fmt(t('wrappedStatusLoyalDesc'), a1?.artist || '', Math.round(((a1?.count || 0) / Math.max(1, plays)) * 100));
      case 'triangle': return fmt(t('wrappedStatusTriangleDesc'), a1?.artist || '', a2?.artist || '');
      case 'repeat': return fmt(t('wrappedStatusRepeatDesc'), topSong?.title || '');
      case 'explorer': return fmt(t('wrappedStatusExplorerDesc'), (wrappedData?.uniqueArtistsCount || 0).toLocaleString());
      default: return t('wrappedStatusBalancedDesc');
    }
  })();

  // Quiz options (artist): #1 artist + 2 decoys, rotated deterministically
  const quizOptions = useMemo(() => {
    const all = (wrappedData?.topArtists || []).slice(0, 6).map((a: any) => a.artist).filter(Boolean);
    if (all.length < 3) return [];
    const decoys = [all[2], all[all.length > 4 ? 4 : 1]].filter((v, i, arr) => v && v !== all[0] && arr.indexOf(v) === i);
    while (decoys.length < 2) {
      const next = all.find((a: string) => a !== all[0] && !decoys.includes(a));
      if (!next) break;
      decoys.push(next);
    }
    const opts = [all[0], ...decoys.slice(0, 2)];
    const seed = (Number(yearLabel) + String(all[0]).length) % 3;
    return [...opts.slice(seed), ...opts.slice(0, seed)];
  }, [wrappedData?.topArtists, yearLabel]);

  // Quiz options (song): #1 song + 2 decoys from topSongs
  const quizSongOptions = useMemo(() => {
    const all = (wrappedData?.topSongs || []).slice(0, 5).map((s: any) => s?.song).filter((s: any) => s?.title);
    if (all.length < 3) return [];
    const first = all[0];
    const decoys = [all[1], all[all.length > 3 ? 3 : 2]].filter(Boolean);
    const opts = [first, ...decoys.slice(0, 2)];
    const seed = (Number(yearLabel) + String(first.title).length + 1) % 3;
    return [...opts.slice(seed), ...opts.slice(0, seed)];
  }, [wrappedData?.topSongs, yearLabel]);

  // Quiz options (listening time-of-day)
  const quizClockOptions = useMemo(() => ([
    { key: 'morning' as PersonaKey, label: t('wrappedTimeMorning'), sub: t('wrappedPersonaMorning') },
    { key: 'day' as PersonaKey, label: t('wrappedTimeDay'), sub: t('wrappedPersonaDay') },
    { key: 'evening' as PersonaKey, label: t('wrappedTimeEvening'), sub: t('wrappedPersonaEvening') },
    { key: 'night' as PersonaKey, label: t('wrappedTimeNight'), sub: t('wrappedPersonaNight') },
  ]), [t]);

  // ---------- Slide sequence (skips slides without data) ----------
  const slides: SlideId[] = useMemo(() => {
    if (!wrappedData) return ['cover'];
    const list: SlideId[] = ['cover'];
    if (introTrack?.song) list.push('intro');
    list.push('uniqueSongs', 'uniqueArtists', 'time');
    if (hourTotal >= 5 && personaKey) {
      list.push('quizClock', 'clock');
    } else if (hourTotal >= 5) {
      list.push('clock');
    }
    if (monthlyActive.length > 0) list.push('receipt');
    if ((streak?.days || 0) >= 2 || obsession) list.push('streak');
    if (quizSongOptions.length >= 3) list.push('quizSong');
    list.push('topSong');
    if (topSongsList.length > 0) list.push('topSongs');
    if (quizOptions.length >= 3) list.push('quiz');
    if (topArtist) list.push('topArtist');
    if (topArtistsList.length > 0) list.push('topArtists');
    if (plays >= 5) list.push('status');
    list.push('final');
    return list;
  }, [wrappedData, introTrack, hourTotal, personaKey, monthlyActive.length, streak?.days, obsession, quizSongOptions.length, topSongsList.length, quizOptions.length, topArtist, topArtistsList.length, plays]);

  const lastIndex = slides.length - 1;
  const safeIndex = Math.min(Math.max(0, wrappedStoryIndex), lastIndex);
  const currentId = slides[safeIndex];
  const direction = safeIndex >= prevIndexRef.current ? 'is-next' : 'is-prev';
  useEffect(() => { prevIndexRef.current = safeIndex; }, [safeIndex]);

  const goNext = useCallback(() => setWrappedStoryIndex(prev => Math.min(lastIndex, prev + 1)), [lastIndex, setWrappedStoryIndex]);
  const goPrev = useCallback(() => setWrappedStoryIndex(prev => Math.max(0, Math.min(prev, lastIndex) - 1)), [lastIndex, setWrappedStoryIndex]);

  const sideBStartIndex = slides.indexOf('topSong');
  const isSideB = sideBStartIndex !== -1 ? safeIndex >= sideBStartIndex : safeIndex >= slides.length / 2;

  // Visual cover per slide (drives ambient backdrop + accent tint)
  const featuredImage = useMemo(() => {
    const artistSong = artistFeaturedTracks[0]?.song || topSong;
    switch (currentId) {
      case 'intro': return songCover(introTrack?.song);
      case 'receipt': return songCover(peakMonthEntry?.topSong?.song || topSong);
      case 'streak': return songCover(obsession?.song || topSong);
      case 'topArtist':
      case 'topArtists':
      case 'status':
        return topArtist?.cover ? (getCleanThumbnail(topArtist.cover) || topArtist.cover) : songCover(artistSong);
      case 'quiz':
        return quizAnswers.quiz && topArtist?.cover ? topArtist.cover : songCover(topSong);
      default: return songCover(topSong);
    }
  }, [currentId, introTrack, peakMonthEntry, obsession, topSong, topArtist, artistFeaturedTracks, quizAnswers.quiz]);

  // 2-Act continuous soundtrack:
  // Side A (Opening..Streak) plays #2 top song continuously (builds anticipation without restarting every slide).
  // Side B (#1 Top Track..Final) transitions ONCE to #1 top song on reveal and plays through the finale.
  const secondSong = wrappedData?.topSongs?.[1]?.song;
  const sideATrack = useMemo(() => {
    if (secondSong && resolvePreviewAudioSrc(secondSong, apiBaseUrl)) return secondSong;
    return topSong;
  }, [secondSong, topSong, apiBaseUrl]);

  const activeSoundtrackSong = manualPreviewSong || (isSideB ? topSong : sideATrack);
  const fallbackSrc = resolvePreviewAudioSrc(topSong, apiBaseUrl);
  const desiredSrc = resolvePreviewAudioSrc(activeSoundtrackSong, apiBaseUrl) || fallbackSrc;

  // Clear on-demand slide preview whenever user moves to another slide
  useEffect(() => {
    setManualPreviewSong(null);
  }, [safeIndex]);

  // ---------- Effects ----------
  useEffect(() => {
    if (!isOpen) {
      setCardPreviewUrl(null);
      setAccent(null);
      setManualPreviewSong(null);
      return;
    }
    setIsStoryPaused(false);
    setPreviewMuted(appMuted);
    setQuizAnswers({});
    setManualPreviewSong(null);
    pauseMainPlayer?.();
  }, [isOpen]);

  const summaryLabels = useMemo(() => ({
    topArtists: t('topArtists'),
    topSongs: t('topSongs'),
    minutesListened: t('totalListenTime'),
    minutesShort: t('wrappedMinutesShort'),
    topMood: t('topMood'),
    topMoodValue: getMoodLabel(wrappedData?.topMood),
    topTrackLabel: t('wrappedTopTrackLabel'),
    recapSubtitle: `${t('wrappedRecapSub')} · ${yearLabel}`,
    playedLabel: t('wrappedPlaysWord'),
    uniqueSongsLabel: t('wrappedUniqueSongsShort'),
  }), [t, wrappedData?.topMood, yearLabel]);

  // Pre-render the exact high-res PNG card so the final slide previews identically to the exported image
  useEffect(() => {
    if (!isOpen || !wrappedData) return;
    let cancelled = false;
    renderWrappedShareCardPng({
      wrappedData,
      displayName,
      avatarUrl: avatarSrc,
      topMoodKey: wrappedData.topMood,
      labels: summaryLabels,
    })
      .then((url) => { if (!cancelled) setCardPreviewUrl(url); })
      .catch(() => { });
    return () => { cancelled = true; };
  }, [isOpen, wrappedData, displayName, avatarSrc, summaryLabels]);

  // Accent tint sampled from the featured cover
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    extractAccentFromImage(featuredImage).then(color => {
      if (!cancelled) setAccent(color);
    });
    return () => { cancelled = true; };
  }, [isOpen, featuredImage]);

  // Keyboard navigation (Escape is handled by the parent)
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
      else if (e.key === ' ') { e.preventDefault(); setIsStoryPaused(p => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, goNext, goPrev]);

  useEffect(() => {
    if (previewAudioRef.current) previewAudioRef.current.muted = previewMuted;
  }, [previewMuted]);

  // Continuous chapter soundtrack with smooth crossfade + chorus-zone start
  useEffect(() => {
    const audio = previewAudioRef.current;
    if (!isOpen || !audio) return;
    if (!desiredSrc) {
      audio.pause();
      return;
    }
    if (audio.dataset.src === desiredSrc) return;
    if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);

    let cancelled = false;
    const TARGET = 0.35;

    const startFadeIn = () => {
      if (cancelled) return;
      if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = window.setInterval(() => {
        if (cancelled) return;
        audio.volume = Math.min(TARGET, audio.volume + 0.025);
        if (audio.volume >= TARGET && fadeTimerRef.current) {
          window.clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
        }
      }, 45);
    };

    const loadAndPlay = () => {
      if (cancelled) return;
      audio.src = desiredSrc;
      audio.dataset.src = desiredSrc;
      audio.volume = 0;

      const onMeta = () => {
        if (cancelled) return;
        // Jump into the hook/chorus zone (~25% in, 20–48s) so songs don't sit on quiet intros
        if (Number.isFinite(audio.duration) && audio.duration > 65) {
          try {
            audio.currentTime = Math.min(48, Math.max(20, Math.round(audio.duration * 0.25)));
          } catch { }
        }
      };
      const onPlaying = () => {
        startFadeIn();
      };

      audio.addEventListener('loadedmetadata', onMeta, { once: true });
      audio.addEventListener('playing', onPlaying, { once: true });
      audio.play().catch(() => { });
    };

    if (!audio.dataset.src || audio.paused) {
      loadAndPlay();
    } else {
      fadeTimerRef.current = window.setInterval(() => {
        audio.volume = Math.max(0, audio.volume - 0.045);
        if (audio.volume <= 0.01) {
          if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
          loadAndPlay();
        }
      }, 35);
    }

    return () => {
      cancelled = true;
      if (fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, [isOpen, desiredSrc]);

  useEffect(() => () => {
    if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
  }, []);

  // Auto-advance (variable per slide; all quiz slides wait for an answer)
  const isQuizSlide = currentId === 'quiz' || currentId === 'quizSong' || currentId === 'quizClock';
  const currentQuizAnswer = isQuizSlide ? quizAnswers[currentId] : undefined;
  const slideDuration = isQuizSlide
    ? (currentQuizAnswer ? 2600 : null)
    : (safeIndex >= lastIndex ? null : (SLIDE_DURATION[currentId] || 6000));

  useEffect(() => {
    if (!isOpen || isStoryPaused || slideDuration === null) return;
    const timer = window.setTimeout(goNext, slideDuration);
    return () => window.clearTimeout(timer);
  }, [isOpen, isStoryPaused, safeIndex, slideDuration, goNext]);

  // Trading card tilt (CSS variables, no re-render)
  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--ry', `${px * 14}deg`);
    el.style.setProperty('--rx', `${-py * 14}deg`);
    el.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
  };
  const handleCardLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  };

  if (!isOpen || !wrappedData) return null;

  const [uniqueSongsBefore, uniqueSongsAfter] = splitTemplateAtZero(t('storyUniqueSongs'));
  const [uniqueArtistsBefore, uniqueArtistsAfter] = splitTemplateAtZero(t('storyUniqueArtists'));

  const topSongHours = topSongEntry
    ? (() => {
        const sec = typeof topSongEntry.listenSeconds === 'number' && topSongEntry.listenSeconds > 0
          ? topSongEntry.listenSeconds
          : (topSongEntry.count || 0) * (topSong?.duration || 180);
        return Math.max(0.1, sec / 3600).toFixed(1);
      })()
    : '0';

  const totalMinutes = Math.floor((wrappedData.totalListenSeconds || 0) / 60);
  const totalHoursStr = Math.max(1, Math.round(totalMinutes / 60)).toLocaleString();
  const moodDotColor = getMoodDotColor(wrappedData.topMood);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const catalogSideLabel = `${isSideB ? 'Side B' : 'Side A'} · ${pad2(safeIndex + 1)}/${pad2(slides.length)}`;
  const isPlayingAudio = !previewMuted && !!desiredSrc;
  const tickerItems = (wrappedData.topSongs || []).slice(0, 8).map((s: any) => s.song?.title).filter(Boolean);
  const showTicker = currentId !== 'final' && currentId !== 'receipt' && tickerItems.length > 0;

  // Quiz score summary across all active quizzes
  const totalQuizzes = (slides.includes('quizClock') ? 1 : 0) + (slides.includes('quizSong') ? 1 : 0) + (slides.includes('quiz') ? 1 : 0);
  const answeredQuizzes = Object.keys(quizAnswers).length;
  const correctQuizzes =
    (quizAnswers.quizClock && quizAnswers.quizClock === personaKey ? 1 : 0) +
    (quizAnswers.quizSong && quizAnswers.quizSong === topSong?.title ? 1 : 0) +
    (quizAnswers.quiz && quizAnswers.quiz === topArtist?.artist ? 1 : 0);

  // ---------- Export ----------
  const deliverDataUrl = async (dataUrl: string, mode: 'save' | 'copy', fileName: string) => {
    const api = (window as any).electronAPI;
    if (mode === 'save') {
      if (api?.saveImageDataUrl) {
        const res = await api.saveImageDataUrl(dataUrl, fileName);
        if (res?.saved) {
          showToast?.(t('wrappedSavedToast'), 'success');
          return true;
        }
        if (!res?.canceled) showToast?.(t('wrappedExportFailed'), 'error');
        return false;
      }
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = fileName;
      link.click();
      showToast?.(t('wrappedSavedToast'), 'success');
      return true;
    }
    let copied = false;
    if (api?.copyImageDataUrl) {
      const res = await api.copyImageDataUrl(dataUrl);
      copied = Boolean(res?.copied);
    } else if (navigator.clipboard && 'ClipboardItem' in window) {
      const blob = await (await fetch(dataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      copied = true;
    }
    if (copied) showToast?.(t('wrappedCopiedToast'), 'success');
    else showToast?.(t('wrappedExportFailed'), 'error');
    return copied;
  };

  const handleExportCard = async (mode: 'save' | 'copy') => {
    if (exportStatus === 'saving' || exportStatus === 'copying') return;
    setIsStoryPaused(true);
    setExportStatus(mode === 'save' ? 'saving' : 'copying');
    try {
      const dataUrl = cardPreviewUrl || await renderWrappedShareCardPng({
        wrappedData,
        displayName,
        avatarUrl: avatarSrc,
        topMoodKey: wrappedData.topMood,
        labels: summaryLabels,
      });
      if (!cardPreviewUrl) setCardPreviewUrl(dataUrl);
      const ok = await deliverDataUrl(dataUrl, mode, `donpollo-wrapped-${yearLabel}.png`);
      if (!ok) {
        setExportStatus('idle');
        return;
      }
      setExportStatus(mode === 'save' ? 'saved' : 'copied');
      window.setTimeout(() => setExportStatus('idle'), 2200);
    } catch {
      setExportStatus('idle');
      showToast?.(t('wrappedExportFailed'), 'error');
    }
  };

  const getSlideShareSpec = (): Omit<WrappedSlideCardInput, 'displayName' | 'avatarUrl' | 'year'> | null => {
    const base = { accent, footerRight: `${plays.toLocaleString()} ${t('wrappedPlaysWord').toLowerCase()}` };
    switch (currentId) {
      case 'intro':
        return { ...base, kicker: t('wrappedIntroKicker'), value: introTrack?.song?.title || '', caption: `${introTrack?.song?.artist || ''} · ${fmt(t('wrappedIntroCaption'), formatDate(introTrack?.timestamp))}`, imageUrl: introTrack?.song?.thumbnail || introTrack?.song?.cover };
      case 'uniqueSongs':
        return { ...base, kicker: sentenceCase(t('wrappedUniqueSongsShort')), value: (wrappedData.uniqueSongsCount || 0).toLocaleString(), imageUrl: topSong?.thumbnail || topSong?.cover };
      case 'uniqueArtists':
        return { ...base, kicker: sentenceCase(t('topArtists')), value: (wrappedData.uniqueArtistsCount || 0).toLocaleString(), imageUrl: topArtist?.cover, imageRound: true };
      case 'time':
        return { ...base, kicker: sentenceCase(t('totalListenTime')), value: totalMinutes.toLocaleString(), unit: t('wrappedMinutesShort'), caption: `≈ ${totalHoursStr} ${t('wrappedHoursShort')} · ${getMoodLabel(wrappedData.topMood)}`, stampText: t('wrappedStamp') };
      case 'clock':
      case 'quizClock':
        return { ...base, kicker: t('wrappedClockKicker'), value: persona || '', caption: peakHour !== null ? fmt(t('wrappedClockPeak'), `${pad2(peakHour)}:00`) : undefined };
      case 'receipt':
        return { ...base, kicker: t('wrappedReceiptTitle'), value: monthName(peakMonth), caption: peakMonthEntry ? `${peakMonthEntry.plays}× · ${peakMonthEntry.topSong?.song?.title || ''}` : undefined, imageUrl: peakMonthEntry?.topSong?.song?.thumbnail || peakMonthEntry?.topSong?.song?.cover };
      case 'streak':
        return { ...base, kicker: t('wrappedStreakKicker'), value: String(streak?.days || 0), unit: t('wrappedDaysUnit'), caption: obsession ? `${obsession.song?.title} — ${fmt(t('wrappedObsessionDesc'), obsession.count)}` : undefined, stampText: t('wrappedStamp') };
      case 'topSong':
      case 'quizSong':
        return topSong ? { ...base, kicker: `${t('wrappedTopTrackLabel')} · ${topSongEntry.count}×`, value: topSong.title, caption: topSong.artist, imageUrl: topSong.thumbnail || topSong.cover } : null;
      case 'topArtist':
      case 'quiz':
        return topArtist ? { ...base, kicker: `${t('storyYourTopArtist')} · ${tierLabel}`, value: topArtist.artist, caption: `${fmt(t('storyPlays'), topArtist.count)} · ${Math.round((topArtist.listenSeconds || 0) / 60).toLocaleString()} ${t('wrappedMinutesShort')}`, imageUrl: topArtist.cover, imageRound: true } : null;
      case 'status':
        return { ...base, kicker: t('wrappedStatusKicker'), value: statusLabel, caption: statusDesc, stampText: t('wrappedStamp') };
      default:
        return null;
    }
  };

  const handleExportSlide = async () => {
    if (slideExporting) return;
    const spec = getSlideShareSpec();
    if (!spec) {
      handleExportCard('save');
      return;
    }
    setIsStoryPaused(true);
    setSlideExporting(true);
    try {
      const dataUrl = await renderWrappedSlideCardPng({ ...spec, displayName, avatarUrl: avatarSrc, year: yearLabel });
      await deliverDataUrl(dataUrl, 'save', `donpollo-wrapped-${yearLabel}-${currentId}.png`);
    } catch {
      showToast?.(t('wrappedExportFailed'), 'error');
    } finally {
      setSlideExporting(false);
    }
  };

  const modalStyle = accent ? ({ '--accent-primary': accent, '--wr-accent': accent } as React.CSSProperties) : undefined;

  // ---------- Render ----------
  return (
    <div className="wrapped-story-modal-overlay" onClick={onClose}>
      <audio ref={previewAudioRef} loop muted={previewMuted} style={{ display: 'none' }} />

      <div className="wrapped-story-modal-wrapper">
        <button className="story-close-btn" onClick={(e) => { e.stopPropagation(); onClose(); }} title="Close">
          <X size={18} />
        </button>

        {safeIndex > 0 && (
          <button className="story-nav-btn left" onClick={(e) => { e.stopPropagation(); goPrev(); }}>
            <ChevronLeft size={22} />
          </button>
        )}

        <div className={`wrapped-story-modal slide-${currentId} ${showTicker ? 'has-ticker' : ''}`} style={modalStyle} onClick={(e) => e.stopPropagation()}>
          {/* Ambient layers: blurred featured cover + accent wash + paper grain */}
          {featuredImage && currentId !== 'final' && (
            <div key={featuredImage} className="liner-ambient" style={{ backgroundImage: `url("${featuredImage}")` }} aria-hidden="true" />
          )}
          <div className="liner-accent-wash" aria-hidden="true" />
          <div className="liner-grain" aria-hidden="true" />
          <div className="liner-jacket-spine" aria-hidden="true" />

          {/* Top Progress & Editorial Masthead */}
          <div className="liner-header">
            <div className="story-progress-container">
              {slides.map((id, i) => (
                <div key={id} className="story-progress-bar" onClick={() => setWrappedStoryIndex(i)}>
                  <div
                    key={i === safeIndex ? `active-${safeIndex}-${currentQuizAnswer ? 'a' : 'q'}` : `idle-${i}`}
                    className={`story-progress-fill ${i === safeIndex ? (slideDuration === null ? (i === lastIndex ? 'completed' : '') : 'active') : i < safeIndex ? 'completed' : ''}`}
                    style={i === safeIndex && slideDuration !== null
                      ? { animationDuration: `${slideDuration}ms`, animationPlayState: isStoryPaused ? 'paused' : 'running' }
                      : undefined}
                  />
                </div>
              ))}
            </div>

            <div className="liner-masthead">
              <div className="liner-masthead-left">
                <span className="liner-mono-meta">Edition {yearLabel}</span>
                <span className="liner-mono-sep">·</span>
                <span className="liner-mono-meta">{catalogSideLabel}</span>
              </div>
              <div className="liner-masthead-actions">
                <button className="liner-ctrl-btn" onClick={() => setIsStoryPaused(p => !p)} title={isStoryPaused ? 'Resume' : 'Pause'}>
                  {isStoryPaused ? <Play size={12} fill="currentColor" /> : <Pause size={12} />}
                </button>
                {desiredSrc && (
                  <button
                    className="liner-ctrl-btn"
                    onClick={() => setPreviewMuted(m => !m)}
                    title={`${previewMuted ? 'Unmute' : 'Mute'}${activeSoundtrackSong?.title ? ` · ${activeSoundtrackSong.title}` : ''}`}
                  >
                    {previewMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  </button>
                )}
                {currentId !== 'final' && (
                  <button className="liner-ctrl-btn" onClick={handleExportSlide} title={t('wrappedShareSlide')} disabled={slideExporting}>
                    {slideExporting ? <Loader2 size={12} className="spin" /> : <ImageDown size={13} />}
                  </button>
                )}
                <button
                  className={`liner-ctrl-btn ${exportStatus === 'saved' ? 'is-ok' : ''}`}
                  onClick={() => handleExportCard('save')}
                  title={t('wrappedSaveCard')}
                  disabled={exportStatus === 'saving' || exportStatus === 'copying'}
                >
                  {exportStatus === 'saving' ? <Loader2 size={12} className="spin" /> : exportStatus === 'saved' ? <Check size={12} /> : <Download size={12} />}
                </button>
              </div>
            </div>
          </div>

          <div
            className="story-content"
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('button, .is-clickable, .liner-trading-card')) return;
              setIsStoryPaused(true);
            }}
            onPointerUp={() => setIsStoryPaused(false)}
          >
            {/* Cover: Gatefold Edition Opener */}
            {currentId === 'cover' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="cover" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <LinerStamp text={t('wrappedStamp')} center={yearLabel} className="is-cover" />
                <div className="liner-cover-profile">
                  <img src={avatarSrc} alt={displayName} className="story-avatar" onError={(e) => handleAvatarError?.(e, discordUser?.id, displayName)} />
                  <div className="liner-cover-identity">
                    <div className="story-username">{displayName}</div>
                    <div className="liner-cover-sub">{t('wrappedRecapSub')} · {yearLabel}</div>
                  </div>
                </div>
                <div className="liner-rule" style={{ margin: '24px 0' }} />
                <h1 className="liner-display-title">{t('storyWelcome')}</h1>
                {topSongsList.length > 0 && (
                  <div className="liner-contact-strip" style={{ marginTop: '28px' }}>
                    {topSongsList.slice(0, 4).map((item: any, idx: number) => (
                      <div key={idx} className="liner-contact-item liner-polaroid" style={{ animationDelay: `${120 + idx * 70}ms`, ['--tilt' as any]: `${[-3, 2, -1.5, 3][idx]}deg` }}>
                        <img src={songCover(item.song)} alt={item.song.title} className="liner-contact-cover" />
                        <span className="liner-contact-idx">0{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="liner-mono-caption" style={{ marginTop: '24px' }}>
                  DonPollo Music · {plays.toLocaleString()} {t('wrappedPlaysWord').toLowerCase()} · ≈ {totalHoursStr} {t('wrappedHoursShort')}
                </div>
              </div>
            )}

            {/* Intro Track */}
            {currentId === 'intro' && introTrack?.song && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="intro" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-accent-line" />
                <p className="liner-kicker">{t('wrappedIntroKicker')}</p>
                <div className="liner-intro-split">
                  <div className="liner-taped-photo">
                    <span className="liner-tape" aria-hidden="true" />
                    <img src={songCover(introTrack.song)} alt={introTrack.song.title} />
                  </div>
                  <div className="liner-vinyl-meta">
                    <div className="liner-mono-caption">Track 00 — Day One</div>
                    <h2 className="liner-track-title" style={{ marginTop: 10 }}>{introTrack.song.title}</h2>
                    <div className="liner-track-artist">{introTrack.song.artist}</div>
                    <div className="liner-rule" style={{ maxWidth: '140px', margin: '18px 0 12px' }} />
                    <div className="liner-intro-footer">
                      <div className="liner-date-chip">{fmt(t('wrappedIntroCaption'), formatDate(introTrack.timestamp, { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
                      {resolvePreviewAudioSrc(introTrack.song, apiBaseUrl) && (
                        <button
                          className={`liner-preview-pill ${manualPreviewSong === introTrack.song ? 'is-active' : ''}`}
                          onClick={() => {
                            if (manualPreviewSong === introTrack.song) {
                              setManualPreviewSong(null);
                            } else {
                              setPreviewMuted(false);
                              setManualPreviewSong(introTrack.song);
                            }
                          }}
                          title={introTrack.song.title}
                        >
                          {manualPreviewSong === introTrack.song ? <Pause size={11} /> : <Play size={11} fill="currentColor" />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Unique Tracks */}
            {currentId === 'uniqueSongs' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="uniqueSongs" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-accent-line" />
                {uniqueSongsBefore && <p className="liner-kicker">{uniqueSongsBefore}</p>}
                <div className="liner-giant-stat"><CountUp value={wrappedData.uniqueSongsCount || 0} /></div>
                {uniqueSongsAfter && <p className="liner-stat-desc">{uniqueSongsAfter}</p>}
                {topSongsList.length > 0 && (
                  <>
                    <div className="liner-rule" style={{ margin: '26px 0 20px' }} />
                    <div className="liner-crate-row">
                      {topSongsList.map((item: any, idx: number) => (
                        <div key={idx} className="liner-crate-item">
                          <img src={songCover(item.song)} alt={item.song.title} className="liner-crate-thumb" />
                          <div className="liner-crate-label">{item.song.title}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Unique Artists */}
            {currentId === 'uniqueArtists' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="uniqueArtists" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-accent-line" />
                {uniqueArtistsBefore && <p className="liner-kicker">{uniqueArtistsBefore}</p>}
                <div className="liner-giant-stat"><CountUp value={wrappedData.uniqueArtistsCount || 0} /></div>
                {uniqueArtistsAfter && <p className="liner-stat-desc">{uniqueArtistsAfter}</p>}
                {topArtistsList.length > 0 && (
                  <>
                    <div className="liner-rule" style={{ margin: '26px 0 20px' }} />
                    <div className="liner-crate-row">
                      {topArtistsList.map((item: any, idx: number) => (
                        <div key={idx} className="liner-crate-item">
                          {item.cover ? (
                            <img src={getCleanThumbnail(item.cover) || getHighResImage(item.cover)} alt={item.artist} className="liner-crate-thumb is-round" />
                          ) : (
                            <div className="liner-crate-thumb is-round is-empty">{item.artist?.[0] || '♪'}</div>
                          )}
                          <div className="liner-crate-label">{item.artist}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Time Listened + Mood */}
            {currentId === 'time' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="time" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-kicker">{sentenceCase(t('totalListenTime'))}</div>
                <div className="liner-time-row">
                  <CountUp value={totalMinutes} className="liner-giant-stat" duration={1400} />
                  <span className="liner-unit-inline">{t('wrappedMinutesShort')}</span>
                </div>
                <div className="liner-mono-caption" style={{ marginTop: '8px' }}>
                  ≈ {totalHoursStr} {t('wrappedHoursShort')}
                  {typeof wrappedData.completionRate === 'number' ? ` · ${fmt(t('wrappedCompletion'), wrappedData.completionRate)}` : ''}
                </div>
                <div className="liner-rule" style={{ margin: '26px 0' }} />
                <div className="liner-kicker">{sentenceCase(t('storyYourVibe'))}</div>
                <div className="liner-mood-row">
                  <span className="liner-mood-dot" style={{ background: moodDotColor }} />
                  <span className="liner-mood-value">{getMoodLabel(wrappedData.topMood)}</span>
                </div>
                {(() => {
                  const mc = wrappedData?.moodCount as Record<string, number> | undefined;
                  const total = mc ? Object.values(mc).reduce((a, v) => a + (v || 0), 0) : 0;
                  if (!mc || total <= 0) return null;
                  const entries = Object.entries(mc).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1])
                    .map(([mood, count]) => ({ mood, pct: Math.round((count / total) * 100), color: getMoodDotColor(mood) }));
                  return (
                    <div className="liner-mood-chart" style={{ marginTop: '20px' }}>
                      <div className="liner-mood-bar">
                        {entries.map((m) => <div key={m.mood} className="liner-mood-seg" style={{ width: `${Math.max(4, m.pct)}%`, background: m.color }} />)}
                      </div>
                      <div className="liner-mood-legend">
                        {entries.map((m) => (
                          <span key={m.mood} className="liner-mood-legend-item">
                            <span className="liner-mood-dot" style={{ background: m.color, width: '6px', height: '6px' }} />
                            <span>{getMoodLabel(m.mood)}</span>
                            <span className="liner-mono-caption">{m.pct}%</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Quiz 1: Listening time of day */}
            {currentId === 'quizClock' && personaKey && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="quizClock" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-dot-kicker">
                  <span className="liner-mood-dot" style={{ background: 'var(--accent-primary, #5865F2)' }} />
                  <span>{t('wrappedQuizKicker')} · 01/{pad2(totalQuizzes)}</span>
                </div>
                <h2 className="liner-display-title" style={{ maxWidth: 520 }}>{t('wrappedQuizClockQuestion')}</h2>
                <div className="liner-quiz-grid">
                  {quizClockOptions.map((opt, i) => {
                    const ans = quizAnswers.quizClock;
                    const isCorrect = opt.key === personaKey;
                    const state = !ans ? '' : isCorrect ? 'is-correct' : ans === opt.key ? 'is-wrong' : 'is-dim';
                    return (
                      <button
                        key={opt.key}
                        className={`liner-quiz-option is-grid ${state}`}
                        disabled={!!ans}
                        onClick={() => setQuizAnswers(prev => ({ ...prev, quizClock: opt.key }))}
                      >
                        <div className="liner-quiz-grid-top">
                          <span className="liner-quiz-letter">{String.fromCharCode(65 + i)}</span>
                          {ans && isCorrect && <Check size={15} />}
                        </div>
                        <span className="liner-quiz-name">{opt.label}</span>
                        <span className="liner-quiz-sub">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
                {quizAnswers.quizClock && (
                  <div className={`liner-quiz-feedback ${quizAnswers.quizClock === personaKey ? 'is-correct' : 'is-wrong'}`}>
                    {quizAnswers.quizClock === personaKey
                      ? t('wrappedQuizCorrect')
                      : fmt(t('wrappedQuizWrong'), quizClockOptions.find(o => o.key === personaKey)?.label || persona || '')}
                  </div>
                )}
              </div>
            )}

            {/* Listening Clock */}
            {currentId === 'clock' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="clock" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-accent-line" />
                <p className="liner-kicker">{t('wrappedClockKicker')}</p>
                <div className="liner-clock-split">
                  <svg className="liner-clock" viewBox="0 0 240 240" role="img" aria-label={persona || ''}>
                    <circle cx="120" cy="120" r="48" className="liner-clock-face" />
                    {hourCounts.map((c, h) => {
                      const angle = (h / 24) * Math.PI * 2 - Math.PI / 2;
                      const len = 8 + ((c || 0) / maxHour) * 44;
                      const r0 = 54;
                      const x1 = 120 + Math.cos(angle) * r0;
                      const y1 = 120 + Math.sin(angle) * r0;
                      const x2 = 120 + Math.cos(angle) * (r0 + len);
                      const y2 = 120 + Math.sin(angle) * (r0 + len);
                      return (
                        <line
                          key={h}
                          x1={x1} y1={y1} x2={x2} y2={y2}
                          className={`liner-clock-bar ${h === peakHour ? 'is-peak' : ''}`}
                          style={{ animationDelay: `${h * 25}ms` }}
                        />
                      );
                    })}
                    {[0, 6, 12, 18].map(h => {
                      const angle = (h / 24) * Math.PI * 2 - Math.PI / 2;
                      return (
                        <text key={h} x={120 + Math.cos(angle) * 34} y={120 + Math.sin(angle) * 34} textAnchor="middle" dominantBaseline="central" className="liner-clock-label">
                          {pad2(h)}
                        </text>
                      );
                    })}
                  </svg>
                  <div className="liner-vinyl-meta">
                    <h2 className="liner-track-title liner-persona">{persona}</h2>
                    {peakHour !== null && (
                      <div className="liner-track-artist">{fmt(t('wrappedClockPeak'), `${pad2(peakHour)}:00–${pad2((peakHour + 1) % 24)}:00`)}</div>
                    )}
                    {weekdayCounts.length === 7 && (
                      <div className="liner-weekday-row">
                        {weekdayCounts.map((c, i) => {
                          const peak = c === maxWeekday && c > 0;
                          let label = '';
                          try { label = new Date(2023, 0, 1 + i).toLocaleDateString(locale, { weekday: 'short' }); } catch { label = String(i); }
                          return (
                            <div key={i} className="liner-weekday-col">
                              <div className="liner-weekday-track">
                                <div className={`liner-weekday-fill ${peak ? 'is-peak' : ''}`} style={{ height: `${Math.max(6, (c / maxWeekday) * 100)}%`, animationDelay: `${200 + i * 50}ms` }} />
                              </div>
                              <span className="liner-weekday-label">{label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Listening Receipt */}
            {currentId === 'receipt' && (
              <div className={`story-slide liner-enter ${direction}`} key="receipt">
                <div className="liner-receipt">
                  <span className="liner-tape is-receipt" aria-hidden="true" />
                  <div className="liner-receipt-head">
                    <div className="liner-receipt-brand">DONPOLLO MUSIC</div>
                    <div>{t('wrappedReceiptTitle').toUpperCase()} · {yearLabel}</div>
                    <div>{displayName}</div>
                  </div>
                  <div className="liner-receipt-sep" />
                  <div className="liner-receipt-rows">
                    {monthly.map((m: any) => (
                      <div key={m.month} className={`liner-receipt-row ${m.month === peakMonth ? 'is-peak' : ''} ${!m.plays ? 'is-empty' : ''}`}>
                        <span className="liner-receipt-month">{monthName(m.month, 'short')}</span>
                        <span className="liner-receipt-bar"><span style={{ width: `${((m.plays || 0) / maxMonthPlays) * 100}%` }} /></span>
                        <span className="liner-receipt-qty">{m.plays ? `${m.plays}×` : '—'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="liner-receipt-sep" />
                  <div className="liner-receipt-row is-total">
                    <span>{t('wrappedReceiptTotal').toUpperCase()}</span>
                    <span>{plays.toLocaleString()}× · {totalMinutes.toLocaleString()} {t('wrappedMinutesShort')}</span>
                  </div>
                  {peakMonthEntry && (
                    <div className="liner-receipt-note">
                      <div>{fmt(t('wrappedReceiptPeak'), monthName(peakMonth))}</div>
                      {peakMonthEntry.topSong?.song?.title ? <div className="liner-receipt-song">★ {peakMonthEntry.topSong.song.title}</div> : null}
                      {peakMonthEntry.newArtists ? <div>+{peakMonthEntry.newArtists} {t('wrappedNewArtistsShort')}</div> : null}
                    </div>
                  )}
                  <div className="liner-barcode" aria-hidden="true" />
                  <div className="liner-receipt-foot">{t('wrappedReceiptThanks')}</div>
                </div>
              </div>
            )}

            {/* Streak + Obsession Day */}
            {currentId === 'streak' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="streak" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                {(streak?.days || 0) >= 2 && (
                  <>
                    <div className="liner-kicker">{t('wrappedStreakKicker')}</div>
                    <div className="liner-time-row">
                      <CountUp value={streak.days} className="liner-giant-stat" />
                      <span className="liner-unit-inline">{t('wrappedDaysUnit')}</span>
                    </div>
                    <div className="liner-mono-caption" style={{ marginTop: 8 }}>
                      {formatDate(streak.start)} — {formatDate(streak.end)}
                      {wrappedData.activeDays ? ` · ${fmt(t('wrappedActiveDays'), wrappedData.activeDays)}` : ''}
                    </div>
                    <div className="liner-streak-dots" aria-hidden="true">
                      {Array.from({ length: Math.min(streak.days, 42) }).map((_, i) => (
                        <span key={i} style={{ animationDelay: `${i * 18}ms` }} />
                      ))}
                    </div>
                  </>
                )}
                {obsession?.song && (
                  <>
                    {(streak?.days || 0) >= 2 && <div className="liner-rule" style={{ margin: '26px 0 20px' }} />}
                    <div className="liner-kicker">{t('wrappedObsessionKicker')}</div>
                    <div className="liner-obsession">
                      <div className="liner-calendar-tile">
                        <span>{formatDate(obsession.date, { month: 'short' })}</span>
                        <strong>{formatDate(obsession.date, { day: 'numeric' })}</strong>
                      </div>
                      <img src={songCover(obsession.song)} alt={obsession.song.title} className="liner-row-thumb" style={{ width: 56, height: 56 }} />
                      <div className="liner-row-text">
                        <span className="liner-row-name is-first">{obsession.song.title}</span>
                        <span className="liner-row-sub">{obsession.song.artist} · {fmt(t('wrappedObsessionDesc'), obsession.count)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Quiz 2: Guess your #1 song */}
            {currentId === 'quizSong' && topSong && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="quizSong" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-dot-kicker">
                  <span className="liner-mood-dot" style={{ background: 'var(--accent-primary, #5865F2)' }} />
                  <span>{t('wrappedQuizKicker')} · {pad2(slides.includes('quizClock') ? 2 : 1)}/{pad2(totalQuizzes)}</span>
                </div>
                <h2 className="liner-display-title" style={{ maxWidth: 520 }}>{t('wrappedQuizSongQuestion')}</h2>
                <div className="liner-quiz-options">
                  {quizSongOptions.map((song: any, i: number) => {
                    const ans = quizAnswers.quizSong;
                    const isCorrect = song.title === topSong.title;
                    const state = !ans ? '' : isCorrect ? 'is-correct' : ans === song.title ? 'is-wrong' : 'is-dim';
                    const cover = songCover(song);
                    return (
                      <button
                        key={`${song.title}-${i}`}
                        className={`liner-quiz-option ${state}`}
                        disabled={!!ans}
                        onClick={() => setQuizAnswers(prev => ({ ...prev, quizSong: song.title }))}
                      >
                        <span className="liner-quiz-letter">{String.fromCharCode(65 + i)}</span>
                        {cover ? (
                          <img src={cover} alt="" className="liner-quiz-thumb is-square" />
                        ) : (
                          <span className="liner-quiz-thumb is-square is-empty">♪</span>
                        )}
                        <div className="liner-quiz-text">
                          <span className="liner-quiz-name">{song.title}</span>
                          {song.artist && <span className="liner-quiz-sub">{song.artist}</span>}
                        </div>
                        {ans && isCorrect && <Check size={16} />}
                      </button>
                    );
                  })}
                </div>
                {quizAnswers.quizSong && (
                  <div className={`liner-quiz-feedback ${quizAnswers.quizSong === topSong.title ? 'is-correct' : 'is-wrong'}`}>
                    {quizAnswers.quizSong === topSong.title ? t('wrappedQuizCorrect') : fmt(t('wrappedQuizWrong'), topSong.title)}
                  </div>
                )}
              </div>
            )}

            {/* #1 Top Track Vinyl */}
            {currentId === 'topSong' && (
              <div className={`story-slide liner-enter ${direction}`} key="topSong">
                {topSong ? (
                  <div className="liner-vinyl-split">
                    <div className="liner-vinyl-stage">
                      <div className="liner-vinyl-eject">
                        <div className={`liner-vinyl-disc ${isPlayingAudio ? 'is-spinning' : ''}`}>
                          <div className="liner-vinyl-sheen" aria-hidden="true" />
                          <div className="liner-vinyl-label">
                            <div className="liner-vinyl-label-ring" />
                            <div className="liner-vinyl-spindle" />
                          </div>
                        </div>
                      </div>
                      <img src={songCover(topSong)} alt={topSong.title} className="liner-sleeve-art" />
                      <span className="liner-sticker" aria-hidden="true">#1</span>
                    </div>
                    <div className="liner-vinyl-meta">
                      <div className="liner-dot-kicker">
                        <span className="liner-mood-dot" style={{ background: 'var(--accent-primary, #5865F2)' }} />
                        <span>{t('wrappedTopTrackLabel')} · {topSongEntry.count} {t('wrappedPlaysWord').toLowerCase()}</span>
                      </div>
                      <h2 className="liner-track-title">{topSong.title}</h2>
                      <div className="liner-track-artist">{topSong.artist}</div>
                      <div className="liner-rule" style={{ maxWidth: '140px', margin: '18px 0 12px' }} />
                      <div className="liner-mono-caption">Side A — Pressing 01</div>
                      <div className="liner-mono-caption" style={{ marginTop: '6px' }}>
                        {t('storyTopSongStats').replace('{0}', String(topSongEntry.count || 0)).replace('{1}', topSongHours)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="liner-stat-desc">{t('storyTopSongTitle')}</p>
                )}
              </div>
            )}

            {/* Top 5 Songs */}
            {currentId === 'topSongs' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="topSongs" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-section-head">
                  <h2 className="liner-section-title">{t('storySongs')}</h2>
                  <span className="liner-mono-caption">01–05</span>
                </div>
                <div className="liner-list">
                  {topSongsList.map((item: any, idx: number) => {
                    const barPct = Math.max(8, Math.round(((item.count || 0) / maxSongCount) * 100));
                    return (
                      <div
                        key={idx}
                        className="liner-list-row is-clickable"
                        style={{ animationDelay: `${idx * 70}ms` }}
                        onClick={() => {
                          onClose();
                          startPlayingFromList(wrappedData.topSongs.map((s: any) => s.song), idx);
                        }}
                      >
                        <div className="liner-row-main">
                          <span className={`liner-row-idx ${idx === 0 ? 'is-first' : ''}`}>0{idx + 1}</span>
                          <img src={songCover(item.song)} alt={item.song.title} className="liner-row-thumb" />
                          <div className="liner-row-text">
                            <span className={`liner-row-name ${idx === 0 ? 'is-first' : ''}`}>{item.song.title}</span>
                            <span className="liner-row-sub">{item.song.artist}</span>
                          </div>
                          <span className="liner-row-count">{item.count}×</span>
                        </div>
                        <div className="liner-row-bar-track">
                          <div className={`liner-row-bar-fill ${idx === 0 ? 'is-first' : ''}`} style={{ width: `${barPct}%`, animationDelay: `${200 + idx * 70}ms` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                {topSongsList.length > 0 && (
                  <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-start' }}>
                    <button
                      className="liner-btn-primary"
                      onClick={() => {
                        onClose();
                        startPlayingFromList(wrappedData.topSongs.map((item: any) => item.song), 0);
                      }}
                    >
                      <Play size={14} fill="currentColor" />
                      {t('playYourTopSongs')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quiz 3: guess your #1 artist */}
            {currentId === 'quiz' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="quiz" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-dot-kicker">
                  <span className="liner-mood-dot" style={{ background: 'var(--accent-primary, #5865F2)' }} />
                  <span>{t('wrappedQuizKicker')} · {pad2(totalQuizzes)}/{pad2(totalQuizzes)}</span>
                </div>
                <h2 className="liner-display-title" style={{ maxWidth: 520 }}>{t('wrappedQuizQuestion')}</h2>
                <div className="liner-quiz-options">
                  {quizOptions.map((name: string, i: number) => {
                    const ans = quizAnswers.quiz;
                    const artistItem = (wrappedData.topArtists || []).find((a: any) => a.artist === name);
                    const isCorrect = name === topArtist?.artist;
                    const state = !ans ? '' : isCorrect ? 'is-correct' : ans === name ? 'is-wrong' : 'is-dim';
                    return (
                      <button
                        key={name}
                        className={`liner-quiz-option ${state}`}
                        disabled={!!ans}
                        onClick={() => setQuizAnswers(prev => ({ ...prev, quiz: name }))}
                      >
                        <span className="liner-quiz-letter">{String.fromCharCode(65 + i)}</span>
                        {artistItem?.cover ? (
                          <img src={getCleanThumbnail(artistItem.cover) || artistItem.cover} alt="" className="liner-quiz-thumb" />
                        ) : (
                          <span className="liner-quiz-thumb is-empty">{name[0]}</span>
                        )}
                        <span className="liner-quiz-name">{name}</span>
                        {ans && isCorrect && <Check size={16} />}
                      </button>
                    );
                  })}
                </div>
                {quizAnswers.quiz && (
                  <div className={`liner-quiz-feedback ${quizAnswers.quiz === topArtist?.artist ? 'is-correct' : 'is-wrong'}`}>
                    {quizAnswers.quiz === topArtist?.artist ? t('wrappedQuizCorrect') : fmt(t('wrappedQuizWrong'), topArtist?.artist || '')}
                  </div>
                )}
              </div>
            )}

            {/* #1 Artist Trading Card */}
            {currentId === 'topArtist' && (
              <div className={`story-slide liner-enter ${direction}`} key="topArtist" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-artist-split">
                  <div className="liner-card-perspective">
                    <div
                      ref={cardRef}
                      className={`liner-trading-card tier-${tier}`}
                      style={{ ['--tier' as any]: TIER_COLORS[tier] }}
                      onMouseMove={handleCardMove}
                      onMouseLeave={handleCardLeave}
                    >
                      <div className="liner-tc-top">
                        <span className="liner-tc-tier">{tierLabel}</span>
                        <span className="liner-tc-no">No. 001 / {yearLabel}</span>
                      </div>
                      <div className="liner-tc-art">
                        {topArtist?.cover ? (
                          <img src={getCleanThumbnail(topArtist.cover) || getHighResImage(topArtist.cover)} alt={topArtist.artist} />
                        ) : (
                          <div className="liner-tc-art-empty">{topArtist?.artist?.[0] || '♪'}</div>
                        )}
                      </div>
                      <div className="liner-tc-name">{topArtist?.artist || 'Unknown'}</div>
                      <div className="liner-tc-stats">
                        <div><span>{t('wrappedPlaysWord')}</span><strong>{(topArtist?.count || 0).toLocaleString()}</strong></div>
                        <div><span>{t('wrappedMinutesShort')}</span><strong>{Math.round((topArtist?.listenSeconds || 0) / 60).toLocaleString()}</strong></div>
                        {artistDetails && typeof artistDetails.uniqueSongs === 'number' && (
                          <div><span>{t('wrappedCardSongs')}</span><strong>{artistDetails.uniqueSongs}</strong></div>
                        )}
                        {artistDetails && typeof artistDetails.sharePct === 'number' && (
                          <div><span>{t('wrappedCardShare')}</span><strong>{artistDetails.sharePct}%</strong></div>
                        )}
                      </div>
                      <div className="liner-tc-shine" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="liner-vinyl-meta">
                    <div className="liner-dot-kicker">
                      <span className="liner-mood-dot" style={{ background: 'var(--accent-primary, #5865F2)' }} />
                      <span>{t('storyYourTopArtist')}</span>
                    </div>
                    <h2 className="liner-track-title">{topArtist?.artist || 'Unknown'}</h2>
                    <div className="liner-track-artist">
                      {t('storyPlays').replace('{0}', String(topArtist?.count || 0))}
                      {topArtist?.listenSeconds > 0 ? ` · ${Math.round(topArtist.listenSeconds / 60).toLocaleString()} ${t('wrappedMinutesShort')}` : ''}
                    </div>
                    <div className="liner-tc-facts">
                      {artistDetails?.firstPlayed && (
                        <div><span className="liner-mono-caption">{t('wrappedCardFirstPlayed')}</span><span>{formatDate(artistDetails.firstPlayed)}</span></div>
                      )}
                      {typeof artistDetails?.peakMonth === 'number' && (
                        <div><span className="liner-mono-caption">{t('wrappedCardPeakMonth')}</span><span>{monthName(artistDetails.peakMonth)}</span></div>
                      )}
                    </div>
                    {artistFeaturedTracks.length > 0 && (
                      <div className="liner-artist-track-chips" style={{ marginTop: 16, width: '100%' }}>
                        {artistFeaturedTracks.map((tr: any, i: number) => (
                          <div key={i} className="liner-artist-track-chip">
                            <span className="liner-row-idx is-first" style={{ width: 'auto' }}>0{i + 1}</span>
                            <span className="liner-chip-title">{tr.song.title}</span>
                            <span className="liner-row-count">{tr.count}×</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Top 5 Artists */}
            {currentId === 'topArtists' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="topArtists" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <div className="liner-section-head">
                  <h2 className="liner-section-title">{t('storyTopArtistsList')}</h2>
                  <span className="liner-mono-caption">01–05</span>
                </div>
                <div className="liner-list">
                  {topArtistsList.map((item: any, idx: number) => {
                    const barPct = Math.max(8, Math.round(((item.count || 0) / maxArtistCount) * 100));
                    const minsSub = item.listenSeconds > 0
                      ? `${t('storyPlays').replace('{0}', String(item.count))} · ${Math.round(item.listenSeconds / 60).toLocaleString()} ${t('wrappedMinutesShort')}`
                      : t('storyPlays').replace('{0}', String(item.count));
                    return (
                      <div key={idx} className="liner-list-row" style={{ animationDelay: `${idx * 70}ms` }}>
                        <div className="liner-row-main">
                          <span className={`liner-row-idx ${idx === 0 ? 'is-first' : ''}`}>0{idx + 1}</span>
                          {item.cover && <img src={getCleanThumbnail(item.cover) || getHighResImage(item.cover)} alt={item.artist} className="liner-row-thumb is-round" />}
                          <div className="liner-row-text">
                            <span className={`liner-row-name ${idx === 0 ? 'is-first' : ''}`}>{item.artist}</span>
                            <span className="liner-row-sub">{minsSub}</span>
                          </div>
                          <span className="liner-row-count">{item.count}×</span>
                        </div>
                        <div className="liner-row-bar-track">
                          <div className={`liner-row-bar-fill ${idx === 0 ? 'is-first' : ''}`} style={{ width: `${barPct}%`, animationDelay: `${200 + idx * 70}ms` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sound Status */}
            {currentId === 'status' && (
              <div className={`story-slide liner-enter liner-stagger ${direction}`} key="status" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <LinerStamp text={t('wrappedStamp')} center={yearLabel} className="is-status" />
                <div className="liner-status-head">
                  <div className="liner-accent-line" />
                  <p className="liner-kicker">{t('wrappedStatusKicker')}</p>
                  <h1 className="liner-status-label">{statusLabel}</h1>
                </div>
                <p className="liner-stat-desc" style={{ maxWidth: 480 }}>{statusDesc}</p>
                <div className="liner-rule" style={{ margin: '26px 0 18px' }} />
                <div className="liner-badge-row">
                  {persona && <span className="liner-badge"><span className="liner-mood-dot" style={{ background: 'var(--accent-primary)' }} />{persona}</span>}
                  <span className="liner-badge"><span className="liner-mood-dot" style={{ background: moodDotColor }} />{getMoodLabel(wrappedData.topMood)}</span>
                  {topArtist && <span className="liner-badge"><span className="liner-mood-dot" style={{ background: TIER_COLORS[tier] }} />{topArtist.artist} · {tierLabel}</span>}
                  {(streak?.days || 0) >= 2 && <span className="liner-badge">{streak.days} {t('wrappedDaysUnit')}</span>}
                  {answeredQuizzes > 0 && totalQuizzes > 0 && (
                    <span className="liner-badge">
                      <span className="liner-mood-dot" style={{ background: 'var(--accent-primary)' }} />
                      {fmt(t('wrappedQuizScore'), correctQuizzes, totalQuizzes)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Final: Collector PNG Preview + Export */}
            {currentId === 'final' && (
              <div className={`story-slide liner-enter liner-final-stage ${direction}`} key="final">
                <div className="liner-card-frame">
                  {cardPreviewUrl ? (
                    <img src={cardPreviewUrl} alt={`Wrapped ${yearLabel}`} className="liner-card-preview-img" />
                  ) : (
                    <div className="liner-card-skeleton"><Loader2 size={22} className="spin" color="#A19E99" /></div>
                  )}
                </div>
                <div className="liner-final-actions">
                  <button className="liner-btn-primary" onClick={() => handleExportCard('save')} disabled={exportStatus === 'saving' || exportStatus === 'copying'}>
                    {exportStatus === 'saving' ? <Loader2 size={14} className="spin" /> : exportStatus === 'saved' ? <Check size={14} /> : <Download size={14} />}
                    {t('wrappedSaveCard')}
                  </button>
                  <button className="liner-btn-secondary" onClick={() => handleExportCard('copy')} disabled={exportStatus === 'saving' || exportStatus === 'copying'}>
                    {exportStatus === 'copying' ? <Loader2 size={14} className="spin" /> : exportStatus === 'copied' ? <Check size={14} color="#34D399" /> : <Copy size={14} />}
                    {t('wrappedCopyCard')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {showTicker && (
            <div className="liner-ticker" aria-hidden="true">
              <div className="liner-ticker-track" style={{ animationPlayState: isStoryPaused ? 'paused' : 'running' }}>
                {[...tickerItems, ...tickerItems].map((title: string, i: number) => (
                  <span key={i}>{title}<em>/</em></span>
                ))}
              </div>
            </div>
          )}
        </div>

        {safeIndex < lastIndex && (
          <button className="story-nav-btn right" onClick={(e) => { e.stopPropagation(); goNext(); }}>
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </div>
  );
};
