export type PlaylistSortMode =
  | 'default'
  | 'title_asc'
  | 'title_desc'
  | 'artist_asc'
  | 'duration_asc'
  | 'duration_desc'
  | 'offline_first';

export interface IndexedSong {
  song: any;
  originalIndex: number;
}

export interface DuplicateEntry {
  index: number;
  song: any;
  reason: 'exact' | 'similar';
}

export interface DuplicateGroup {
  key: string;
  keepIndex: number;
  keepSong: any;
  duplicates: DuplicateEntry[];
}

function normalizeText(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeArtist(artist: unknown): string {
  const first = String(artist ?? '')
    .split(/\s*(?:,|&|feat\.?|ft\.?)\s*/i)[0]
    ?.trim();
  return normalizeText(first || artist);
}

const NOISE_BRACKET_RE =
  /[\(\[\{「『](?:[^)\]}」』]*\b(?:official|audio|video|music\s*video|m\/v|mv|lyric(?:s)?|full\s*audio|visualizer|hq|hd|4k|topic|color\s*coded|sub\s*indo|eng\s*sub|rom\s*\/\s*han|han\s*\/\s*rom)\b[^)\]}」』]*)[\)\]\}」』]/gi;

const TRAILING_NOISE_RE =
  /\s*(?:[-–—|:]\s*)?(?:\b(?:official\s+(?:music\s+)?(?:video|audio)|lyric\s+video|full\s+audio|m\/v|mv)\b)\s*$/gi;

/**
 * Normalize a track title for duplicate detection without collapsing
 * "Artist - Song Title" YouTube-style names into just the artist name.
 */
function normalizeDuplicateTitle(title: unknown, normalizedArtist: string): string {
  let clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';

  // Strip noise tags inside (), [], {}, 「」, 『』
  let prev = '';
  while (prev !== clean) {
    prev = clean;
    clean = clean.replace(NOISE_BRACKET_RE, ' ');
    clean = clean.replace(TRAILING_NOISE_RE, ' ');
  }

  // Strip featuring clauses
  clean = clean.replace(/\s*\((?:feat\.?|ft\.?|featuring)\s+[^)]*\)/gi, ' ');
  clean = clean.replace(/\s+(?:feat\.?|ft\.?|featuring)\s+.+$/i, ' ');

  // Keep Unicode letters and digits so Korean/Japanese/etc. titles stay distinct
  clean = clean
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // If the title starts with "<artist> <song>", strip the redundant artist prefix
  if (normalizedArtist) {
    const cleanArtistPrefix = normalizedArtist
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleanArtistPrefix && clean.startsWith(`${cleanArtistPrefix} `)) {
      const stripped = clean.slice(cleanArtistPrefix.length).trim();
      if (stripped.length >= 2) {
        clean = stripped;
      }
    }
  }

  return clean;
}

function durationsCompatible(a: unknown, b: unknown): boolean {
  const da = Number(a) || 0;
  const db = Number(b) || 0;
  if (da <= 0 || db <= 0) return true;
  return Math.abs(da - db) <= 15;
}

/**
 * Filter and sort tracks while preserving each item's original index
 * so deletion and queue actions always target the exact source entry.
 */
export function filterAndSortSongs(
  songs: any[],
  options: {
    query: string;
    sortBy: PlaylistSortMode;
    downloadedIds?: Set<string>;
  }
): IndexedSong[] {
  const q = normalizeText(options.query);
  const indexed: IndexedSong[] = [];

  for (let i = 0; i < songs.length; i++) {
    const song = songs[i];
    if (!song) continue;
    if (q) {
      const title = normalizeText(song.title);
      const artist = normalizeText(song.artist);
      const album = normalizeText(song.album);
      if (!title.includes(q) && !artist.includes(q) && !album.includes(q)) {
        continue;
      }
    }
    indexed.push({ song, originalIndex: i });
  }

  if (options.sortBy === 'default') {
    return indexed;
  }

  const downloaded = options.downloadedIds;
  const sorted = [...indexed];

  sorted.sort((a, b) => {
    const sa = a.song;
    const sb = b.song;

    switch (options.sortBy) {
      case 'title_asc':
        return normalizeText(sa.title).localeCompare(normalizeText(sb.title));
      case 'title_desc':
        return normalizeText(sb.title).localeCompare(normalizeText(sa.title));
      case 'artist_asc': {
        const artistCmp = normalizeText(sa.artist).localeCompare(normalizeText(sb.artist));
        return artistCmp !== 0
          ? artistCmp
          : normalizeText(sa.title).localeCompare(normalizeText(sb.title));
      }
      case 'duration_asc':
        return (Number(sa.duration) || 0) - (Number(sb.duration) || 0);
      case 'duration_desc':
        return (Number(sb.duration) || 0) - (Number(sa.duration) || 0);
      case 'offline_first': {
        const aOff = downloaded?.has(String(sa.id || '')) ? 1 : 0;
        const bOff = downloaded?.has(String(sb.id || '')) ? 1 : 0;
        return bOff - aOff || a.originalIndex - b.originalIndex;
      }
      default:
        return a.originalIndex - b.originalIndex;
    }
  });

  return sorted;
}

