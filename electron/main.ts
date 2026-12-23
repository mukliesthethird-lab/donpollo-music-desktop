import { app, BrowserWindow, ipcMain, Menu, protocol, globalShortcut, Tray, nativeImage, dialog, session, screen, clipboard } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as https from 'https';
import * as http from 'http';
import dotenv from 'dotenv';
import DiscordRPC from 'discord-rpc';
import { setupUpdater, checkUpdateCLI, startAutoUpdateCheck, setMainWindowGetter } from './updater.js';

const isDev = !app.isPackaged;
dotenv.config({ path: path.join(__dirname, '../.env') });

interface PerformanceConfig {
  ramMode: 'normal' | 'balanced' | 'ultra' | 'custom';
  compactThumbnails: boolean;
  autoUnloadKuromoji: boolean;
  pauseWhenHidden: boolean;
  reducedGpuEffects: boolean;
  autoTrimMemory: boolean;
  chromiumMemoryFlags: boolean;
  disableHardwareAcceleration: boolean;
  disableAutoRomanization: boolean;
  disableAnimations: boolean;
  disableVisualizer: boolean;
  lazyLoadPodcasts: boolean;
  disablePrefetch: boolean;
  disableSocialSync: boolean;
}

const DEFAULT_PERFORMANCE_CONFIG: PerformanceConfig = {
  ramMode: 'normal',
  compactThumbnails: false,
  autoUnloadKuromoji: false,
  pauseWhenHidden: false,
  reducedGpuEffects: false,
  autoTrimMemory: false,
  chromiumMemoryFlags: false,
  disableHardwareAcceleration: false,
  disableAutoRomanization: false,
  disableAnimations: false,
  disableVisualizer: false,
  lazyLoadPodcasts: false,
  disablePrefetch: false,
  disableSocialSync: false,
};

const appConfigPath = path.join(app.getPath('userData'), 'config.json');

function loadPerformanceConfigFromDisk(): PerformanceConfig {
  try {
    if (fs.existsSync(appConfigPath)) {
      const parsed = JSON.parse(fs.readFileSync(appConfigPath, 'utf-8'));
      const raw = parsed?.performance;
      if (raw && typeof raw === 'object') {
        return {
          ramMode: (raw.ramMode === 'normal' || raw.ramMode === 'balanced' || raw.ramMode === 'ultra' || raw.ramMode === 'custom')
            ? raw.ramMode
            : 'normal',
          compactThumbnails: Boolean(raw.compactThumbnails),
          autoUnloadKuromoji: Boolean(raw.autoUnloadKuromoji),
          pauseWhenHidden: Boolean(raw.pauseWhenHidden),
          reducedGpuEffects: Boolean(raw.reducedGpuEffects),
          autoTrimMemory: Boolean(raw.autoTrimMemory),
          chromiumMemoryFlags: Boolean(raw.chromiumMemoryFlags),
          disableHardwareAcceleration: Boolean(raw.disableHardwareAcceleration),
          disableAutoRomanization: Boolean(raw.disableAutoRomanization),
          disableAnimations: Boolean(raw.disableAnimations),
          disableVisualizer: Boolean(raw.disableVisualizer),
          lazyLoadPodcasts: Boolean(raw.lazyLoadPodcasts),
          disablePrefetch: Boolean(raw.disablePrefetch),
          disableSocialSync: Boolean(raw.disableSocialSync),
        };
      }
    }
  } catch (e) {
    console.error('Failed to read performance config:', e);
  }
  return { ...DEFAULT_PERFORMANCE_CONFIG };
}

let performanceConfig: PerformanceConfig = loadPerformanceConfigFromDisk();

// Apply GPU / Chromium / V8 startup flags ONLY when explicitly enabled by the user
if (performanceConfig.disableHardwareAcceleration) {
  app.disableHardwareAcceleration();
}
if (performanceConfig.chromiumMemoryFlags) {
  app.commandLine.appendSwitch('disk-cache-size', String(50 * 1024 * 1024));
  app.commandLine.appendSwitch('media-cache-size', String(30 * 1024 * 1024));
  app.commandLine.appendSwitch('disable-features', 'SpellCheck');
  if (performanceConfig.ramMode === 'ultra') {
    app.commandLine.appendSwitch('js-flags', '--max-old-space-size=384');
  }
}

const API_BASE_URL = (process.env.DONPOLLO_API_URL || 'http://179.41.4.182:7097').replace(/\/+$/, '');

let mainWindow: BrowserWindow | null = null;
let lyricsOverlayWindow: BrowserWindow | null = null;
let dynamicIslandWindow: BrowserWindow | null = null;
let lastIslandPayload: any = null;
let lyricsOverlayLocked = true;
let lyricsOverlayBounds: { x: number; y: number; width: number; height: number } | null = null;
let lastOverlayPayload: any = null;
let minimizeToMiniPlayerEnabled = false; // kept for manual enter-mini-player IPC
let closeToTrayEnabled = false;
let isQuitting = false;
let currentActiveDiscordId: string | null = null;
let currentSessionToken: string | null = null;

const SAFE_TRACK_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function isSafeCacheId(id: unknown): id is string {
  return typeof id === 'string' && SAFE_TRACK_ID_RE.test(id);
}

function resolveSafeCachePath(id: unknown, ext: '.m4a' | '.tmp'): string | null {
  if (!isSafeCacheId(id)) return null;
  const base = path.resolve(cacheDir);
  const full = path.resolve(base, `${id}${ext}`);
  return full.startsWith(base + path.sep) ? full : null;
}

function sanitizeSaveFileName(name: unknown, fallback = 'donpollo-wrapped.png'): string {
  const base = path.basename(typeof name === 'string' ? name : fallback);
  const cleaned = base.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim();
  if (!cleaned) return fallback;
  return cleaned.toLowerCase().endsWith('.png') ? cleaned : `${cleaned}.png`;
}

function isPrivateHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.local')) return true;
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

function isAllowedFetchUrl(urlStr: unknown): urlStr is string {
  if (!urlStr || typeof urlStr !== 'string') return false;
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    try {
      const apiOrigin = new URL(API_BASE_URL).origin;
      if (parsed.origin === apiOrigin) return true;
    } catch { /* ignore */ }
    if (isPrivateHostname(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

async function apiJson<T = any>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const extraHeaders = (options.headers || {}) as Record<string, string>;
    const authHeaders: Record<string, string> =
      currentSessionToken && !extraHeaders.Authorization && !extraHeaders.authorization
        ? { Authorization: `Bearer ${currentSessionToken}` }
        : {};
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...extraHeaders,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.text()).slice(0, 180); } catch {}
      console.warn(`API ${res.status} [${endpoint}]:`, detail);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`API request failed [${endpoint}]:`, err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function exchangeDiscordAccessToken(accessToken: string): Promise<{ token: string; discordId: string; isAdmin?: boolean } | null> {
  if (!accessToken || typeof accessToken !== 'string') return null;
  const data = await apiJson<{ token?: string; discordId?: string; isAdmin?: boolean }>('/api/auth/session', {
    method: 'POST',
    body: JSON.stringify({ access_token: accessToken.trim() }),
    headers: {},
  });
  if (data?.token && data?.discordId) {
    currentSessionToken = data.token;
    currentActiveDiscordId = String(data.discordId);
    return { token: data.token, discordId: String(data.discordId), isAdmin: Boolean(data.isAdmin) };
  }
  return null;
}

ipcMain.handle('set-session-token', async (_event, token: string | null) => {
  currentSessionToken = typeof token === 'string' && token.trim() ? token.trim() : null;
  return true;
});

ipcMain.handle('exchange-session-token', async (_event, accessToken: string) => {
  return await exchangeDiscordAccessToken(accessToken);
});

async function notifyOffline(targetId: string | null) {
  if (!targetId) return;
  try {
    await apiJson('/api/desktop/presence/offline', {
      method: 'POST',
      body: JSON.stringify({ discordId: targetId }),
    });
  } catch { }
}

let isCleanupDone = false;
app.on('before-quit', async (e) => {
  if (isCleanupDone) return;
  isQuitting = true;
  if (currentActiveDiscordId) {
    e.preventDefault();
    isCleanupDone = true;
    await notifyOffline(currentActiveDiscordId);
    app.quit();
  }
});

let isMiniPlayerMode = false;
let previousBounds = { width: 1280, height: 800, x: 0, y: 0 };
let tray: Tray | null = null;
let trayLabels: any = {
  play: 'Play',
  pause: 'Pause',
  next: 'Next Track',
  prev: 'Previous Track',
  showApp: 'Show App',
  quit: 'Quit'
};

function updateTrayMenu(songTitle: string, isPlaying: boolean) {
  if (!tray) return;
  const contextMenu = Menu.buildFromTemplate([
    { label: songTitle || 'DonPollo Music', enabled: false },
    { type: 'separator' },
    { label: isPlaying ? trayLabels.pause : trayLabels.play, click: () => mainWindow?.webContents.send('tray-control', isPlaying ? 'pause' : 'play') },
    { label: trayLabels.next, click: () => mainWindow?.webContents.send('tray-control', 'next') },
    { label: trayLabels.prev, click: () => mainWindow?.webContents.send('tray-control', 'prev') },
    { type: 'separator' },
    { label: trayLabels.showApp, click: () => mainWindow?.show() },
    { label: trayLabels.quit, click: () => { isQuitting = true; mainWindow && !mainWindow.isDestroyed() ? mainWindow.close() : app.quit(); } }
  ]);
  tray.setContextMenu(contextMenu);
  tray.setToolTip(songTitle || 'DonPollo Music');
}

let thumbarIcons: any = {};
let lastThumbarState = { isPlaying: false, hasSong: false };
function updateThumbar(isPlaying: boolean, hasSong: boolean = true) {
  lastThumbarState = { isPlaying, hasSong };
  if (!mainWindow || mainWindow.isDestroyed() || !thumbarIcons.play) return;

  const flags: string[] = hasSong ? [] : ['disabled'];

  mainWindow.setThumbarButtons([
    {
      tooltip: trayLabels.prev,
      icon: thumbarIcons.prev,
      flags,
      click() { mainWindow?.webContents.send('tray-control', 'prev'); }
    },
    {
      tooltip: isPlaying ? trayLabels.pause : trayLabels.play,
      icon: isPlaying ? thumbarIcons.pause : thumbarIcons.play,
      flags,
      click() { mainWindow?.webContents.send('tray-control', isPlaying ? 'pause' : 'play'); }
    },
    {
      tooltip: trayLabels.next,
      icon: thumbarIcons.next,
      flags,
      click() { mainWindow?.webContents.send('tray-control', 'next'); }
    }
  ]);
}

// Register custom protocol for OAuth deep-linking
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('donpollo', process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient('donpollo');
}

function handleDeepLink(url: string) {
  if (!mainWindow) return;

  // donpollo://callback#access_token=... (OAuth)
  if (url.startsWith('donpollo://callback')) {
    const hash = url.split('#')[1] || '';
    const params = new URLSearchParams(hash);
    const token = params.get('access_token');
    if (token) {
      mainWindow.webContents.send('discord-oauth-token', token);
      mainWindow.focus();
    }
    return;
  }

  // donpollo://listen?u=[userId]&name=[username] (Listen Along invite)
  if (url.startsWith('donpollo://listen')) {
    try {
      const queryStr = url.split('?')[1] || '';
      const params = new URLSearchParams(queryStr);
      const userId = params.get('u');
      const username = params.get('name');
      if (userId) {
        mainWindow.webContents.send('listen-along-invite', { userId, username });
        mainWindow.focus();
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
      }
    } catch (e) {
      console.error('listen deep link error:', e);
    }
    return;
  }

  // Legacy: fallback for old-format donpollo:// links
  const hash = url.split('#')[1] || '';
  const params = new URLSearchParams(hash);
  const token = params.get('access_token');
  if (token) {
    mainWindow.webContents.send('discord-oauth-token', token);
    mainWindow.focus();
  }
}

function createWindow() {
  const { workAreaSize } = screen.getPrimaryDisplay();
  const initWidth = Math.min(1440, Math.max(960, Math.round(workAreaSize.width * 0.85)));
  const initHeight = Math.min(900, Math.max(640, Math.round(workAreaSize.height * 0.86)));

  mainWindow = new BrowserWindow({
    width: initWidth,
    height: initHeight,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0B0B10',
    autoHideMenuBar: true,
    icon: path.join(__dirname, isDev ? '../public/icon.jpg' : '../dist/icon.jpg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
      spellcheck: !performanceConfig.chromiumMemoryFlags,
    },
  });

  if (isDev) {
    let useVercel = false;
    try {
      const envPath = path.join(__dirname, '../.env');
      if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        if (envContent.includes('LOAD_VERCEL=true')) {
          useVercel = true;
        }
      }
    } catch (e) {
      console.error('Failed to read .env', e);
    }

    if (useVercel) {
      mainWindow.loadURL('https://donpollo-music-desktop.vercel.app/');
    } else {
      mainWindow.loadURL('http://localhost:5173/');
    }
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // DEBUG (hapus kalau sudah production)
  mainWindow.webContents.on('did-fail-load', (_, code, desc) => {
    console.log('Main window failed to load:', code, desc);
  });

  // Hidden debug mode: Ctrl+Shift+D to toggle DevTools
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.control && input.shift && input.key.toLowerCase() === 'd') {
      mainWindow?.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  // @ts-ignore: minimize event does pass an event object in Electron, despite what TS thinks
  mainWindow.on('minimize', (event: any) => {
    // minimizeToMiniPlayer only triggered via manual IPC, not on OS minimize
  });

  mainWindow.on('restore', () => {
    if (isMiniPlayerMode && mainWindow) {
      isMiniPlayerMode = false;
      mainWindow.setAlwaysOnTop(false);
      mainWindow.setMinimumSize(800, 600);
      mainWindow.setBounds(previousBounds);
      mainWindow.webContents.send('mini-player-mode', false);
    }
  });

  mainWindow.on('maximize', () => {
    if (isMiniPlayerMode && mainWindow) {
      isMiniPlayerMode = false;
      mainWindow.setAlwaysOnTop(false);
      mainWindow.setMinimumSize(800, 600);
      mainWindow.webContents.send('mini-player-mode', false);
    }
  });

  if (isDev) console.log('Creating window...');
  const reapplyThumbar = () => {
    setTimeout(() => {
      updateThumbar(lastThumbarState.isPlaying, lastThumbarState.hasSong);
    }, 150);
  };
  mainWindow.on('show', reapplyThumbar);
  mainWindow.on('restore', reapplyThumbar);

  mainWindow.on('close', async (event: any) => {
    if (closeToTrayEnabled && !isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
      if (performanceConfig.autoTrimMemory) {
        session.defaultSession.clearCache().catch(() => {});
      }
      return;
    }

    if (currentActiveDiscordId && !isCleanupDone) {
      event.preventDefault();
      isQuitting = true;
      isCleanupDone = true;
      await notifyOffline(currentActiveDiscordId);
      mainWindow?.destroy();
      app.quit();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
      lyricsOverlayWindow.close();
      lyricsOverlayWindow = null;
    }
    if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
      dynamicIslandWindow.close();
      dynamicIslandWindow = null;
    }
  });
}



