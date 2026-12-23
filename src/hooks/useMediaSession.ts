import { useEffect, useRef } from 'react';
import { getHighResImage, getCleanThumbnail } from '../utils/mediaHelpers';

interface UseMediaSessionParams {
  currentSong: any;
  isPlaying: boolean;
  progress: number;
  duration: number;
  podcastSpeed: number;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  setProgress: (val: number) => void;
  togglePlayRef: React.RefObject<() => void>;
  playRef?: React.RefObject<() => void>;
  pauseRef?: React.RefObject<() => void>;
  handlePrevRef: React.RefObject<() => void>;
  handleNextRef: React.RefObject<() => void>;
  isGuestRef?: React.RefObject<boolean>;
  onHostSeekRef?: React.RefObject<(() => void) | null>;
}

export function useMediaSession({
  currentSong,
  isPlaying,
  progress,
  duration,
  podcastSpeed,
  audioRef,
  setProgress,
  togglePlayRef,
  playRef,
  pauseRef,
  handlePrevRef,
  handleNextRef,
  isGuestRef,
  onHostSeekRef,
}: UseMediaSessionParams) {
  const lastPositionSyncRef = useRef<{ at: number; pos: number; dur: number; playing: boolean }>({
    at: 0,
    pos: -1,
    dur: 0,
    playing: false,
  });

  // Update MediaMetadata only when track metadata changes
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;

    if (!currentSong) {
      ms.metadata = null;
      ms.playbackState = 'none';
      return;
    }

    const artworkUrl = getHighResImage(currentSong.cover) || getCleanThumbnail(currentSong.thumbnail);
    try {
      ms.metadata = new MediaMetadata({
        title: currentSong.title || 'DonPollo Music',
        artist: currentSong.artist || 'Unknown Artist',
        album: currentSong.album || (currentSong.isPodcast ? 'Podcast' : 'DonPollo Music'),
        artwork: artworkUrl ? [
          { src: artworkUrl, sizes: '512x512', type: 'image/jpeg' },
          { src: artworkUrl, sizes: '256x256', type: 'image/jpeg' }
        ] : []
      });
    } catch {}
  }, [currentSong?.id, currentSong?.title, currentSong?.artist, currentSong?.album, currentSong?.cover, currentSong?.thumbnail, currentSong?.isPodcast]);

  // Update playbackState separately when play/pause changes
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    ms.playbackState = !currentSong ? 'none' : isPlaying ? 'playing' : 'paused';
  }, [Boolean(currentSong), isPlaying]);

  // Throttle setPositionState to ~1s during normal playback (immediate on seek or duration/playState change)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentSong) return;
    const ms = navigator.mediaSession;
    if (typeof ms.setPositionState !== 'function' || duration <= 0 || !Number.isFinite(duration)) return;

    const clampedPos = Math.min(Math.max(0, progress), duration);
    const now = performance.now();
    const prev = lastPositionSyncRef.current;
    const expectedPos = prev.playing ? prev.pos + (now - prev.at) / 1000 : prev.pos;
    const jumped = Math.abs(clampedPos - expectedPos) > 1.2 || prev.dur !== duration || prev.playing !== isPlaying;

    if (!jumped && now - prev.at < 1000) return;

    lastPositionSyncRef.current = { at: now, pos: clampedPos, dur: duration, playing: isPlaying };
    try {
      ms.setPositionState({
        duration,
        playbackRate: currentSong.isPodcast ? podcastSpeed : 1,
        position: clampedPos
      });
    } catch {}
  }, [currentSong?.id, currentSong?.isPodcast, isPlaying, progress, duration, podcastSpeed]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const safeSetHandler = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try { ms.setActionHandler(action, handler); } catch {}
    };

    safeSetHandler('play', () => {
      if (isGuestRef?.current) return;
      if (playRef?.current) {
        playRef.current();
      } else if (audioRef.current?.paused) {
        togglePlayRef.current?.();
      }
    });
    safeSetHandler('pause', () => {
      if (isGuestRef?.current) return;
      if (pauseRef?.current) {
        pauseRef.current();
      } else if (audioRef.current && !audioRef.current.paused) {
        togglePlayRef.current?.();
      }
    });
    safeSetHandler('previoustrack', () => handlePrevRef.current?.());
    safeSetHandler('nexttrack', () => handleNextRef.current?.());
    safeSetHandler('seekto', (details) => {
      if (isGuestRef?.current) return;
      const audio = audioRef.current;
      if (audio && typeof details.seekTime === 'number' && Number.isFinite(details.seekTime)) {
        const maxDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : details.seekTime;
        const clamped = Math.max(0, Math.min(details.seekTime, maxDur));
        audio.currentTime = clamped;
        setProgress(clamped);
        onHostSeekRef?.current?.();
      }
    });
    safeSetHandler('seekbackward', (details) => {
      if (isGuestRef?.current) return;
      const audio = audioRef.current;
      if (audio) {
        const offset = typeof details.seekOffset === 'number' && Number.isFinite(details.seekOffset) ? details.seekOffset : 15;
        const nextT = Math.max(0, audio.currentTime - offset);
        audio.currentTime = nextT;
        setProgress(nextT);
        onHostSeekRef?.current?.();
      }
    });
    safeSetHandler('seekforward', (details) => {
      if (isGuestRef?.current) return;
      const audio = audioRef.current;
      if (audio) {
        const offset = typeof details.seekOffset === 'number' && Number.isFinite(details.seekOffset) ? details.seekOffset : 30;
        const maxDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : audio.currentTime + offset;
        const nextT = Math.min(maxDur, audio.currentTime + offset);
        audio.currentTime = nextT;
        setProgress(nextT);
        onHostSeekRef?.current?.();
      }
    });

    return () => {
      const actions: MediaSessionAction[] = ['play', 'pause', 'previoustrack', 'nexttrack', 'seekto', 'seekbackward', 'seekforward'];
      actions.forEach((a) => safeSetHandler(a, null));
    };
  }, [audioRef, setProgress, togglePlayRef, playRef, pauseRef, handlePrevRef, handleNextRef, isGuestRef, onHostSeekRef]);
}
