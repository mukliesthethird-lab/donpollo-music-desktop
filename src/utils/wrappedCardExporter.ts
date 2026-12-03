import { getCleanThumbnail, getHighResImage } from './mediaHelpers';

export interface WrappedCardExportInput {
  wrappedData: any;
  displayName: string;
  avatarUrl: string;
  topMoodKey?: string | null;
  labels: {
    topArtists: string;
    topSongs: string;
    minutesListened: string;
    minutesShort: string;
    topMood: string;
    topMoodValue: string;
    topTrackLabel: string;
    recapSubtitle: string;
    playedLabel: string;
    uniqueSongsLabel: string;
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const clean = String(text || '').trim();
  if (!clean || ctx.measureText(clean).width <= maxWidth) return clean;
  let end = clean.length;
  while (end > 1 && ctx.measureText(`${clean.slice(0, end)}…`).width > maxWidth) {
    end -= 1;
  }
  return `${clean.slice(0, Math.max(1, end)).trimEnd()}…`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(fitText(ctx, current, maxWidth));
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        lines.push(fitText(ctx, rest, maxWidth));
        return lines;
      }
    }
  }
  lines.push(fitText(ctx, current, maxWidth));
  return lines.slice(0, maxLines);
}

function sentenceCase(text: string): string {
  const s = String(text || '').trim();
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = Math.max(0, (iw - sw) / 2);
  const sy = Math.max(0, (ih - sh) / 2);
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export async function loadImageSafe(url?: string | null): Promise<HTMLImageElement | null> {
  if (!url) return null;
  let srcToLoad: string | null = null;
  try {
    const api = (window as any).electronAPI;
    if (api?.fetchImageDataUrl) {
      srcToLoad = await api.fetchImageDataUrl(url);
    }
  } catch {
    srcToLoad = null;
  }
  const finalSrc = srcToLoad || url;
  return new Promise((resolve) => {
    const img = new Image();
    if (!finalSrc.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 8000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = finalSrc;
  });
}

export function getMoodDotColor(mood?: string | null): string {
  switch (mood) {
    case 'happy': return '#D9A441';
    case 'sad': return '#6E86A8';
    case 'chill': return '#72A89C';
    case 'energetic': return '#5865F2';
    default: return '#8A8883';
  }
}

function readThemeTokens() {
  const styles = getComputedStyle(document.documentElement);
  const fontRaw = styles.getPropertyValue('--global-font').trim();
  const accentRaw = styles.getPropertyValue('--accent-primary').trim();
  return {
    fontFamily: fontRaw || "'Inter', sans-serif",
    accentColor: accentRaw || '#5865F2',
  };
}

/**
 * Renders a 1080x1350 editorial record-sleeve Wrapped summary card as a PNG data URL.
 */
export async function renderWrappedShareCardPng(input: WrappedCardExportInput): Promise<string> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch { }
  }

  const { wrappedData, displayName, avatarUrl, topMoodKey, labels } = input;
  const { fontFamily, accentColor } = readThemeTokens();
  const monoFont = "'JetBrains Mono', 'SFMono-Regular', Consolas, monospace";

  // Palette: midnight record sleeve cardstock + warm paper ink + app theme accent
  const BG_TOP = '#121214';
  const BG_BOTTOM = '#0D0D0F';
  const INK_PRIMARY = '#F3F1ED';
  const INK_SECONDARY = '#A19E99';
  const INK_MUTED = '#6E6C68';
  const HAIRLINE = 'rgba(243, 241, 237, 0.08)';
  const HAIRLINE_SOFT = 'rgba(243, 241, 237, 0.05)';
  const ACCENT = accentColor;

  const yearLabel = String(wrappedData?.year || new Date().getFullYear());
  const topSongEntry = wrappedData?.topSongs?.[0];
  const topSong = topSongEntry?.song;
  const topArtist = wrappedData?.topArtists?.[0];

  const heroCoverRaw = topSong
    ? (getHighResImage(topSong.cover || topSong.thumbnail) || getCleanThumbnail(topSong.thumbnail))
    : (topArtist?.cover ? (getHighResImage(topArtist.cover) || getCleanThumbnail(topArtist.cover)) : '');

  const [avatarImg, heroImg] = await Promise.all([
    loadImageSafe(avatarUrl),
    loadImageSafe(heroCoverRaw),
  ]);

  const W = 1080;
  const H = 1350;
  const PAD = 64;
  const CONTENT_W = W - PAD * 2; // 952px
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Matte dark cardstock surface (no hue glow, no template border box)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, BG_TOP);
  bgGrad.addColorStop(1, BG_BOTTOM);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Editorial Masthead (y = 64..116, rule at 144)
  const avatarSize = 48;
  const mastY = 64;
  if (avatarImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(PAD + avatarSize / 2, mastY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawCoverImage(ctx, avatarImg, PAD, mastY, avatarSize, avatarSize);
    ctx.restore();
  } else {
    ctx.fillStyle = '#1E1E22';
    ctx.beginPath();
    ctx.arc(PAD + avatarSize / 2, mastY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(PAD + avatarSize / 2, mastY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243, 241, 237, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `600 22px ${fontFamily}`;
  ctx.fillText(fitText(ctx, displayName, 540), PAD + avatarSize + 16, mastY + 15);

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `400 15px ${fontFamily}`;
  ctx.fillText(fitText(ctx, labels.recapSubtitle, 540), PAD + avatarSize + 16, mastY + 39);

  ctx.textAlign = 'right';
  ctx.fillStyle = INK_MUTED;
  ctx.font = `500 15px ${monoFont}`;
  ctx.fillText(`Edition ${yearLabel}`, W - PAD, mastY + 26);
  ctx.textAlign = 'left';

  ctx.strokeStyle = HAIRLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, 144);
  ctx.lineTo(W - PAD, 144);
  ctx.stroke();

  // 3. Asymmetric Hero Split: Physical Vinyl Platter + Album Sleeve + Calm Editorial Type
  const sleeveX = PAD;
  const sleeveY = 192;
  const sleeveSize = 352;
  const vinylCx = sleeveX + sleeveSize - 12; // 404
  const vinylCy = sleeveY + sleeveSize / 2; // 368
  const vinylR = 164; // protrudes 152px past sleeve right edge

  // Contact shadow under vinyl platter
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 14;
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, vinylR, 0, Math.PI * 2);
  ctx.fillStyle = '#17171A';
  ctx.fill();
  ctx.restore();

  // Matte black vinyl platter + subtle rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, vinylR, 0, Math.PI * 2);
  ctx.fillStyle = '#161619';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Micro-grooves
  for (let r = 68; r < vinylR - 6; r += 6) {
    ctx.beginPath();
    ctx.arc(vinylCx, vinylCy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 18 === 0 ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Subtle top-right light reflection arc
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, vinylR - 34, -0.85, -0.15);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 22;
  ctx.stroke();

  // Single warm-accent center pressing label
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, 56, 0, Math.PI * 2);
  ctx.fillStyle = ACCENT;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, 44, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(17, 17, 19, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Spindle hole
  ctx.beginPath();
  ctx.arc(vinylCx, vinylCy, 9, 0, Math.PI * 2);
  ctx.fillStyle = BG_TOP;
  ctx.fill();
  ctx.restore();

  // Album sleeve on left
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 16;
  drawRoundedRectPath(ctx, sleeveX, sleeveY, sleeveSize, sleeveSize, 8);
  ctx.fillStyle = '#1B1B1E';
  ctx.fill();
  ctx.restore();

  if (heroImg) {
    ctx.save();
    drawRoundedRectPath(ctx, sleeveX, sleeveY, sleeveSize, sleeveSize, 8);
    ctx.clip();
    drawCoverImage(ctx, heroImg, sleeveX, sleeveY, sleeveSize, sleeveSize);
    ctx.restore();
  } else {
    ctx.save();
    drawRoundedRectPath(ctx, sleeveX, sleeveY, sleeveSize, sleeveSize, 8);
    ctx.fillStyle = '#1C1C20';
    ctx.fill();
    ctx.fillStyle = INK_MUTED;
    ctx.font = `600 64px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText('♪', sleeveX + sleeveSize / 2, sleeveY + sleeveSize / 2);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  ctx.save();
  drawRoundedRectPath(ctx, sleeveX, sleeveY, sleeveSize, sleeveSize, 8);
  ctx.strokeStyle = 'rgba(243, 241, 237, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Right-side editorial track block (x = 608..1016, width 408)
  const heroTextX = 608;
  const heroTextW = W - PAD - heroTextX; // 408
  const heroTitle = topSong?.title || topArtist?.artist || 'DonPollo Music';
  const playCountStr = topSongEntry
    ? `${topSongEntry.count} ${labels.playedLabel.toLowerCase()}`
    : (topArtist ? `${topArtist.count} ${labels.playedLabel.toLowerCase()}` : yearLabel);

  ctx.font = `600 42px ${fontFamily}`;
  const titleLines = wrapLines(ctx, heroTitle, heroTextW, 2);
  const titleLineH = 50;
  const totalBlockH = 24 + 12 + titleLines.length * titleLineH + 12 + 28 + 28 + 20;
  let curY = Math.round(vinylCy - totalBlockH / 2);

  // Accent dot + quiet sentence-case label
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(heroTextX + 4, curY + 10, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `500 16px ${fontFamily}`;
  ctx.fillText(`${labels.topTrackLabel} · ${playCountStr}`, heroTextX + 18, curY + 10);
  curY += 36;

  // Title (calm hierarchy via size + warm ink, weight 600)
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `600 42px ${fontFamily}`;
  titleLines.forEach((line) => {
    ctx.fillText(line, heroTextX, curY + 24);
    curY += titleLineH;
  });

  if (topSong?.artist) {
    curY += 8;
    ctx.fillStyle = INK_SECONDARY;
    ctx.font = `400 22px ${fontFamily}`;
    ctx.fillText(fitText(ctx, topSong.artist, heroTextW), heroTextX, curY + 12);
    curY += 36;
  }

  // Signature catalog rule + mono index
  curY += 12;
  ctx.strokeStyle = HAIRLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(heroTextX, curY);
  ctx.lineTo(heroTextX + 140, curY);
  ctx.stroke();

  ctx.fillStyle = INK_MUTED;
  ctx.font = `400 13px ${monoFont}`;
  ctx.fillText(`Side A — Pressing 01`, heroTextX, curY + 22);

  // Divider above editorial metrics strip
  ctx.strokeStyle = HAIRLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, 592);
  ctx.lineTo(W - PAD, 592);
  ctx.stroke();

  // 4. Asymmetric Editorial Metrics Strip (no equal pill cards)
  const totalMins = Math.floor((wrappedData?.totalListenSeconds || 0) / 60).toLocaleString();
  const uniqueSongs = (wrappedData?.uniqueSongsCount || 0).toLocaleString();

  const stripTopY = 632;
  const col1Start = PAD;         // 64..456 (392 wide)
  const div1X = 468;
  const col2Start = 500;         // 500..736 (236 wide)
  const div2X = 752;
  const col3Start = 784;         // 784..1016 (232 wide)

  // Metric 1: Total listening time (dominant figure with explicit unit)
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `400 15px ${fontFamily}`;
  ctx.fillText(sentenceCase(labels.minutesListened), col1Start, stripTopY);

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `600 52px ${fontFamily}`;
  const minsW = ctx.measureText(totalMins).width;
  ctx.fillText(totalMins, col1Start, stripTopY + 54);

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `400 22px ${fontFamily}`;
  ctx.fillText(labels.minutesShort, col1Start + minsW + 10, stripTopY + 62);

  // Vertical hairline 1
  ctx.strokeStyle = HAIRLINE;
  ctx.beginPath();
  ctx.moveTo(div1X, 616);
  ctx.lineTo(div1X, 728);
  ctx.stroke();

  // Metric 2: Unique tracks explored
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `400 15px ${fontFamily}`;
  ctx.fillText(sentenceCase(labels.uniqueSongsLabel), col2Start, stripTopY);

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `500 38px ${fontFamily}`;
  ctx.fillText(uniqueSongs, col2Start, stripTopY + 54);

  // Vertical hairline 2
  ctx.beginPath();
  ctx.moveTo(div2X, 616);
  ctx.lineTo(div2X, 728);
  ctx.stroke();

  // Metric 3: Top Mood with clean semantic dot (zero emojis)
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `400 15px ${fontFamily}`;
  ctx.fillText(sentenceCase(labels.topMood), col3Start, stripTopY);

  ctx.fillStyle = getMoodDotColor(topMoodKey);
  ctx.beginPath();
  ctx.arc(col3Start + 5, stripTopY + 56, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `500 28px ${fontFamily}`;
  ctx.fillText(fitText(ctx, labels.topMoodValue, W - PAD - (col3Start + 22)), col3Start + 20, stripTopY + 56);

  // Divider below strip
  ctx.strokeStyle = HAIRLINE;
  ctx.beginPath();
  ctx.moveTo(PAD, 756);
  ctx.lineTo(W - PAD, 756);
  ctx.stroke();

  // 5. Liner-Note Ranking Table (2 Columns with aligned mono index + right-aligned counts)
  const listHeaderY = 804;
  const colGap = 56;
  const colWidth = (CONTENT_W - colGap) / 2; // 448px
  const leftColX = PAD;
  const rightColX = PAD + colWidth + colGap;

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `500 16px ${fontFamily}`;
  ctx.fillText(sentenceCase(labels.topArtists), leftColX, listHeaderY);
  ctx.fillText(sentenceCase(labels.topSongs), rightColX, listHeaderY);

  const artistsList = (wrappedData?.topArtists || []).slice(0, 5);
  const songsList = (wrappedData?.topSongs || []).slice(0, 5);

  const rowStartY = 844;
  const rowHeight = 64;

  for (let i = 0; i < 5; i++) {
    const cy = rowStartY + i * rowHeight + 28;
    const ruleY = rowStartY + (i + 1) * rowHeight - 4;
    const indexLabel = `0${i + 1}`;
    const isTop = i === 0;

    // Left column: Top Artists
    const artistItem = artistsList[i];
    if (artistItem) {
      ctx.fillStyle = isTop ? ACCENT : INK_MUTED;
      ctx.font = `500 15px ${monoFont}`;
      ctx.fillText(indexLabel, leftColX, cy);

      const countText = `${artistItem.count || 0}×`;
      ctx.font = `400 15px ${monoFont}`;
      const countW = ctx.measureText(countText).width;
      ctx.textAlign = 'right';
      ctx.fillStyle = INK_MUTED;
      ctx.fillText(countText, leftColX + colWidth, cy);
      ctx.textAlign = 'left';

      ctx.fillStyle = isTop ? INK_PRIMARY : '#D6D3CE';
      ctx.font = isTop ? `600 20px ${fontFamily}` : `400 19px ${fontFamily}`;
      ctx.fillText(fitText(ctx, artistItem.artist || '', colWidth - 42 - countW - 16), leftColX + 42, cy);
    }

    // Right column: Top Songs
    const songItem = songsList[i];
    if (songItem?.song) {
      ctx.fillStyle = isTop ? ACCENT : INK_MUTED;
      ctx.font = `500 15px ${monoFont}`;
      ctx.fillText(indexLabel, rightColX, cy);

      const countText = `${songItem.count || 0}×`;
      ctx.font = `400 15px ${monoFont}`;
      const countW = ctx.measureText(countText).width;
      ctx.textAlign = 'right';
      ctx.fillStyle = INK_MUTED;
      ctx.fillText(countText, rightColX + colWidth, cy);
      ctx.textAlign = 'left';

      ctx.fillStyle = isTop ? INK_PRIMARY : '#D6D3CE';
      ctx.font = isTop ? `600 20px ${fontFamily}` : `400 19px ${fontFamily}`;
      ctx.fillText(fitText(ctx, songItem.song.title || '', colWidth - 42 - countW - 16), rightColX + 42, cy);
    }

    if (i < 4) {
      ctx.strokeStyle = HAIRLINE_SOFT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftColX, ruleY);
      ctx.lineTo(leftColX + colWidth, ruleY);
      ctx.moveTo(rightColX, ruleY);
      ctx.lineTo(rightColX + colWidth, ruleY);
      ctx.stroke();
    }
  }

  // 6. Quiet Colophon Footer (y = 1230..1286)
  ctx.strokeStyle = HAIRLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, 1228);
  ctx.lineTo(W - PAD, 1228);
  ctx.stroke();

  // Simple flat acoustic-bar glyph (no sparkles/gradients) + wordmark
  ctx.fillStyle = INK_SECONDARY;
  ctx.fillRect(PAD, 1264, 3, 14);
  ctx.fillRect(PAD + 6, 1258, 3, 20);
  ctx.fillRect(PAD + 12, 1262, 3, 16);

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `500 16px ${fontFamily}`;
  ctx.fillText('DonPollo Music', PAD + 26, 1269);

  const totalPlays = (wrappedData?.historyCount || 0).toLocaleString();
  ctx.textAlign = 'right';
  ctx.fillStyle = INK_MUTED;
  ctx.font = `400 14px ${monoFont}`;
  ctx.fillText(`${totalPlays} ${labels.playedLabel.toLowerCase()}`, W - PAD, 1269);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

// ---------------------------------------------------------------------------
// Cover-art accent extraction (used for per-slide ambient tint)
// ---------------------------------------------------------------------------

const accentCache = new Map<string, string | null>();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

/**
 * Returns a readable accent color (hsl string) sampled from the most saturated
 * region of an image, or null when the image can't be read.
 */
export async function extractAccentFromImage(url?: string | null): Promise<string | null> {
  if (!url) return null;
  if (accentCache.has(url)) return accentCache.get(url) ?? null;
  const img = await loadImageSafe(url);
  if (!img) {
    accentCache.set(url, null);
    return null;
  }
  try {
    const size = 24;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    drawCoverImage(ctx, img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    // Hue histogram (12 buckets) weighted by saturation
    const buckets = Array.from({ length: 12 }, () => ({ w: 0, h: 0, s: 0 }));
    for (let i = 0; i < data.length; i += 4) {
      const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      if (l < 0.12 || l > 0.92 || s < 0.18) continue;
      const weight = s * (1 - Math.abs(l - 0.5));
      const b = buckets[Math.floor(h / 30) % 12];
      b.w += weight;
      b.h += h * weight;
      b.s += s * weight;
    }
    const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
    let result: string | null = null;
    if (best.w > 0.6) {
      const hue = Math.round(best.h / best.w);
      const sat = Math.round(Math.min(0.72, Math.max(0.38, best.s / best.w)) * 100);
      result = `hsl(${hue}, ${sat}%, 64%)`;
    }
    accentCache.set(url, result);
    return result;
  } catch {
    accentCache.set(url, null);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Per-slide share card (1080x1350), same cardstock language as the summary card
// ---------------------------------------------------------------------------

export interface WrappedSlideCardInput {
  displayName: string;
  avatarUrl: string;
  year: string;
  kicker: string;
  value: string;
  unit?: string;
  caption?: string;
  imageUrl?: string | null;
  imageRound?: boolean;
  accent?: string | null;
  stampText?: string;
  footerRight?: string;
}

export async function renderWrappedSlideCardPng(input: WrappedSlideCardInput): Promise<string> {
  if (document.fonts?.ready) {
    try { await document.fonts.ready; } catch { }
  }
  const { fontFamily, accentColor } = readThemeTokens();
  const monoFont = "'JetBrains Mono', 'SFMono-Regular', Consolas, monospace";
  const ACCENT = input.accent || accentColor;
  const INK_PRIMARY = '#F3F1ED';
  const INK_SECONDARY = '#A19E99';
  const INK_MUTED = '#6E6C68';
  const HAIRLINE = 'rgba(243, 241, 237, 0.08)';

  const [avatarImg, heroImg] = await Promise.all([
    loadImageSafe(input.avatarUrl),
    loadImageSafe(input.imageUrl ? (getHighResImage(input.imageUrl) || getCleanThumbnail(input.imageUrl)) : null),
  ]);

  const W = 1080;
  const H = 1350;
  const PAD = 72;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#121214');
  bg.addColorStop(1, '#0D0D0F');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Accent tint band at the top (flat wash, fades to cardstock)
  const tint = ctx.createLinearGradient(0, 0, 0, 620);
  tint.addColorStop(0, ACCENT);
  tint.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, W, 620);
  ctx.restore();

  // Masthead
  const av = 48;
  if (avatarImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(PAD + av / 2, 72 + av / 2, av / 2, 0, Math.PI * 2);
    ctx.clip();
    drawCoverImage(ctx, avatarImg, PAD, 72, av, av);
    ctx.restore();
  }
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = `600 22px ${fontFamily}`;
  ctx.fillText(fitText(ctx, input.displayName, 560), PAD + av + 16, 96);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK_MUTED;
  ctx.font = `500 15px ${monoFont}`;
  ctx.fillText(`Wrapped ${input.year}`, W - PAD, 96);
  ctx.textAlign = 'left';
  ctx.strokeStyle = HAIRLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, 152);
  ctx.lineTo(W - PAD, 152);
  ctx.stroke();

  let y = 216;
  if (heroImg) {
    const size = 420;
    const x = PAD;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#1B1B1E';
    if (input.imageRound) {
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRoundedRectPath(ctx, x, y, size, size, 10);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    if (input.imageRound) {
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    } else {
      drawRoundedRectPath(ctx, x, y, size, size, 10);
    }
    ctx.clip();
    drawCoverImage(ctx, heroImg, x, y, size, size);
    ctx.restore();
    y += size + 64;
  } else {
    y += 120;
  }

  // Rubber stamp (top-right)
  if (input.stampText) {
    const cx = W - PAD - 110;
    const cy = 330;
    const r = 96;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r - 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = ACCENT;
    ctx.font = `600 12px ${monoFont}`;
    const baseText = `${input.stampText.toUpperCase()} · ${input.year} · `;
    const text = baseText.length <= 22 ? `${baseText}${baseText}` : baseText;
    const chars = text.split('');
    const step = (Math.PI * 2) / chars.length;
    ctx.textBaseline = 'middle';
    chars.forEach((ch, i) => {
      ctx.save();
      ctx.rotate(i * step);
      ctx.translate(0, -(r - 14));
      ctx.textAlign = 'center';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.font = `700 32px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText(input.year, 0, 2);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // Kicker
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(PAD + 5, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = `500 24px ${fontFamily}`;
  ctx.fillText(fitText(ctx, input.kicker, W - PAD * 2 - 24), PAD + 22, y);
  y += 52;

  // Value (auto-size to fit)
  let fontSize = 132;
  ctx.font = `600 ${fontSize}px ${fontFamily}`;
  const unitW = input.unit ? (() => { ctx.font = `400 40px ${fontFamily}`; return ctx.measureText(input.unit).width + 18; })() : 0;
  ctx.font = `600 ${fontSize}px ${fontFamily}`;
  while (fontSize > 52 && ctx.measureText(input.value).width > W - PAD * 2 - unitW) {
    fontSize -= 6;
    ctx.font = `600 ${fontSize}px ${fontFamily}`;
  }
  const lines = fontSize <= 52 ? wrapLines(ctx, input.value, W - PAD * 2, 2) : [input.value];
  ctx.fillStyle = INK_PRIMARY;
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, i) => {
    y += fontSize * 0.92;
    ctx.fillText(line, PAD, y);
    if (i === lines.length - 1 && input.unit) {
      const w = ctx.measureText(line).width;
      ctx.font = `400 40px ${fontFamily}`;
      ctx.fillStyle = INK_SECONDARY;
      ctx.fillText(input.unit, PAD + w + 18, y);
      ctx.font = `600 ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = INK_PRIMARY;
    }
  });
  ctx.textBaseline = 'middle';
  y += 44;

  if (input.caption) {
    ctx.fillStyle = INK_SECONDARY;
    ctx.font = `400 26px ${fontFamily}`;
    wrapLines(ctx, input.caption, W - PAD * 2, 3).forEach(line => {
      ctx.fillText(line, PAD, y);
      y += 38;
    });
  }

  // Footer
  ctx.strokeStyle = HAIRLINE;
  ctx.beginPath();
  ctx.moveTo(PAD, 1228);
  ctx.lineTo(W - PAD, 1228);
  ctx.stroke();
  ctx.fillStyle = INK_SECONDARY;
  ctx.fillRect(PAD, 1264, 3, 14);
  ctx.fillRect(PAD + 6, 1258, 3, 20);
  ctx.fillRect(PAD + 12, 1262, 3, 16);
  ctx.font = `500 16px ${fontFamily}`;
  ctx.fillText('DonPollo Music', PAD + 26, 1269);
  if (input.footerRight) {
    ctx.textAlign = 'right';
    ctx.fillStyle = INK_MUTED;
    ctx.font = `400 14px ${monoFont}`;
    ctx.fillText(input.footerRight, W - PAD, 1269);
    ctx.textAlign = 'left';
  }

  return canvas.toDataURL('image/png');
}