// IPC HANDLERS

// Discord OAuth - opens a popup, never navigates the main window
ipcMain.handle('discord-login', async (_event, authUrl: string) => {
  // Only allow official Discord OAuth authorization URLs
  try {
    const parsedAuth = new URL(authUrl);
    if (
      parsedAuth.protocol !== 'https:' ||
      parsedAuth.hostname.toLowerCase() !== 'discord.com' ||
      (parsedAuth.pathname !== '/api/oauth2/authorize' && parsedAuth.pathname !== '/oauth2/authorize')
    ) {
      return null;
    }
  } catch {
    return null;
  }

  return new Promise<string | null>((resolve) => {
    let settled = false;
    const finish = (token: string | null) => {
      if (settled) return;
      settled = true;
      resolve(token);
    };

    const popup = new BrowserWindow({
      width: 500,
      height: 700,
      title: 'Login dengan Discord',
      autoHideMenuBar: true,
      parent: mainWindow || undefined,
      modal: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    popup.loadURL(authUrl);

    const isOfficialCallback = (url: string) => {
      try {
        const p = new URL(url);
        return p.origin === 'https://donpollo-music-desktop.vercel.app' && p.pathname === '/callback';
      } catch {
        return false;
      }
    };

    // Watch every URL change inside the popup
    const handleRedirect = (e: Electron.Event, url: string) => {
      if (url.startsWith('donpollo://callback')) {
        e.preventDefault();
        const hash = url.split('#')[1] || '';
        const params = new URLSearchParams(hash);
        const token = params.get('access_token');
        finish(token || null);
        if (!popup.isDestroyed()) popup.close();
      }
    };

    popup.webContents.on('will-navigate', handleRedirect);
    popup.webContents.on('will-redirect', handleRedirect);

    // Also intercept when the callback page finishes loading to read the hash fragment
    popup.webContents.on('did-navigate', (_e, url) => {
      if (isOfficialCallback(url)) {
        popup.webContents.executeJavaScript(`
          (() => {
            const hash = window.location.hash.substring(1);
            const params = new URLSearchParams(hash);
            return params.get('access_token');
          })()
        `).then((token: string | null) => {
          if (token) {
            finish(token);
            if (!popup.isDestroyed()) popup.close();
          }
        }).catch(() => { });
      }
    });

    popup.on('closed', () => {
      finish(null);
    });
  });
});

ipcMain.on('enter-mini-player', () => {
  if (mainWindow && !isMiniPlayerMode) {
    previousBounds = mainWindow.getBounds();
    isMiniPlayerMode = true;
    mainWindow.setMinimumSize(300, 100);
    mainWindow.setBounds({ width: 320, height: 420 });
    mainWindow.setAlwaysOnTop(true);
    mainWindow.webContents.send('mini-player-mode', true);
  }
});

ipcMain.on('exit-mini-player', () => {
  if (mainWindow && isMiniPlayerMode) {
    isMiniPlayerMode = false;
    mainWindow.setAlwaysOnTop(false);
    mainWindow.setMinimumSize(800, 600);
    mainWindow.setBounds(previousBounds);
    mainWindow.webContents.send('mini-player-mode', false);
  }
});

function createLyricsOverlayWindow() {
  if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
    lyricsOverlayWindow.showInactive();
    return;
  }

  const { workAreaSize } = screen.getPrimaryDisplay();
  const width = lyricsOverlayBounds?.width || 780;
  const height = lyricsOverlayBounds?.height || 150;
  const x = lyricsOverlayBounds?.x ?? Math.round((workAreaSize.width - width) / 2);
  const y = lyricsOverlayBounds?.y ?? Math.max(40, workAreaSize.height - 190);

  lyricsOverlayWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    minWidth: 360,
    minHeight: 90,
    transparent: true,
    frame: false,
    hasShadow: false,
    skipTaskbar: true,
    resizable: true,
    maximizable: false,
    minimizable: false,
    alwaysOnTop: true,
    focusable: !lyricsOverlayLocked,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
      spellcheck: !performanceConfig.chromiumMemoryFlags,
    },
  });

  lyricsOverlayWindow.setAlwaysOnTop(true, 'screen-saver');
  lyricsOverlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  lyricsOverlayWindow.setIgnoreMouseEvents(lyricsOverlayLocked, { forward: true });

  if (isDev) {
    let baseUrl = 'http://localhost:5173/';
    try {
      const envPath = path.join(__dirname, '../.env');
      if (fs.existsSync(envPath) && fs.readFileSync(envPath, 'utf-8').includes('LOAD_VERCEL=true')) {
        baseUrl = 'https://donpollo-music-desktop.vercel.app/';
      }
    } catch {}
    lyricsOverlayWindow.loadURL(`${baseUrl}#/lyrics-overlay`);
  } else {
    lyricsOverlayWindow.loadFile(path.join(__dirname, '../dist/index.html'), { hash: '/lyrics-overlay' });
  }

  lyricsOverlayWindow.webContents.on('did-finish-load', () => {
    lyricsOverlayWindow?.webContents.send('lyrics-overlay-lock-state', lyricsOverlayLocked);
    if (lastOverlayPayload) {
      lyricsOverlayWindow?.webContents.send('lyrics-overlay-update', lastOverlayPayload);
    }
  });

  lyricsOverlayWindow.on('moved', () => {
    if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
      lyricsOverlayBounds = lyricsOverlayWindow.getBounds();
    }
  });

  lyricsOverlayWindow.on('resized', () => {
    if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
      lyricsOverlayBounds = lyricsOverlayWindow.getBounds();
    }
  });

  lyricsOverlayWindow.on('closed', () => {
    lyricsOverlayWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('lyrics-overlay-state', false);
    }
  });

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('lyrics-overlay-state', true);
    mainWindow.webContents.send('lyrics-overlay-lock-state', lyricsOverlayLocked);
  }
}

function toggleLyricsOverlay() {
  if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
    lyricsOverlayWindow.close();
  } else {
    createLyricsOverlayWindow();
  }
}

function setLyricsOverlayLock(locked: boolean) {
  lyricsOverlayLocked = locked;
  if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
    lyricsOverlayWindow.setFocusable(!locked);
    lyricsOverlayWindow.setIgnoreMouseEvents(locked, { forward: true });
    lyricsOverlayWindow.setAlwaysOnTop(true, 'screen-saver');
    lyricsOverlayWindow.webContents.send('lyrics-overlay-lock-state', locked);
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('lyrics-overlay-lock-state', locked);
  }
}

ipcMain.on('toggle-lyrics-overlay', () => {
  toggleLyricsOverlay();
});

ipcMain.on('close-lyrics-overlay', () => {
  if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
    lyricsOverlayWindow.close();
  }
});

ipcMain.on('lyrics-overlay-sync', (_event, payload) => {
  lastOverlayPayload = payload;
  if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
    lyricsOverlayWindow.webContents.send('lyrics-overlay-update', payload);
  }
});

ipcMain.on('set-lyrics-overlay-lock', (_event, locked: boolean) => {
  setLyricsOverlayLock(!!locked);
});

// ─── DonPollo Island (Dynamic Island Overlay) ────────────────────────────
function createDynamicIslandWindow(openSearchAfterLoad = false) {
  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    dynamicIslandWindow.showInactive();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('dynamic-island-state', true);
    }
    if (openSearchAfterLoad) {
      dynamicIslandWindow.webContents.send('dynamic-island-search-mode');
    }
    return;
  }

  const { workArea, workAreaSize } = screen.getPrimaryDisplay();
  const width = 500;
  const height = 380;
  const x = Math.round(workArea.x + (workAreaSize.width - width) / 2);
  const y = workArea.y;

  dynamicIslandWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    transparent: true,
    frame: false,
    hasShadow: false,
    skipTaskbar: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    alwaysOnTop: true,
    focusable: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
      spellcheck: !performanceConfig.chromiumMemoryFlags,
    },
  });

  dynamicIslandWindow.setAlwaysOnTop(true, 'screen-saver');
  dynamicIslandWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  dynamicIslandWindow.setIgnoreMouseEvents(true, { forward: true });

  if (isDev) {
    let baseUrl = 'http://localhost:5173/';
    try {
      const envPath = path.join(__dirname, '../.env');
      if (fs.existsSync(envPath) && fs.readFileSync(envPath, 'utf-8').includes('LOAD_VERCEL=true')) {
        baseUrl = 'https://donpollo-music-desktop.vercel.app/';
      }
    } catch {}
    dynamicIslandWindow.loadURL(`${baseUrl}#/dynamic-island`);
  } else {
    dynamicIslandWindow.loadFile(path.join(__dirname, '../dist/index.html'), { hash: '/dynamic-island' });
  }

  dynamicIslandWindow.webContents.on('did-finish-load', () => {
    if (lastIslandPayload && dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
      dynamicIslandWindow.webContents.send('dynamic-island-update', lastIslandPayload);
    }
    if (openSearchAfterLoad && dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
      dynamicIslandWindow.webContents.send('dynamic-island-search-mode');
    }
  });

  dynamicIslandWindow.on('app-command', (_e, cmd) => {
    if (!dynamicIslandWindow || dynamicIslandWindow.isDestroyed()) return;
    if (cmd === 'browser-backward') {
      dynamicIslandWindow.webContents.send('dynamic-island-nav', 'back');
    } else if (cmd === 'browser-forward') {
      dynamicIslandWindow.webContents.send('dynamic-island-nav', 'forward');
    }
  });

  dynamicIslandWindow.on('closed', () => {
    dynamicIslandWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('dynamic-island-state', false);
    }
  });

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('dynamic-island-state', true);
  }
}

function destroyDynamicIslandWindow() {
  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    dynamicIslandWindow.close();
    dynamicIslandWindow = null;
  }
}

function toggleDynamicIslandSearch() {
  if (!dynamicIslandWindow || dynamicIslandWindow.isDestroyed()) {
    createDynamicIslandWindow(true);
    return;
  }
  dynamicIslandWindow.webContents.send('dynamic-island-search-mode');
}

ipcMain.on('toggle-dynamic-island', () => {
  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    destroyDynamicIslandWindow();
  } else {
    createDynamicIslandWindow(false);
  }
});

ipcMain.on('set-dynamic-island-enabled', (_event, enabled: boolean) => {
  if (enabled) createDynamicIslandWindow(false);
  else destroyDynamicIslandWindow();
});

ipcMain.on('dynamic-island-sync', (_event, payload) => {
  if (!payload || typeof payload !== 'object') return;
  lastIslandPayload = lastIslandPayload ? { ...lastIslandPayload, ...payload } : payload;
  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    dynamicIslandWindow.webContents.send('dynamic-island-update', payload);
  }
});

ipcMain.on('dynamic-island-request-sync', (event) => {
  if (lastIslandPayload && !event.sender.isDestroyed()) {
    event.sender.send('dynamic-island-update', lastIslandPayload);
  }
});

ipcMain.on('dynamic-island-set-interactive', (_event, interactive: boolean, focusWindow = false) => {
  if (!dynamicIslandWindow || dynamicIslandWindow.isDestroyed()) return;
  dynamicIslandWindow.setIgnoreMouseEvents(!interactive, { forward: true });
  dynamicIslandWindow.setFocusable(Boolean(focusWindow));
  if (focusWindow) {
    dynamicIslandWindow.show();
    dynamicIslandWindow.focus();
  }
});

ipcMain.on('dynamic-island-action', (_event, payload) => {
  const focusActions = new Set(['open-app', 'open-playlist-in-app', 'open-artist-in-app']);
  if (focusActions.has(payload?.action)) {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
    if (payload?.action === 'open-app') return;
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('dynamic-island-action', payload);
  }
});

ipcMain.on('set-minimize-to-miniplayer', (_event, _enabled) => {
  // Deprecated: minimizeToMiniPlayer setting removed from UI
});

ipcMain.on('set-close-to-tray', (event, enabled) => {
  closeToTrayEnabled = enabled;
});

ipcMain.handle('get-playlists', async (_event, discordId) => {
  const qs = discordId ? `?discord_id=${encodeURIComponent(discordId)}` : '';
  const data = await apiJson<{ playlists: any[] }>(`/api/desktop/playlists${qs}`);
  return data ? data.playlists : null;
});

ipcMain.handle('save-playlist', async (_event, pl) => {
  const data = await apiJson<{ success: boolean }>('/api/desktop/playlists/save', {
    method: 'POST',
    body: JSON.stringify(pl),
  });
  return Boolean(data?.success);
});

ipcMain.handle('get-playlist-activity', async (_event, playlistId: string, limit = 40) => {
  if (!playlistId) return [];
  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 40));
  const data = await apiJson<{ activity?: any[] }>(
    `/api/desktop/playlists/${encodeURIComponent(playlistId)}/activity?limit=${safeLimit}`
  );
  return Array.isArray(data?.activity) ? data!.activity : [];
});

// ─── USER PROFILE IPC ──────────────────────────────────────────────────────
ipcMain.handle('get-profile', async (_event, discordId) => {
  if (!discordId) return null;
  return await apiJson(`/api/desktop/profile/${encodeURIComponent(discordId)}`);
});