/**
 * Detect exact (same non-empty ID) and near-duplicate (same normalized base title + primary artist) tracks.
 */
export function findDuplicateSongs(songs: any[]): DuplicateGroup[] {
  const byId = new Map<string, DuplicateGroup>();
  const bySignature = new Map<string, DuplicateGroup>();
  const groups: DuplicateGroup[] = [];

  for (let i = 0; i < songs.length; i++) {
    const song = songs[i];
    if (!song) continue;

    const rawId = String(song.id || '').trim();
    const hasValidId = Boolean(rawId && rawId !== 'null' && rawId !== 'undefined');
    const cleanArtist = normalizeArtist(song.artist);
    const cleanTitle = normalizeDuplicateTitle(song.title, cleanArtist);
    const sig = cleanTitle && cleanArtist ? `${cleanTitle}::${cleanArtist}` : '';

    if (hasValidId && byId.has(rawId)) {
      byId.get(rawId)!.duplicates.push({ index: i, song, reason: 'exact' });
      continue;
    }

    if (sig && bySignature.has(sig)) {
      const existing = bySignature.get(sig)!;
      if (durationsCompatible(existing.keepSong?.duration, song.duration)) {
        existing.duplicates.push({ index: i, song, reason: 'similar' });
        continue;
      }
    }

    const group: DuplicateGroup = {
      key: hasValidId ? `id:${rawId}` : sig ? `sig:${sig}` : `idx:${i}`,
      keepIndex: i,
      keepSong: song,
      duplicates: [],
    };
    groups.push(group);
    if (hasValidId) byId.set(rawId, group);
    if (sig) bySignature.set(sig, group);
  }

  return groups.filter((g) => g.duplicates.length > 0);
}

/**
 * Return a new array without the specified indices.
 */
export function removeSongsByIndices(songs: any[], indicesToRemove: Set<number>): any[] {
  if (indicesToRemove.size === 0) return songs;
  return songs.filter((_, idx) => !indicesToRemove.has(idx));
}

function getValidSongId(song: any): string {
  const rawId = String(song?.id ?? '').trim();
  if (!rawId || rawId === 'null' || rawId === 'undefined' || rawId === 'unknown') {
    return '';
  }
  return rawId;
}

/**
 * Strictly check whether a candidate song already exists in a playlist
 * using valid non-empty IDs or normalized title + primary artist + duration.
 */
export function isSongInPlaylist(playlistSongs: any[], candidateSong: any): boolean {
  if (!Array.isArray(playlistSongs) || !candidateSong) return false;

  const candidateId = getValidSongId(candidateSong);
  const candidateArtist = normalizeArtist(candidateSong.artist);
  const candidateTitle = normalizeDuplicateTitle(candidateSong.title, candidateArtist);

  return playlistSongs.some((s) => {
    if (!s) return false;
    const sId = getValidSongId(s);
    if (candidateId && sId && sId === candidateId) {
      return true;
    }

    if (!candidateTitle || !candidateArtist) return false;
    const sArtist = normalizeArtist(s.artist);
    const sTitle = normalizeDuplicateTitle(s.title, sArtist);
    if (!sTitle || !sArtist) return false;

    return (
      sTitle === candidateTitle &&
      sArtist === candidateArtist &&
      durationsCompatible(s.duration, candidateSong.duration)
    );
  });
}
