import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  discordLogin: (authUrl: string) => ipcRenderer.invoke('discord-login', authUrl),
  setSessionToken: (token: string | null) => ipcRenderer.invoke('set-session-token', token),
  exchangeSessionToken: (accessToken: string) => ipcRenderer.invoke('exchange-session-token', accessToken),
  enterMiniPlayer: () => ipcRenderer.send('enter-mini-player'),
  exitMiniPlayer: () => ipcRenderer.send('exit-mini-player'),
  toggleLyricsOverlay: () => ipcRenderer.send('toggle-lyrics-overlay'),
  closeLyricsOverlay: () => ipcRenderer.send('close-lyrics-overlay'),
  syncLyricsOverlay: (payload: any) => ipcRenderer.send('lyrics-overlay-sync', payload),
  setLyricsOverlayLock: (locked: boolean) => ipcRenderer.send('set-lyrics-overlay-lock', locked),
  onLyricsOverlayUpdate: (callback: (payload: any) => void) => {
    const wrapped = (_event: any, payload: any) => callback(payload);
    ipcRenderer.on('lyrics-overlay-update', wrapped);
    return () => ipcRenderer.off('lyrics-overlay-update', wrapped);
  },
  onLyricsOverlayState: (callback: (isOpen: boolean) => void) => {
    const wrapped = (_event: any, isOpen: boolean) => callback(isOpen);
    ipcRenderer.on('lyrics-overlay-state', wrapped);
    return () => ipcRenderer.off('lyrics-overlay-state', wrapped);
  },
  onLyricsOverlayLockState: (callback: (locked: boolean) => void) => {
    const wrapped = (_event: any, locked: boolean) => callback(locked);
    ipcRenderer.on('lyrics-overlay-lock-state', wrapped);
    return () => ipcRenderer.off('lyrics-overlay-lock-state', wrapped);
  },
  toggleDynamicIsland: () => ipcRenderer.send('toggle-dynamic-island'),
  setDynamicIslandEnabled: (enabled: boolean) => ipcRenderer.send('set-dynamic-island-enabled', enabled),
  syncDynamicIsland: (payload: any) => ipcRenderer.send('dynamic-island-sync', payload),
  requestDynamicIslandSync: () => ipcRenderer.send('dynamic-island-request-sync'),
  setDynamicIslandInteractive: (interactive: boolean, focusWindow = false) =>
    ipcRenderer.send('dynamic-island-set-interactive', interactive, focusWindow),
  sendDynamicIslandAction: (payload: any) => ipcRenderer.send('dynamic-island-action', payload),
  onDynamicIslandUpdate: (callback: (payload: any) => void) => {
    const wrapped = (_event: any, payload: any) => callback(payload);
    ipcRenderer.on('dynamic-island-update', wrapped);
    return () => ipcRenderer.off('dynamic-island-update', wrapped);
  },
  onDynamicIslandSearchMode: (callback: () => void) => {
    const wrapped = () => callback();
    ipcRenderer.on('dynamic-island-search-mode', wrapped);
    return () => ipcRenderer.off('dynamic-island-search-mode', wrapped);
  },
  onDynamicIslandState: (callback: (isOpen: boolean) => void) => {
    const wrapped = (_event: any, isOpen: boolean) => callback(isOpen);
    ipcRenderer.on('dynamic-island-state', wrapped);
    return () => ipcRenderer.off('dynamic-island-state', wrapped);
  },
  onDynamicIslandAction: (callback: (payload: any) => void) => {
    const wrapped = (_event: any, payload: any) => callback(payload);
    ipcRenderer.on('dynamic-island-action', wrapped);
    return () => ipcRenderer.off('dynamic-island-action', wrapped);
  },
  onDynamicIslandNav: (callback: (dir: 'back' | 'forward') => void) => {
    const wrapped = (_event: any, dir: 'back' | 'forward') => callback(dir);
    ipcRenderer.on('dynamic-island-nav', wrapped);
    return () => ipcRenderer.off('dynamic-island-nav', wrapped);
  },
  setMinimizeToMiniPlayer: (_enabled: boolean) => { /* Deprecated */ },
  setCloseToTray: (enabled: boolean) => ipcRenderer.send('set-close-to-tray', enabled),
  onMiniPlayerMode: (callback: (event: any, mode: boolean) => void) => {
    ipcRenderer.on('mini-player-mode', callback);
    return () => ipcRenderer.off('mini-player-mode', callback);
  },
  getPlaylists: (discordId?: string) => ipcRenderer.invoke('get-playlists', discordId),
  savePlaylist: (playlist: any) => ipcRenderer.invoke('save-playlist', playlist),
  getPlaylistActivity: (playlistId: string, limit?: number) => ipcRenderer.invoke('get-playlist-activity', playlistId, limit),
  deletePlaylist: (id: string) => ipcRenderer.invoke('delete-playlist', id),
  onUpdateAvailable: (callback: (event: any, info: any) => void) => {
    ipcRenderer.on('update-available', callback);
    return () => ipcRenderer.off('update-available', callback);
  },
  onUpdateDownloaded: (callback: (event: any, info: any) => void) => {
    ipcRenderer.on('update-downloaded', callback);
    return () => ipcRenderer.off('update-downloaded', callback);
  },
  onDownloadProgress: (callback: (event: any, progressObj: any) => void) => {
    ipcRenderer.on('download-progress', callback);
    return () => ipcRenderer.off('download-progress', callback);
  },
  onUpdateError: (callback: (event: any, error: string) => void) => {
    ipcRenderer.on('update-error', callback);
    return () => ipcRenderer.off('update-error', callback);
  },
  downloadUpdate: () => ipcRenderer.send('download-update'),
  installUpdate: () => ipcRenderer.send('install-update'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  updatePresence: (data: any) => ipcRenderer.invoke('update-presence', data),
  unifiedPresenceSync: (data: any) => ipcRenderer.invoke('unified-presence-sync', data),
  getOnlineUsers: (currentUserId: string) => ipcRenderer.invoke('get-online-users', currentUserId),
  hostParty: (partyId: string, hostDiscordId: string, song: any, currentTime: number, isPlaying: boolean) => ipcRenderer.invoke('host-party', partyId, hostDiscordId, song, currentTime, isPlaying),
  getPartyState: (partyId: string) => ipcRenderer.invoke('get-party-state', partyId),
  deleteParty: (partyId: string) => ipcRenderer.invoke('delete-party', partyId),
  sendJoinRequest: (hostId: string, guestId: string, guestName: string) => ipcRenderer.invoke('send-join-request', hostId, guestId, guestName),
  kickUser: (hostId: string, guestId: string) => ipcRenderer.invoke('kick-user', hostId, guestId),
  pollJoinRequests: (userId: string) => ipcRenderer.invoke('poll-join-requests', userId),
  respondJoinRequest: (requestId: number, status: string) => ipcRenderer.invoke('respond-join-request', requestId, status),
  sendQueueRequest: (hostId: string, guestId: string, guestName: string, songData: any) => ipcRenderer.invoke('send-queue-request', hostId, guestId, guestName, songData),
  pollQueueRequests: (hostId: string) => ipcRenderer.invoke('poll-queue-requests', hostId),
  respondQueueRequest: (requestId: number, status: string) => ipcRenderer.invoke('respond-queue-request', requestId, status),
  romanizeLyrics: (text: string, lang: 'ko' | 'ja') => ipcRenderer.invoke('romanize-lyrics', text, lang),
  romanizeLyricsLines: (lines: any[], lang: 'ko' | 'ja') => ipcRenderer.invoke('romanize-lyrics-lines', lines, lang),
  setActivity: (song: any, extraData?: any) => ipcRenderer.send('set-activity', song, extraData),
  clearActivity: () => ipcRenderer.send('clear-activity'),
  selectCacheDir: () => ipcRenderer.invoke('select-cache-dir'),
  getCacheDir: () => ipcRenderer.invoke('get-cache-path'),
  setCacheDir: (newPath: string) => ipcRenderer.invoke('set-cache-dir', newPath),
  onDiscordOAuthToken: (callback: (token: string) => void) => {
    const wrapped = (_event: any, token: string) => callback(token);
    ipcRenderer.on('discord-oauth-token', wrapped);
    return () => ipcRenderer.off('discord-oauth-token', wrapped);
  },
  onListenAlongInvite: (callback: (data: { userId: string; username: string | null }) => void) => {
    const wrapped = (_event: any, data: any) => callback(data);
    ipcRenderer.on('listen-along-invite', wrapped);
    return () => ipcRenderer.off('listen-along-invite', wrapped);
  },
  checkCache: (songId: string) => ipcRenderer.invoke('check-cache', songId),
  cacheAudio: (songData: any, url: string, isSilent?: boolean, isTemp?: boolean) => ipcRenderer.send('cache-audio', songData, url, isSilent, isTemp),
  getDownloadedSongs: () => ipcRenderer.invoke('get-downloaded-songs'),
  deleteDownloadedSong: (songId: string) => ipcRenderer.invoke('delete-downloaded-song', songId),
  clearCache: () => ipcRenderer.invoke('clear-cache'),
  clearTempCache: (currentSongId?: string) => ipcRenderer.invoke('clear-temp-cache', currentSongId),
  getCacheSize: () => ipcRenderer.invoke('get-cache-size'),
  getCacheLocation: () => ipcRenderer.invoke('get-cache-location'),
  getProfile: (discordId: string) => ipcRenderer.invoke('get-profile', discordId),
  adminGetOverview: () => ipcRenderer.invoke('admin-get-overview'),
  adminGetUser: (discordId: string) => ipcRenderer.invoke('admin-get-user', discordId),
  adminGetQaPending: () => ipcRenderer.invoke('admin-get-qa-pending'),
  adminReviewQa: (submissionId: number, action: 'approve' | 'reject', note?: string) => ipcRenderer.invoke('admin-review-qa', submissionId, action, note),
  adminGetBadges: () => ipcRenderer.invoke('admin-get-badges'),
  adminCreateBadge: (payload: any) => ipcRenderer.invoke('admin-create-badge', payload),
  adminDeleteBadge: (badgeId: string) => ipcRenderer.invoke('admin-delete-badge', badgeId),
  adminToggleUserBadge: (targetDiscordId: string, badgeId: string, grant: boolean, adminId?: string) => ipcRenderer.invoke('admin-toggle-user-badge', targetDiscordId, badgeId, grant, adminId),
  getUserPercentile: (discordId: string) => ipcRenderer.invoke('get-user-percentile', discordId),
  updateProfile: (profileData: any) => ipcRenderer.invoke('update-profile', profileData),
  toggleFollow: (discordId: string, targetId: string) => ipcRenderer.invoke('toggle-follow', discordId, targetId),
  toggleSavePlaylist: (discordId: string, playlistId: string) => ipcRenderer.invoke('toggle-save-playlist', discordId, playlistId),
  updateBanner: (discordId: string, bannerUrl: string) => ipcRenderer.invoke('update-banner', discordId, bannerUrl),
  createShareCode: (playlist: any) => ipcRenderer.invoke('create-share-code', playlist),
  resolveShareCode: (code: string) => ipcRenderer.invoke('resolve-share-code', code),
  sendCollabInvite: (playlistId: string, playlistName: string, hostId: string, hostName: string, guestId: string) => ipcRenderer.invoke('send-collab-invite', playlistId, playlistName, hostId, hostName, guestId),
  pollCollabInvites: (userId: string) => ipcRenderer.invoke('poll-collab-invites', userId),
  respondCollabInvite: (inviteId: number, status: string) => ipcRenderer.invoke('respond-collab-invite', inviteId, status),
  getLiveDiscordAvatar: (discordId: string) => ipcRenderer.invoke('get-live-discord-avatar', discordId),
  getLiveDiscordUser: (discordId: string) => ipcRenderer.invoke('get-live-discord-user', discordId),
  getCachePath: () => ipcRenderer.invoke('get-cache-path'),
  onDownloadCacheProgress: (callback: (event: any, data: any) => void) => {
    ipcRenderer.on('download-cache-progress', callback);
    return () => ipcRenderer.off('download-cache-progress', callback);
  },
  onDownloadCacheComplete: (callback: (event: any, song: any) => void) => {
    ipcRenderer.on('download-cache-complete', callback);
    return () => ipcRenderer.off('download-cache-complete', callback);
  },
  onTrayControl: (callback: (action: string) => void) => {
    const wrapped = (_event: any, action: string) => callback(action);
    ipcRenderer.on('tray-control', wrapped);
    return () => ipcRenderer.off('tray-control', wrapped);
  },
  setTrayLabels: (labels: any) => ipcRenderer.send('set-tray-labels', labels),
  setThumbarIcons: (icons: any) => ipcRenderer.send('set-thumbar-icons', icons),
  notifyClosing: (discordId: string) => ipcRenderer.send('notify-closing', discordId),
  fetchUrl: (url: string) => ipcRenderer.invoke('fetch-url', url),
  fetchText: (url: string) => ipcRenderer.invoke('fetch-text', url),
  fetchImageDataUrl: (url: string) => ipcRenderer.invoke('fetch-image-data-url', url),
  saveImageDataUrl: (dataUrl: string, defaultName?: string) => ipcRenderer.invoke('save-image-data-url', dataUrl, defaultName),
  copyImageDataUrl: (dataUrl: string) => ipcRenderer.invoke('copy-image-data-url', dataUrl),
  trackSong: (songData: any) => ipcRenderer.send('track-song', songData),
  trackMood: (mood: any) => ipcRenderer.send('track-mood', mood),
  getAnalytics: (opts?: any) => ipcRenderer.invoke('get-analytics', opts),
  searchYTMusic: (query: string, limit?: number) => ipcRenderer.invoke('search-ytmusic', query, limit),
  searchYtmArtist: (query: string, hl?: string) => ipcRenderer.invoke('search-ytm-artist', query, hl),
  searchYtmArtists: (query: string, hl?: string, limit?: number) => ipcRenderer.invoke('search-ytm-artists', query, hl, limit),
  setCustomStatus: (data: { discordId: string, customStatus: string }) => ipcRenderer.invoke('set-custom-status', data),
  sendPartyMessage: (data: any) => ipcRenderer.invoke('send-party-message', data),
  pollPartyMessages: (partyId: string, afterId?: number) => ipcRenderer.invoke('poll-party-messages', partyId, afterId),
  getPerformanceConfig: () => ipcRenderer.invoke('get-performance-config'),
  setPerformanceConfig: (cfg: any) => ipcRenderer.invoke('set-performance-config', cfg),
  getRamUsage: () => ipcRenderer.invoke('get-ram-usage'),
  trimMemoryNow: () => ipcRenderer.invoke('trim-memory-now'),
  relaunchApp: () => ipcRenderer.invoke('relaunch-app'),
});