ipcMain.handle('update-banner', async (_event, discordId, bannerUrl) => {
  const data = await apiJson<{ success: boolean }>('/api/desktop/profile/banner', {
    method: 'POST',
    body: JSON.stringify({ discordId, bannerUrl: bannerUrl || null }),
  });
  return Boolean(data?.success);
});

ipcMain.handle('admin-get-overview', async () => {
  if (!currentActiveDiscordId) return null;
  return await apiJson(`/api/admin/overview?admin_id=${encodeURIComponent(currentActiveDiscordId)}`);
});

ipcMain.handle('admin-get-user', async (_event, targetId) => {
  if (!currentActiveDiscordId || !targetId) return null;
  return await apiJson(`/api/admin/user/${encodeURIComponent(targetId)}?admin_id=${encodeURIComponent(currentActiveDiscordId)}`);
});

ipcMain.handle('admin-get-qa-pending', async () => {
  if (!currentActiveDiscordId) return { submissions: [] };
  const data = await apiJson(`/api/lyrics/qa/pending?admin_id=${encodeURIComponent(currentActiveDiscordId)}`);
  return data || { submissions: [] };
});

ipcMain.handle('admin-review-qa', async (_event, submissionId, action, note) => {
  if (!currentActiveDiscordId) return { success: false, error: 'Unauthorized' };
  const data = await apiJson('/api/lyrics/qa/review', {
    method: 'POST',
    body: JSON.stringify({ admin_id: currentActiveDiscordId, submission_id: submissionId, action, note: note || undefined }),
  });
  return data || { success: false, error: 'Gagal memproses QA' };
});

ipcMain.handle('admin-get-badges', async () => {
  if (!currentActiveDiscordId) return [];
  const data = await apiJson<{ badges: any[] }>(`/api/admin/badges?admin_id=${encodeURIComponent(currentActiveDiscordId)}`);
  return Array.isArray(data?.badges) ? data!.badges : [];
});

ipcMain.handle('admin-create-badge', async (_event, payload) => {
  if (!currentActiveDiscordId) return { success: false, error: 'Unauthorized' };
  const data = await apiJson('/api/admin/badges', {
    method: 'POST',
    body: JSON.stringify({ ...payload, admin_id: currentActiveDiscordId }),
  });
  return data || { success: false, error: 'Gagal membuat badge' };
});

ipcMain.handle('admin-delete-badge', async (_event, badgeId) => {
  if (!currentActiveDiscordId || !badgeId) return { success: false };
  const data = await apiJson(`/api/admin/badges/${encodeURIComponent(badgeId)}?admin_id=${encodeURIComponent(currentActiveDiscordId)}`, {
    method: 'DELETE',
  });
  return data || { success: false };
});

ipcMain.handle('admin-toggle-user-badge', async (_event, targetDiscordId, badgeId, grant) => {
  const actorId = currentActiveDiscordId;
  if (!actorId || !targetDiscordId || !badgeId) return { success: false };
  const data = await apiJson(`/api/admin/user/${encodeURIComponent(targetDiscordId)}/badge`, {
    method: 'POST',
    body: JSON.stringify({ admin_id: actorId, badge_id: badgeId, grant: Boolean(grant) }),
  });
  return data || { success: false };
});

ipcMain.handle('create-share-code', async (_event, playlist) => {
  return await apiJson('/api/desktop/share-code', {
    method: 'POST',
    body: JSON.stringify(playlist),
  });
});

ipcMain.handle('resolve-share-code', async (_event, code) => {
  if (!code) return null;
  const data = await apiJson<{ playlist: any }>(`/api/desktop/share-code/${encodeURIComponent(String(code).trim().toUpperCase())}`);
  return data ? data.playlist : null;
});

ipcMain.handle('get-user-percentile', async (_event, discordId) => {
  if (!discordId) return 50;
  const data = await apiJson<{ percentile: number }>(`/api/desktop/percentile/${encodeURIComponent(discordId)}`);
  return typeof data?.percentile === 'number' ? data.percentile : 50;
});

ipcMain.handle('update-profile', async (_event, profileData) => {
  if (profileData?.discordId) currentActiveDiscordId = profileData.discordId;
  const data = await apiJson<{ success: boolean }>('/api/desktop/profile/update', {
    method: 'POST',
    body: JSON.stringify(profileData),
  });
  return Boolean(data?.success);
});

ipcMain.handle('toggle-follow', async (_event, discordId, targetId) => {
  const data = await apiJson<{ following: any }>('/api/desktop/profile/toggle-follow', {
    method: 'POST',
    body: JSON.stringify({ discordId, targetId }),
  });
  return data ? data.following : null;
});

ipcMain.handle('toggle-save-playlist', async (_event, discordId, playlistId) => {
  const data = await apiJson<{ savedPlaylists: any }>('/api/desktop/profile/toggle-save-playlist', {
    method: 'POST',
    body: JSON.stringify({ discordId, playlistId }),
  });
  return data ? data.savedPlaylists : null;
});

ipcMain.handle('delete-playlist', async (_event, id) => {
  if (!id) return false;
  const data = await apiJson<{ success: boolean }>(`/api/desktop/playlists/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return Boolean(data?.success);
});

// PRESENCE & PARTY IPC HANDLERS
ipcMain.handle('update-presence', async (_event, data) => {
  const { discordId, currentSong } = data || {};
  if (discordId) currentActiveDiscordId = discordId;

  if (currentSong) {
    updateTrayMenu(currentSong.title || 'Unknown', !!currentSong.isPlaying);
    updateThumbar(!!currentSong.isPlaying, true);
  } else {
    updateTrayMenu('Not Playing', false);
    updateThumbar(false, false);
  }

  const res = await apiJson<{ success: boolean }>('/api/desktop/presence/update', {
    method: 'POST',
    body: JSON.stringify(data || {}),
  });
  return Boolean(res?.success);
});

const discordAvatarCache = new Map<string, { avatarUrl: string, username?: string, globalName?: string, timestamp: number }>();

function setDiscordAvatarCacheEntry(id: string, entry: { avatarUrl: string, username?: string, globalName?: string, timestamp: number }) {
  if (performanceConfig.autoTrimMemory && discordAvatarCache.size >= 100 && !discordAvatarCache.has(id)) {
    const firstKey = discordAvatarCache.keys().next().value;
    if (firstKey !== undefined) discordAvatarCache.delete(firstKey);
  }
  discordAvatarCache.set(id, entry);
}

async function fetchDiscordUserLive(discordId: string): Promise<{ avatarUrl: string, username?: string, globalName?: string, avatar?: string | null } | null> {
  if (!discordId) return null;

  const cached = discordAvatarCache.get(discordId);
  if (cached && cached.avatarUrl && (Date.now() - cached.timestamp < 15 * 60 * 1000)) {
    return cached;
  }

  // 1. Primary: Query backend API (keeps Bot token securely on VPS and self-heals MySQL for all users)
  try {
    const apiData = await apiJson<{ user?: { avatarUrl?: string; username?: string; globalName?: string; avatar?: string | null } | null }>(
      `/api/desktop/discord/user/${encodeURIComponent(discordId)}`
    );
    if (apiData?.user?.avatarUrl) {
      const entry = {
        avatarUrl: apiData.user.avatarUrl,
        username: apiData.user.username,
        globalName: apiData.user.globalName,
        timestamp: Date.now(),
      };
      setDiscordAvatarCacheEntry(discordId, entry);
      return { ...entry, avatar: apiData.user.avatar };
    }
  } catch { }

  // 2. Dev fallback: Direct Discord Bot API if local .env has DISCORD_TOKEN
  const token = process.env.DISCORD_TOKEN;
  if (!token) return cached || null;

  setDiscordAvatarCacheEntry(discordId, {
    avatarUrl: cached?.avatarUrl || '',
    username: cached?.username,
    globalName: cached?.globalName,
    timestamp: Date.now()
  });

  try {
    const res = await fetch(`https://discord.com/api/v10/users/${discordId}`, {
      headers: { Authorization: `Bot ${token}` }
    });
    if (res.ok) {
      const data: any = await res.json();
      const ext = data.avatar && String(data.avatar).startsWith('a_') ? 'gif' : 'png';
      const avatarUrl = data.avatar
        ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.${ext}`
        : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(data.id) >> 22n) % 6n)}.png`;

      const entry = {
        avatarUrl,
        username: data.username,
        globalName: data.global_name,
        timestamp: Date.now()
      };
      setDiscordAvatarCacheEntry(discordId, entry);
      return { ...entry, avatar: data.avatar || null };
    }
  } catch (e) {
    console.error(`Failed to fetch Discord user live for ${discordId}:`, e);
  }
  return cached || null;
}

ipcMain.handle('get-live-discord-avatar', async (_event, discordId) => {
  if (!discordId) return null;
  const live = await fetchDiscordUserLive(discordId);
  return live ? live.avatarUrl : null;
});

ipcMain.handle('get-live-discord-user', async (_event, discordId) => {
  if (!discordId) return null;
  return await fetchDiscordUserLive(discordId);
});

ipcMain.handle('get-online-users', async (_event, currentUserId) => {
  const qs = currentUserId ? `?current_user_id=${encodeURIComponent(currentUserId)}` : '';
  const data = await apiJson<{ users: any[] }>(`/api/desktop/presence/online${qs}`);
  return Array.isArray(data?.users) ? data!.users : [];
});

// UNIFIED PRESENCE SYNC: 1 single HTTP round-trip via api.py!
ipcMain.handle('unified-presence-sync', async (_event, payload: any) => {
  const { presenceData, discordId } = payload || {};
  if (presenceData && discordId) {
    currentActiveDiscordId = discordId;
    const { currentSong } = presenceData;
    if (currentSong) {
      updateTrayMenu(currentSong.title || 'Unknown', !!currentSong.isPlaying);
      updateThumbar(!!currentSong.isPlaying, true);
    } else {
      updateTrayMenu('Not Playing', false);
      updateThumbar(false, false);
    }
  }

  const data = await apiJson<any>('/api/desktop/presence/unified-sync', {
    method: 'POST',
    body: JSON.stringify(payload || {}),
  });
  if (!data) {
    return {
      onlineUsers: [],
      joinRequests: { incoming: [], outgoing: [] },
      collabInvites: [],
      queueRequests: [],
      syncError: true,
    };
  }
  return data;
});

// SET CUSTOM STATUS IPC
ipcMain.handle('set-custom-status', async (_event, { discordId, customStatus }: { discordId: string, customStatus: string }) => {
  if (!discordId) return false;
  const res = await apiJson<{ success: boolean }>('/api/desktop/presence/custom-status', {
    method: 'POST',
    body: JSON.stringify({ discordId, customStatus: customStatus || null }),
  });
  return Boolean(res?.success);
});

// QUEUE REQUESTS IPC
ipcMain.handle('send-queue-request', async (_event, hostId, guestId, guestName, songData) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/queue-request', {
    method: 'POST',
    body: JSON.stringify({ hostId, guestId, guestName, songData }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('poll-queue-requests', async (_event, hostId) => {
  if (!hostId) return [];
  const data = await apiJson<{ requests: any[] }>(`/api/desktop/queue-requests?host_id=${encodeURIComponent(hostId)}`);
  return Array.isArray(data?.requests) ? data!.requests : [];
});

ipcMain.handle('respond-queue-request', async (_event, requestId, status) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/queue-request/respond', {
    method: 'POST',
    body: JSON.stringify({ requestId, status }),
  });
  return Boolean(res?.success);
});

// JOIN REQUESTS IPC
ipcMain.handle('send-join-request', async (_event, hostId, guestId, guestName) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/join-request', {
    method: 'POST',
    body: JSON.stringify({ hostId, guestId, guestName }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('kick-user', async (_event, hostId, guestId) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/kick-user', {
    method: 'POST',
    body: JSON.stringify({ hostId, guestId }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('poll-join-requests', async (_event, userId) => {
  if (!userId) return { incoming: [], outgoing: [] };
  const data = await apiJson<any>(`/api/desktop/join-requests?user_id=${encodeURIComponent(userId)}`);
  return data || { incoming: [], outgoing: [] };
});

ipcMain.handle('respond-join-request', async (_event, requestId, status) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/join-request/respond', {
    method: 'POST',
    body: JSON.stringify({ requestId, status }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('send-collab-invite', async (_event, playlistId, playlistName, hostId, hostName, guestId) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/collab-invite', {
    method: 'POST',
    body: JSON.stringify({ playlistId, playlistName, hostId, hostName, guestId }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('poll-collab-invites', async (_event, userId) => {
  if (!userId) return [];
  const data = await apiJson<{ invites: any[] }>(`/api/desktop/collab-invites?user_id=${encodeURIComponent(userId)}`);
  return Array.isArray(data?.invites) ? data!.invites : [];
});

ipcMain.handle('respond-collab-invite', async (_event, inviteId, status) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/collab-invite/respond', {
    method: 'POST',
    body: JSON.stringify({ inviteId, status }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('host-party', async (_event, partyId, hostDiscordId, song, currentTime, isPlaying) => {
  const res = await apiJson<{ success: boolean }>('/api/desktop/party/host', {
    method: 'POST',
    body: JSON.stringify({ partyId, hostDiscordId, song, currentTime, isPlaying }),
  });
  return Boolean(res?.success);
});

ipcMain.handle('get-party-state', async (_event, partyId) => {
  if (!partyId) return null;
  const data = await apiJson<{ party: any }>(`/api/desktop/party/${encodeURIComponent(partyId)}`);
  return data ? data.party : null;
});

ipcMain.handle('delete-party', async (_event, partyId) => {
  if (!partyId) return false;
  const res = await apiJson<{ success: boolean }>(`/api/desktop/party/${encodeURIComponent(partyId)}`, {
    method: 'DELETE',
  });
  return Boolean(res?.success);
});

ipcMain.handle('send-party-message', async (_event, payload: {
  partyId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  type: 'chat' | 'reaction';
  content: string;
}) => {
  const data = await apiJson<{ message: any }>('/api/desktop/party/message', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data ? data.message : null;
});

ipcMain.handle('poll-party-messages', async (_event, partyId: string, afterId: number = 0) => {
  if (!partyId) return [];
  const data = await apiJson<{ messages: any[] }>(`/api/desktop/party/${encodeURIComponent(partyId)}/messages?after_id=${encodeURIComponent(String(afterId || 0))}`);
  return Array.isArray(data?.messages) ? data!.messages : [];
});

// DISCORD RPC
const clientId = process.env.VITE_DISCORD_CLIENT_ID || '1257064052203458712';
DiscordRPC.register(clientId);
const rpc = new DiscordRPC.Client({ transport: 'ipc' });

let rpcReady = false;
let currentActivity: any = null;

rpc.on('ready', () => {
  rpcReady = true;
  if (currentActivity) {
    rpc.setActivity(currentActivity).catch(console.error);
  }
});

if (!performanceConfig.disableSocialSync) {
  rpc.login({ clientId }).catch(console.error);
}

function cleanSongTitle(title: string): string {
  if (!title) return '';
  let cleaned = title.replace(/\s*\(.*?\b(official|music video|mv|lyric|audio|live|performance|vizualizer|visualizer)\b.*?\)/ig, '');
  cleaned = cleaned.replace(/\s*\[.*?\b(official|music video|mv|lyric|audio|live|performance|vizualizer|visualizer)\b.*?\]/ig, '');
  cleaned = cleaned.replace(/\s*(official|music video|mv|lyric video|lyric|audio|live|performance|vizualizer|visualizer)\s*/ig, '');
  cleaned = cleaned.replace(/【.*?】/g, '');
  return cleaned.trim();
}

ipcMain.on('set-activity', (event, song, extraData) => {
  // extraData: { discordId, username, partyId, isGuest, hostUsername, progress, duration }
  const d = extraData || {};
  const VERCEL_URL = 'https://donpollo-music-desktop.vercel.app';
  const now = Date.now();

  if (!song) {
    // Idle / browsing state
    currentActivity = {
      type: 2, // Listening
      details: 'Don Pollo Music',
      state: 'Browsing...',
      startTimestamp: new Date(),
      largeImageKey: 'logo',
      largeImageText: 'Don Pollo Music',
      instance: false,
    };
  } else {
    const cleanTitle = cleanSongTitle(song.title);
    const isPlaying = d.isPlaying !== false;
    const progressMs = Math.floor((d.progress || 0) * 1000);
    const durationMs = Math.floor((d.duration || 0) * 1000);

    // Progress bar: only pass start/end timestamps while playing so Discord stops advancing when paused
    const startTimestamp = isPlaying && durationMs > 0 ? new Date(now - progressMs) : undefined;
    const endTimestamp = isPlaying && durationMs > 0 ? new Date(now - progressMs + durationMs) : undefined;
    const VERCEL_URL = 'https://donpollo-music-desktop.vercel.app';
    const targetListenId = d.hostId || d.partyId || d.discordId;
    const targetListenName = d.isGuest ? d.hostUsername : d.username;
    const listenUrl = targetListenId
      ? `${VERCEL_URL}/listen?u=${targetListenId}${targetListenName ? '&name=' + encodeURIComponent(targetListenName) : ''}`
      : null;

    const artistName = song.artist || 'Unknown Artist';
    const peersCount = Number(d.partyPeersCount || 0);
    const friendLabel = peersCount > 1 ? 'friends' : 'friend';
    const baseState = d.isGuest || (d.partyId && d.partyId === d.discordId)
      ? `${artistName} • 🎧 with ${friendLabel}`
      : artistName;
    const activityState = isPlaying ? baseState : `⏸️ Paused • ${baseState}`;

    currentActivity = {
      type: 2, // 2 = Listening to
      details: cleanTitle,
      state: activityState,
      largeImageKey: song.thumbnail || 'logo',
      ...(song.album && song.album.trim().toLowerCase() !== cleanTitle.toLowerCase() ? { largeImageText: song.album } : {}),
      smallImageKey: 'logo',
      smallImageText: isPlaying ? 'Don Pollo Music' : 'Paused',
      ...(startTimestamp ? { startTimestamp } : {}),
      ...(endTimestamp ? { endTimestamp } : {}),
      instance: false,
      ...(listenUrl ? {
        buttons: [
          { label: 'Listen Along', url: listenUrl },
        ]
      } : {}),
    };
  }

  if (rpcReady && !performanceConfig.disableSocialSync) {
    rpc.setActivity(currentActivity).catch(console.error);
  }
});

ipcMain.on('clear-activity', () => {
  if (rpcReady) {
    rpc.clearActivity().catch(console.error);
  }
});

type YtmArtistInfo = { name: string; avatar: string; subtitle: string; browseId?: string; verified?: boolean };
const ytmArtistCache = new Map<string, YtmArtistInfo[]>();
const YTM_ARTIST_CACHE_MAX = 80;

function parseArtistAudienceCount(subtitle: string): number {
  if (!subtitle) return 0;
  const s = subtitle.toLowerCase().replace(/,/g, '.');
  const m = s.match(/(\d+(?:\.\d+)?)\s*(b|m|jt|k|rb|万|억|만)?/);
  if (!m) return 0;
  const val = parseFloat(m[1]);
  if (isNaN(val)) return 0;
  const unit = m[2] || '';
  if (unit === 'b') return val * 1_000_000_000;
  if (unit === 'm' || unit === 'jt') return val * 1_000_000;
  if (unit === 'k' || unit === 'rb') return val * 1_000;
  if (unit === '万' || unit === '만') return val * 10_000;
  if (unit === '억') return val * 100_000_000;
  return val;
}

function isMonthlyAudienceSubtitle(subtitle: string): boolean {
  return /monthly|bulanan|月間|월간/i.test(subtitle || '');
}

async function fetchYtmBrowseArtistMeta(browseId: string, hl = 'en'): Promise<{ name?: string; subtitle?: string; avatar?: string } | null> {
  try {
    if (!browseId) return null;
    const res = await fetch('https://music.youtube.com/youtubei/v1/browse?prettyPrint=false', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Origin': 'https://music.youtube.com',
        'Referer': 'https://music.youtube.com/',
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB_REMIX',
            clientVersion: '1.20240101.01.00',
            hl: hl || 'en',
            gl: 'ID',
          },
        },
        browseId,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data: any = await res.json();
    const hdr = data?.header?.musicImmersiveHeaderRenderer || data?.header?.musicVisualHeaderRenderer;
    if (!hdr) return null;
    const name = (hdr.title?.runs || []).map((x: any) => x?.text || '').join('').trim();
    const monthly = (hdr.monthlyListenerCount?.runs || []).map((x: any) => x?.text || '').join('').trim();
    const thumbs = hdr.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || [];
    let avatar = thumbs[thumbs.length - 1]?.url || '';
    if (avatar.startsWith('//')) avatar = `https:${avatar}`;
    if (avatar) {
      avatar = avatar.replace(/=w\d+-h\d+.*/, '=w544-h544-p-l90-rj').replace(/=s\d+.*/, '=s544-c-k-c0x00ffffff-no-rj');
    }
    return { name: name || undefined, subtitle: monthly || undefined, avatar: avatar || undefined };
  } catch {
    return null;
  }
}

async function fetchYtmArtistsList(query: string, hl = 'en', limit = 6): Promise<YtmArtistInfo[]> {
  try {
    const cleanQ = String(query || '').trim();
    if (cleanQ.length < 1) return [];
    const cacheKey = `${hl}:${cleanQ.toLowerCase()}`;
    if (ytmArtistCache.has(cacheKey)) {
      return (ytmArtistCache.get(cacheKey) || []).slice(0, limit);
    }

    const commonHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    };

    // 1. Primary source: YouTube Music Artists (WEB_REMIX)
    //    Secondary check: YouTube Official Artist Channels (AUDIO_BADGE) ONLY to verify/rescue missing exact-name YTM artists
    const [ytmRes, ytOfficialRes] = await Promise.allSettled([
      fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', {
        method: 'POST',
        headers: {
          ...commonHeaders,
          'Origin': 'https://music.youtube.com',
          'Referer': 'https://music.youtube.com/',
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: 'WEB_REMIX',
              clientVersion: '1.20240101.01.00',
              hl: hl || 'en',
              gl: 'ID',
            },
          },
          query: cleanQ,
          params: 'EgWKAQIgAWoKEAkQChAFEAMQCQ==',
        }),
        signal: AbortSignal.timeout(7000),
      }).then((r) => (r.ok ? r.json() : null)),
      fetch('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
        method: 'POST',
        headers: {
          ...commonHeaders,
          'Origin': 'https://www.youtube.com',
          'Referer': 'https://www.youtube.com/',
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: 'WEB',
              clientVersion: '2.20240101.00.00',
              hl: hl || 'en',
              gl: 'ID',
            },
          },
          query: cleanQ,
          params: 'EgIQAg%3D%3D',
        }),
        signal: AbortSignal.timeout(7000),
      }).then((r) => (r.ok ? r.json() : null)),
    ]);

    const ytmArtists: YtmArtistInfo[] = [];
    const seenYtm = new Set<string>();

    // Parse YouTube Music Artists FIRST (authoritative YTM avatar, browseId, monthly audience)
    if (ytmRes.status === 'fulfilled' && ytmRes.value) {
      const tabs = ytmRes.value?.contents?.tabbedSearchResultsRenderer?.tabs || [];
      const sections = tabs[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
      for (const sec of sections) {
        const shelf = sec?.musicShelfRenderer;
        if (!shelf?.contents) continue;
        for (const item of shelf.contents.slice(0, 14)) {
          const r = item?.musicResponsiveListItemRenderer;
          if (!r) continue;
          const cols = r.flexColumns || [];
          const name = (cols[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text || '').trim();
          if (!name) continue;
          const rawSub = (cols[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [])
            .map((x: any) => x?.text || '')
            .join('');
          const subtitle = rawSub.replace(/^(Artist|Artis|アーティスト|아티스트)\s*[•·]\s*/i, '').trim();
          const thumbs = r.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || [];
          let avatar = thumbs[thumbs.length - 1]?.url || '';
          if (avatar.startsWith('//')) avatar = `https:${avatar}`;
          if (avatar) {
            avatar = avatar.replace(/=w\d+-h\d+.*/, '=w544-h544-p-l90-rj').replace(/=s\d+.*/, '=s544-c-k-c0x00ffffff-no-rj');
          }
          const browseId = r.navigationEndpoint?.browseEndpoint?.browseId || undefined;
          const dkey = browseId ? `id:${browseId}` : `name:${name.toLowerCase()}`;
          if (seenYtm.has(dkey)) continue;
          seenYtm.add(dkey);
          // On YouTube Music, having a monthly audience count signifies an active/verified YTM Artist profile
          const hasMonthly = isMonthlyAudienceSubtitle(subtitle);
          ytmArtists.push({ name, avatar, subtitle, browseId, verified: hasMonthly });
        }
      }
    }

    // Parse YouTube Official Artist Channels (AUDIO_BADGE) ONLY to:
    // (a) confirm verified status on matching YTM entries, and
    // (b) rescue an exact-name Official Artist Channel missing from YTM search ONLY if YTM Browse confirms it has monthly audience
    const ytBadgeIds = new Set<string>();
    const ytBadgeNames = new Set<string>();
    const exactYtCandidates: YtmArtistInfo[] = [];
    const qLower = cleanQ.toLowerCase();

    if (ytOfficialRes.status === 'fulfilled' && ytOfficialRes.value) {
      const sections = ytOfficialRes.value?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];
      for (const sec of sections) {
        const items = sec?.itemSectionRenderer?.contents || [];
        for (const item of items) {
          const ch = item?.channelRenderer;
          if (!ch) continue;
          const badges: string[] = (ch.ownerBadges || []).map((b: any) => b?.metadataBadgeRenderer?.icon?.iconType || '');
          if (!badges.includes('AUDIO_BADGE')) continue;

          const name = (ch.title?.simpleText || (ch.title?.runs || []).map((x: any) => x?.text || '').join('')).trim();
          if (!name) continue;
          const browseId = ch.channelId || undefined;
          if (browseId) ytBadgeIds.add(browseId);
          ytBadgeNames.add(name.toLowerCase());

          if (name.toLowerCase() === qLower && browseId) {
            const subCandidates = [
              ch.videoCountText?.simpleText || '',
              ch.subscriberCountText?.simpleText || '',
            ].map((s) => String(s || '').trim()).filter((s) => s && !s.startsWith('@'));
            const thumbs = ch.thumbnail?.thumbnails || [];
            let avatar = thumbs[thumbs.length - 1]?.url || '';
            if (avatar.startsWith('//')) avatar = `https:${avatar}`;
            if (avatar) {
              avatar = avatar.replace(/=s\d+.*/, '=s544-c-k-c0x00ffffff-no-rj');
            }
            exactYtCandidates.push({ name, avatar, subtitle: subCandidates[0] || '', browseId, verified: true });
          }
        }
      }
    }

    // Enrich verified flag on existing YTM artists without touching YTM avatar/monthly audience
    for (const a of ytmArtists) {
      if ((a.browseId && ytBadgeIds.has(a.browseId)) || (isMonthlyAudienceSubtitle(a.subtitle) && ytBadgeNames.has(a.name.toLowerCase()))) {
        a.verified = true;
      }
    }

    // If YTM search has NO exact-name artist with monthly audience, verify exact AUDIO_BADGE candidate directly on YouTube Music Browse
    const hasExactYtmMonthly = ytmArtists.some(
      (a) => a.name.toLowerCase() === qLower && isMonthlyAudienceSubtitle(a.subtitle)
    );
    if (!hasExactYtmMonthly && exactYtCandidates.length > 0) {
      const candidate = exactYtCandidates[0];
      if (candidate.browseId && !ytmArtists.some((a) => a.browseId === candidate.browseId)) {
        const ytmMeta = await fetchYtmBrowseArtistMeta(candidate.browseId, hl);
        if (ytmMeta && ytmMeta.subtitle && isMonthlyAudienceSubtitle(ytmMeta.subtitle)) {
          // Verified genuine YouTube Music Artist with monthly audience!
          ytmArtists.unshift({
            name: ytmMeta.name || candidate.name,
            avatar: candidate.avatar || ytmMeta.avatar || '',
            subtitle: ytmMeta.subtitle,
            browseId: candidate.browseId,
            verified: true,
          });
        }
      }
    }

    // Deduplicate same exact lowercase name when one is verified YTM monthly-audience and another is an unverified small duplicate
    const dedupedByName = new Map<string, YtmArtistInfo>();
    for (const a of ytmArtists) {
      const nk = a.name.toLowerCase();
      const prev = dedupedByName.get(nk);
      if (!prev) {
        dedupedByName.set(nk, a);
      } else {
        const aRank = (isMonthlyAudienceSubtitle(a.subtitle) ? 2 : 0) + (a.verified ? 1 : 0);
        const pRank = (isMonthlyAudienceSubtitle(prev.subtitle) ? 2 : 0) + (prev.verified ? 1 : 0);
        if (aRank > pRank || (aRank === pRank && parseArtistAudienceCount(a.subtitle) > parseArtistAudienceCount(prev.subtitle))) {
          dedupedByName.set(nk, a);
        }
      }
    }

    const allCandidates = Array.from(dedupedByName.values());
    const qTokens = qLower.split(/\s+/).filter(Boolean);

    const nameMatchTier = (name: string): number => {
      const n = name.toLowerCase().trim();
      if (n === qLower) return 1000;
      if (n.startsWith(qLower)) return 800;
      if (n.includes(qLower)) return 600;
      if (qTokens.length > 0 && qTokens.every((tok) => n.includes(tok))) return 500;
      if (qTokens.length > 0 && qTokens.some((tok) => tok.length >= 2 && n.includes(tok))) return 300;
      return 0;
    };

    const isVerifiedYtmArtist = (c: YtmArtistInfo): boolean => {
      return isMonthlyAudienceSubtitle(c.subtitle) || Boolean(c.verified);
    };

    const isQualityYtmArtist = (c: YtmArtistInfo): boolean => {
      if (isVerifiedYtmArtist(c)) return true;
      return parseArtistAudienceCount(c.subtitle) >= 5000;
    };

    const directMatches = allCandidates.filter((c) => nameMatchTier(c.name) >= 300);
    const pool = directMatches.length > 0 ? directMatches : allCandidates;
    const verifiedPool = pool.filter(isVerifiedYtmArtist);
    const qualityPool = pool.filter(isQualityYtmArtist);
    const finalPool = verifiedPool.length > 0 ? verifiedPool : (qualityPool.length > 0 ? qualityPool : pool);

    const scored = finalPool.map((c) => {
      const tier = nameMatchTier(c.name);
      const ytmMonthlyBoost = isMonthlyAudienceSubtitle(c.subtitle) ? 700 : 0;
      const verifiedBoost = c.verified ? 150 : 0;
      const audience = parseArtistAudienceCount(c.subtitle);
      const popBoost = audience > 0 ? Math.min(200, Math.log10(Math.max(10, audience)) * 30) : 0;
      return { c, score: tier + ytmMonthlyBoost + verifiedBoost + popBoost };
    });

    scored.sort((a, b) => b.score - a.score);
    const ranked = scored.map((x) => x.c).slice(0, 8);

    if (ytmArtistCache.size >= YTM_ARTIST_CACHE_MAX) {
      const firstKey = ytmArtistCache.keys().next().value;
      if (firstKey !== undefined) ytmArtistCache.delete(firstKey);
    }
    ytmArtistCache.set(cacheKey, ranked);
    return ranked.slice(0, limit);
  } catch (e) {
    console.warn('[search-ytm-artist] failed:', e);
    return [];
  }
}

ipcMain.handle('search-ytm-artist', async (_event, query: string, hl = 'en') => {
  const list = await fetchYtmArtistsList(query, hl, 1);
  return list[0] ?? null;
});

ipcMain.handle('search-ytm-artists', async (_event, query: string, hl = 'en', limit = 6) => {
  return fetchYtmArtistsList(query, hl, Math.max(1, Math.min(10, Number(limit) || 6)));
});

ipcMain.handle('fetch-url', async (_event, url: string) => {
  if (!isAllowedFetchUrl(url)) {
    throw new Error('Blocked URL');
  }
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36' },
      signal: AbortSignal.timeout(10000),
    });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (err: any) {
    throw err;
  }
});
ipcMain.handle('fetch-text', async (_event, url: string) => {
  if (!isAllowedFetchUrl(url)) {
    throw new Error('Blocked URL');
  }
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'DonPollo/1.0' }, signal: AbortSignal.timeout(10000) });
    return await res.text();
  } catch (err: any) {
    throw err;
  }
});

ipcMain.handle('fetch-image-data-url', async (_event, url: string) => {
  try {
    if (!url || typeof url !== 'string') return null;
    if (url.startsWith('data:image/')) return url;
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const res = await fetch(parsed.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const mime = res.headers.get('content-type')?.split(';')[0]?.trim() || 'image/jpeg';
    if (!mime.startsWith('image/')) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > 8 * 1024 * 1024) return null;
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
});

ipcMain.handle('save-image-data-url', async (_event, dataUrl: string, defaultName = 'donpollo-wrapped.png') => {
  try {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) {
      return { saved: false };
    }
    const safeName = sanitizeSaveFileName(defaultName);
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow!, {
      title: 'Simpan DonPollo Wrapped Card',
      defaultPath: path.join(app.getPath('pictures'), safeName),
      filters: [{ name: 'PNG Image', extensions: ['png'] }],
    });
    if (canceled || !filePath) return { saved: false, canceled: true };
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
    return { saved: true, filePath };
  } catch (err) {
    console.error('Failed to save wrapped image:', err);
    return { saved: false };
  }
});

ipcMain.handle('copy-image-data-url', async (_event, dataUrl: string) => {
  try {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return { copied: false };
    }
    const img = nativeImage.createFromDataURL(dataUrl);
    if (img.isEmpty()) return { copied: false };
    clipboard.writeImage(img);
    return { copied: true };
  } catch (err) {
    console.error('Failed to copy wrapped image:', err);
    return { copied: false };
  }
});

// ── YouTube Music Search via Innertube API ──────────────────────────────────
// Uses YouTube Music's internal API to return proper audio results (album art, 
// no MV thumbnails, correct studio durations)
ipcMain.handle('search-ytmusic', async (event, query: string, limit: number = 10) => {
  try {
    const YTMUSIC_API = 'https://music.youtube.com/youtubei/v1/search?prettyPrint=false';
    const payload = {
      context: {
        client: {
          clientName: 'WEB_REMIX',
          clientVersion: '1.20240101.01.00',
          hl: 'id',
          gl: 'ID',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36'
        }
      },
      query,
      params: 'EgWKAQIIAWoKEAMQBBAJEAoQBQ%3D%3D' // filter: songs only
    };

    const res = await fetch(YTMUSIC_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
        'Origin': 'https://music.youtube.com',
        'Referer': 'https://music.youtube.com/',
        'X-Youtube-Client-Name': '67',
        'X-Youtube-Client-Version': '1.20240101.01.00'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`YTMusic API error: ${res.status}`);
    const data: any = await res.json();

    // Parse the nested response structure
    const results: any[] = [];
    const tabs = data?.contents?.tabbedSearchResultsRenderer?.tabs;
    if (!tabs) return { results: [] };

    for (const tab of tabs) {
      const sectionList = tab?.tabRenderer?.content?.sectionListRenderer?.contents;
      if (!sectionList) continue;
      for (const section of sectionList) {
        const items = section?.musicShelfRenderer?.contents || (section?.musicCardShelfRenderer ? [section.musicCardShelfRenderer] : []);
        for (const item of items) {
          const renderer = item?.musicResponsiveListItemRenderer || item?.musicTwoRowItemRenderer;
          if (!renderer) continue;

          // Extract video ID
          const videoId = renderer.playlistItemData?.videoId ||
            renderer.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.navigationEndpoint?.watchEndpoint?.videoId ||
            renderer.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchEndpoint?.videoId;
          if (!videoId) continue;

          // Extract title
          const titleRuns = renderer.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
          const title = titleRuns.map((r: any) => r.text).join('');

          // Extract artist
          const subRuns = renderer.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
          const artist = subRuns.filter((r: any) => r.navigationEndpoint?.browseEndpoint?.browseEndpointContextSupportedConfigs?.browseEndpointContextMusicConfig?.pageType === 'MUSIC_PAGE_TYPE_ARTIST').map((r: any) => r.text).join(', ') || subRuns.map((r: any) => r.text).join('').replace(/·.*$/, '').trim();

          // Extract duration
          const durationText = renderer.fixedColumns?.[0]?.musicResponsiveListItemFixedColumnRenderer?.text?.runs?.[0]?.text || '';
          let duration = 0;
          if (durationText) {
            const parts = durationText.split(':').map(Number);
            if (parts.length === 2) duration = parts[0] * 60 + parts[1];
            else if (parts.length === 3) duration = parts[0] * 3600 + parts[1] * 60 + parts[2];
          }

          // Extract thumbnail - YouTube Music thumbnails are album art, not MV screenshots
          const thumbnails = renderer.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails ||
            renderer.thumbnailRenderer?.musicThumbnailRenderer?.thumbnail?.thumbnails || [];
          const thumbnail = thumbnails.sort((a: any, b: any) => (b.width || 0) - (a.width || 0))[0]?.url || '';

          if (title && videoId) {
            results.push({ id: videoId, title, artist, duration, thumbnail, source: 'ytmusic' });
          }
          if (results.length >= limit) break;
        }
        if (results.length >= limit) break;
      }
      if (results.length >= limit) break;
    }

    return { results };
  } catch (err: any) {
    console.error('YTMusic search error:', err.message);
    return { results: [] };
  }
});

// ROMANIZATION IPC (conditional idle unload when user enables autoUnloadKuromoji)
let kuroshiroInstance: any = null;
let kuromojiAnalyzerInstance: any = null;
let KuroshiroClassRef: any = null;
let kuroshiroIdleTimer: NodeJS.Timeout | null = null;
const KUROMOJI_IDLE_MS = 5 * 60 * 1000;
const romanizeCache = new Map<string, string>();
const romanizeLinesCache = new Map<string, any[]>();
const ROMANIZE_CACHE_MAX = 60;
const ROMANIZE_LINES_CACHE_MAX = 40;

function clearKuroshiroMemory() {
  if (kuroshiroIdleTimer) {
    clearTimeout(kuroshiroIdleTimer);
    kuroshiroIdleTimer = null;
  }
  kuroshiroInstance = null;
  kuromojiAnalyzerInstance = null;
}

function scheduleKuroshiroUnloadIfEnabled() {
  if (kuroshiroIdleTimer) {
    clearTimeout(kuroshiroIdleTimer);
    kuroshiroIdleTimer = null;
  }
  if (!performanceConfig.autoUnloadKuromoji) return;
  kuroshiroIdleTimer = setTimeout(() => {
    kuroshiroInstance = null;
    kuromojiAnalyzerInstance = null;
    kuroshiroIdleTimer = null;
  }, KUROMOJI_IDLE_MS);
}

async function ensureKuroshiro() {
  if (!kuroshiroInstance || !kuromojiAnalyzerInstance) {
    const KuroshiroMod = require('kuroshiro');
    const KuromojiMod = require('kuroshiro-analyzer-kuromoji');
    // Handle both ESM default export and direct CJS export
    KuroshiroClassRef = KuroshiroMod.default || KuroshiroMod;
    const KuromojiAnalyzer = KuromojiMod.default || KuromojiMod;
    kuromojiAnalyzerInstance = new KuromojiAnalyzer();
    kuroshiroInstance = new KuroshiroClassRef();
    await kuroshiroInstance.init(kuromojiAnalyzerInstance);
  }
  return {
    kuroshiro: kuroshiroInstance,
    analyzer: kuromojiAnalyzerInstance,
    Util: KuroshiroClassRef?.Util,
  };
}

type RomanizeInputWord = { text: string; startTime?: number; endTime?: number; weight?: number };
type RomanizeInputLine = { text?: string; time?: number; isInstrumental?: boolean; words?: RomanizeInputWord[] };

function buildWordCharTimeline(words: RomanizeInputWord[], fallbackStart: number) {
  const charTimes: { startTime: number; endTime: number }[] = [];
  let stripped = '';
  for (let wi = 0; wi < words.length; wi++) {
    const w = words[wi];
    const wStart = typeof w.startTime === 'number' ? w.startTime : fallbackStart;
    let wEnd: number;
    if (typeof w.endTime === 'number' && w.endTime > wStart) {
      wEnd = w.endTime;
    } else if (
      wi + 1 < words.length &&
      typeof words[wi + 1].startTime === 'number' &&
      (words[wi + 1].startTime as number) > wStart
    ) {
      wEnd = words[wi + 1].startTime as number;
    } else {
      wEnd = wStart + Math.max(0.25, (w.weight || 1) * 0.14);
    }
    const nonWs = Array.from((w.text || '').replace(/\s+/g, ''));
    if (nonWs.length === 0) continue;
    stripped += nonWs.join('');
    const dur = Math.max(0.04, wEnd - wStart);
    for (let k = 0; k < nonWs.length; k++) {
      charTimes.push({
        startTime: Number((wStart + (k / nonWs.length) * dur).toFixed(3)),
        endTime: Number((wStart + ((k + 1) / nonWs.length) * dur).toFixed(3)),
      });
    }
  }
  return { stripped, charTimes };
}

ipcMain.handle('romanize-lyrics', async (_event, text: string, lang: 'ko' | 'ja') => {
  try {
    if (!text) return text;
    if (performanceConfig.disableAutoRomanization) return '';
    const useCache = performanceConfig.autoUnloadKuromoji;
    const cacheKey = useCache ? `${lang}:${text.length}:${text.slice(0, 64)}:${text.slice(-32)}` : '';
    if (useCache) {
      const cached = romanizeCache.get(cacheKey);
      if (cached !== undefined) return cached;
    }

    let result = text;
    if (lang === 'ko') {
      const aromanize = require('aromanize');
      result = aromanize.romanize(text);
    } else if (lang === 'ja') {
      const { kuroshiro } = await ensureKuroshiro();
      result = await kuroshiro.convert(text, { to: 'romaji', mode: 'spaced', romajiSystem: 'hepburn' });
      scheduleKuroshiroUnloadIfEnabled();
    }

    if (useCache) {
      if (romanizeCache.size >= ROMANIZE_CACHE_MAX) {
        const firstKey = romanizeCache.keys().next().value;
        if (firstKey !== undefined) romanizeCache.delete(firstKey);
      }
      romanizeCache.set(cacheKey, result);
    }
    return result;
  } catch (error) {
    console.error('Romanization error:', error);
  }
  return text;
});

ipcMain.handle('romanize-lyrics-lines', async (_event, lines: RomanizeInputLine[], lang: 'ko' | 'ja') => {
  try {
    if (!Array.isArray(lines) || lines.length === 0) return [];
    if (performanceConfig.disableAutoRomanization) return null;

    const useCache = performanceConfig.autoUnloadKuromoji;
    const hasAnyWords = lines.some((l) => Array.isArray(l?.words) && l.words.length > 0);
    const cacheKey = useCache
      ? `${lang}:${hasAnyWords ? 'w' : 'l'}:${lines.length}:${(lines[0]?.text || '').slice(0, 24)}:${(lines[Math.floor(lines.length / 2)]?.text || '').slice(0, 24)}:${(lines[lines.length - 1]?.text || '').slice(0, 24)}`
      : '';
    if (useCache) {
      const cached = romanizeLinesCache.get(cacheKey);
      if (cached !== undefined) return cached;
    }

    const results: { romanizedText?: string; romanizedWords?: { text: string; startTime: number; endTime: number; weight: number }[] }[] =
      lines.map(() => ({}));

    const plainIndices: number[] = [];
    const plainTexts: string[] = [];

    if (lang === 'ko') {
      const aromanize = require('aromanize');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line || line.isInstrumental || !line.text) continue;
        if (Array.isArray(line.words) && line.words.length > 0) {
          const { stripped, charTimes } = buildWordCharTimeline(line.words, line.time || 0);
          if (charTimes.length > 0) {
            const lineNoWsLen = Array.from(line.text.replace(/\s+/g, '')).length;
            const sourceText = lineNoWsLen === charTimes.length
              ? line.text
              : line.words.map((w) => w.text || '').join(' ');
            const tokens = sourceText.trim().split(/\s+/).filter(Boolean);
            const romWords: { text: string; startTime: number; endTime: number; weight: number }[] = [];
            let charCursor = 0;
            for (const tok of tokens) {
              const nChars = Array.from(tok.replace(/\s+/g, '')).length;
              if (nChars === 0) continue;
              const rom = String(aromanize.romanize(tok) || tok).trim();
              const startIdx = Math.min(charCursor, charTimes.length - 1);
              const endIdx = Math.min(charCursor + nChars - 1, charTimes.length - 1);
              charCursor += nChars;
              if (rom) {
                romWords.push({
                  text: rom,
                  startTime: charTimes[startIdx].startTime,
                  endTime: charTimes[endIdx].endTime,
                  weight: Math.max(1, rom.length),
                });
              }
            }
            if (romWords.length > 0) {
              results[i] = {
                romanizedText: romWords.map((w) => w.text).join(' '),
                romanizedWords: romWords,
              };
              continue;
            }
          }
        }
        plainIndices.push(i);
        plainTexts.push(line.text);
      }

      if (plainIndices.length > 0) {
        const combined = aromanize.romanize(plainTexts.join('\n'));
        const split = String(combined || '').split('\n');
        for (let k = 0; k < plainIndices.length; k++) {
          const rom = split[k]?.trim();
          if (rom) results[plainIndices[k]] = { romanizedText: rom };
        }
      }
    } else if (lang === 'ja') {
      const { kuroshiro, analyzer, Util } = await ensureKuroshiro();
      const TRAILING_PUNCT_RE = /^[！!？?、,。.…〜~・」』）)】"'’”]+$/;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line || line.isInstrumental || !line.text) continue;
        if (Array.isArray(line.words) && line.words.length > 0) {
          const { stripped, charTimes } = buildWordCharTimeline(line.words, line.time || 0);
          if (charTimes.length > 0) {
            const lineNoWsLen = Array.from(line.text.replace(/\s+/g, '')).length;
            const sourceText = lineNoWsLen === charTimes.length ? line.text : stripped;
            const rawTokens: any[] = await analyzer.parse(sourceText);

            type MergedToken = { surface: string; reading: string; pos: string; trailingPunct: string; nChars: number };
            const merged: MergedToken[] = [];
            for (const tok of rawTokens) {
              const s = String(tok?.surface_form || '');
              const noWsCount = Array.from(s.replace(/\s+/g, '')).length;
              if (noWsCount === 0) continue;
              const r = tok?.reading && tok.reading !== '*' ? String(tok.reading) : '';
              const pos = String(tok?.pos || '');

              if (TRAILING_PUNCT_RE.test(s) && merged.length > 0) {
                const prev = merged[merged.length - 1];
                prev.trailingPunct += s
                  .replace(/！/g, '!')
                  .replace(/？/g, '?')
                  .replace(/、/g, ',')
                  .replace(/。/g, '.');
                prev.nChars += noWsCount;
                continue;
              }

              if (
                merged.length > 0 &&
                !merged[merged.length - 1].trailingPunct &&
                merged[merged.length - 1].reading.endsWith('ッ') &&
                Util?.hasJapanese?.(s)
              ) {
                const prev = merged[merged.length - 1];
                prev.surface += s;
                prev.reading += r || s;
                prev.pos = 'merged';
                prev.nChars += noWsCount;
                continue;
              }

              merged.push({
                surface: s,
                reading: r,
                pos,
                trailingPunct: '',
                nChars: noWsCount,
              });
            }

            const romWords: { text: string; startTime: number; endTime: number; weight: number }[] = [];
            let charCursor = 0;
            for (const mt of merged) {
              let rom = mt.surface;
              if (mt.pos === '助詞' && mt.surface === 'は') {
                rom = 'wa';
              } else if (mt.pos === '助詞' && mt.surface === 'へ') {
                rom = 'e';
              } else if (mt.pos === '助詞' && mt.surface === 'を') {
                rom = 'o';
              } else if (mt.reading && Util?.hasJapanese?.(mt.surface) && Util?.kanaToHiragna && Util?.kanaToRomaji) {
                rom = Util.kanaToRomaji(Util.kanaToHiragna(mt.reading), 'hepburn');
              } else if (Util?.hasJapanese?.(mt.surface)) {
                rom = await kuroshiro.convert(mt.surface, { to: 'romaji', romajiSystem: 'hepburn' });
              }
              const finalTok = (String(rom || mt.surface).trim() + mt.trailingPunct).trim();
              const startIdx = Math.min(charCursor, charTimes.length - 1);
              const endIdx = Math.min(charCursor + Math.max(1, mt.nChars) - 1, charTimes.length - 1);
              charCursor += mt.nChars;

              if (finalTok) {
                romWords.push({
                  text: finalTok,
                  startTime: charTimes[startIdx].startTime,
                  endTime: charTimes[endIdx].endTime,
                  weight: Math.max(1, finalTok.length),
                });
              }
            }

            if (romWords.length > 0) {
              results[i] = {
                romanizedText: romWords.map((w) => w.text).join(' '),
                romanizedWords: romWords,
              };
              continue;
            }
          }
        }
        plainIndices.push(i);
        plainTexts.push(line.text);
      }

      if (plainIndices.length > 0) {
        const combined = await kuroshiro.convert(plainTexts.join('\n'), {
          to: 'romaji',
          mode: 'spaced',
          romajiSystem: 'hepburn',
        });
        const split = String(combined || '').split('\n');
        for (let k = 0; k < plainIndices.length; k++) {
          const rom = split[k]?.trim();
          if (rom) results[plainIndices[k]] = { romanizedText: rom };
        }
      }

      scheduleKuroshiroUnloadIfEnabled();
    }

    if (useCache) {
      if (romanizeLinesCache.size >= ROMANIZE_LINES_CACHE_MAX) {
        const firstKey = romanizeLinesCache.keys().next().value;
        if (firstKey !== undefined) romanizeLinesCache.delete(firstKey);
      }
      romanizeLinesCache.set(cacheKey, results);
    }
    return results;
  } catch (error) {
    console.error('Word-level romanization error:', error);
    return null;
  }
});

// ─── PERFORMANCE & RAM MANAGEMENT IPC ───
function computeRamMetricsMB() {
  const metrics = app.getAppMetrics();
  let totalKB = 0;
  let browserKB = 0;
  let rendererKB = 0;
  let gpuKB = 0;
  let otherKB = 0;
  for (const m of metrics) {
    const kb = m.memory?.workingSetSize || 0;
    totalKB += kb;
    if (m.type === 'Browser') browserKB += kb;
    else if (m.type === 'Tab' || m.type === 'Sandbox helper') rendererKB += kb;
    else if (m.type === 'GPU') gpuKB += kb;
    else otherKB += kb;
  }
  const toMB = (kb: number) => Math.round(kb / 1024);
  return {
    totalMB: toMB(totalKB),
    browserMB: toMB(browserKB),
    rendererMB: toMB(rendererKB),
    gpuMB: toMB(gpuKB),
    otherMB: toMB(otherKB),
    processCount: metrics.length,
  };
}

ipcMain.handle('get-performance-config', async () => {
  return performanceConfig;
});

ipcMain.handle('set-performance-config', async (_event, nextCfg: Partial<PerformanceConfig>) => {
  const sanitized: PerformanceConfig = {
    ramMode: (nextCfg?.ramMode === 'normal' || nextCfg?.ramMode === 'balanced' || nextCfg?.ramMode === 'ultra' || nextCfg?.ramMode === 'custom')
      ? nextCfg.ramMode
      : 'normal',
    compactThumbnails: Boolean(nextCfg?.compactThumbnails),
    autoUnloadKuromoji: Boolean(nextCfg?.autoUnloadKuromoji),
    pauseWhenHidden: Boolean(nextCfg?.pauseWhenHidden),
    reducedGpuEffects: Boolean(nextCfg?.reducedGpuEffects),
    autoTrimMemory: Boolean(nextCfg?.autoTrimMemory),
    chromiumMemoryFlags: Boolean(nextCfg?.chromiumMemoryFlags),
    disableHardwareAcceleration: Boolean(nextCfg?.disableHardwareAcceleration),
    disableAutoRomanization: Boolean(nextCfg?.disableAutoRomanization),
    disableAnimations: Boolean(nextCfg?.disableAnimations),
    disableVisualizer: Boolean(nextCfg?.disableVisualizer),
    lazyLoadPodcasts: Boolean(nextCfg?.lazyLoadPodcasts),
    disablePrefetch: Boolean(nextCfg?.disablePrefetch),
    disableSocialSync: Boolean(nextCfg?.disableSocialSync),
  };
  performanceConfig = sanitized;
  try {
    const existing = fs.existsSync(appConfigPath) ? JSON.parse(fs.readFileSync(appConfigPath, 'utf-8')) : {};
    existing.performance = sanitized;
    fs.writeFileSync(appConfigPath, JSON.stringify(existing, null, 2));
  } catch (e) {
    console.error('Failed to persist performance config:', e);
  }
  if (!sanitized.autoUnloadKuromoji && kuroshiroIdleTimer) {
    clearTimeout(kuroshiroIdleTimer);
    kuroshiroIdleTimer = null;
  }
  if (sanitized.disableAutoRomanization) {
    clearKuroshiroMemory();
    romanizeCache.clear();
    romanizeLinesCache.clear();
  }
  if (sanitized.disableSocialSync && rpcReady) {
    try { rpc.clearActivity().catch(() => {}); } catch { }
  }
  return sanitized;
});

ipcMain.handle('get-ram-usage', async () => {
  return computeRamMetricsMB();
});

ipcMain.handle('trim-memory-now', async () => {
  const before = computeRamMetricsMB();
  try {
    await session.defaultSession.clearCache();
  } catch { }
  clearKuroshiroMemory();
  romanizeCache.clear();
  romanizeLinesCache.clear();
  discordAvatarCache.clear();
  await new Promise((r) => setTimeout(r, 250));
  const after = computeRamMetricsMB();
  return {
    beforeMB: before.totalMB,
    afterMB: after.totalMB,
    freedMB: Math.max(0, before.totalMB - after.totalMB),
    metrics: after,
  };
});

ipcMain.handle('relaunch-app', async () => {
  if (isDev) {
    // In `npm run dev` (`concurrently -k`), app.exit(0) would kill Vite too.
    // Reload windows cleanly instead so dev session stays alive!
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.reloadIgnoringCache();
    }
    if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
      lyricsOverlayWindow.webContents.reloadIgnoringCache();
    }
    return { mode: 'dev-reload' };
  }
  try {
    isQuitting = true;
    isCleanupDone = true;
    if (currentActiveDiscordId) {
      await notifyOffline(currentActiveDiscordId);
    }
  } catch { }
  app.relaunch();
  app.exit(0);
  return { mode: 'relaunch' };
});

// CACHING SYSTEM
const CACHE_LIMIT_BYTES = 1024 * 1024 * 1024; // 1 GB
let cacheDir = path.join(app.getPath('userData'), 'AudioCache');

const configPath = path.join(app.getPath('userData'), 'config.json');
try {
  if (fs.existsSync(configPath)) {
    const configData = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (configData.cacheDir) {
      cacheDir = configData.cacheDir;
    }
  }
} catch (e) {
  console.error('Failed to load config.json', e);
}

let metadataPath = path.join(cacheDir, 'metadata.json');

function ensureCacheDir() {
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
  metadataPath = path.join(cacheDir, 'metadata.json');
}
ensureCacheDir();

function getCachedMetadata() {
  try {
    if (fs.existsSync(metadataPath)) {
      const data = fs.readFileSync(metadataPath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) { }
  return [];
}

function saveCachedMetadata(data: any[]) {
  try {
    fs.writeFileSync(metadataPath, JSON.stringify(data, null, 2));
  } catch (e) { }
}

function enforceCacheLimit() {
  fs.readdir(cacheDir, (err, files) => {
    if (err) return;
    let totalSize = 0;
    const fileStats: { filePath: string; size: number; mtime: number; songId: string }[] = [];
    for (const file of files) {
      if (!file.endsWith('.m4a')) continue;
      const filePath = path.join(cacheDir, file);
      try {
        const stats = fs.statSync(filePath);
        totalSize += stats.size;
        fileStats.push({ filePath, size: stats.size, mtime: stats.mtime.getTime(), songId: file.slice(0, -4) });
      } catch {
        // File vanished mid-scan — ignore cleanly
      }
    }

    if (totalSize > CACHE_LIMIT_BYTES) {
      fileStats.sort((a, b) => a.mtime - b.mtime); // Oldest first
      let metadata = getCachedMetadata();
      for (const file of fileStats) {
        try {
          fs.unlink(file.filePath, () => { });
          totalSize -= file.size;
          metadata = metadata.filter((s: any) => s.id !== file.songId);
          if (totalSize <= CACHE_LIMIT_BYTES) break;
        } catch (e) { }
      }
      saveCachedMetadata(metadata);
    }
  });
}

function downloadToCache(songData: any, urlStr: string, sender: any, isTemp: boolean = false, maxRedirects: number = 5) {
  const songId = songData?.id;
  const filePath = resolveSafeCachePath(songId, '.m4a');
  const tempPath = resolveSafeCachePath(songId, '.tmp');
  if (!filePath || !tempPath || !isAllowedFetchUrl(urlStr)) {
    if (sender && !sender.isDestroyed?.()) {
      sender.send('download-error', { id: songId, error: 'Invalid song ID or URL' });
    }
    return;
  }

  // If already fully cached, send completion event and ensure metadata is saved
  if (fs.existsSync(filePath)) {
    const existingStats = (() => { try { return fs.statSync(filePath); } catch { return null; } })();
    const enrichedSong = {
      ...songData,
      downloadedAt: songData.downloadedAt || existingStats?.mtimeMs || Date.now(),
      fileSize: existingStats?.size ?? 0,
    };
    if (!isTemp) {
      const metadata = getCachedMetadata();
      if (!metadata.find((s: any) => s.id === songId)) {
        metadata.push(enrichedSong);
        saveCachedMetadata(metadata);
      }
    }
    if (sender) sender.send('download-cache-complete', enrichedSong);
    return;
  }

  // If tempPath exists, check if it's an abandoned/dead download (> 20s old)
  if (fs.existsSync(tempPath)) {
    try {
      const stats = fs.statSync(tempPath);
      if (Date.now() - stats.mtimeMs > 20000) {
        fs.unlinkSync(tempPath);
      } else {
        // Active download still in progress
        return;
      }
    } catch {
      return;
    }
  }

  const performDownload = (targetUrlStr: string, redirectsLeft: number) => {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrlStr);
    } catch {
      if (fs.existsSync(tempPath)) fs.unlink(tempPath, () => { });
      return;
    }

    const client = parsedUrl.protocol === 'https:' ? https : http;
    const req = client.get(targetUrlStr, (response) => {
      // Follow redirects (301, 302, 303, 307, 308)
      if ([301, 302, 303, 307, 308].includes(response.statusCode || 0) && response.headers.location && redirectsLeft > 0) {
        response.resume();
        const nextUrl = new URL(response.headers.location, targetUrlStr).toString();
        performDownload(nextUrl, redirectsLeft - 1);
        return;
      }

      // Only save if status is OK
      if (response.statusCode === 200) {
        const totalBytes = parseInt(response.headers['content-length'] || '0', 10);
        let downloadedBytes = 0;
        let downloadAborted = false;

        const cleanupTemp = () => {
          if (fs.existsSync(tempPath)) fs.unlink(tempPath, () => { });
        };

        const fileStream = fs.createWriteStream(tempPath);
        response.on('data', (chunk) => {
          downloadedBytes += chunk.length;
          if (totalBytes > 0 && sender) {
            const progress = Math.round((downloadedBytes / totalBytes) * 100);
            sender.send('download-cache-progress', { songId, progress, songData });
          }
        });
        response.on('aborted', () => {
          downloadAborted = true;
          fileStream.destroy();
          cleanupTemp();
        });
        response.on('error', () => {
          downloadAborted = true;
          fileStream.destroy();
          cleanupTemp();
        });
        response.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(async () => {
            try {
              if (downloadAborted || !response.complete) {
                cleanupTemp();
                return;
              }
              const tmpStat = await fs.promises.stat(tempPath).catch(() => null);
              if (!tmpStat || tmpStat.size < 16384) {
                cleanupTemp();
                return;
              }
              if (totalBytes > 0 && (downloadedBytes !== totalBytes || tmpStat.size !== totalBytes)) {
                console.warn(`[CACHE INCOMPLETE] ${songId}: ${tmpStat.size}/${totalBytes} bytes, discarding.`);
                cleanupTemp();
                return;
              }
              await fs.promises.rename(tempPath, filePath);
              const savedSong = {
                ...songData,
                downloadedAt: Date.now(),
                fileSize: tmpStat.size,
              };
              if (!isTemp) {
                const metadata = getCachedMetadata();
                if (!metadata.find((s: any) => s.id === songId)) {
                  metadata.push(savedSong);
                  saveCachedMetadata(metadata);
                }
              }
              enforceCacheLimit();
              if (sender) sender.send('download-cache-complete', savedSong);
            } catch (e) {
              cleanupTemp();
            }
          });
        });

        fileStream.on('error', () => {
          downloadAborted = true;
          cleanupTemp();
        });
      } else {
        // Non-200 status: consume response data to free memory and clean temp
        response.resume();
        if (fs.existsSync(tempPath)) fs.unlink(tempPath, () => { });
      }
    });

    req.on('error', () => {
      if (fs.existsSync(tempPath)) fs.unlink(tempPath, () => { });
    });

    // 60s inactivity timeout safety against hanging connections
    req.setTimeout(60000, () => {
      req.destroy();
      if (fs.existsSync(tempPath)) fs.unlink(tempPath, () => { });
    });
  };

  performDownload(urlStr, maxRedirects);
}

ipcMain.handle('check-cache', async (_event, songId) => {
  const filePath = resolveSafeCachePath(songId, '.m4a');
  if (!filePath) return false;
  try {
    const stats = await fs.promises.stat(filePath);
    return stats.isFile() && stats.size >= 16384;
  } catch {
    return false;
  }
});

ipcMain.on('cache-audio', (event, songData, url, isSilent, isTemp) => {
  downloadToCache(songData, url, isSilent ? null : event.sender, isTemp);
});

ipcMain.handle('get-downloaded-songs', async () => {
  const metadata = getCachedMetadata();
  return metadata.map((song: any, idx: number) => {
    const filePath = path.join(cacheDir, `${song.id}.m4a`);
    let downloadedAt = typeof song.downloadedAt === 'number' ? song.downloadedAt : 0;
    let fileSize = typeof song.fileSize === 'number' ? song.fileSize : -1;
    let isCorrupt = false;
    try {
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        if (!downloadedAt) downloadedAt = stats.mtimeMs;
        fileSize = stats.size;
        if (stats.size < 16384) isCorrupt = true;
      } else {
        fileSize = 0;
        isCorrupt = true;
      }
    } catch {
      isCorrupt = true;
    }
    return {
      ...song,
      downloadedAt: downloadedAt || idx,
      fileSize,
      isCorrupt,
    };
  });
});

ipcMain.handle('delete-downloaded-song', async (_event, songId) => {
  try {
    const filePath = resolveSafeCachePath(songId, '.m4a');
    if (!filePath) return false;
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
    const metadata = getCachedMetadata();
    const updated = metadata.filter((s: any) => s.id !== songId);
    saveCachedMetadata(updated);
    return true;
  } catch (e) {
    return false;
  }
});

ipcMain.handle('clear-temp-cache', async (event, currentSongId) => {
  try {
    const metadata = getCachedMetadata();
    const keepIds = new Set(metadata.map((s: any) => s.id));
    const files = await fs.promises.readdir(cacheDir);
    for (const file of files) {
      if (file.endsWith('.m4a') || file.endsWith('.tmp')) {
        const songId = file.replace('.m4a', '').replace('.tmp', '');
        if (!keepIds.has(songId) && songId !== currentSongId) {
          await fs.promises.unlink(path.join(cacheDir, file)).catch(() => { });
        }
      }
    }
    return true;
  } catch (e) {
    return false;
  }
});

ipcMain.handle('clear-cache', async () => {
  try {
    const files = await fs.promises.readdir(cacheDir);
    for (const file of files) {
      await fs.promises.unlink(path.join(cacheDir, file)).catch(() => { });
    }
    return true;
  } catch (e) {
    return false;
  }
});

ipcMain.handle('get-cache-size', async () => {
  try {
    const files = fs.readdirSync(cacheDir);
    let totalSize = 0;
    for (const file of files) {
      try {
        totalSize += fs.statSync(path.join(cacheDir, file)).size;
      } catch (err) {
        // Ignore files that no longer exist
      }
    }
    return totalSize;
  } catch (e) {
    return 0;
  }
});

ipcMain.handle('get-cache-path', () => {
  return cacheDir;
});

ipcMain.handle('get-cache-location', () => {
  return cacheDir;
});

ipcMain.handle('select-cache-dir', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory']
  });
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('set-cache-dir', async (event, newPath) => {
  if (newPath === cacheDir) return true;

  try {
    // Save to config
    const configData = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, 'utf-8')) : {};
    configData.cacheDir = newPath;
    fs.writeFileSync(configPath, JSON.stringify(configData, null, 2));

    const oldCacheDir = cacheDir;
    cacheDir = newPath;
    ensureCacheDir();

    // Move existing files
    if (fs.existsSync(oldCacheDir)) {
      const files = fs.readdirSync(oldCacheDir);
      for (const file of files) {
        const oldFile = path.join(oldCacheDir, file);
        const newFile = path.join(newPath, file);
        if (oldFile !== newFile) {
          try {
            fs.copyFileSync(oldFile, newFile);
            fs.unlinkSync(oldFile);
          } catch (e) {
            console.error('Failed to move cache file', file, e);
          }
        }
      }
    }
    return true;
  } catch (e) {
    console.error('Failed to set new cache dir', e);
    return false;
  }
});

// APP LIFECYCLE
ipcMain.on('set-tray-labels', (event, labels) => {
  trayLabels = labels;
});

ipcMain.on('set-thumbar-icons', (event, icons) => {
  thumbarIcons = {
    play: nativeImage.createFromDataURL(icons.play),
    pause: nativeImage.createFromDataURL(icons.pause),
    next: nativeImage.createFromDataURL(icons.next),
    prev: nativeImage.createFromDataURL(icons.prev),
  };
});

ipcMain.on('notify-closing', async (event, discordId) => {
  if (discordId) currentActiveDiscordId = discordId;
  await notifyOffline(discordId || currentActiveDiscordId);
});

// --- Analytics & Wrapped IPC ---
const getAnalyticsPath = () => path.join(app.getPath('userData'), 'analytics.json');
const getMoodPath = () => path.join(app.getPath('userData'), 'mood.json');

function readJsonArraySafe(filePath: string): any[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeWrappedSongTitle(title: string): string {
  return String(title || '')
    .toLowerCase()
    .replace(/\s*(\(|\[)[^)\]]*(official|audio|video|lyric|visualizer|mv|m\/v|remastered|4k|hd|hq|live)[^)\]]*(\)|\])/gi, '')
    .replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g, ' ')
    .trim();
}

function splitWrappedArtists(raw: string): string[] {
  const parts = String(raw || '')
    .split(/\s*(?:,|&|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\/)\s*/i)
    .map(p => p.trim())
    .filter(p => p.length > 0 && p.toLowerCase() !== 'unknown artist');
  return Array.from(new Set(parts));
}

ipcMain.on('track-song', (_event, songData) => {
  try {
    if (!songData || (!songData.title && !songData.id)) return;
    const analyticsPath = getAnalyticsPath();
    const data = readJsonArraySafe(analyticsPath);
    const playSessionKey = typeof songData.playSessionKey === 'string' ? songData.playSessionKey : '';
    const listenedSeconds = typeof songData.listenedSeconds === 'number' && songData.listenedSeconds > 0
      ? Math.round(songData.listenedSeconds)
      : undefined;

    if (playSessionKey) {
      for (let i = data.length - 1; i >= Math.max(0, data.length - 30); i--) {
        if (data[i]?.playSessionKey === playSessionKey) {
          if (listenedSeconds !== undefined) {
            data[i].listenedSeconds = Math.max(data[i].listenedSeconds || 0, listenedSeconds);
          }
          if (songData.youtubeId && !data[i].youtubeId) data[i].youtubeId = songData.youtubeId;
          if ((songData.cover || songData.thumbnail) && !data[i].cover) {
            data[i].cover = songData.cover || songData.thumbnail;
          }
          fs.writeFileSync(`${analyticsPath}.tmp`, JSON.stringify(data));
          fs.renameSync(`${analyticsPath}.tmp`, analyticsPath);
          return;
        }
      }
    }

    const entry = {
      id: songData.id || null,
      youtubeId: songData.youtubeId || null,
      title: songData.title || '',
      artist: songData.artist || 'Unknown Artist',
      cover: songData.cover || songData.thumbnail || '',
      thumbnail: songData.thumbnail || songData.cover || '',
      duration: typeof songData.duration === 'number' ? songData.duration : 0,
      isPodcast: Boolean(songData.isPodcast),
      ...(listenedSeconds !== undefined ? { listenedSeconds } : {}),
      ...(playSessionKey ? { playSessionKey } : {}),
      ...(songData.userId ? { userId: String(songData.userId) } : {}),
      timestamp: Date.now(),
    };
    data.push(entry);
    fs.writeFileSync(`${analyticsPath}.tmp`, JSON.stringify(data));
    fs.renameSync(`${analyticsPath}.tmp`, analyticsPath);
  } catch (err) {
    console.error('Error tracking song:', err);
  }
});

ipcMain.on('track-mood', (_event, payload) => {
  try {
    const mood = typeof payload === 'string' ? payload : payload?.mood;
    if (!mood) return;
    const userId = typeof payload === 'object' && payload?.userId ? String(payload.userId) : undefined;
    const moodPath = getMoodPath();
    const data = readJsonArraySafe(moodPath);
    data.push({ mood, ...(userId ? { userId } : {}), timestamp: Date.now() });
    fs.writeFileSync(`${moodPath}.tmp`, JSON.stringify(data));
    fs.renameSync(`${moodPath}.tmp`, moodPath);
  } catch (err) {
    console.error('Error tracking mood:', err);
  }
});

ipcMain.handle('get-analytics', async (_event, opts?: { year?: number; userId?: string }) => {
  try {
    const rawHistory = readJsonArraySafe(getAnalyticsPath());
    const rawMoods = readJsonArraySafe(getMoodPath());

    const targetYear = opts?.year || new Date().getFullYear();
    const targetUserId = opts?.userId ? String(opts.userId) : null;

    const matchUser = (entry: any) => !targetUserId || !entry?.userId || String(entry.userId) === targetUserId;
    const userHistory = rawHistory.filter(matchUser);
    const userMoods = rawMoods.filter(matchUser);

    const inTargetYear = (entry: any) => {
      if (!entry?.timestamp) return true;
      return new Date(entry.timestamp).getFullYear() === targetYear;
    };

    const yearHistory = userHistory.filter(inTargetYear);
    const useYearFilter = yearHistory.length > 0;
    const history = useYearFilter ? yearHistory : userHistory;
    const moods = useYearFilter ? userMoods.filter(inTargetYear) : userMoods;

    let totalListenSeconds = 0;
    let musicHistoryCount = 0;
    let podcastCount = 0;

    const songCount: Record<string, { song: any; count: number; listenSeconds: number }> = {};
    const artistCount: Record<string, { count: number; listenSeconds: number; cover: string }> = {};

    // Time-based insights (local time of the user's machine)
    const hourCounts: number[] = new Array(24).fill(0);
    const weekdayCounts: number[] = new Array(7).fill(0);
    const monthStats = Array.from({ length: 12 }, () => ({
      plays: 0,
      listenSeconds: 0,
      songs: {} as Record<string, number>,
      artists: {} as Record<string, number>,
      newArtists: 0,
    }));
    const dayKeys = new Set<string>();
    const daySongCount: Record<string, number> = {};
    const artistFirstSeen: Record<string, number> = {};
    const artistSongKeys: Record<string, Set<string>> = {};
    const artistMonthPlays: Record<string, number[]> = {};
    let introEntry: { song: any; timestamp: number; key: string } | null = null;
    let completionSum = 0;
    let completionSamples = 0;
    let skipCount = 0;
    const toDayKey = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    history.forEach(s => {
      if (!s || !s.title || !s.artist) return;
      const playSec = typeof s.listenedSeconds === 'number' && s.listenedSeconds > 0
        ? s.listenedSeconds
        : (typeof s.duration === 'number' && s.duration > 0 ? s.duration : 0);
      totalListenSeconds += playSec;

      if (s.isPodcast) {
        podcastCount++;
        return;
      }

      musicHistoryCount++;
      const artists = splitWrappedArtists(s.artist);
      const primaryArtist = (artists[0] || s.artist || '').toLowerCase().trim();
      const normTitle = normalizeWrappedSongTitle(s.title);
      const songKey = normTitle && primaryArtist
        ? `${normTitle}::${primaryArtist}`
        : String(s.youtubeId || s.id || `${s.title}::${s.artist}`);

      if (!songCount[songKey]) {
        songCount[songKey] = { song: { ...s }, count: 0, listenSeconds: 0 };
      } else {
        // Prefer richer metadata (cover / youtubeId / valid id) if later play resolved it
        const existing = songCount[songKey].song;
        if (!existing.youtubeId && s.youtubeId) existing.youtubeId = s.youtubeId;
        if ((!existing.id || existing.id === 'null') && s.id) existing.id = s.id;
        if (!existing.cover && (s.cover || s.thumbnail)) existing.cover = s.cover || s.thumbnail;
        if (!existing.thumbnail && (s.thumbnail || s.cover)) existing.thumbnail = s.thumbnail || s.cover;
        if ((!existing.duration || existing.duration <= 0) && s.duration > 0) existing.duration = s.duration;
      }
      songCount[songKey].count++;
      songCount[songKey].listenSeconds += playSec;

      const ts = typeof s.timestamp === 'number' && s.timestamp > 0 ? s.timestamp : null;
      const date = ts ? new Date(ts) : null;
      const monthIdx = date ? date.getMonth() : -1;

      if (typeof s.listenedSeconds === 'number' && s.listenedSeconds > 0 && typeof s.duration === 'number' && s.duration > 0) {
        const ratio = Math.min(1, s.listenedSeconds / s.duration);
        completionSum += ratio;
        completionSamples++;
        if (s.listenedSeconds < 30 && ratio < 0.5) skipCount++;
      }

      if (date && ts) {
        hourCounts[date.getHours()]++;
        weekdayCounts[date.getDay()]++;
        const dk = toDayKey(date);
        dayKeys.add(dk);
        const dsKey = `${dk}|${songKey}`;
        daySongCount[dsKey] = (daySongCount[dsKey] || 0) + 1;
        const ms = monthStats[monthIdx];
        ms.plays++;
        ms.listenSeconds += playSec;
        ms.songs[songKey] = (ms.songs[songKey] || 0) + 1;
        if (!introEntry || ts < introEntry.timestamp) {
          introEntry = { song: s, timestamp: ts, key: songKey };
        }
      }

      artists.forEach(artistName => {
        if (!artistCount[artistName]) {
          artistCount[artistName] = { count: 0, listenSeconds: 0, cover: s.cover || s.thumbnail || '' };
        } else if (!artistCount[artistName].cover && (s.cover || s.thumbnail)) {
          artistCount[artistName].cover = s.cover || s.thumbnail;
        }
        artistCount[artistName].count++;
        artistCount[artistName].listenSeconds += playSec;
        if (!artistSongKeys[artistName]) artistSongKeys[artistName] = new Set();
        artistSongKeys[artistName].add(songKey);
        if (date && ts) {
          const ms = monthStats[monthIdx];
          ms.artists[artistName] = (ms.artists[artistName] || 0) + 1;
          if (!artistMonthPlays[artistName]) artistMonthPlays[artistName] = new Array(12).fill(0);
          artistMonthPlays[artistName][monthIdx]++;
          if (artistFirstSeen[artistName] === undefined || ts < artistFirstSeen[artistName]) {
            artistFirstSeen[artistName] = ts;
          }
        }
      });
    });

    // New artists discovered per month (based on first play this period)
    Object.values(artistFirstSeen).forEach(ts => {
      monthStats[new Date(ts).getMonth()].newArtists++;
    });

    const pickTopKey = (rec: Record<string, number>) => {
      let best: string | null = null;
      let bestCount = 0;
      Object.keys(rec).forEach(k => {
        if (rec[k] > bestCount) { best = k; bestCount = rec[k]; }
      });
      return { key: best as string | null, count: bestCount };
    };

    const monthly = monthStats.map((ms, month) => {
      const topSongPick = pickTopKey(ms.songs);
      const topArtistPick = pickTopKey(ms.artists);
      return {
        month,
        plays: ms.plays,
        listenSeconds: ms.listenSeconds,
        newArtists: ms.newArtists,
        topSong: topSongPick.key && songCount[topSongPick.key]
          ? { song: songCount[topSongPick.key].song, count: topSongPick.count }
          : null,
        topArtist: topArtistPick.key ? { artist: topArtistPick.key, count: topArtistPick.count } : null,
      };
    });

    // Longest consecutive-day listening streak
    const sortedDays = Array.from(dayKeys).sort();
    let longestStreak = { days: 0, start: null as string | null, end: null as string | null };
    let runStart: string | null = null;
    let runLen = 0;
    let prevDayMs: number | null = null;
    sortedDays.forEach(dk => {
      const [y, m, d] = dk.split('-').map(Number);
      const dayMs = new Date(y, m - 1, d).getTime();
      if (prevDayMs !== null && Math.round((dayMs - prevDayMs) / 86400000) === 1) {
        runLen++;
      } else {
        runLen = 1;
        runStart = dk;
      }
      if (runLen > longestStreak.days) longestStreak = { days: runLen, start: runStart, end: dk };
      prevDayMs = dayMs;
    });

    // Obsession day: most plays of a single song within one day
    let obsessionDay: { date: string; song: any; count: number } | null = null;
    Object.keys(daySongCount).forEach(k => {
      const count = daySongCount[k];
      if (count < 2) return;
      if (!obsessionDay || count > obsessionDay.count) {
        const sep = k.indexOf('|');
        const sKey = k.slice(sep + 1);
        if (songCount[sKey]) obsessionDay = { date: k.slice(0, sep), song: songCount[sKey].song, count };
      }
    });

    let peakHour: number | null = null;
    let peakHourCount = 0;
    hourCounts.forEach((c, h) => { if (c > peakHourCount) { peakHourCount = c; peakHour = h; } });

    let peakMonth: number | null = null;
    let peakMonthPlays = 0;
    monthly.forEach(m => { if (m.plays > peakMonthPlays) { peakMonthPlays = m.plays; peakMonth = m.month; } });

    const topSongs = Object.values(songCount)
      .sort((a, b) => (b.count - a.count) || (b.listenSeconds - a.listenSeconds))
      .slice(0, 5);

    const topArtists = Object.keys(artistCount)
      .map(artist => ({
        artist,
        count: artistCount[artist].count,
        listenSeconds: artistCount[artist].listenSeconds,
        cover: artistCount[artist].cover,
      }))
      .sort((a, b) => (b.count - a.count) || (b.listenSeconds - a.listenSeconds));

    // Trading-card details for the #1 artist
    const topArtistName = topArtists[0]?.artist;
    let topArtistDetails: any = null;
    if (topArtistName) {
      const monthsArr = artistMonthPlays[topArtistName] || [];
      let artistPeakMonth: number | null = null;
      let artistPeakPlays = 0;
      monthsArr.forEach((c, i) => { if (c > artistPeakPlays) { artistPeakPlays = c; artistPeakMonth = i; } });
      topArtistDetails = {
        artist: topArtistName,
        uniqueSongs: artistSongKeys[topArtistName]?.size || 0,
        firstPlayed: artistFirstSeen[topArtistName] || null,
        peakMonth: artistPeakMonth,
        sharePct: musicHistoryCount > 0 ? Math.round((topArtists[0].count / musicHistoryCount) * 100) : 0,
      };
    }

    const intro = introEntry as { song: any; timestamp: number; key: string } | null;

    const moodCount: Record<string, number> = {};
    moods.forEach(m => {
      if (m?.mood) moodCount[m.mood] = (moodCount[m.mood] || 0) + 1;
    });
    let topMood: string | null = null;
    let maxMood = 0;
    Object.keys(moodCount).forEach(k => {
      if (moodCount[k] > maxMood) { maxMood = moodCount[k]; topMood = k; }
    });

    return {
      year: targetYear,
      totalListenSeconds,
      topSongs,
      topArtists,
      topMood,
      moodCount,
      historyCount: musicHistoryCount,
      podcastCount,
      uniqueSongsCount: Object.keys(songCount).length,
      uniqueArtistsCount: Object.keys(artistCount).length,
      introTrack: intro ? { song: intro.song, timestamp: intro.timestamp } : null,
      hourCounts,
      weekdayCounts,
      peakHour,
      monthly,
      peakMonth,
      activeDays: dayKeys.size,
      longestStreak,
      obsessionDay,
      completionRate: completionSamples > 0 ? Math.round((completionSum / completionSamples) * 100) : null,
      skipCount,
      topArtistDetails,
    };
  } catch (err) {
    console.error('Error getting analytics:', err);
    return null;
  }
});

const gotTheLock = app.requestSingleInstanceLock();
console.log("gotTheLock:", gotTheLock);

if (!gotTheLock && !isDev) {
  app.quit();
} else {
  // Handle deep-link on Windows/Linux (second-instance)
  app.on('second-instance', (_event, commandLine) => {
    // The URL will be the last element of commandLine
    const url = commandLine.find((arg: string) => arg.startsWith('donpollo://'));
    if (url) handleDeepLink(url);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'donpollo-cache',
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
        stream: true,
        bypassCSP: true
      }
    }
  ]);

  app.whenReady().then(async () => {
    session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
      if (permission === 'media') return true;
      return false;
    });
    session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
      if (permission === 'media') return callback(true);
      callback(false);
    });

    setMainWindowGetter(() => mainWindow);
    setupUpdater();

    const isUpdateCLI = process.argv.includes('--update');

    if (isUpdateCLI) {
      await checkUpdateCLI();
      return;
    }

    const iconPath = path.join(__dirname, isDev ? '../public/icon.png' : '../dist/icon.png');
    const trayIcon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
    tray = new Tray(trayIcon);
    updateTrayMenu('Not Playing', false);
    tray.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });
    protocol.registerFileProtocol('donpollo-cache', (request, callback) => {
      const url = request.url.replace('donpollo-cache://', '');
      const songId = url.split('/')[0].split('?')[0];
      const filePath = resolveSafeCachePath(songId, '.m4a');
      if (!filePath) {
        callback({ error: -10 }); // net::ERR_ACCESS_DENIED
        return;
      }
      callback({ path: filePath });
    });

    Menu.setApplicationMenu(null);
    createWindow();

    // Global Hardware Media Keys (tetap jalan saat app di-minimize atau main game fullscreen)
    try {
      globalShortcut.register('MediaPlayPause', () => {
        mainWindow?.webContents.send('tray-control', 'play');
      });
      globalShortcut.register('MediaNextTrack', () => {
        mainWindow?.webContents.send('tray-control', 'next');
      });
      globalShortcut.register('MediaPreviousTrack', () => {
        mainWindow?.webContents.send('tray-control', 'prev');
      });
      globalShortcut.register('CommandOrControl+Shift+L', () => {
        toggleLyricsOverlay();
      });
      globalShortcut.register('CommandOrControl+Shift+K', () => {
        if (lyricsOverlayWindow && !lyricsOverlayWindow.isDestroyed()) {
          setLyricsOverlayLock(!lyricsOverlayLocked);
        }
      });
      globalShortcut.register('CommandOrControl+Shift+Space', () => {
        toggleDynamicIslandSearch();
      });
    } catch (e) {
      console.warn('Failed to register global media shortcuts:', e);
    }



    // Handle deep-link on macOS (open-url)
    app.on('open-url', (event, url) => {
      event.preventDefault();
      handleDeepLink(url);
    });

    // Check for updates after a short delay
    startAutoUpdateCheck(isDev);

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('will-quit', () => {
    try { globalShortcut.unregisterAll(); } catch { }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}

