export type Language = 'id' | 'en' | 'ja' | 'ko';

type TranslationKeys = {

  // Login
  loginHeroTitle1: string;
  loginHeroTitle2: string;
  loginHeroSubtitle: string;
  loginWelcome: string;
  loginWelcomeDesc: string;
  loginFeat1: string;
  loginFeat2: string;
  loginFeat3: string;
  loginBtn: string;
  loginOr: string;
  loginGuestBtn: string;
  loginSecurityNote: string;
  loginRequired: string;

  // Nav / Sidebar
  home: string;
  updateAvailable: string;
  updateDownloading: string;
  updateReady: string;
  settings: string;
  yourLibrary: string;
  liked: string;
  playlist: string;
  guest: string;
  logoutDropdown: string;
  goToSettings: string;

  // Status & Join
  statusOnline: string;
  statusIdle: string;
  statusDnd: string;
  askToJoin: string;
  joinRequestSent: string;
  joinRequestRejected: string;
  joinRequestReceived: string;
  accept: string;
  reject: string;
  joinDisabled: string;
  friendActivityTitle: string;
  friendActivitySubtitle: string;
  pendingRequests: string;
  noFriendsOnline: string;
  listenAlong: string;
  leaveParty: string;
  friends: string;
  pendingFriendRequest: string;

  // Home Page
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  recentlyPlayed: string;
  recommendations: string;
  playAll: string;
  viewAll: string;
  showLess: string;
  likedSongs: string;
  noLikedSongs: string;
  noLikedDesc: string;
  noHistory: string;
  noHistoryDesc: string;

  // Search
  searchPlaceholder: string;
  searchResultsFor: string;
  noResults: string;
  seeAllSongsBy: string;
  artistPage: string;
  filterPopular: string;
  filterNewest: string;
  artistAlbums: string;
  artistSongsHeader: string;
  artistSearchPlaceholder: string;
  artistBackToAll: string;
  artistAlbumTracksCount: string;
  artistSearchingMore: string;
  artistAlbumLabel: string;
  saveAlbumAsPlaylist: string;
  addAlbumToPlaylist: string;
  savingAlbum: string;
  albumSavedAsPlaylist: string;
  albumAddedToPlaylist: string;
  albumAllAlreadyInPlaylist: string;
  artistFollow: string;
  artistFollowing: string;
  artistFollowedToast: string;
  artistUnfollowedToast: string;
  followedArtists: string;
  discographyAll: string;
  discographyAlbums: string;
  discographySingles: string;
  artistShuffle: string;
  artistRadio: string;
  artistRadioStarted: string;
  downloadAlbum: string;
  downloadingAlbum: string;
  albumDownloadStarted: string;
  artistLabelShort: string;
  loadingSongs: string;
  badgeAudio: string;
  badgeLyrics: string;
  badgeVideo: string;
  searching: string;

  // Library / Playlist
  myLibrary: string;
  createPlaylist: string;
  noPlaylists: string;
  noPlaylistsDesc: string;
  addSongs: string;
  songs: string;
  song: string;
  duration: string;
  removeFromPlaylist: string;
  playNext: string;
  addToQueue: string;
  addToPlaylist: string;
  repeatOneMore: string;
  deletePlaylist: string;
  confirmDeletePlaylist: string;
  cannotUndo: string;
  cancel: string;
  delete: string;
  editName: string;
  changeImage: string;
  downloadSong: string;
  toastDownloadStarted: string;
  toastDownloadComplete: string;
  downloadDesktopOnly: string;

  // Create Playlist Modal
  newPlaylistTitle: string;
  playlistNamePlaceholder: string;
  coverOptional: string;
  imageUrlPlaceholder: string;
  create: string;
  back: string;
  save: string;
  importPlaylist: string;
  importPlaylistPlaceholder: string;
  importing: string;

  // Profile Stats
  profileStats: string;
  statsSubtitle: string;
  totalSongsPlayed: string;
  listeningTime: string;
  listeningTimeHours: string;
  listeningTimeMins: string;
  topArtist: string;
  noneYet: string;
  songsLikedStat: string;
  playlistsCreated: string;
  songsDownloaded: string;
  memberSince: string;
  rightClickForStatus: string;

  // Player
  nowPlaying: string;
  queue: string;
  emptyQueue: string;
  clearQueue: string;
  confirmClearQueueTitle: string;
  confirmClearQueueDesc: string;
  loadingPleaseWait: string;
  normalizeAudio: string;
  normalizeAudioDesc: string;
  prioritizeOfficialAudio: string;
  prioritizeOfficialAudioDesc: string;
  lyricsPanel: string;
  noLyrics: string;
  offsetLabel: string;
  lyricsOffset: string;

  // Settings
  settingsTitle: string;
  accountSection: string;
  notLoggedIn: string;
  loginToSync: string;
  loginDiscord: string;
  logout: string;
  discordActivity: string;
  discordActivityDesc: string;
  autoplayLabel: string;
  autoplayDesc: string;
  autoplayBadge: string;
  loopPlaylist: string;
  loopOne: string;
  loopOff: string;
  audioSection: string;
  audioOutputDevice: string;
  audioOutputDeviceDesc: string;
  defaultAudioDevice: string;
  refreshAudioDevices: string;
  defaultVolume: string;
  defaultVolumeDesc: string;
  audioQuality: string;
  audioQualityDesc: string;
  qualityAuto: string;
  qualityHigh: string;
  qualityMedium: string;
  crossfadeLabel: string;
  crossfadeDesc: string;
  crossfadeOff: string;
  crossfadeSec: string;
  displaySection: string;
  autoLyrics: string;
  autoLyricsDesc: string;
  autoSidebar: string;
  autoSidebarDesc: string;
  languageSection: string;
  languageLabel: string;
  languageDesc: string;
  themeDisplay: string;
  themeDefault: string;
  themeDefaultDesc: string;
  themeMinimalist: string;
  themeMinimalistDesc: string;
  themeVibrant: string;
  themeVibrantDesc: string;
  themeXmas: string;
  themeXmasDesc: string;
  dynamicBackground: string;
  dynamicBackgroundDesc: string;
  accentColor: string;
  bgImageUrl: string;
  advCustomTitle: string;
  bgMain: string;
  bgSidebar: string;
  bgCard: string;
  textPrimary: string;
  textSecondary: string;
  layoutOrientation: string;
  layoutLeft: string;
  layoutRight: string;
  fontFamily: string;
  fontInter: string;
  fontRoboto: string;
  fontOutfit: string;
  fontMono: string;
  shapeStyle: string;
  shapeRounded: string;
  shapeSharp: string;
  shapePill: string;
  dataSection: string;
  cacheLocation: string;
  cacheLocationDesc: string;
  changeLocation: string;
  movingCache: string;
  playHistory: string;
  savedSongs: string;
  clearHistory: string;
  confirmClearHistory: string;
  playlistCount: string;
  deleteAllPlaylists: string;
  confirmDeletePlaylists: string;
  btnKick: string;
  appVersion: string;
  clearAudioCache: string;
  confirmClearCache: string;
  audioCacheDesc: string;
  manualUpdateCheck: string;
  perfSectionTitle: string;
  perfSectionSubtitle: string;
  perfLiveRamLabel: string;
  perfTrimNowBtn: string;
  perfTrimDoneToast: string;
  perfTrimInMemoryToast: string;
  perfTrimErrorToast: string;
  perfModeActivatedToast: string;
  perfBadgeDefault: string;
  perfBadgeActive: string;
  perfBadgeCustom: string;
  perfPresetNormal: string;
  perfPresetNormalDesc: string;
  perfPresetBalanced: string;
  perfPresetBalancedDesc: string;
  perfPresetUltra: string;
  perfPresetUltraDesc: string;
  perfAdvancedToggle: string;
  perfOptThumbnails: string;
  perfOptThumbnailsDesc: string;
  perfOptKuromoji: string;
  perfOptKuromojiDesc: string;
  perfOptPauseHidden: string;
  perfOptPauseHiddenDesc: string;
  perfOptReducedGpu: string;
  perfOptReducedGpuDesc: string;
  perfOptAutoTrim: string;
  perfOptAutoTrimDesc: string;
  perfOptChromiumFlags: string;
  perfOptChromiumFlagsDesc: string;
  perfOptDisableHwAccel: string;
  perfOptDisableHwAccelDesc: string;
  perfOptDisableRomanize: string;
  perfOptDisableRomanizeDesc: string;
  perfOptDisableAnimations: string;
  perfOptDisableAnimationsDesc: string;
  perfOptDisableVisualizer: string;
  perfOptDisableVisualizerDesc: string;
  perfOptLazyPodcasts: string;
  perfOptLazyPodcastsDesc: string;
  perfOptDisablePrefetch: string;
  perfOptDisablePrefetchDesc: string;
  perfOptDisableSocial: string;
  perfOptDisableSocialDesc: string;
  perfPendingBanner: string;
  perfApplyRestartBtn: string;
  perfDiscardBtn: string;
  perfRestartModalTitle: string;
  perfRestartModalDesc: string;
  perfRestartNowBtn: string;
  manualUpdateDesc: string;
  checkingUpdate: string;
  alreadyLatest: string;
  noPublishedVersions: string;
  downloads: string;
  offlineMode: string;
  noDownloads: string;
  noDownloadsDesc: string;
  miniPlayer: string;
  closeToTray: string;
  closeToTrayDesc: string;
  shortcutsTitle: string;
  shortcutPlayPause: string;
  shortcutNext: string;
  shortcutPrev: string;
  equalizer: string;
  eqEnabled: string;
  eqEnabledDesc: string;
  eqPresetCustom: string;
  eqPresetDefault: string;
  eqPresetBassBooster: string;
  eqPresetPop: string;
  eqPresetElectronic: string;
  eqPresetAcoustic: string;

  // Audio Cache Mode
  cacheModeLabel: string;
  cacheModeDesc: string;
  cacheModeSmartCache: string;
  cacheModeSmartCacheDesc: string;
  cacheModeStream: string;
  cacheModeStreamDesc: string;
  cacheModeTemp: string;
  cacheModeTempDesc: string;

  // Player Tooltips
  btnShuffle: string;
  btnPrevious: string;
  btnPlay: string;
  btnPause: string;
  btnNext: string;
  btnLoop: string;
  btnLike: string;
  btnUnlike: string;
  btnVolume: string;
  btnMute: string;
  btnFullscreen: string;
  btnExitFullscreen: string;
  btnSidebar: string;
  btnHideSidebar: string;
  myProfile: string;
  followers: string;
  following: string;
  publicPlaylists: string;
  privacySettings: string;
  isPrivate: string;
  isPublic: string;
  saveToLibrary: string;
  removeFromLibrary: string;
  toastPlaylistSaved: string;
  toastPlaylistRemoved: string;
  topTracks: string;
  savedToLibrary: string;
  noLikedSongsYet: string;
  topListener: string;
  confirmRemovePlaylist: string;

  // Update section (available)
  updateSectionTitle: string;
  appUpdateSectionTitle: string;
  updateAvailableMsg: string;
  updateReadyMsg: string;
  downloadingUpdateMsg: string;
  downloadNow: string;
  restartApp: string;

  // Offline Vault & Library hardcoded strings
  offlineVault: string;
  songsAvailable: string;
  playlists: string;
  myPersonalCollection: string;
  favoriteCollectionDesc: string;
  recentPlaybackDesc: string;
  localCollection: string;
  availableOffline: string;
  storage: string;
  totalStorageUsed: string;
  listenUnlimited: string;
  listenUnlimitedDesc: string;
  offlineDownloads: string;
  offlineSearchPlaceholder: string;
  offlineSortNewest: string;
  offlineSortOldest: string;
  offlineSortTitle: string;
  offlineCorruptBadge: string;
  songDetail: string;
  addSongToPlaylistLabel: string;
  personalCollectionDesc: string;

  // Toast
  toastLogout: string;
  confirmLogout: string;
  hitsInt: string;
  hitsId: string;
  hitsJp: string;
  hitsKr: string;
  hitsLatin: string;
  playSong: string;
  likeSong: string;
  unlikeSong: string;
  trendingLocal: string;
  toastHistoryCleared: string;
  toastPlaylistDeleted: string;
  toastQueueCleared: string;
  toastPlaylistCreated: string;
  toastImportSuccess: string;
  toastAddedToPlaylist: string;
  addedToPlaylist: string;
  toastRemovedFromPlaylist: string;
  toastAlreadyInPlaylist: string;
  toastLiked: string;
  toastUnliked: string;
  toastAddedToQueue: string;
  toastPlayNext: string;
  toastRepeatOneMore: string;
  toastWelcome: string;
  toastDiscordError: string;
  toastSearchFail: string;
  toastServerBlocked: string;
  toastServerFallback: string;
  toastVideoLocked: string;
  lyricsSearching: string;
  lyricsNotFound: string;
  lyricsNotLRC: string;
  lyricsFailed: string;
  toastCacheCleared: string;
  trayPlay: string;
  trayPause: string;
  trayNext: string;
  trayPrev: string;
  trayShow: string;
  trayQuit: string;
  kickedFromParty: string;
  hostLeftParty: string;
  partyMembers: string;
  kickUser: string;
  confirmKick: string;
  hasBeenKicked: string;
  addedByUser: string;
  partyHost: string;
  nowListeningWith: string;

  // Podcast
  podcast: string;
  music: string;
  topPodcasts: string;
  podcastByHost: string;
  loadingPodcasts: string;
  podcastLinking: string;
  searchPodcastPlaceholder: string;
  podcastNotFoundYt: string;
  profile: string;
  editBanner: string;
  browsing: string;
  enterBannerUrl: string;
  playingOnMobile: string;

  // Wrapped
  wrappedTitle: string;
  wrappedSubtitle: string;
  wrappedEditorialP1: string;
  wrappedEditorialP2: string;
  wrappedEditorialP3: string;
  wrappedEditorialP4: string;
  vibeCheckTitle: string;
  vibeCheckPrompt: string;
  moodHappy: string;
  moodSad: string;
  moodChill: string;
  moodEnergetic: string;
  moodSaved: string;
  vibeGenerating: string;
  vibeMixReady: string;
  playVibeMix: string;
  saveAsPlaylist: string;
  vibeMixSaved: string;
  vibeRadar: string;
  vibeRadarSubtitle: string;
  vibeSettingTitle: string;
  vibeSettingDesc: string;
  vibeInterval: string;
  vibeIntervalSongs: string;
  vibeIntervalManual: string;
  topSongs: string;
  topArtists: string;
  topMood: string;
  totalListenTime: string;
  storyWelcome: string;
  storyMinutes: string;
  storyMood: string;
  storyArtist: string;
  storySongs: string;
  storyUniqueSongs: string;
  storyUniqueArtists: string;
  storyTopSongTitle: string;
  storyTopSongStats: string;
  storyTopArtistsList: string;
  storyFinalWrap: string;
  playYourTopSongs: string;
  viewYourStory: string;
  storyTimeSpent: string;
  storyMinutesUnit: string;
  storyYourVibe: string;
  storyTopSongIntro: string;
  storyBy: string;
  storyYourTopArtist: string;
  storyPlays: string;
  storyNoMood: string;
  openWrappedBtn: string;
  wrappedSaveCard: string;
  wrappedCopyCard: string;
  wrappedSavedToast: string;
  wrappedCopiedToast: string;
  wrappedExportFailed: string;
  wrappedPlaysWord: string;
  wrappedUniqueSongsShort: string;
  wrappedRecapSub: string;
  wrappedMinutesShort: string;
  wrappedHoursShort: string;
  wrappedTopTrackLabel: string;
  wrappedLocale: string;
  wrappedIntroKicker: string;
  wrappedIntroCaption: string;
  wrappedClockKicker: string;
  wrappedClockPeak: string;
  wrappedPersonaMorning: string;
  wrappedPersonaDay: string;
  wrappedPersonaEvening: string;
  wrappedPersonaNight: string;
  wrappedReceiptTitle: string;
  wrappedReceiptPeak: string;
  wrappedReceiptTotal: string;
  wrappedReceiptThanks: string;
  wrappedNewArtistsShort: string;
  wrappedStreakKicker: string;
  wrappedDaysUnit: string;
  wrappedActiveDays: string;
  wrappedObsessionKicker: string;
  wrappedObsessionDesc: string;
  wrappedQuizKicker: string;
  wrappedQuizQuestion: string;
  wrappedQuizCorrect: string;
  wrappedQuizWrong: string;
  wrappedQuizClockQuestion: string;
  wrappedQuizSongQuestion: string;
  wrappedQuizScore: string;
  wrappedTimeMorning: string;
  wrappedTimeDay: string;
  wrappedTimeEvening: string;
  wrappedTimeNight: string;
  wrappedTierBronze: string;
  wrappedTierSilver: string;
  wrappedTierGold: string;
  wrappedTierPlatinum: string;
  wrappedCardSongs: string;
  wrappedCardFirstPlayed: string;
  wrappedCardPeakMonth: string;
  wrappedCardShare: string;
  wrappedStatusKicker: string;
  wrappedStatusLoyal: string;
  wrappedStatusLoyalDesc: string;
  wrappedStatusTriangle: string;
  wrappedStatusTriangleDesc: string;
  wrappedStatusRepeat: string;
  wrappedStatusRepeatDesc: string;
  wrappedStatusExplorer: string;
  wrappedStatusExplorerDesc: string;
  wrappedStatusBalanced: string;
  wrappedStatusBalancedDesc: string;
  wrappedCompletion: string;
  wrappedShareSlide: string;
  wrappedStamp: string;

  // Focus Mode / Pomodoro
  focusMode: string;
  focusModeDesc: string;
  focusStart: string;
  focusStop: string;
  focusDuration: string;
  focusRecap: string;
  focusSongsPlayed: string;
  focusTotalTime: string;
  focusSessionComplete: string;
  focusSetup25: string;
  focusSetup45: string;
  focusSetup60: string;
  focusCustom: string;
  focusActive: string;
  focusMinutes: string;
  focusSessionHistory: string;
  focusNoSessions: string;
  focusTotalSessions: string;
  focusTotalFocusTime: string;
  focusAvgSession: string;
  focusClose: string;
  downloadingCount: string;

  // Time Capsule
  timeCapsule: string;
  moodCanvas: string;
  modeLinearGradients: string;
  modeWaveFills: string;

  modeGradientBars: string;
  modePolarCoordinates: string;
  modeRadialGradients: string;
  modeParticlesSystems: string;

  createCapsule: string;
  myCapsules: string;
  capsuleTitle: string;
  capsuleMessage: string;
  capsuleUnlockDate: string;
  capsuleUnlockDateDesc: string;
  capsuleSeal: string;
  capsuleLocked: string;
  capsuleUnlocked: string;
  capsuleNoSongs: string;
  capsuleAddCurrentSong: string;
  capsuleEmpty: string;
  capsuleSuccess: string;
  capsuleOpened: string;
  capsuleDelete: string;
  capsules: string;
  capsuleDesc: string;
  locked: string;
  waitingToBeOpened: string;
  sealYourMemories: string;
  sealYourMemoriesDesc: string;
  noCapsules: string;
  noCapsulesDesc: string;
  unlocked: string;
  edit: string;

  // Sound Map
  soundMap: string;
  soundMapSubtitle: string;
  soundMapInstruction: string;
  soundMapTrendingIn: string;
  soundMapNoData: string;
  soundMapSelectCountry: string;
  soundMapLoading: string;

  // Search & Audio Preferences
  searchStorefront: string;
  searchStorefrontDesc: string;
  storefrontAuto: string;
  storefrontId: string;
  storefrontUs: string;
  storefrontJp: string;
  storefrontKr: string;

  // Vibe & Made For You Shelf
  madeForYou: string;
  madeForYouDesc: string;
  vibeMoodChill: string;
  vibeMoodHappy: string;
  vibeMoodEnergetic: string;
  vibeMoodSad: string;
  vibeTaglineChill: string;
  vibeTaglineHappy: string;
  vibeTaglineEnergetic: string;
  vibeTaglineSad: string;
  mixMoodSelected: string;
  vibeChillMixDesc: string;
  vibeHappyMixDesc: string;
  vibeEnergeticMixDesc: string;
  vibeSadMixDesc: string;
  discoverWeekly: string;
  discoverWeeklyDesc: string;
  dailyMixTitle: string;
  dailyMixDesc: string;
  releaseRadar: string;
  releaseRadarDesc: string;
  weeklyUpdateBadge: string;
  dailyUpdateBadge: string;
  newReleaseBadge: string;
  readyToPlay: string;
  andOthers: string;
  mixSongsCount: string;
  tracklistPreview: string;
  playAllSongs: string;
  remixVibe: string;
  remixVibeTooltip: string;
  openMix: string;
  openMixTooltip: string;
  loadingMixRecommendation: string;
  emptyMixPrompt: string;

  // Daily Featured Highlights
  dailyMixShelfTitle: string;
  dailyMixShelfDesc: string;
  tagJumpBackIn: string;
  tagTopPick: string;
  tagFavorite: string;
  tagSuggested: string;
  tagRecentlyPlayed: string;
  tagTrending: string;
  nowPlayingStatus: string;
  playSongBtn: string;

  // Playlist Actions & Modals
  chooseFile: string;
  noFileChosen: string;
  fileChosen: string;
  changeFile: string;
  importPlaylistHint: string;
  downloadAll: string;
  collabButton: string;
  share: string;
  temporaryMix: string;
  saveToPlaylist: string;
  remixing: string;
  allSongsDownloaded: string;
  startDownloadingSongs: string;
  playlistSavedToLibrary: string;
  collabModalTitle: string;
  collabModalDesc: string;
  currentCollabsLabel: string;
  noCollabsYet: string;
  removeCollab: string;
  inviteFriendsLabel: string;
  close: string;
  collaboratorRemoved: string;
  inviteSent: string;
  sendInvite: string;
  sharePlaylistTitle: string;
  sharePlaylistDesc: string;
  sharePlaylistHint: string;
  copyCode: string;
  codeCopied: string;
  shareCodeError: string;
  syncProfile: string;
  profileUpdated: string;

  // Custom Status
  customStatusTitle: string;
  customStatusDesc: string;
  customStatusPlaceholder: string;
  customStatusDuration: string;
  customStatus1h: string;
  customStatus5h: string;
  customStatus12h: string;
  customStatus24h: string;
  customStatusClear: string;
  customStatusSet: string;
  customStatusEdit: string;
  customStatusTooltip: string;

  // Upgraded Features (Visualizer, Custom EQ, Podcast, Lyrics, SoundMap)
  audioVisualizerLabel: string;
  audioVisualizerDesc: string;
  eqReset: string;
  eqPresetPlaceholder: string;
  eqSave: string;
  eqSavedToast: string;
  podcastResumedToast: string;
  podcastSkipBack: string;
  podcastSkipForward: string;
  podcastSpeedLabel: string;
  resetOffsetTooltip: string;
  soundMapPlayTopMix: string;
  soundMapQuickJump: string;

  // Command Palette & Party Chat
  cmdPlaceholder: string;
  cmdNoResults: string;
  cmdCatSearch: string;
  cmdCatSongs: string;
  cmdCatActions: string;
  cmdSearchOnline: string;
  cmdSearchOnlineDesc: string;
  partyChatTitle: string;
  partyChatEmpty: string;
  partyChatPlaceholder: string;
  partyHistoryTab: string;
  partyHistoryEmpty: string;
  partyVoteSkip: string;
  partySkippedByVote: string;
  partySynced: string;
  partySyncing: string;
  filterTracksPlaceholder: string;
  clearFilter: string;
  filterNoMatches: string;
  alreadyInPlaylistTitle: string;
  alreadyInPlaylistConfirm: string;
  addAnyway: string;
  lastPlayedLabel: string;
  libraryArtistsPill: string;
  saveAlbumToLibrary: string;
  savedAlbumInLibrary: string;
  albumSavedToast: string;
  albumRemovedToast: string;
  noSavedAlbumsHint: string;
  noFollowedArtistsHint: string;
  importAction: string;
  importYtMusicOnlyError: string;
  removeCollabConfirmTitle: string;
  removeCollabConfirmDesc: string;
  shortcutsSubtitle: string;
  shortcutsPlaybackSection: string;
  shortcutsPlayerSection: string;
  shortcutNextTrack: string;
  shortcutPrevTrack: string;
  shortcutSeekForward: string;
  shortcutSeekBack: string;
  shortcutToggleShuffle: string;
  shortcutToggleRepeat: string;
  shortcutVolUp: string;
  shortcutVolDown: string;
  shortcutMute: string;
  shortcutLikeSong: string;
  shortcutFullscreen: string;
  shortcutToggleQueue: string;
  shortcutToggleLyrics: string;
  shortcutRomanize: string;
  shortcutFloatingLyrics: string;
  shortcutLockLyrics: string;
  shortcutGoHome: string;
  shortcutHistoryNav: string;
  shortcutCommandPalette: string;
  shortcutFocusSearch: string;
  shortcutCheatSheet: string;
  shortcutCloseModal: string;
  goToArtist: string;
  whatsNewTitle: string;
  whatsNewSubtitle: string;
  whatsNewFeaturesTitle: string;
  whatsNewFixesTitle: string;
  whatsNewStartTour: string;
  whatsNewGotIt: string;
  featureTipSkip: string;
  featureTipPrev: string;
  featureTipNext: string;
  sortTracksLabel: string;
  sortDefault: string;
  sortTitleAsc: string;
  sortTitleDesc: string;
  sortArtistAsc: string;
  sortDurationAsc: string;
  sortDurationDesc: string;
  sortOfflineFirst: string;
  duplicatesFoundCount: string;
  duplicateReviewTitle: string;
  duplicateReviewDesc: string;
  duplicateKeep: string;
  duplicateExact: string;
  duplicateSimilar: string;
  removeSelectedDuplicates: string;
  duplicatesRemovedToast: string;
  qaReview: string;
  qaReviewTitle: string;
  qaReviewSubtitle: string;
  qaQueueEmpty: string;
  qaQueueEmptyDesc: string;
  qaApprovePublish: string;
  qaReject: string;
  qaRejectReason: string;
  qaRejectPlaceholder: string;
  qaConfirmReject: string;
  verifiedLyrics: string;
  wordSyncedBy: string;
  adminSessionExpired: string;
  adminAccessDenied: string;
  adminOverviewLoadFailed: string;
  adminUserDetailLoadFailed: string;
  wleCloseQaPreviewTooltip: string;
  activityTab: string;
  activityTitle: string;
  activityEmpty: string;
  activityAddedSong: string;
  activityRemovedSong: string;
  activityJoinedCollab: string;
  activityRestore: string;
  activityRestoredToast: string;
  activityJustNow: string;
  dynamicIslandLabel: string;
  dynamicIslandDesc: string;
  dynamicIslandModeLabel: string;
  dynamicIslandModeDesc: string;
  dynamicIslandModeAlways: string;
  dynamicIslandModeAutoHide: string;
  dynamicIslandModeHidePaused: string;
  dynamicIslandTourBtn: string;
  diNowPlaying: string;
  diNoSongPlaying: string;
  diOpenSearchToPlay: string;
  diPartyGuest: string;
  diBy: string;
  diSearch: string;
  diAddToQueue: string;
  diTypeSongOrArtist: string;
  diFindSongToQueue: string;
  diPartyGuestPlaceholder: string;
  diArtists: string;
  diSongs: string;
  diArtistBadge: string;
  diSeeAllSongs: string;
  diSearching: string;
  diNoMatches: string;
  diLoadingTracks: string;
  diNoSongsFound: string;
  diNoMatchingTracks: string;
  diPopular: string;
  diLatest: string;
  diSearchInArtist: string;
  diOpenArtistInApp: string;
  diQueue: string;
  diQueueEmpty: string;
  diTrackSingular: string;
  diTrackPlural: string;
  diClear: string;
  diConfirm: string;
  diAuto: string;
  diDragToReorder: string;
  diAddSongToQueue: string;
  diRemoveFromQueue: string;
  diPlaylists: string;
  diNoPlaylistsYet: string;
  diFilterTracks: string;
  diPlaylistEmpty: string;
  diOpenInApp: string;
  diShufflePlay: string;
  diPlayAll: string;
  diFilterSongs: string;
  diMoveToPlayNext: string;
  diPlayNext: string;
  diRepeatOneMore: string;
  diGoToArtist: string;
  diLike: string;
  diUnlike: string;
  diMoreOptions: string;
  diBack: string;
  diForward: string;
  diClose: string;
  diClearSearch: string;
  diMute: string;
  diShuffle: string;
  diLoop: string;
  diOpenApp: string;
  diQuickSearch: string;
  diPartyJustAdded: string;
  diPartyBulkAddedTitle: string;
  diPartyBulkAddedSub: string;
  diPartyRemovedTitle: string;
  diPartyClearedTitle: string;
  diPartyClearedSub: string;
  diPartyGuestJoinedTitle: string;
  diPartyGuestJoinedSub: string;
  diPartyGuestLeftTitle: string;
  diPartyGuestLeftSub: string;
  diPartyIncomingReqTitle: string;
  diPartyIncomingReqSub: string;
  diPartyJoinedHostTitle: string;
  diPartyJoinedHostSub: string;
  diPartyReqRejectedSub: string;
  diPartyKickedTitle: string;
  diPartyKickedSub: string;
  diPartyYouKickedTitle: string;
  diPartyYouKickedSub: string;
  diPartyPeerKickedTitle: string;
  diPartyPeerKickedSub: string;
  diPartyHostLeftTitle: string;
  diPartyHostLeftSub: string;
  diTourSkip: string;
  diTourPrev: string;
  diTourNext: string;
  diTourDone: string;
  diTourStep1Title: string;
  diTourStep1Desc: string;
  diTourStep2Title: string;
  diTourStep2Desc: string;
  diTourStep3Title: string;
  diTourStep3Desc: string;
  diTourStep4Title: string;
  diTourStep4Desc: string;
  diTourStep5Title: string;
  diTourStep5Desc: string;
};

const translations: Record<Language, TranslationKeys> = {
  id: {
    // Login
    loginHeroTitle1: 'Musik Tanpa Batas.',
    loginHeroTitle2: 'Kualitas Audio Terbaik.',
    loginHeroSubtitle: 'Rasakan pengalaman mendengarkan musik tanpa batas dengan antarmuka yang elegan, fitur sinkronisasi lirik real-time, dan kualitas audio terbaik.',
    loginWelcome: 'Selamat Datang',
    loginWelcomeDesc: 'Masuk dengan akun Discord Anda untuk mulai membuat playlist dan menyimpan lagu favorit.',
    loginFeat1: 'Streaming musik kualitas tinggi',
    loginFeat2: 'Lirik tersinkron real-time',
    loginFeat3: 'Kelola playlist sesuka hati',
    loginBtn: 'Login dengan Discord',
    loginOr: 'atau',
    loginGuestBtn: 'Lanjutkan sebagai Tamu (Mode Offline)',
    loginSecurityNote: 'Autentikasi resmi aman melalui Discord OAuth2',
    loginRequired: 'Silakan login dengan Discord terlebih dahulu.',
    // Nav / Sidebar
    home: 'Beranda',
    updateAvailable: 'Pembaruan Tersedia',
    updateDownloading: 'Mengunduh Pembaruan',
    updateReady: 'Restart untuk Update',
    settings: 'Pengaturan',
    yourLibrary: 'Koleksi Kamu',
    liked: 'Disukai',
    playlist: 'Playlist',
    guest: 'Tamu',
    logoutDropdown: 'Logout',
    goToSettings: 'Ke Pengaturan (Login)',

    // Status & Join
    statusOnline: 'Online',
    statusIdle: 'Idle',
    statusDnd: 'Do Not Disturb',
    askToJoin: 'Minta Izin Gabung',
    joinRequestSent: 'Permintaan terkirim...',
    joinRequestRejected: 'Permintaan ditolak.',
    joinRequestReceived: 'ingin ikut mendengarkan!',
    accept: 'Terima',
    reject: 'Tolak',
    joinDisabled: 'Tidak bisa gabung',
    friendActivityTitle: 'Aktivitas Teman',
    friendActivitySubtitle: 'Dengarkan bersama teman',
    pendingRequests: 'PERMINTAAN TERTUNDA',
    noFriendsOnline: 'Tidak ada teman yang sedang online.',
    listenAlong: 'Ikut Dengar',
    leaveParty: 'Tinggalkan Party',
    friends: 'Teman',
    pendingFriendRequest: 'permintaan pertemanan tertunda',

    // Profile Stats
    profileStats: 'Statistik Profil',
    statsSubtitle: 'Ringkasan aktivitas mendengarkan kamu',
    totalSongsPlayed: 'Lagu Diputar',
    listeningTime: 'Waktu Mendengarkan',
    listeningTimeHours: 'jam',
    listeningTimeMins: 'menit',
    topArtist: 'Artis Favorit',
    noneYet: 'Belum ada',
    songsLikedStat: 'Lagu Disukai',
    playlistsCreated: 'Playlist Dibuat',
    songsDownloaded: 'Lagu Diunduh',
    memberSince: 'Bergabung',
    rightClickForStatus: 'Klik kanan untuk ubah status',

    // Home Page
    goodMorning: 'Selamat Pagi',
    goodAfternoon: 'Selamat Siang',
    goodEvening: 'Selamat Malam',
    recentlyPlayed: 'Baru Diputar',
    recommendations: 'Rekomendasi Untuk Anda',
    playAll: 'Putar Semua',
    viewAll: 'Lihat Semua',
    showLess: 'Tutup',
    likedSongs: 'Lagu Disukai',
    noLikedSongs: 'Belum ada lagu yang disukai',
    noLikedDesc: 'Tekan ikon hati pada lagu untuk menyukainya.',
    noHistory: 'Belum ada riwayat',
    noHistoryDesc: 'Mulailah memutar lagu untuk melihat riwayat Anda di sini.',

    // Search
    searchPlaceholder: 'Cari lagu, artis, album...',
    searchResultsFor: 'Hasil untuk',
    noResults: 'Tidak ada hasil ditemukan.',
    seeAllSongsBy: 'Lihat semua lagu dari',
    artistPage: 'Halaman Artis',
    filterPopular: 'Terpopuler',
    filterNewest: 'Terbaru',
    artistAlbums: 'Album & Single',
    artistSongsHeader: 'Lagu Populer',
    artistSearchPlaceholder: 'Cari lagu atau album dari {artist}...',
    artistBackToAll: 'Kembali ke semua lagu',
    artistAlbumTracksCount: '{count} lagu',
    artistSearchingMore: 'Mencari lagu lainnya dari {artist}...',
    artistAlbumLabel: 'Album',
    saveAlbumAsPlaylist: 'Simpan jadi Playlist',
    addAlbumToPlaylist: 'Tambah ke Playlist',
    savingAlbum: 'Menyimpan...',
    albumSavedAsPlaylist: 'Album "{album}" disimpan sebagai playlist ({count} lagu)!',
    albumAddedToPlaylist: '{count} lagu dari "{album}" ditambahkan ke "{playlist}"!',
    albumAllAlreadyInPlaylist: 'Semua lagu di album ini sudah ada di playlist tersebut.',
    artistFollow: 'Ikuti',
    artistFollowing: 'Mengikuti',
    artistFollowedToast: 'Mengikuti {artist}!',
    artistUnfollowedToast: 'Berhenti mengikuti {artist}.',
    followedArtists: 'Artis yang Diikuti',
    discographyAll: 'Semua',
    discographyAlbums: 'Album',
    discographySingles: 'Single',
    artistShuffle: 'Acak',
    artistRadio: 'Radio',
    artistRadioStarted: 'Memulai Radio {artist}...',
    downloadAlbum: 'Unduh Album',
    downloadingAlbum: 'Mengunduh...',
    albumDownloadStarted: 'Mengunduh {count} lagu dari "{album}"...',
    artistLabelShort: 'Artis',
    loadingSongs: 'Memuat lagu...',
    badgeAudio: 'Audio',
    badgeLyrics: 'Lirik',
    badgeVideo: 'MV',
    searching: 'Mencari...',

    // Library / Playlist
    myLibrary: 'Koleksi Saya',
    createPlaylist: 'Buat Playlist',
    noPlaylists: 'Belum Ada Playlist',
    noPlaylistsDesc: 'Buat playlist pertama Anda sekarang!',
    addSongs: 'Tambah Lagu',
    songs: 'lagu',
    song: 'lagu',
    duration: 'Durasi',
    removeFromPlaylist: 'Hapus dari Playlist',
    playNext: 'Putar Selanjutnya',
    addToQueue: 'Tambah ke Antrean',
    addToPlaylist: 'Tambah ke Playlist',
    repeatOneMore: 'Ulangi 1 Kali Lagi',
    deletePlaylist: 'Hapus Playlist',
    confirmDeletePlaylist: 'Hapus Playlist?',
    cannotUndo: 'Tindakan ini tidak dapat dibatalkan.',
    cancel: 'Batal',
    delete: 'Ya, Hapus',
    editName: 'Ubah Nama',
    changeImage: 'Ubah Gambar',
    downloadSong: 'Download Lagu',
    toastDownloadStarted: 'Mendownload',
    toastDownloadComplete: 'Download telah selesai',
    downloadDesktopOnly: 'Download hanya tersedia di Desktop App',

    // Create Playlist Modal
    newPlaylistTitle: 'Buat Playlist Baru',
    playlistNamePlaceholder: 'Nama playlist...',
    coverOptional: 'Cover Playlist (Opsional)',
    imageUrlPlaceholder: 'URL Gambar dari internet...',
    create: 'Buat',
    back: 'Kembali',
    save: 'Simpan',
    importPlaylist: 'Impor Playlist YouTube Music',
    importPlaylistPlaceholder: 'https://music.youtube.com/playlist?list=... atau kode DP-XXXXXX',
    importing: 'Sedang Mengimpor...',

    // Player
    nowPlaying: 'Sedang Diputar',
    queue: 'Antrean',
    emptyQueue: 'Tidak ada musik dalam antrian',
    clearQueue: 'Hapus Antrean',
    confirmClearQueueTitle: 'Hapus Semua Antrean?',
    confirmClearQueueDesc: 'Tindakan ini akan menghapus semua lagu dalam antrean saat ini. Apakah Anda yakin?',
    loadingPleaseWait: 'Memuat, mohon tunggu...',
    normalizeAudio: 'Normalisasi Audio',
    normalizeAudioDesc: 'Sesuaikan volume semua lagu agar terdengar setara',
    prioritizeOfficialAudio: 'Prioritaskan Official Audio',
    prioritizeOfficialAudioDesc: 'Utamakan versi audio resmi/album studio agar lirik dan durasi lagu selalu akurat dan tersinkronisasi',
    lyricsPanel: 'Lirik',
    noLyrics: 'Tidak ada lirik tersedia.',
    offsetLabel: 'Offset',
    lyricsOffset: 'Sinkronisasi Lirik (offset)',

    // Settings
    settingsTitle: 'Pengaturan',
    accountSection: 'Akun',
    notLoggedIn: 'Belum Login',
    loginToSync: 'Login untuk menyinkronkan data antar perangkat',
    loginDiscord: 'Login Discord',
    logout: 'Keluar',
    discordActivity: 'Status Aktivitas Discord',
    discordActivityDesc: 'Tampilkan lagu yang sedang didengar di profil Discord Anda',
    autoplayLabel: 'Autoplay',
    autoplayDesc: 'Putar lagu serupa otomatis setelah antrean habis',
    autoplayBadge: 'Autoplay',
    loopPlaylist: 'Loop Playlist: Ulangi semua lagu di antrean',
    loopOne: 'Loop Lagu: Ulangi lagu ini terus-menerus',
    loopOff: 'Loop Nonaktif',
    audioSection: 'Audio',
    audioOutputDevice: 'Perangkat Output Audio',
    audioOutputDeviceDesc: 'Pilih perangkat speaker atau headphone untuk pemutaran musik',
    defaultAudioDevice: 'Default Sistem',
    refreshAudioDevices: 'Segarkan daftar perangkat audio',
    defaultVolume: 'Volume Default',
    defaultVolumeDesc: 'Volume yang digunakan saat aplikasi pertama dibuka',
    audioQuality: 'Kualitas Audio',
    audioQualityDesc: 'Kualitas lebih tinggi membutuhkan lebih banyak data internet',
    qualityAuto: 'Otomatis (Direkomendasikan)',
    qualityHigh: 'Tinggi (Terbaik)',
    qualityMedium: 'Sedang (Hemat Data)',
    crossfadeLabel: 'Crossfade (Transisi Mulus)',
    crossfadeDesc: 'Hilangkan jeda antar lagu dengan efek fade in/out',
    crossfadeOff: 'Mati (Off)',
    crossfadeSec: 'Detik',
    displaySection: 'Tampilan',
    autoLyrics: 'Auto-tampilkan Lirik',
    autoLyricsDesc: 'Buka panel lirik otomatis saat lagu diputar',
    autoSidebar: 'Panel Kanan Otomatis Terbuka',
    autoSidebarDesc: 'Tampilkan Queue/Lirik panel saat aplikasi dibuka',
    languageSection: 'Bahasa / Language',
    languageLabel: 'Bahasa Aplikasi',
    languageDesc: 'Pilih bahasa yang ditampilkan di seluruh aplikasi',
    themeDisplay: 'Tema Tampilan',
    themeDefault: 'Default',
    themeDefaultDesc: 'Klasik',
    themeMinimalist: 'Minimalis',
    themeMinimalistDesc: 'Bersih & Kompak',
    themeVibrant: 'Vibrant',
    themeVibrantDesc: 'Warna cerah & gaya kaca bawah',
    themeXmas: 'XMAS',
    themeXmasDesc: 'Nuansa Natal & Salju Musim Dingin',
    dynamicBackground: 'Latar Belakang Dinamis',
    dynamicBackgroundDesc: 'Latar beradaptasi dengan warna dominan dari sampul album',
    accentColor: 'Warna Aksen',
    bgImageUrl: 'URL Gambar Latar',
    advCustomTitle: 'Kustomisasi Lanjutan',
    bgMain: 'Latar Utama',
    bgSidebar: 'Latar Sidebar',
    bgCard: 'Latar Kartu',
    textPrimary: 'Teks Utama',
    textSecondary: 'Teks Sekunder',
    layoutOrientation: 'Orientasi Tata Letak',
    layoutLeft: 'Sidebar Kiri (Default)',
    layoutRight: 'Sidebar Kanan',
    fontFamily: 'Gaya Huruf (Font)',
    fontInter: 'Inter (Default)',
    fontRoboto: 'Roboto',
    fontOutfit: 'Outfit',
    fontMono: 'Monospace',
    shapeStyle: 'Gaya Sudut (Bentuk)',
    shapeRounded: 'Membulat (Default)',
    shapeSharp: 'Kaku (Kotak)',
    shapePill: 'Pill (Sangat Membulat)',
    dataSection: 'Data',
    playHistory: 'Riwayat Putar',
    savedSongs: 'lagu tersimpan',
    clearHistory: 'Hapus Riwayat',
    confirmClearHistory: 'Apakah Anda yakin ingin menghapus semua riwayat pemutaran lagu?',
    playlistCount: 'Jumlah Playlist',
    deleteAllPlaylists: 'Hapus Semua Playlist',
    confirmDeletePlaylists: 'Apakah Anda yakin ingin menghapus SEMUA playlist yang Anda buat? Tindakan ini tidak dapat dibatalkan.',
    btnKick: 'Ya, Keluarkan',
    cacheLocation: 'Lokasi Folder Cache',
    cacheLocationDesc: 'Pilih lokasi di komputer Anda untuk menyimpan file lagu',
    changeLocation: 'Ubah Lokasi',
    movingCache: 'Memindahkan file cache, mohon tunggu...',
    appVersion: 'Versi Aplikasi',
    clearAudioCache: 'Hapus Cache Lagu Lokal',
    confirmClearCache: 'Apakah Anda yakin ingin menghapus semua cache lagu? Ini tidak bisa dikembalikan.',
    audioCacheDesc: 'Cache menyimpan lagu untuk memutar lebih cepat dan hemat kuota',
    manualUpdateCheck: 'Cek Pembaruan Manual',
    perfSectionTitle: 'Performa & Mode Hemat RAM',
    perfSectionSubtitle: 'Opsional — Default aplikasi tetap Normal (tanpa perubahan). Klik preset atau atur manual agar langsung aktif seketika.',
    perfLiveRamLabel: 'RAM App',
    perfTrimNowBtn: 'Bersihkan Cache Memori',
    perfTrimDoneToast: 'Cache memori dibersihkan! RAM sekarang {0} MB',
    perfTrimInMemoryToast: 'Cache in-memory dibersihkan!',
    perfTrimErrorToast: 'Gagal membersihkan cache memori',
    perfModeActivatedToast: 'Mode {0} aktif!',
    perfBadgeDefault: 'Bawaan',
    perfBadgeActive: 'Aktif',
    perfBadgeCustom: 'Kustom',
    perfPresetNormal: 'Normal',
    perfPresetNormalDesc: 'Pengaturan bawaan penuh. Efek visual, blur, dan kualitas thumbnail maksimal tanpa batasan.',
    perfPresetBalanced: 'Hemat RAM',
    perfPresetBalancedDesc: 'Cocok untuk PC 8 GB atau sambil gaming. Hemat RAM besar tanpa mengurangi tampilan visual.',
    perfPresetUltra: 'Ultra Lite',
    perfPresetUltraDesc: 'Penghematan RAM maksimal untuk laptop ringan. Meringankan blur GPU & membatasi heap V8.',
    perfAdvancedToggle: 'Pengaturan Lanjutan (Per-Fitur)',
    perfOptThumbnails: 'Thumbnail Hemat RAM (300px)',
    perfOptThumbnailsDesc: 'Menurunkan ukuran decode gambar daftar/kartu ke 300px (Hero & Fullscreen tetap HD penuh).',
    perfOptKuromoji: 'Lepas Kamus Jepang saat Idle',
    perfOptKuromojiDesc: 'Otomatis melepas kamus Kuromoji (~100 MB) setelah 5 menit tidak memutar lagu Jepang.',
    perfOptPauseHidden: 'Jeda Animasi & Visualizer saat di Tray',
    perfOptPauseHiddenDesc: 'Menghentikan animasi UI & canvas visualizer ketika jendela diminimize/masuk System Tray.',
    perfOptReducedGpu: 'Ringankan Blur & Layer GPU',
    perfOptReducedGpuDesc: 'Mengurangi radius blur latar Fullscreen/Aurora & layer kaca kartu Tema Vibrant.',
    perfOptAutoTrim: 'Auto-Trim Cache Memori & WebAudio',
    perfOptAutoTrimDesc: 'Membatasi cache pencarian/profil/avatar, memoize SVG cover, dan membersihkan audio node lama.',
    perfOptChromiumFlags: 'Mode Hemat Memori Chromium & V8',
    perfOptChromiumFlagsDesc: 'Membatasi cache disk/media Chromium, mematikan spellcheck, dan membatasi heap V8 (Ultra Lite).',
    perfOptDisableHwAccel: 'Matikan Hardware Acceleration (Perlu Restart)',
    perfOptDisableHwAccelDesc: 'Menghemat ~100–220 MB proses GPU pada laptop iGPU. Animasi berat dirender lewat CPU.',
    perfOptDisableRomanize: 'Matikan Auto-Romanisasi Jepang/Korea',
    perfOptDisableRomanizeDesc: 'Kamus Kuromoji (~100 MB) tidak pernah dimuat ke RAM sama sekali.',
    perfOptDisableAnimations: 'Matikan Semua Animasi UI & Vinyl Spin',
    perfOptDisableAnimationsDesc: 'Menonaktifkan animasi aurora, piringan berputar, bar EQ, dan transisi (~30–70 MB GPU/CPU).',
    perfOptDisableVisualizer: 'Matikan Audio Visualizer',
    perfOptDisableVisualizerDesc: 'Menyembunyikan canvas gelombang audio & menghentikan loop 60 FPS (~20–45 MB).',
    perfOptLazyPodcasts: 'Muat Podcast On-Demand (Jangan Fetch saat Startup)',
    perfOptLazyPodcastsDesc: '125 data & cover Podcast baru dimuat saat kamu membuka tab Podcast (~15–40 MB).',
    perfOptDisablePrefetch: 'Matikan Pre-Fetch Lagu Berikutnya',
    perfOptDisablePrefetchDesc: 'Tidak mengunduh diam-diam lagu selanjutnya di background (~15–35 MB).',
    perfOptDisableSocial: 'Matikan Sinkronisasi Friend Activity & Discord RPC',
    perfOptDisableSocialDesc: 'Menghentikan polling status teman & socket Discord RPC untuk mode solo super hemat (~10–25 MB).',
    perfPendingBanner: 'Perubahan Mode RAM siap diterapkan. DonPollo Music perlu restart agar pengaturan aktif penuh.',
    perfApplyRestartBtn: 'Terapkan & Restart App',
    perfDiscardBtn: 'Batal',
    perfRestartModalTitle: 'Restart DonPollo Music?',
    perfRestartModalDesc: 'Pengaturan Mode RAM akan disimpan dan DonPollo Music akan restart otomatis sekarang agar penghematan memori aktif bersih sejak awal.',
    perfRestartNowBtn: 'Restart Sekarang',
    manualUpdateDesc: 'Periksa apakah ada versi baru Don Pollo Music yang tersedia.',
    checkingUpdate: 'Mengecek pembaruan...',
    alreadyLatest: 'Anda menggunakan versi terbaru.',
    noPublishedVersions: 'Belum ada rilis versi terbaru.',
    downloads: 'Unduhan',
    offlineMode: 'Mode Offline',
    noDownloads: 'Belum ada unduhan',
    noDownloadsDesc: 'Lagu yang selesai diputar akan di-cache dan muncul di sini.',
    miniPlayer: 'Mini Player',
    closeToTray: 'Minimize ke Tray',
    closeToTrayDesc: 'Minimize aplikasi ke system tray saat ditutup',
    shortcutsTitle: 'Keyboard Shortcuts Global',
    shortcutPlayPause: 'Play / Pause (Media Key)',
    shortcutNext: 'Next Track (Media Key)',
    shortcutPrev: 'Previous Track (Media Key)',
    equalizer: 'Equalizer',
    eqEnabled: 'Aktifkan Equalizer',
    eqEnabledDesc: 'Aktifkan efek Equalizer pada pemutaran audio',
    eqPresetCustom: 'Kustom',
    eqPresetDefault: 'Default (Datar)',
    eqPresetBassBooster: 'Perkuat Bass',
    eqPresetPop: 'Pop',
    eqPresetElectronic: 'Elektronik',
    eqPresetAcoustic: 'Akustik',

    // Audio Cache Mode
    cacheModeLabel: 'Mode Cache Audio',
    cacheModeDesc: 'Pilih cara aplikasi mengelola file audio saat pemutaran',
    cacheModeSmartCache: 'Smart Cache',
    cacheModeSmartCacheDesc: 'Unduh & simpan permanen. Replay instan, tanpa buffering',
    cacheModeStream: 'Streaming',
    cacheModeStreamDesc: 'Putar langsung tanpa menyimpan file. Hemat storage, butuh koneksi stabil',
    cacheModeTemp: 'Cache Sementara',
    cacheModeTempDesc: 'Unduh untuk kualitas terbaik, hapus otomatis saat lagu berganti',

    // Player Tooltips
    btnShuffle: 'Acak',
    btnPrevious: 'Sebelumnya',
    btnPlay: 'Putar',
    btnPause: 'Jeda',
    btnNext: 'Selanjutnya',
    btnLoop: 'Ulangi',
    btnLike: 'Suka',
    btnUnlike: 'Hapus Suka',
    btnVolume: 'Volume',
    btnMute: 'Bisukan',
    btnFullscreen: 'Layar Penuh',
    btnExitFullscreen: 'Keluar Layar Penuh',
    btnSidebar: 'Tampilkan Sidebar',
    btnHideSidebar: 'Sembunyikan Sidebar',
    myProfile: 'Profil Saya',
    followers: 'Rep',
    following: 'Reputasi Diberikan',
    publicPlaylists: 'Playlist Publik',
    privacySettings: 'Pengaturan Privasi',
    isPrivate: 'Privat',
    isPublic: 'Publik',
    saveToLibrary: 'Simpan ke Pustaka',
    removeFromLibrary: 'Hapus dari Pustaka',
    toastPlaylistSaved: 'Mantap! Playlist berhasil diamankan ke Pustakamu.',
    toastPlaylistRemoved: 'Playlist telah dihapus dari Pustaka.',
    topTracks: 'Lagu Teratas',
    savedToLibrary: 'Disimpan ke Pustaka',
    noLikedSongsYet: 'Belum ada lagu yang disukai.',
    topListener: 'Pendengar Top {percent}%',
    confirmRemovePlaylist: 'Apakah Anda yakin ingin menghapus playlist ini dari pustaka Anda?',

    // Update section (available)
    updateSectionTitle: 'Pembaruan Tersedia',
    appUpdateSectionTitle: 'Pembaruan Aplikasi',
    updateAvailableMsg: 'Versi terbaru Don Pollo Music telah tersedia.',
    updateReadyMsg: 'Pembaruan selesai diunduh dan siap dipasang!',
    downloadingUpdateMsg: 'Mengunduh pembaruan...',
    downloadNow: 'Unduh Sekarang',
    restartApp: 'Mulai Ulang Aplikasi',

    // Offline Vault & Library
    offlineVault: 'Offline Vault',
    songsAvailable: 'Lagu Tersedia',
    playlists: 'Playlist',
    myPersonalCollection: 'Koleksi Pribadi\nAnda',
    favoriteCollectionDesc: 'Koleksi favorit Anda',
    recentPlaybackDesc: 'Riwayat putar terakhir',
    localCollection: 'Koleksi Lokal',
    availableOffline: 'Tersedia tanpa internet',
    storage: 'Penyimpanan',
    totalStorageUsed: 'Total kapasitas terpakai',
    listenUnlimited: 'Dengarkan\nTanpa Batas',
    listenUnlimitedDesc: 'Musik Anda selalu bersama Anda, di mana saja kapan saja.',
    offlineDownloads: 'Unduhan Offline',
    offlineSearchPlaceholder: 'Cari lagu atau artis di Offline Vault...',
    offlineSortNewest: 'Terbaru diunduh',
    offlineSortOldest: 'Terlama diunduh',
    offlineSortTitle: 'Judul (A–Z)',
    offlineCorruptBadge: 'Corrupt',
    songDetail: 'Detail Lagu',
    addSongToPlaylistLabel: 'Tambahkan lagu ke playlist ini',
    personalCollectionDesc: 'Semua lagu yang Anda putar dan sukai, tersimpan aman di sini.',

    // Toast
    toastLogout: 'Berhasil logout dan pemutaran dihentikan',
    confirmLogout: 'Apakah Anda yakin ingin keluar dari akun ini?',
    hitsInt: 'Lagu-lagu Hits Internasional',
    hitsId: 'Lagu-lagu Hits Indonesia',
    hitsJp: 'Lagu-lagu Hits Jepang',
    hitsKr: 'Lagu-lagu Hits Korea',
    hitsLatin: 'Lagu-lagu Hits Latin',
    playSong: 'Putar Lagu',
    likeSong: 'Sukai',
    unlikeSong: 'Hapus dari Disukai',
    trendingLocal: 'Sedang Tren di',
    toastHistoryCleared: 'Riwayat dihapus.',
    toastPlaylistDeleted: 'Playlist dihapus.',
    toastQueueCleared: 'Antrean dikosongkan.',
    toastPlaylistCreated: 'berhasil dibuat!',
    toastImportSuccess: 'berhasil diimpor!',
    toastAddedToPlaylist: 'Lagu ditambahkan ke {playlist}!',
    addedToPlaylist: 'Ditambahkan ke Playlist',
    toastRemovedFromPlaylist: 'Lagu dihapus dari playlist!',
    toastAlreadyInPlaylist: 'Lagu sudah ada di playlist ini.',
    toastLiked: 'Ditambahkan ke Disukai',
    toastUnliked: 'Dihapus dari Disukai',
    toastAddedToQueue: 'Ditambahkan ke antrean',
    toastPlayNext: 'Ditambahkan untuk diputar selanjutnya',
    toastRepeatOneMore: 'Ditambahkan untuk diputar 1 kali lagi',
    toastWelcome: 'Selamat datang',
    toastDiscordError: 'Gagal mengambil data profil Discord.',
    toastSearchFail: 'Gagal terhubung ke server pencarian.',
    toastServerBlocked: 'Server utama diblokir. Mengalihkan ke server cadangan...',
    toastServerFallback: 'Terhubung ke server cadangan!',
    toastVideoLocked: 'Gagal: Video ini dikunci ketat oleh YouTube.',
    lyricsSearching: 'Sedang mencari lirik...',
    lyricsNotFound: 'Lirik tidak ditemukan.',
    lyricsNotLRC: 'Lirik tidak berformat LRC.',
    lyricsFailed: 'Gagal mengambil lirik.',
    toastCacheCleared: 'Cache lagu lokal berhasil dihapus!',
    trayPlay: 'Putar',
    trayPause: 'Jeda',
    trayNext: 'Lagu Selanjutnya',
    trayPrev: 'Lagu Sebelumnya',
    trayShow: 'Tampilkan Aplikasi',
    trayQuit: 'Keluar',
    kickedFromParty: 'Dikeluarkan dari Party',
    hostLeftParty: 'Host telah menutup sesi Listen Along',
    partyMembers: 'Anggota Party',
    kickUser: 'Keluarkan Pengguna',
    confirmKick: 'Apakah Anda yakin ingin mengeluarkan',
    hasBeenKicked: 'telah dikeluarkan dari party',
    addedByUser: 'Ditambahkan oleh',
    partyHost: 'Host',
    nowListeningWith: 'Sedang mendengarkan bersama',

    // Podcast
    podcast: 'Podcast',
    music: 'Musik',
    topPodcasts: 'Podcast Populer',
    podcastByHost: 'oleh',
    loadingPodcasts: 'Memuat podcast...',
    podcastLinking: 'Memuat episode podcast...',
    searchPodcastPlaceholder: 'Cari podcast, host, topik...',
    podcastNotFoundYt: 'Tidak ditemukan di YouTube',
    profile: 'Profil',
    editBanner: 'Edit Banner',
    browsing: 'Mencari Lagu...',
    enterBannerUrl: 'Masukkan URL Banner (biarkan kosong untuk menghapus):',
    playingOnMobile: 'Sedang memutar di HP',

    // Wrapped
    wrappedTitle: 'DonPollo Wrapped',
    wrappedSubtitle: 'Ringkasan Aktivitas Kamu',
    wrappedEditorialP1: 'Kamu telah menghabiskan ',
    wrappedEditorialP2: ' mendengarkan musik. Vibe paling dominanmu adalah ',
    wrappedEditorialP3: ', dari total ',
    wrappedEditorialP4: ' lagu yang menemani harimu.',
    vibeCheckTitle: 'Vibe Check!',
    vibeCheckPrompt: 'Gimana vibe kamu hari ini?',
    moodHappy: 'Senang',
    moodSad: 'Sedih',
    moodChill: 'Chill',
    moodEnergetic: 'Semangat',
    moodSaved: 'Mood tersimpan!',
    vibeGenerating: 'Meracik lagu sesuai seleramu...',
    vibeMixReady: 'Vibe Mix Siap Diputar!',
    playVibeMix: 'Putar Sekarang',
    saveAsPlaylist: 'Simpan ke Playlist',
    vibeMixSaved: 'Vibe Mix berhasil disimpan ke Playlist!',
    vibeRadar: 'Vibe Radar',
    vibeRadarSubtitle: 'Temukan lagu yang pas dengan suasana hatimu',
    vibeSettingTitle: 'Vibe Check & Rekomendasi Cerdas',
    vibeSettingDesc: 'Rekomendasi lagu otomatis sesuai suasana hati saat memutar musik',
    vibeInterval: 'Frekuensi Pop-up Vibe Check',
    vibeIntervalSongs: 'Setiap {0} lagu',
    vibeIntervalManual: 'Manual Saja (Nonaktif)',
    topSongs: 'Lagu Teratas',
    topArtists: 'Artis Teratas',
    topMood: 'Mood Dominan',
    totalListenTime: 'Total Waktu Mendengarkan',
    storyWelcome: 'Selamat datang di Wrapped kamu',
    storyMinutes: 'Tahun ini, kamu menghabiskan {0} menit mendengarkan musik.',
    storyMood: 'Mood andalanmu adalah {0}.',
    storyArtist: 'Artis teratasmu adalah {0}.',
    storySongs: 'Dan inilah lagu-lagu teratasmu.',
    storyUniqueSongs: 'Kamu menjelajahi {0} lagu unik tahun ini.',
    storyUniqueArtists: 'Telingamu sungguh luas! Kamu mendengarkan {0} artis berbeda.',
    storyTopSongTitle: 'Namun ada satu lagu yang paling sering menemanimu...',
    storyTopSongStats: 'Diputar {0} kali • Menemanimu selama {1} jam',
    storyTopArtistsList: 'Top 5 Artis Favoritmu',
    storyFinalWrap: 'Kilas Balik Musikmu',
    playYourTopSongs: 'Putar Lagu Teratas',
    viewYourStory: 'Lihat Ceritamu',
    storyTimeSpent: 'WAKTU DENGAR',
    storyMinutesUnit: 'MENIT',
    storyYourVibe: 'Vibe Kamu',
    storyTopSongIntro: 'Lagu teratasmu tahun ini',
    storyBy: 'oleh',
    storyYourTopArtist: 'Artis Teratasmu',
    storyPlays: '{0} Diputar',
    storyNoMood: 'Belum ada mood',
    openWrappedBtn: 'Buka Wrapped',
    wrappedSaveCard: 'Simpan PNG',
    wrappedCopyCard: 'Salin Gambar',
    wrappedSavedToast: 'Kartu Wrapped berhasil disimpan!',
    wrappedCopiedToast: 'Kartu Wrapped disalin ke clipboard!',
    wrappedExportFailed: 'Gagal mengekspor kartu Wrapped.',
    wrappedPlaysWord: 'Diputar',
    wrappedUniqueSongsShort: 'Lagu Unik',
    wrappedRecapSub: 'Kilas Balik Musik',
    wrappedMinutesShort: 'mnt',
    wrappedHoursShort: 'jam',
    wrappedTopTrackLabel: 'Lagu teratas',
    wrappedLocale: 'id-ID',
    wrappedIntroKicker: 'Lagu pertama yang kamu putar tahun ini',
    wrappedIntroCaption: 'Diputar pada {0}',
    wrappedClockKicker: 'Jam favoritmu buat dengar musik',
    wrappedClockPeak: 'Paling sering jam {0}',
    wrappedPersonaMorning: 'Anak Pagi',
    wrappedPersonaDay: 'Teman Siang',
    wrappedPersonaEvening: 'Pendengar Senja',
    wrappedPersonaNight: 'Burung Hantu',
    wrappedReceiptTitle: 'Struk Dengar',
    wrappedReceiptPeak: 'Bulan tersibuk: {0}',
    wrappedReceiptTotal: 'Total',
    wrappedReceiptThanks: 'Terima kasih sudah mendengarkan',
    wrappedNewArtistsShort: 'artis baru',
    wrappedStreakKicker: 'Rekor dengar berturut-turut',
    wrappedDaysUnit: 'hari',
    wrappedActiveDays: '{0} hari aktif tahun ini',
    wrappedObsessionKicker: 'Hari paling gagal move on',
    wrappedObsessionDesc: 'diputar {0}× dalam sehari',
    wrappedQuizKicker: 'Kuis singkat',
    wrappedQuizQuestion: 'Siapa artis yang paling sering kamu putar?',
    wrappedQuizCorrect: 'Tepat! Kamu memang kenal dirimu sendiri.',
    wrappedQuizWrong: 'Hampir! Jawabannya {0}.',
    wrappedQuizClockQuestion: 'Kapan waktu favoritmu buat dengar musik?',
    wrappedQuizSongQuestion: 'Lagu mana yang paling sering kamu ulang?',
    wrappedQuizScore: 'Skor kuis {0}/{1}',
    wrappedTimeMorning: 'Pagi · 05–11',
    wrappedTimeDay: 'Siang · 11–17',
    wrappedTimeEvening: 'Senja · 17–22',
    wrappedTimeNight: 'Malam · 22–05',
    wrappedTierBronze: 'Perunggu',
    wrappedTierSilver: 'Perak',
    wrappedTierGold: 'Emas',
    wrappedTierPlatinum: 'Platinum',
    wrappedCardSongs: 'Lagu berbeda',
    wrappedCardFirstPlayed: 'Pertama diputar',
    wrappedCardPeakMonth: 'Bulan puncak',
    wrappedCardShare: 'Porsi putaran',
    wrappedStatusKicker: 'Status hubunganmu dengan musik',
    wrappedStatusLoyal: 'Bucin',
    wrappedStatusLoyalDesc: '{0} menguasai {1}% putaranmu. Setia banget.',
    wrappedStatusTriangle: 'Cinta Segitiga',
    wrappedStatusTriangleDesc: 'Hatimu terbagi antara {0} dan {1}.',
    wrappedStatusRepeat: 'Gagal Move On',
    wrappedStatusRepeatDesc: 'Lagu yang sama terus kamu ulang. "{0}" saksinya.',
    wrappedStatusExplorer: 'Jomblo Petualang',
    wrappedStatusExplorerDesc: '{0} artis berbeda. Kamu nggak mau terikat.',
    wrappedStatusBalanced: 'Hubungan Rumit',
    wrappedStatusBalancedDesc: 'Sedikit setia, sedikit petualang. Seimbang.',
    wrappedCompletion: 'Rata-rata lagu kamu dengar sampai {0}%',
    wrappedShareSlide: 'Simpan slide ini',
    wrappedStamp: 'Pendengar Tersertifikasi',

    // Focus Mode / Pomodoro
    focusMode: 'Mode Fokus',
    focusModeDesc: 'Masuk mode fokus dengan timer Pomodoro',
    focusStart: 'Mulai Fokus',
    focusStop: 'Hentikan Fokus',
    focusDuration: 'Durasi',
    focusRecap: 'Rangkuman Fokus',
    focusSongsPlayed: 'lagu diputar',
    focusTotalTime: 'Total waktu fokus',
    focusSessionComplete: 'Sesi fokus selesai!',
    focusSetup25: '25 menit',
    focusSetup45: '45 menit',
    focusSetup60: '60 menit',
    focusCustom: 'Custom',
    focusActive: 'Mode Fokus Aktif',
    focusMinutes: 'menit',
    focusSessionHistory: 'Riwayat Sesi',
    focusNoSessions: 'Belum ada sesi fokus',
    focusTotalSessions: 'Total Sesi',
    focusTotalFocusTime: 'Total Jam Fokus',
    focusAvgSession: 'Rata-rata Sesi',
    focusClose: 'Tutup',
    downloadingCount: 'Mengunduh {0} lagu...',

    // Time Capsule
    timeCapsule: 'Kapsul Waktu',
    moodCanvas: 'Kanvas Mood',
    modeLinearGradients: 'Gradien Linear',
    modeWaveFills: 'Ombak Padat',

    modeGradientBars: 'Balok Gradasi',
    modePolarCoordinates: 'Koordinat Polar',
    modeRadialGradients: 'Gradien Radial',
    modeParticlesSystems: 'Sistem Partikel',

    createCapsule: 'Buat Kapsul',
    myCapsules: 'Kapsul Saya',
    capsuleTitle: 'Judul Kapsul',
    capsuleMessage: 'Pesan untuk Masa Depan',
    capsuleUnlockDate: 'Tanggal Buka',
    capsuleUnlockDateDesc: 'Pilih tanggal di masa depan untuk membuka kapsul ini',
    capsuleSeal: 'Segel Kapsul Waktu',
    capsuleLocked: 'Terkunci',
    capsuleUnlocked: 'Terbuka',
    capsuleNoSongs: 'Belum ada lagu',
    capsuleAddCurrentSong: 'Tambahkan Lagu Saat Ini',
    capsuleEmpty: 'Belum ada kapsul waktu. Buat satu untuk masa depan!',
    capsuleSuccess: 'Kapsul waktu berhasil disegel!',
    capsuleOpened: 'Kapsul Waktu Terbuka',
    capsuleDelete: 'Hapus Kapsul',
    capsules: 'kapsul',
    capsuleDesc: 'Kenangan musik yang tersegel',
    locked: 'Terkunci',
    waitingToBeOpened: 'Menunggu untuk dibuka',
    sealYourMemories: 'Segel Kenangan\nAnda',
    sealYourMemoriesDesc: 'Kunci playlist dan pesan hingga waktu yang ditentukan di masa depan.',
    noCapsules: 'Belum ada kapsul',
    noCapsulesDesc: 'Buat kapsul waktu pertamamu!',
    unlocked: 'Terbuka',
    edit: 'Edit',

    // Sound Map
    soundMap: 'Sound Map',
    soundMapSubtitle: 'Eksplorasi Musik Dunia',
    soundMapInstruction: 'Pilih negara di peta untuk melihat lagu yang sedang trending!',
    soundMapTrendingIn: 'Trending di',
    soundMapNoData: 'Belum ada data musik trending untuk negara ini.',
    soundMapSelectCountry: 'Pilih sebuah negara di Sound Map untuk melihat daftar lagunya.',
    soundMapLoading: 'Menjelajahi tangga lagu...',

    // Search & Audio Preferences
    searchStorefront: 'Wilayah Etalase Pencarian (Storefront)',
    searchStorefrontDesc: 'Pilih katalog negara Apple Music/iTunes untuk hasil pencarian yang relevan',
    storefrontAuto: 'Otomatis (Sesuai Bahasa/Lokasi)',
    storefrontId: '🇮🇩 Indonesia (ID) — Rekomendasi',
    storefrontUs: '🌐 Global / Amerika Serikat (US)',
    storefrontJp: '🇯🇵 Jepang (JP)',
    storefrontKr: '🇰🇷 Korea Selatan (KR)',

    // Vibe & Made For You Shelf
    madeForYou: 'Dibuat Untuk Kamu',
    madeForYouDesc: 'Playlist yang dipersonalisasi dari riwayat putar dan artis favoritmu',
    vibeMoodChill: 'Santai',
    vibeMoodHappy: 'Ceria',
    vibeMoodEnergetic: 'Semangat',
    vibeMoodSad: 'Melankolis',
    vibeTaglineChill: 'Smooth lo-fi, melodi santai & nuansa hangat',
    vibeTaglineHappy: 'Lagu-lagu menyenangkan & irama ceria cerah',
    vibeTaglineEnergetic: 'Adrenalin tinggi, penyemangat olahraga & ketukan cepat',
    vibeTaglineSad: 'Melankolis mendalam, balada emosional & soul lembut',
    mixMoodSelected: 'Mix Mood Pilihan',
    vibeChillMixDesc: 'Musik santai, lo-fi & melodi lembut untuk menemani suasana hatimu.',
    vibeHappyMixDesc: 'Lagu-lagu ceria, bersemangat dan positif untuk meningkatkan mood-mu.',
    vibeEnergeticMixDesc: 'Irama bertempo cepat, memacu adrenalin dan penuh energi.',
    vibeSadMixDesc: 'Lagu-lagu melankolis dan ballad emosional yang menyentuh hati.',
    discoverWeekly: 'Discover Weekly',
    discoverWeeklyDesc: 'Penemuan lagu baru tiap minggu yang disesuaikan dengan seleramu.',
    dailyMixTitle: 'Yang Mungkin Kamu Suka',
    dailyMixDesc: 'Kombinasi lagu favorit dan rekomendasi spesial berdasarkan riwayat putarmu.',
    releaseRadar: 'Release Radar',
    releaseRadarDesc: 'Rilisan musik terbaru dari artis yang sering kamu dengarkan.',
    weeklyUpdateBadge: 'Update Mingguan',
    dailyUpdateBadge: 'Mix Harian',
    newReleaseBadge: 'Rilisan Baru',
    readyToPlay: 'Siap diputar',
    andOthers: 'dan lainnya',
    mixSongsCount: '{0} lagu tersedia',
    tracklistPreview: 'Pratinjau Lagu',
    playAllSongs: 'Putar ({0} Lagu)',
    remixVibe: 'Acak Ulang',
    remixVibeTooltip: 'Racik ulang lagu untuk mood ini',
    openMix: 'Buka',
    openMixTooltip: 'Lihat daftar lengkap',
    loadingMixRecommendation: 'Sedang menyiapkan rekomendasi lagu...',
    emptyMixPrompt: 'Belum ada lagu yang dimuat. Klik "Putar" untuk memulai.',

    // Daily Featured Highlights
    dailyMixShelfTitle: 'Mix Unggulan Hari Ini',
    dailyMixShelfDesc: 'Kombinasi lagu favorit, riwayat putar, dan rekomendasi yang dipersonalisasi',
    tagJumpBackIn: 'Putar Kembali',
    tagTopPick: 'Pilihan Utama',
    tagFavorite: 'Lagu Favorit',
    tagSuggested: 'Rekomendasi',
    tagRecentlyPlayed: 'Baru Diputar',
    tagTrending: 'Sedang Tren',
    nowPlayingStatus: 'Sedang Diputar',
    playSongBtn: 'Putar Lagu',

    // Playlist Actions & Modals
    chooseFile: 'Pilih File',
    noFileChosen: 'Belum ada file dipilih',
    fileChosen: 'File dipilih',
    changeFile: 'Ganti File',
    importPlaylistHint: 'Masukkan link playlist YouTube Music (music.youtube.com) atau kode share (contoh: DP-XXXXXX)',
    downloadAll: 'Unduh Semua',
    collabButton: 'Kolaborasi ({0})',
    share: 'Bagikan',
    temporaryMix: 'Mix Sementara',
    saveToPlaylist: 'Simpan ke Playlist',
    remixing: 'Meracik...',
    allSongsDownloaded: 'Semua lagu sudah diunduh',
    startDownloadingSongs: 'Mulai mengunduh {0} lagu...',
    playlistSavedToLibrary: 'Playlist berhasil disimpan ke Library kamu!',
    collabModalTitle: 'Playlist Kolaborasi',
    collabModalDesc: 'Kelola kolaborator untuk {0}. Kolaborator dapat menambah, menghapus, dan mengatur urutan lagu.',
    currentCollabsLabel: 'Kolaborator Saat Ini ({0})',
    noCollabsYet: 'Belum ada kolaborator.',
    removeCollab: 'Hapus',
    inviteFriendsLabel: 'Undang Teman Online',
    close: 'Tutup',
    collaboratorRemoved: 'Kolaborator dihapus',
    inviteSent: 'Undangan kolaborasi terkirim!',
    sendInvite: 'Undang',
    sharePlaylistTitle: 'Bagikan Playlist',
    sharePlaylistDesc: 'Bagikan kode ini ke teman. Kode aktif selama 7 hari.',
    sharePlaylistHint: 'Teman cukup tempel kode ini di tombol Import Playlist',
    copyCode: 'Salin kode',
    codeCopied: 'Kode berhasil disalin ke clipboard!',
    shareCodeError: 'Gagal membuat kode share',
    syncProfile: 'Perbarui Profil',
    profileUpdated: 'Profil Discord berhasil diperbarui!',

    // Custom Status
    customStatusTitle: 'Custom Status',
    customStatusDesc: 'Tulis catatan status singkat. Teman akan melihat status ini saat mengarahkan kursor ke profilmu.',
    customStatusPlaceholder: 'Tulis statusmu di sini...',
    customStatusDuration: 'Durasi Status',
    customStatus1h: '1 Jam',
    customStatus5h: '5 Jam',
    customStatus12h: '12 Jam',
    customStatus24h: '24 Jam',
    customStatusClear: 'Hapus Status',
    customStatusSet: 'Pasang Status',
    customStatusEdit: 'Ubah Custom Status',
    customStatusTooltip: 'Klik untuk ubah status',

    // Upgraded Features
    audioVisualizerLabel: 'Audio Visualizer',
    audioVisualizerDesc: 'Tampilkan spektrum frekuensi audio real-time di player bar & fullscreen',
    eqReset: 'Reset',
    eqPresetPlaceholder: 'Nama preset...',
    eqSave: 'Simpan',
    eqSavedToast: 'Preset EQ "{name}" tersimpan',
    podcastResumedToast: 'Melanjutkan podcast dari {time}',
    podcastSkipBack: 'Mundur 15 detik',
    podcastSkipForward: 'Maju 30 detik',
    podcastSpeedLabel: 'Kecepatan Putar Podcast',
    resetOffsetTooltip: 'Klik untuk reset offset',
    soundMapPlayTopMix: 'Putar Top Mix',
    soundMapQuickJump: 'Cari cepat negara...',

    // Command Palette & Party Chat
    cmdPlaceholder: 'Ketik perintah, playlist, atau judul lagu...',
    cmdNoResults: 'Tidak ada perintah atau lagu yang cocok.',
    cmdCatSearch: 'Pencarian',
    cmdCatSongs: 'Koleksimu',
    cmdCatActions: 'Aksi Cepat',
    cmdSearchOnline: 'Cari & putar',
    cmdSearchOnlineDesc: 'Cari di seluruh DonPollo Music',
    partyChatTitle: 'Chat Party',
    partyChatEmpty: 'Sapa teman atau kirim reaksi.',
    partyChatPlaceholder: 'Kirim pesan',
    partyHistoryTab: 'Riwayat',
    partyHistoryEmpty: 'Belum ada lagu yang diputar di sesi ini.',
    partyVoteSkip: 'Vote skip',
    partySkippedByVote: 'Lagu dilewati berdasarkan suara mayoritas.',
    partySynced: 'Tersinkron',
    partySyncing: 'Menyelaraskan...',
    filterTracksPlaceholder: 'Filter judul atau artis',
    clearFilter: 'Hapus filter',
    filterNoMatches: 'Tidak ada lagu yang cocok dengan filter.',
    alreadyInPlaylistTitle: 'Sudah ada di playlist',
    alreadyInPlaylistConfirm: '"{song}" sudah ada di playlist "{playlist}". Tetap ingin menambahkan?',
    addAnyway: 'Tetap tambahkan',
    lastPlayedLabel: 'Terakhir Diputar',
    libraryArtistsPill: 'Artis',
    saveAlbumToLibrary: 'Simpan Album',
    savedAlbumInLibrary: 'Tersimpan',
    albumSavedToast: 'Album "{album}" disimpan ke Library.',
    albumRemovedToast: 'Album "{album}" dihapus dari Library.',
    noSavedAlbumsHint: 'Belum ada album tersimpan. Buka album artis lalu klik Simpan Album.',
    noFollowedArtistsHint: 'Belum ada artis diikuti. Buka halaman artis lalu klik Ikuti.',
    importAction: 'Impor',
    importYtMusicOnlyError: 'Gunakan link playlist YouTube Music (music.youtube.com/playlist?list=...) atau kode DP-XXXXXX.',
    removeCollabConfirmTitle: 'Hapus Kolaborator',
    removeCollabConfirmDesc: 'Hapus "{name}" dari playlist "{playlist}"?',
    shortcutsSubtitle: 'Tekan pintasan di bawah untuk kontrol instan',
    shortcutsPlaybackSection: 'Pemutaran & Audio',
    shortcutsPlayerSection: 'Pemutar, Lirik & Navigasi',
    shortcutNextTrack: 'Lagu Berikutnya',
    shortcutPrevTrack: 'Lagu Sebelumnya',
    shortcutSeekForward: 'Maju 5 Detik',
    shortcutSeekBack: 'Mundur 5 Detik',
    shortcutToggleShuffle: 'Acak (Shuffle)',
    shortcutToggleRepeat: 'Ulang (Repeat)',
    shortcutVolUp: 'Volume Naik (+5%)',
    shortcutVolDown: 'Volume Turun (-5%)',
    shortcutMute: 'Bisu (Mute)',
    shortcutLikeSong: 'Sukai Lagu',
    shortcutFullscreen: 'Pemutar Layar Penuh',
    shortcutToggleQueue: 'Buka / Tutup Antrean',
    shortcutToggleLyrics: 'Buka / Tutup Lirik',
    shortcutRomanize: 'Romanisasi (A/文)',
    shortcutFloatingLyrics: 'Lirik Mengambang',
    shortcutLockLyrics: 'Kunci Lirik Mengambang',
    shortcutGoHome: 'Ke Beranda',
    shortcutHistoryNav: 'Halaman Sebelum / Berikut',
    shortcutCommandPalette: 'Command Palette',
    shortcutFocusSearch: 'Fokus Pencarian',
    shortcutCheatSheet: 'Daftar Pintasan',
    shortcutCloseModal: 'Tutup Layar Penuh / Modal',
    goToArtist: 'Buka Artis',
    whatsNewTitle: 'Apa yang Baru di v{version}',
    whatsNewSubtitle: 'Ringkasan fitur baru dan perbaikan pada pembaruan ini.',
    whatsNewFeaturesTitle: 'Fitur Baru & Peningkatan',
    whatsNewFixesTitle: 'Perbaikan & Penyempurnaan',
    whatsNewStartTour: 'Lihat Panduan Fitur',
    whatsNewGotIt: 'Mengerti',
    featureTipSkip: 'Lewati',
    featureTipPrev: 'Sebelumnya',
    featureTipNext: 'Lanjut',
    sortTracksLabel: 'Urutkan lagu',
    sortDefault: 'Urutan bawaan',
    sortTitleAsc: 'Judul (A-Z)',
    sortTitleDesc: 'Judul (Z-A)',
    sortArtistAsc: 'Artis (A-Z)',
    sortDurationAsc: 'Durasi (Terpendek)',
    sortDurationDesc: 'Durasi (Terpanjang)',
    sortOfflineFirst: 'Tersedia offline dulu',
    duplicatesFoundCount: '{count} duplikat',
    duplicateReviewTitle: 'Tinjau lagu duplikat',
    duplicateReviewDesc: 'Pilih salinan duplikat yang ingin dihapus ({count} ditemukan).',
    duplicateKeep: 'Simpan',
    duplicateExact: 'ID sama',
    duplicateSimilar: 'Judul serupa',
    removeSelectedDuplicates: 'Hapus terpilih ({count})',
    duplicatesRemovedToast: '{count} lagu duplikat dihapus.',
    qaReview: 'Admin Mode',
    qaReviewTitle: 'QA Review Lirik Komunitas',
    qaReviewSubtitle: 'Periksa sinkronisasi kata per kata sebelum di-ACC',
    qaQueueEmpty: 'Antrean QA Kosong',
    qaQueueEmptyDesc: 'Belum ada kontribusi lirik word-synced baru yang menunggu ACC.',
    qaApprovePublish: 'ACC & Publish',
    qaReject: 'Tolak',
    qaRejectReason: 'Alasan Penolakan:',
    qaRejectPlaceholder: 'Contoh: Timing telat 0.5 detik di reff (opsional)',
    qaConfirmReject: 'Konfirmasi Tolak',
    verifiedLyrics: 'Lirik Terverifikasi',
    wordSyncedBy: 'Word-synced lyrics by',
    adminSessionExpired: 'Sesi login kedaluwarsa — silakan logout & login Discord ulang',
    adminAccessDenied: 'Akses ditolak: akun ini bukan Admin',
    adminOverviewLoadFailed: 'Gagal memuat data Admin Overview ({status})',
    adminUserDetailLoadFailed: 'Gagal mengambil detail user',
    wleCloseQaPreviewTooltip: 'Tutup preview QA sebelum mempublish lirik lagu ini',
    activityTab: 'Aktivitas',
    activityTitle: 'Aktivitas Playlist',
    activityEmpty: 'Belum ada aktivitas tercatat.',
    activityAddedSong: 'menambahkan',
    activityRemovedSong: 'menghapus',
    activityJoinedCollab: 'bergabung sebagai kolaborator',
    activityRestore: 'Pulihkan',
    activityRestoredToast: 'Lagu dipulihkan ke playlist!',
    activityJustNow: 'Baru saja',
    dynamicIslandLabel: 'DonPollo Island (Dynamic Island)',
    dynamicIslandDesc: 'Kapsul overlay mengambang di atas layar untuk kontrol cepat, queue, playlist & Quick Search (Ctrl+Shift+Space).',
    dynamicIslandModeLabel: 'Perilaku DonPollo Island',
    dynamicIslandModeDesc: 'Atur apakah pil selalu tampil atau otomatis ngumpet ke tepi atas layar saat idle.',
    dynamicIslandModeAlways: 'Selalu Tampil',
    dynamicIslandModeAutoHide: 'Ngumpet ke Atas (Auto-Hide)',
    dynamicIslandModeHidePaused: 'Ngumpet Saat Pause / Idle',
    dynamicIslandTourBtn: 'Tur Island',
    diNowPlaying: 'Sedang Diputar',
    diNoSongPlaying: 'Tidak ada lagu diputar',
    diOpenSearchToPlay: 'Buka pencarian untuk memutar',
    diPartyGuest: 'Tamu Party',
    diBy: 'oleh',
    diSearch: 'Cari',
    diAddToQueue: 'Tambah ke Antrean',
    diTypeSongOrArtist: 'Ketik lagu atau artis...',
    diFindSongToQueue: 'Cari lagu untuk antrean...',
    diPartyGuestPlaceholder: 'Listening Party (Mode tamu)',
    diArtists: 'Artis',
    diSongs: 'Lagu',
    diArtistBadge: 'Artis',
    diSeeAllSongs: 'Lihat semua lagu',
    diSearching: 'Mencari...',
    diNoMatches: 'Tidak ada hasil',
    diLoadingTracks: 'Memuat lagu...',
    diNoSongsFound: 'Lagu tidak ditemukan',
    diNoMatchingTracks: 'Tidak ada lagu cocok',
    diPopular: 'Populer',
    diLatest: 'Terbaru',
    diSearchInArtist: 'Cari di',
    diOpenArtistInApp: 'Buka Artis di App',
    diQueue: 'Antrean',
    diQueueEmpty: 'Antrean kosong',
    diTrackSingular: 'lagu',
    diTrackPlural: 'lagu',
    diClear: 'Hapus',
    diConfirm: 'Yakin?',
    diAuto: 'Auto',
    diDragToReorder: 'Geser untuk urutkan',
    diAddSongToQueue: 'Tambah lagu ke Antrean',
    diRemoveFromQueue: 'Hapus dari Antrean',
    diPlaylists: 'Playlist',
    diNoPlaylistsYet: 'Belum ada playlist',
    diFilterTracks: 'Filter lagu di playlist...',
    diPlaylistEmpty: 'Playlist kosong',
    diOpenInApp: 'Buka di App',
    diShufflePlay: 'Putar Acak',
    diPlayAll: 'Putar Semua',
    diFilterSongs: 'Filter lagu',
    diMoveToPlayNext: 'Putar Berikutnya',
    diPlayNext: 'Putar Berikutnya',
    diRepeatOneMore: 'Ulangi 1x Lagi',
    diGoToArtist: 'Lihat Artis',
    diLike: 'Suka',
    diUnlike: 'Batal Suka',
    diMoreOptions: 'Opsi lain',
    diBack: 'Kembali',
    diForward: 'Maju',
    diClose: 'Tutup',
    diClearSearch: 'Hapus pencarian',
    diMute: 'Bisukan',
    diShuffle: 'Acak',
    diLoop: 'Ulangi',
    diOpenApp: 'Buka Don Pollo Music',
    diQuickSearch: 'Cari Cepat (Ctrl+Shift+Space)',
    diPartyJustAdded: '{name} menambahkan',
    diPartyBulkAddedTitle: '{name} menambahkan {count} lagu',
    diPartyBulkAddedSub: 'Ditambahkan ke antrean party',
    diPartyRemovedTitle: '{name} menghapus',
    diPartyClearedTitle: '{name} mengosongkan antrean',
    diPartyClearedSub: 'Antrean party diperbarui',
    diPartyGuestJoinedTitle: '{name} bergabung',
    diPartyGuestJoinedSub: 'Ikut mendengarkan party',
    diPartyGuestLeftTitle: '{name} keluar',
    diPartyGuestLeftSub: 'Keluar dari party',
    diPartyIncomingReqTitle: '{name} ingin ikut',
    diPartyIncomingReqSub: 'Buka app untuk menerima',
    diPartyJoinedHostTitle: 'Bergabung dengan {name}',
    diPartyJoinedHostSub: 'Terhubung ke party',
    diPartyReqRejectedSub: 'Permintaan ditolak',
    diPartyKickedTitle: 'Dikeluarkan dari party',
    diPartyKickedSub: 'Host mengeluarkanmu',
    diPartyYouKickedTitle: '{name} dikeluarkan',
    diPartyYouKickedSub: 'Dikeluarkan dari party',
    diPartyPeerKickedTitle: '{name} dikick dari party',
    diPartyPeerKickedSub: 'oleh host',
    diPartyHostLeftTitle: 'Party berakhir',
    diPartyHostLeftSub: 'Host meninggalkan party',
    diTourSkip: 'Lewati',
    diTourPrev: 'Kembali',
    diTourNext: 'Lanjut',
    diTourDone: 'Selesai',
    diTourStep1Title: 'Kontrol Putar & Tooltip Live',
    diTourStep1Desc: 'Hover/geser progress bar untuk lihat m:ss dan volume untuk %. Klik ikon atas untuk Like, Queue, Playlists, Search, atau buka app.',
    diTourStep2Title: 'Spotlight Search (Ctrl+Shift+Space)',
    diTourStep2Desc: 'Cari lagu & artis (slideshow horizontal). Bisa Back/Forward pakai Mouse 4/5 dan otomatis ngumpet setelah 4 detik idle.',
    diTourStep3Title: 'Queue Interaktif & Avatar Request',
    diTourStep3Desc: 'Drag ikon grip untuk ubah urutan, klik Heart untuk Like, "+" di kanan atas, Clear 2-tap, dan lihat avatar siapa yang request lagu.',
    diTourStep4Title: 'Rak Playlist Piringan Hitam',
    diTourStep4Desc: 'Scroll horizontal pakai roda mouse, hover cover agar piringan berputar keluar, lalu klik untuk melihat & putar lagu satuan.',
    diTourStep5Title: 'Auto-Hide & Pengaturan di Settings',
    diTourStep5Desc: 'Defaultnya ngumpet ke tepi atas — hover garis tipis untuk memunculkan. Ubah mode atau nonaktifkan kapan saja lewat Settings.',
  },

  en: {
    // Login
    loginHeroTitle1: 'Music Without Limits.',
    loginHeroTitle2: 'Best Audio Quality.',
    loginHeroSubtitle: 'Experience unlimited music streaming with an elegant interface, real-time synchronized lyrics, and the best audio quality.',
    loginWelcome: 'Welcome',
    loginWelcomeDesc: 'Login with your Discord account to start creating playlists and saving your favorite songs.',
    loginFeat1: 'High quality music streaming',
    loginFeat2: 'Real-time synchronized lyrics',
    loginFeat3: 'Manage your playlists freely',
    loginBtn: 'Login with Discord',
    loginOr: 'or',
    loginGuestBtn: 'Continue as Guest (Offline Mode)',
    loginSecurityNote: 'Secure official authentication via Discord OAuth2',
    loginRequired: 'Please log in with Discord first.',
    // Nav / Sidebar
    home: 'Home',
    updateAvailable: 'Update Available',
    updateDownloading: 'Downloading Update',
    updateReady: 'Restart to Update',
    settings: 'Settings',
    yourLibrary: 'Your Library',
    liked: 'Liked',
    playlist: 'Playlist',
    guest: 'Guest',
    logoutDropdown: 'Logout',
    goToSettings: 'Go to Settings (Login)',

    // Status & Join
    statusOnline: 'Online',
    statusIdle: 'Idle',
    statusDnd: 'Do Not Disturb',
    askToJoin: 'Ask to Join',
    joinRequestSent: 'Request sent...',
    joinRequestRejected: 'Request rejected.',
    joinRequestReceived: 'wants to listen along!',
    accept: 'Accept',
    reject: 'Reject',
    joinDisabled: 'Cannot join',
    friendActivityTitle: 'Friend Activity',
    friendActivitySubtitle: 'Listen Along with friends',
    pendingRequests: 'PENDING REQUESTS',
    noFriendsOnline: 'No friends are currently online.',
    listenAlong: 'Listen Along',
    leaveParty: 'Leave Party',
    friends: 'Friends',
    pendingFriendRequest: 'pending friend request',

    // Profile Stats
    profileStats: 'Profile Stats',
    statsSubtitle: 'Your listening activity summary',
    totalSongsPlayed: 'Songs Played',
    listeningTime: 'Listening Time',
    listeningTimeHours: 'hrs',
    listeningTimeMins: 'min',
    topArtist: 'Top Artist',
    noneYet: 'None yet',
    songsLikedStat: 'Songs Liked',
    playlistsCreated: 'Playlists Created',
    songsDownloaded: 'Songs Downloaded',
    memberSince: 'Member Since',
    rightClickForStatus: 'Right-click to change status',

    // Home Page
    goodMorning: 'Good Morning',
    goodAfternoon: 'Good Afternoon',
    goodEvening: 'Good Evening',
    recentlyPlayed: 'Recently Played',
    recommendations: 'Recommended For You',
    playAll: 'Play All',
    viewAll: 'View All',
    showLess: 'Show Less',
    likedSongs: 'Liked Songs',
    noLikedSongs: 'No liked songs yet',
    noLikedDesc: 'Press the heart icon on a song to like it.',
    noHistory: 'No history yet',
    noHistoryDesc: 'Start playing songs to see your history here.',

    // Search
    searchPlaceholder: 'Search songs, artists, albums...',
    searchResultsFor: 'Results for',
    noResults: 'No results found.',
    seeAllSongsBy: 'See all songs by',
    artistPage: 'Artist Page',
    filterPopular: 'Popular',
    filterNewest: 'Newest',
    artistAlbums: 'Albums & Singles',
    artistSongsHeader: 'Popular Songs',
    artistSearchPlaceholder: 'Search songs or albums by {artist}...',
    artistBackToAll: 'Back to all songs',
    artistAlbumTracksCount: '{count} tracks',
    artistSearchingMore: 'Searching more songs by {artist}...',
    artistAlbumLabel: 'Album',
    saveAlbumAsPlaylist: 'Save as Playlist',
    addAlbumToPlaylist: 'Add to Playlist',
    savingAlbum: 'Saving...',
    albumSavedAsPlaylist: 'Album "{album}" saved as playlist ({count} tracks)!',
    albumAddedToPlaylist: '{count} tracks from "{album}" added to "{playlist}"!',
    albumAllAlreadyInPlaylist: 'All tracks from this album are already in that playlist.',
    artistFollow: 'Follow',
    artistFollowing: 'Following',
    artistFollowedToast: 'Following {artist}!',
    artistUnfollowedToast: 'Unfollowed {artist}.',
    followedArtists: 'Followed Artists',
    discographyAll: 'All',
    discographyAlbums: 'Albums',
    discographySingles: 'Singles',
    artistShuffle: 'Shuffle',
    artistRadio: 'Radio',
    artistRadioStarted: 'Starting {artist} Radio...',
    downloadAlbum: 'Download Album',
    downloadingAlbum: 'Downloading...',
    albumDownloadStarted: 'Downloading {count} tracks from "{album}"...',
    artistLabelShort: 'Artist',
    loadingSongs: 'Loading songs...',
    badgeAudio: 'Audio',
    badgeLyrics: 'Lyrics',
    badgeVideo: 'MV',
    searching: 'Searching...',

    // Library / Playlist
    myLibrary: 'My Library',
    createPlaylist: 'Create Playlist',
    noPlaylists: 'No Playlists Yet',
    noPlaylistsDesc: 'Create your first playlist now!',
    addSongs: 'Add Songs',
    songs: 'songs',
    song: 'song',
    duration: 'Duration',
    removeFromPlaylist: 'Remove from Playlist',
    playNext: 'Play Next',
    addToQueue: 'Add to Queue',
    addToPlaylist: 'Add to Playlist',
    repeatOneMore: 'Repeat 1 More',
    deletePlaylist: 'Delete Playlist',
    confirmDeletePlaylist: 'Delete Playlist?',
    cannotUndo: 'This action cannot be undone.',
    cancel: 'Cancel',
    delete: 'Yes, Delete',
    editName: 'Edit Name',
    changeImage: 'Change Image',
    downloadSong: 'Download Song',
    toastDownloadStarted: 'Downloading',
    toastDownloadComplete: 'Download completed',
    downloadDesktopOnly: 'Download is only available on Desktop App',

    // Create Playlist Modal
    newPlaylistTitle: 'Create New Playlist',
    playlistNamePlaceholder: 'Playlist name...',
    coverOptional: 'Playlist Cover (Optional)',
    imageUrlPlaceholder: 'Image URL from the internet...',
    create: 'Create',
    back: 'Back',
    save: 'Save',
    importPlaylist: 'Import YouTube Music Playlist',
    importPlaylistPlaceholder: 'https://music.youtube.com/playlist?list=... or DP-XXXXXX code',
    importing: 'Importing...',

    // Player
    nowPlaying: 'Now Playing',
    queue: 'Queue',
    emptyQueue: 'No music in queue',
    clearQueue: 'Clear Queue',
    confirmClearQueueTitle: 'Clear Entire Queue?',
    confirmClearQueueDesc: 'This will remove all songs from your current queue. Are you sure?',
    loadingPleaseWait: 'Loading, please wait...',
    normalizeAudio: 'Audio Normalization',
    normalizeAudioDesc: 'Adjust volume of all songs to be equal',
    prioritizeOfficialAudio: 'Prioritize Official Audio',
    prioritizeOfficialAudioDesc: 'Prioritize official studio album audio so lyrics and track duration remain accurate and synced',
    lyricsPanel: 'Lyrics',
    noLyrics: 'No lyrics available.',
    offsetLabel: 'Offset',
    lyricsOffset: 'Lyrics Sync (offset)',

    // Settings
    settingsTitle: 'Settings',
    accountSection: 'Account',
    notLoggedIn: 'Not Logged In',
    loginToSync: 'Login to sync data across devices',
    loginDiscord: 'Login with Discord',
    logout: 'Logout',
    discordActivity: 'Discord Activity Status',
    discordActivityDesc: 'Show the song you are currently listening to on your Discord profile',
    autoplayLabel: 'Autoplay',
    autoplayDesc: 'Keep playing similar tracks when your queue ends',
    autoplayBadge: 'Autoplay',
    loopPlaylist: 'Loop Playlist: Repeat all songs in queue',
    loopOne: 'Repeat One: Loop current song',
    loopOff: 'Loop Off',
    audioSection: 'Audio',
    audioOutputDevice: 'Audio Output Device',
    audioOutputDeviceDesc: 'Select speaker or headphone device for music playback',
    defaultAudioDevice: 'System Default',
    refreshAudioDevices: 'Refresh audio device list',
    defaultVolume: 'Default Volume',
    defaultVolumeDesc: 'Volume used when the app first opens',
    audioQuality: 'Audio Quality',
    audioQualityDesc: 'Higher quality requires more internet data',
    qualityAuto: 'Auto (Recommended)',
    qualityHigh: 'High (Best)',
    qualityMedium: 'Medium (Data Saver)',
    crossfadeLabel: 'Crossfade (Smooth Transition)',
    crossfadeDesc: 'Eliminate silence between songs with a fade in/out effect',
    crossfadeOff: 'Off',
    crossfadeSec: 'Seconds',
    displaySection: 'Display',
    autoLyrics: 'Auto-show Lyrics',
    autoLyricsDesc: 'Automatically open lyrics panel when a song plays',
    autoSidebar: 'Auto-open Right Panel',
    autoSidebarDesc: 'Show Queue/Lyrics panel when app opens',
    languageSection: 'Language / 言語',
    languageLabel: 'App Language',
    languageDesc: 'Choose the language displayed throughout the app',
    themeDisplay: 'Display Theme',
    themeDefault: 'Default',
    themeDefaultDesc: 'Classic',
    themeMinimalist: 'Minimalist',
    themeMinimalistDesc: 'Clean & Compact',
    themeVibrant: 'Vibrant',
    themeVibrantDesc: 'Bright colors & bottom glass style',
    themeXmas: 'XMAS',
    themeXmasDesc: 'Winter Snow & Christmas Ornaments',
    dynamicBackground: 'Dynamic Background',
    dynamicBackgroundDesc: 'Background adapts to the dominant color of the album cover',
    accentColor: 'Accent Color',
    bgImageUrl: 'Background Image URL',
    advCustomTitle: 'Advanced Customization',
    bgMain: 'Main Background',
    bgSidebar: 'Sidebar Background',
    bgCard: 'Card Background',
    textPrimary: 'Primary Text',
    textSecondary: 'Secondary Text',
    layoutOrientation: 'Layout Orientation',
    layoutLeft: 'Left Sidebar (Default)',
    layoutRight: 'Right Sidebar',
    fontFamily: 'Font Family',
    fontInter: 'Inter (Default)',
    fontRoboto: 'Roboto',
    fontOutfit: 'Outfit',
    fontMono: 'Monospace',
    shapeStyle: 'Corner Shape',
    shapeRounded: 'Rounded (Default)',
    shapeSharp: 'Sharp',
    shapePill: 'Pill',
    dataSection: 'Data',
    playHistory: 'Play History',
    savedSongs: 'songs saved',
    clearHistory: 'Clear History',
    confirmClearHistory: 'Are you sure you want to clear your entire listening history?',
    playlistCount: 'Playlist Count',
    deleteAllPlaylists: 'Delete All Playlists',
    confirmDeletePlaylists: 'Are you sure you want to delete ALL of your playlists? This action cannot be undone.',
    btnKick: 'Yes, Kick',
    cacheLocation: 'Cache Folder Location',
    cacheLocationDesc: 'Choose a folder on your computer to store downloaded songs',
    changeLocation: 'Change Location',
    movingCache: 'Moving cache files, please wait...',
    appVersion: 'App Version',
    clearAudioCache: 'Clear Local Audio Cache',
    confirmClearCache: 'Are you sure you want to clear the audio cache? This cannot be undone.',
    audioCacheDesc: 'Cache saves songs for faster playback and data saving',
    manualUpdateCheck: 'Manual Update Check',
    perfSectionTitle: 'Performance & RAM Saver Mode',
    perfSectionSubtitle: 'Optional — Default stays Normal (unchanged). Pick a preset or customize options to apply immediately.',
    perfLiveRamLabel: 'App RAM',
    perfTrimNowBtn: 'Trim Memory Cache Now',
    perfTrimDoneToast: 'Memory cache cleared! Current RAM: {0} MB',
    perfTrimInMemoryToast: 'In-memory cache cleared!',
    perfTrimErrorToast: 'Failed to clear memory cache',
    perfModeActivatedToast: '{0} mode active!',
    perfBadgeDefault: 'Default',
    perfBadgeActive: 'Active',
    perfBadgeCustom: 'Custom',
    perfPresetNormal: 'Normal',
    perfPresetNormalDesc: 'Default full experience. Full blur effects, animations, and cover quality without limits.',
    perfPresetBalanced: 'RAM Saver',
    perfPresetBalancedDesc: 'Great for 8 GB PCs or gaming. Cuts RAM usage significantly without changing visual quality.',
    perfPresetUltra: 'Ultra Lite',
    perfPresetUltraDesc: 'Maximum RAM savings for low-end laptops. Lightens GPU blur layers & caps V8 heap.',
    perfAdvancedToggle: 'Advanced Settings (Per-Feature)',
    perfOptThumbnails: 'Compact Thumbnails (300px)',
    perfOptThumbnailsDesc: 'Downscales list/card cover decoding to 300px (Hero & Fullscreen stay full HD).',
    perfOptKuromoji: 'Auto-Unload Japanese Dictionary',
    perfOptKuromojiDesc: 'Releases Kuromoji dictionary (~100 MB) after 5 minutes without Japanese songs.',
    perfOptPauseHidden: 'Pause Animations & Visualizer in Tray',
    perfOptPauseHiddenDesc: 'Pauses UI animations & canvas visualizer when minimized or hidden in System Tray.',
    perfOptReducedGpu: 'Lighter GPU Blur & Layers',
    perfOptReducedGpuDesc: 'Reduces Fullscreen/Aurora blur radius & Vibrant card glass compositor layers.',
    perfOptAutoTrim: 'Auto-Trim Memory & WebAudio Caches',
    perfOptAutoTrimDesc: 'Caps search/profile/avatar caches, memoizes SVG mix covers, and disconnects old audio nodes.',
    perfOptChromiumFlags: 'Chromium & V8 Memory Mode',
    perfOptChromiumFlagsDesc: 'Caps Chromium disk/media cache, disables spellcheck, and limits V8 heap (Ultra Lite).',
    perfOptDisableHwAccel: 'Disable Hardware Acceleration (Requires Restart)',
    perfOptDisableHwAccelDesc: 'Saves ~100–220 MB GPU process RAM on integrated graphics laptops. Heavy animations use CPU.',
    perfOptDisableRomanize: 'Disable Japanese/Korean Auto-Romanization',
    perfOptDisableRomanizeDesc: 'Prevents the Kuromoji dictionary (~100 MB) from ever loading into RAM.',
    perfOptDisableAnimations: 'Disable All UI Animations & Vinyl Spin',
    perfOptDisableAnimationsDesc: 'Turns off aurora drift, spinning album cover, EQ bars, and transitions (~30–70 MB GPU/CPU).',
    perfOptDisableVisualizer: 'Disable Audio Visualizer',
    perfOptDisableVisualizerDesc: 'Hides the audio waveform canvas & stops the 60 FPS loop (~20–45 MB).',
    perfOptLazyPodcasts: 'Load Podcasts On-Demand (Skip Startup Fetch)',
    perfOptLazyPodcastsDesc: '125 Podcast entries & covers load only when you open the Podcast tab (~15–40 MB).',
    perfOptDisablePrefetch: 'Disable Next-Track Pre-Fetch',
    perfOptDisablePrefetchDesc: 'Stops silently pre-downloading the next song in the background (~15–35 MB).',
    perfOptDisableSocial: 'Disable Friend Activity & Discord RPC Sync',
    perfOptDisableSocialDesc: 'Stops friend presence polling & Discord RPC socket for ultra-light solo listening (~10–25 MB).',
    perfPendingBanner: 'RAM Mode changes ready. DonPollo Music needs to restart to apply them cleanly.',
    perfApplyRestartBtn: 'Apply & Restart App',
    perfDiscardBtn: 'Cancel',
    perfRestartModalTitle: 'Restart DonPollo Music?',
    perfRestartModalDesc: 'Your RAM Mode settings will be saved and DonPollo Music will restart automatically now so all memory optimizations start cleanly.',
    perfRestartNowBtn: 'Restart Now',
    manualUpdateDesc: 'Check if a new version of Don Pollo Music is available.',
    checkingUpdate: 'Checking for updates...',
    alreadyLatest: 'You are using the latest version.',
    noPublishedVersions: 'No published versions available yet.',
    downloads: 'Downloads',
    offlineMode: 'Offline Mode',
    noDownloads: 'No downloads yet',
    noDownloadsDesc: 'Songs you cache will appear here.',
    miniPlayer: 'Mini Player',
    closeToTray: 'Close to Tray',
    closeToTrayDesc: 'Minimize app to system tray when closed',
    shortcutsTitle: 'Global Keyboard Shortcuts',
    shortcutPlayPause: 'Play / Pause (Media Key)',
    shortcutNext: 'Next Track (Media Key)',
    shortcutPrev: 'Previous Track (Media Key)',
    equalizer: 'Equalizer',
    eqEnabled: 'Enable Equalizer',
    eqEnabledDesc: 'Enable Equalizer effect on audio playback',
    eqPresetCustom: 'Custom',
    eqPresetDefault: 'Default (Flat)',
    eqPresetBassBooster: 'Bass Booster',
    eqPresetPop: 'Pop',
    eqPresetElectronic: 'Electronic',
    eqPresetAcoustic: 'Acoustic',

    // Audio Cache Mode
    cacheModeLabel: 'Audio Cache Mode',
    cacheModeDesc: 'Choose how the app handles audio files during playback',
    cacheModeSmartCache: 'Smart Cache',
    cacheModeSmartCacheDesc: 'Download & keep permanently. Instant replay, no buffering',
    cacheModeStream: 'Streaming',
    cacheModeStreamDesc: 'Play directly without saving files. Saves storage, needs stable connection',
    cacheModeTemp: 'Temp Cache',
    cacheModeTempDesc: 'Download for best quality, auto-delete when song changes',

    // Player Tooltips
    btnShuffle: 'Shuffle',
    btnPrevious: 'Previous',
    btnPlay: 'Play',
    btnPause: 'Pause',
    btnNext: 'Next',
    btnLoop: 'Loop',
    btnLike: 'Like',
    btnUnlike: 'Unlike',
    btnVolume: 'Volume',
    btnMute: 'Mute',
    btnFullscreen: 'Full Screen',
    btnExitFullscreen: 'Exit Full Screen',
    btnSidebar: 'Show Sidebar',
    btnHideSidebar: 'Hide Sidebar',
    myProfile: 'My Profile',
    followers: 'Rep',
    following: 'Given Rep',
    publicPlaylists: 'Public Playlists',
    privacySettings: 'Privacy Settings',
    isPrivate: 'Private',
    isPublic: 'Public',
    saveToLibrary: 'Save to Library',
    removeFromLibrary: 'Remove from Library',
    toastPlaylistSaved: 'Awesome! Playlist saved to your Library.',
    toastPlaylistRemoved: 'Playlist removed from your Library.',
    topTracks: 'Top Tracks',
    savedToLibrary: 'Saved to Library',
    noLikedSongsYet: 'No liked songs yet.',
    topListener: 'Top {percent}% Listener',
    confirmRemovePlaylist: 'Are you sure you want to remove this playlist from your library?',

    // Update section (available)
    updateSectionTitle: 'Update Available',
    appUpdateSectionTitle: 'App Update',
    updateAvailableMsg: 'A new version of Don Pollo Music is now available.',
    updateReadyMsg: 'Update downloaded and ready to install!',
    downloadingUpdateMsg: 'Downloading update...',
    downloadNow: 'Download Now',
    restartApp: 'Restart App',

    // Offline Vault & Library
    offlineVault: 'Offline Vault',
    songsAvailable: 'Songs Available',
    playlists: 'Playlists',
    myPersonalCollection: 'Your Personal\nCollection',
    favoriteCollectionDesc: 'Your favorite collection',
    recentPlaybackDesc: 'Recent playback history',
    localCollection: 'Local Collection',
    availableOffline: 'Available offline',
    storage: 'Storage',
    totalStorageUsed: 'Total storage used',
    listenUnlimited: 'Listen\nUnlimited',
    listenUnlimitedDesc: 'Your music is always with you, anywhere anytime.',
    offlineDownloads: 'Offline Downloads',
    offlineSearchPlaceholder: 'Search songs or artists in Offline Vault...',
    offlineSortNewest: 'Newest downloaded',
    offlineSortOldest: 'Oldest downloaded',
    offlineSortTitle: 'Title (A–Z)',
    offlineCorruptBadge: 'Corrupt',
    songDetail: 'Song Detail',
    addSongToPlaylistLabel: 'Add songs to this playlist',
    personalCollectionDesc: 'All songs you have played and liked, safely stored here.',

    // Toast
    toastLogout: 'Logged out and playback stopped',
    confirmLogout: 'Are you sure you want to log out of this account?',
    hitsInt: 'Global Pop Hits',
    hitsId: 'Indonesian Pop Hits',
    hitsJp: 'J-Pop Hits',
    hitsKr: 'K-Pop Hits',
    hitsLatin: 'Latin Pop Hits',
    playSong: 'Play Song',
    likeSong: 'Like',
    unlikeSong: 'Remove from Liked',
    trendingLocal: 'Trending in',
    toastHistoryCleared: 'History cleared.',
    toastPlaylistDeleted: 'Playlist deleted.',
    toastQueueCleared: 'Queue cleared.',
    toastPlaylistCreated: 'created successfully!',
    toastImportSuccess: 'imported successfully!',
    toastAddedToPlaylist: 'Song added to {playlist}!',
    addedToPlaylist: 'Added to Playlist',
    toastRemovedFromPlaylist: 'Song removed from playlist!',
    toastAlreadyInPlaylist: 'Song is already in this playlist.',
    toastLiked: 'Added to Liked Songs',
    toastUnliked: 'Removed from Liked Songs',
    toastAddedToQueue: 'Added to queue',
    toastPlayNext: 'Added to play next',
    toastRepeatOneMore: 'Queued to repeat 1 more time',
    toastWelcome: 'Welcome',
    toastDiscordError: 'Failed to fetch Discord profile.',
    toastSearchFail: 'Failed to connect to search server.',
    toastServerBlocked: 'Main server blocked. Switching to backup...',
    toastServerFallback: 'Connected to backup server!',
    toastVideoLocked: 'Failed: This video is restricted by YouTube.',
    lyricsSearching: 'Searching for lyrics...',
    lyricsNotFound: 'Lyrics not found.',
    lyricsNotLRC: 'Lyrics are not in LRC format.',
    lyricsFailed: 'Failed to fetch lyrics.',
    toastCacheCleared: 'Local audio cache cleared successfully!',
    trayPlay: 'Play',
    trayPause: 'Pause',
    trayNext: 'Next Track',
    trayPrev: 'Previous Track',
    trayShow: 'Show App',
    trayQuit: 'Quit',
    kickedFromParty: 'Kicked from Party',
    hostLeftParty: 'The host has ended the Listen Along session',
    partyMembers: 'Party Members',
    kickUser: 'Kick User',
    confirmKick: 'Are you sure you want to kick',
    hasBeenKicked: 'has been kicked from the party',
    addedByUser: 'Added by',
    partyHost: 'Host',
    nowListeningWith: 'Now listening along with',

    // Podcast
    podcast: 'Podcast',
    music: 'Music',
    topPodcasts: 'Top Podcasts',
    podcastByHost: 'by',
    loadingPodcasts: 'Loading podcasts...',
    podcastLinking: 'Loading podcast episode...',
    searchPodcastPlaceholder: 'Search podcasts, hosts, topics...',
    podcastNotFoundYt: 'Not found on YouTube',
    profile: 'Profile',
    editBanner: 'Edit Banner',
    browsing: 'Browsing...',
    enterBannerUrl: 'Enter Banner URL (leave blank to remove):',
    playingOnMobile: 'Playing on Mobile',

    // Wrapped
    wrappedTitle: 'DonPollo Wrapped',
    wrappedSubtitle: 'Your Listening Summary',
    wrappedEditorialP1: 'You spent ',
    wrappedEditorialP2: ' listening to music. Your dominant vibe is ',
    wrappedEditorialP3: ', out of ',
    wrappedEditorialP4: ' songs that accompanied your days.',
    vibeCheckTitle: 'Vibe Check!',
    vibeCheckPrompt: 'How are you feeling today?',
    moodHappy: 'Happy',
    moodSad: 'Sad',
    moodChill: 'Chill',
    moodEnergetic: 'Energetic',
    moodSaved: 'Mood saved!',
    vibeGenerating: 'Curating tracks matching your taste...',
    vibeMixReady: 'Your Vibe Mix is Ready!',
    playVibeMix: 'Play Now',
    saveAsPlaylist: 'Save to Playlist',
    vibeMixSaved: 'Vibe Mix saved to your Playlists!',
    vibeRadar: 'Vibe Radar',
    vibeRadarSubtitle: 'Discover songs perfectly matching your mood',
    vibeSettingTitle: 'Vibe Check & Smart Discovery',
    vibeSettingDesc: 'Automatically suggest songs matching your mood while listening',
    vibeInterval: 'Vibe Check Frequency',
    vibeIntervalSongs: 'Every {0} songs',
    vibeIntervalManual: 'Manual Only (Off)',
    topSongs: 'Top Songs',
    topArtists: 'Top Artists',
    topMood: 'Top Mood',
    totalListenTime: 'Total Listening Time',
    storyWelcome: 'Welcome to your Wrapped',
    storyMinutes: 'You spent {0} minutes listening to music this year.',
    storyMood: 'Your dominant mood was {0}.',
    storyArtist: 'Your top artist was {0}',
    storySongs: 'Here are your top songs.',
    storyUniqueSongs: 'You explored {0} unique songs this year.',
    storyUniqueArtists: 'Your taste is vast! You listened to {0} different artists.',
    storyTopSongTitle: 'But there was one song that defined your year...',
    storyTopSongStats: 'Played {0} times • {1} hours spent together',
    storyTopArtistsList: 'Your Top 5 Artists',
    storyFinalWrap: 'Your Final Wrapped',
    playYourTopSongs: 'Play Top Songs',
    viewYourStory: 'Your Story',
    storyTimeSpent: 'TIME SPENT',
    storyMinutesUnit: 'MINUTES',
    storyYourVibe: 'Your Vibe',
    storyTopSongIntro: 'Your top song of the year',
    storyBy: 'by',
    storyYourTopArtist: 'Your Top Artist',
    storyPlays: '{0} Plays',
    storyNoMood: 'No mood logged',
    openWrappedBtn: 'Open Wrapped',
    wrappedSaveCard: 'Save PNG',
    wrappedCopyCard: 'Copy Image',
    wrappedSavedToast: 'Wrapped card saved!',
    wrappedCopiedToast: 'Wrapped card copied to clipboard!',
    wrappedExportFailed: 'Failed to export Wrapped card.',
    wrappedPlaysWord: 'Plays',
    wrappedUniqueSongsShort: 'Unique Tracks',
    wrappedRecapSub: 'Music Recap',
    wrappedMinutesShort: 'min',
    wrappedHoursShort: 'hrs',
    wrappedTopTrackLabel: 'Top track',
    wrappedLocale: 'en-US',
    wrappedIntroKicker: 'The first song you played this year',
    wrappedIntroCaption: 'Played on {0}',
    wrappedClockKicker: 'Your listening clock',
    wrappedClockPeak: 'Peak hour: {0}',
    wrappedPersonaMorning: 'Morning Person',
    wrappedPersonaDay: 'Daytime Drifter',
    wrappedPersonaEvening: 'Sunset Listener',
    wrappedPersonaNight: 'Night Owl',
    wrappedReceiptTitle: 'Listening Receipt',
    wrappedReceiptPeak: 'Busiest month: {0}',
    wrappedReceiptTotal: 'Total',
    wrappedReceiptThanks: 'Thank you for listening',
    wrappedNewArtistsShort: 'new artists',
    wrappedStreakKicker: 'Longest listening streak',
    wrappedDaysUnit: 'days',
    wrappedActiveDays: '{0} active days this year',
    wrappedObsessionKicker: 'Your obsession day',
    wrappedObsessionDesc: 'played {0}× in a single day',
    wrappedQuizKicker: 'Quick quiz',
    wrappedQuizQuestion: 'Who was your most-played artist?',
    wrappedQuizCorrect: 'Spot on! You know yourself well.',
    wrappedQuizWrong: 'Close! It was {0}.',
    wrappedQuizClockQuestion: 'When do you listen to music the most?',
    wrappedQuizSongQuestion: 'Which song did you replay the most?',
    wrappedQuizScore: 'Quiz score {0}/{1}',
    wrappedTimeMorning: 'Morning · 05–11',
    wrappedTimeDay: 'Afternoon · 11–17',
    wrappedTimeEvening: 'Evening · 17–22',
    wrappedTimeNight: 'Late Night · 22–05',
    wrappedTierBronze: 'Bronze',
    wrappedTierSilver: 'Silver',
    wrappedTierGold: 'Gold',
    wrappedTierPlatinum: 'Platinum',
    wrappedCardSongs: 'Different songs',
    wrappedCardFirstPlayed: 'First played',
    wrappedCardPeakMonth: 'Peak month',
    wrappedCardShare: 'Share of plays',
    wrappedStatusKicker: 'Your sound status',
    wrappedStatusLoyal: 'Devoted',
    wrappedStatusLoyalDesc: '{0} took {1}% of your plays. Truly devoted.',
    wrappedStatusTriangle: 'Love Triangle',
    wrappedStatusTriangleDesc: 'Your heart was split between {0} and {1}.',
    wrappedStatusRepeat: 'Can\'t Move On',
    wrappedStatusRepeatDesc: 'You kept looping the same songs. "{0}" can confirm.',
    wrappedStatusExplorer: 'Single & Exploring',
    wrappedStatusExplorerDesc: '{0} different artists. You refuse to settle down.',
    wrappedStatusBalanced: 'It\'s Complicated',
    wrappedStatusBalancedDesc: 'A little loyal, a little curious. Perfectly balanced.',
    wrappedCompletion: 'On average you listened {0}% of each song',
    wrappedShareSlide: 'Save this slide',
    wrappedStamp: 'Certified Listener',

    // Focus Mode / Pomodoro
    focusMode: 'Focus Mode',
    focusModeDesc: 'Enter focus mode with Pomodoro timer',
    focusStart: 'Start Focus',
    focusStop: 'Stop Focus',
    focusDuration: 'Duration',
    focusRecap: 'Focus Recap',
    focusSongsPlayed: 'songs played',
    focusTotalTime: 'Total focus time',
    focusSessionComplete: 'Focus session complete!',
    focusSetup25: '25 minutes',
    focusSetup45: '45 minutes',
    focusSetup60: '60 minutes',
    focusCustom: 'Custom',
    focusActive: 'Focus Mode Active',
    focusMinutes: 'minutes',
    focusSessionHistory: 'Session History',
    focusNoSessions: 'No focus sessions yet',
    focusTotalSessions: 'Total Sessions',
    focusTotalFocusTime: 'Total Focus Hours',
    focusAvgSession: 'Avg. Session',
    focusClose: 'Close',
    downloadingCount: 'Downloading {0} song(s)...',

    // Time Capsule
    timeCapsule: 'Time Capsule',
    moodCanvas: 'Mood Canvas',
    modeLinearGradients: 'Linear Gradients',
    modeWaveFills: 'Wave Fills',

    modeGradientBars: 'Gradient Bars',
    modePolarCoordinates: 'Polar Coordinates',
    modeRadialGradients: 'Radial Gradients',
    modeParticlesSystems: 'Particles Systems',

    createCapsule: 'Create Capsule',
    myCapsules: 'My Capsules',
    capsuleTitle: 'Capsule Title',
    capsuleMessage: 'Message for the Future',
    capsuleUnlockDate: 'Unlock Date',
    capsuleUnlockDateDesc: 'Select a future date to unlock this capsule',
    capsuleSeal: 'Seal Time Capsule',
    capsuleLocked: 'Locked',
    capsuleUnlocked: 'Unlocked',
    capsuleNoSongs: 'No songs yet',
    capsuleAddCurrentSong: 'Add Current Song',
    capsuleEmpty: 'No time capsules yet. Create one for the future!',
    capsuleSuccess: 'Time capsule sealed successfully!',
    capsuleOpened: 'Time Capsule Opened',
    capsuleDelete: 'Delete Capsule',
    capsules: 'capsules',
    capsuleDesc: 'Sealed musical memories',
    locked: 'Locked',
    waitingToBeOpened: 'Waiting to be opened',
    sealYourMemories: 'Seal Your\nMemories',
    sealYourMemoriesDesc: 'Lock a playlist and message until a future date.',
    noCapsules: 'No capsules yet',
    noCapsulesDesc: 'Create your first time capsule!',
    unlocked: 'Unlocked',
    edit: 'Edit',

    // Sound Map
    soundMap: 'Sound Map',
    soundMapSubtitle: 'World Music Exploration',
    soundMapInstruction: 'Select a country on the map to see trending songs!',
    soundMapTrendingIn: 'Trending in',
    soundMapNoData: 'No trending music data available for this country yet.',
    soundMapSelectCountry: 'Select a country on the Sound Map to view its tracklist.',
    soundMapLoading: 'Exploring the charts...',

    // Search & Audio Preferences
    searchStorefront: 'Search Storefront Region',
    searchStorefrontDesc: 'Select Apple Music/iTunes catalog region for relevant search results',
    storefrontAuto: 'Automatic (Based on Language/Location)',
    storefrontId: '🇮🇩 Indonesia (ID) — Recommended',
    storefrontUs: '🌐 Global / United States (US)',
    storefrontJp: '🇯🇵 Japan (JP)',
    storefrontKr: '🇰🇷 South Korea (KR)',

    // Vibe & Made For You Shelf
    madeForYou: 'Made For You',
    madeForYouDesc: 'Personalized playlists based on your listening history and favorite artists',
    vibeMoodChill: 'Chill',
    vibeMoodHappy: 'Happy',
    vibeMoodEnergetic: 'Energetic',
    vibeMoodSad: 'Melancholy',
    vibeTaglineChill: 'Smooth lo-fi, relaxing melodies & cozy vibes',
    vibeTaglineHappy: 'Feel-good anthems & upbeat sunny rhythms',
    vibeTaglineEnergetic: 'High octane adrenaline, workout hype & fast beats',
    vibeTaglineSad: 'Deep melancholy, slow emotional ballads & soft soul',
    mixMoodSelected: 'Featured Mood Mix',
    vibeChillMixDesc: 'Smooth lo-fi, relaxing melodies & gentle vibes to soothe your mood.',
    vibeHappyMixDesc: 'Uplifting, cheerful, and positive anthems to boost your day.',
    vibeEnergeticMixDesc: 'Fast-paced rhythms, adrenaline-pumping beats full of energy.',
    vibeSadMixDesc: 'Heartfelt ballads and deep emotional tracks.',
    discoverWeekly: 'Discover Weekly',
    discoverWeeklyDesc: 'Your weekly mixtape of fresh music tailored to your taste.',
    dailyMixTitle: 'Daily Mix',
    dailyMixDesc: 'A blend of your favorites and fresh tracks from your listening history.',
    releaseRadar: 'Release Radar',
    releaseRadarDesc: 'Catch all the newest music from artists you follow and love.',
    weeklyUpdateBadge: 'Weekly Update',
    dailyUpdateBadge: 'Daily Mix',
    newReleaseBadge: 'New Release',
    readyToPlay: 'Ready to play',
    andOthers: 'and more',
    mixSongsCount: '{0} songs available',
    tracklistPreview: 'Track Preview',
    playAllSongs: 'Play ({0} Songs)',
    remixVibe: 'Reshuffle',
    remixVibeTooltip: 'Reshuffle tracks for this mood',
    openMix: 'Open',
    openMixTooltip: 'View full tracklist',
    loadingMixRecommendation: 'Preparing song recommendations...',
    emptyMixPrompt: 'No songs loaded yet. Click "Play" to start.',

    // Daily Featured Highlights
    dailyMixShelfTitle: "Today's Featured Mix",
    dailyMixShelfDesc: 'A personalized blend of your favorites, history, and fresh picks',
    tagJumpBackIn: 'Jump Back In',
    tagTopPick: 'Top Pick',
    tagFavorite: 'Favorite',
    tagSuggested: 'Recommended',
    tagRecentlyPlayed: 'Recently Played',
    tagTrending: 'Trending',
    nowPlayingStatus: 'Now Playing',
    playSongBtn: 'Play Song',

    // Playlist Actions & Modals
    chooseFile: 'Choose File',
    noFileChosen: 'No file chosen',
    fileChosen: 'File selected',
    changeFile: 'Change File',
    importPlaylistHint: 'Enter a YouTube Music playlist link (music.youtube.com) or share code (e.g. DP-XXXXXX)',
    downloadAll: 'Download All',
    collabButton: 'Collab ({0})',
    share: 'Share',
    temporaryMix: 'Temporary Mix',
    saveToPlaylist: 'Save to Playlist',
    remixing: 'Remixing...',
    allSongsDownloaded: 'All songs already downloaded',
    startDownloadingSongs: 'Starting download of {0} songs...',
    playlistSavedToLibrary: 'Playlist successfully saved to your Library!',
    collabModalTitle: 'Collaborative Playlist',
    collabModalDesc: 'Manage collaborators for {0}. Collaborators can add, delete, and reorder songs.',
    currentCollabsLabel: 'Current Collaborators ({0})',
    noCollabsYet: 'No collaborators yet.',
    removeCollab: 'Remove',
    inviteFriendsLabel: 'Invite Online Friends',
    close: 'Close',
    collaboratorRemoved: 'Collaborator removed',
    inviteSent: 'Collab invite sent!',
    sendInvite: 'Invite',
    sharePlaylistTitle: 'Share Playlist',
    sharePlaylistDesc: 'Share this code with friends. The code is active for 7 days.',
    sharePlaylistHint: 'Friends can paste this code using the Import Playlist button',
    copyCode: 'Copy code',
    codeCopied: 'Code copied to clipboard!',
    shareCodeError: 'Failed to create share code',
    syncProfile: 'Sync Profile',
    profileUpdated: 'Discord profile updated successfully!',

    // Custom Status
    customStatusTitle: 'Custom Status',
    customStatusDesc: 'Set a brief status note. Friends will see this status when hovering over your profile.',
    customStatusPlaceholder: 'What\'s on your mind?...',
    customStatusDuration: 'Status Duration',
    customStatus1h: '1 Hour',
    customStatus5h: '5 Hours',
    customStatus12h: '12 Hours',
    customStatus24h: '24 Hours',
    customStatusClear: 'Clear Status',
    customStatusSet: 'Set Custom Status',
    customStatusEdit: 'Edit Custom Status',
    customStatusTooltip: 'Click to edit status',

    // Upgraded Features
    audioVisualizerLabel: 'Audio Visualizer',
    audioVisualizerDesc: 'Show real-time audio frequency spectrum in the player bar & fullscreen',
    eqReset: 'Reset',
    eqPresetPlaceholder: 'Preset name...',
    eqSave: 'Save',
    eqSavedToast: 'Saved EQ preset "{name}"',
    podcastResumedToast: 'Resumed podcast from {time}',
    podcastSkipBack: 'Skip -15s',
    podcastSkipForward: 'Skip +30s',
    podcastSpeedLabel: 'Podcast Playback Speed',
    resetOffsetTooltip: 'Click to reset offset',
    soundMapPlayTopMix: 'Play Top Mix',
    soundMapQuickJump: 'Quick jump country...',

    // Command Palette & Party Chat
    cmdPlaceholder: 'Type a command, playlist, or song...',
    cmdNoResults: 'No matching commands or items.',
    cmdCatSearch: 'Search',
    cmdCatSongs: 'Your Library',
    cmdCatActions: 'Quick Actions',
    cmdSearchOnline: 'Search & play',
    cmdSearchOnlineDesc: 'Search across DonPollo Music',
    partyChatTitle: 'Party Chat',
    partyChatEmpty: 'Say hello or send a reaction.',
    partyChatPlaceholder: 'Message party',
    partyHistoryTab: 'History',
    partyHistoryEmpty: 'No tracks played in this session yet.',
    partyVoteSkip: 'Vote skip',
    partySkippedByVote: 'Track skipped by majority vote.',
    partySynced: 'Synced',
    partySyncing: 'Syncing...',
    filterTracksPlaceholder: 'Filter title or artist',
    clearFilter: 'Clear filter',
    filterNoMatches: 'No tracks match your filter.',
    alreadyInPlaylistTitle: 'Already in playlist',
    alreadyInPlaylistConfirm: '"{song}" is already in "{playlist}". Do you still want to add it?',
    addAnyway: 'Add anyway',
    lastPlayedLabel: 'Last Played',
    libraryArtistsPill: 'Artists',
    saveAlbumToLibrary: 'Save Album',
    savedAlbumInLibrary: 'Saved',
    albumSavedToast: 'Saved "{album}" to Library.',
    albumRemovedToast: 'Removed "{album}" from Library.',
    noSavedAlbumsHint: 'No saved albums yet. Open an artist album and click Save Album.',
    noFollowedArtistsHint: 'No followed artists yet. Open an artist page and click Follow.',
    importAction: 'Import',
    importYtMusicOnlyError: 'Please use a YouTube Music playlist link (music.youtube.com/playlist?list=...) or a DP-XXXXXX code.',
    removeCollabConfirmTitle: 'Remove Collaborator',
    removeCollabConfirmDesc: 'Remove "{name}" from "{playlist}"?',
    shortcutsSubtitle: 'Press any shortcut below for instant control',
    shortcutsPlaybackSection: 'Playback & Audio',
    shortcutsPlayerSection: 'Player, Lyrics & Navigation',
    shortcutNextTrack: 'Next Track',
    shortcutPrevTrack: 'Previous Track',
    shortcutSeekForward: 'Seek Forward 5s',
    shortcutSeekBack: 'Seek Backward 5s',
    shortcutToggleShuffle: 'Toggle Shuffle',
    shortcutToggleRepeat: 'Toggle Repeat',
    shortcutVolUp: 'Volume Up (+5%)',
    shortcutVolDown: 'Volume Down (-5%)',
    shortcutMute: 'Mute / Unmute',
    shortcutLikeSong: 'Like Current Track',
    shortcutFullscreen: 'Fullscreen Player',
    shortcutToggleQueue: 'Toggle Queue',
    shortcutToggleLyrics: 'Toggle Lyrics',
    shortcutRomanize: 'Romanization (A/文)',
    shortcutFloatingLyrics: 'Floating Lyrics Overlay',
    shortcutLockLyrics: 'Lock Floating Lyrics',
    shortcutGoHome: 'Go to Home',
    shortcutHistoryNav: 'Back / Forward Page',
    shortcutCommandPalette: 'Command Palette',
    shortcutFocusSearch: 'Focus Search',
    shortcutCheatSheet: 'Shortcut Cheat Sheet',
    shortcutCloseModal: 'Close Fullscreen / Modal',
    goToArtist: 'Go to Artist',
    whatsNewTitle: "What's New in v{version}",
    whatsNewSubtitle: 'Highlights of new features and fixes in this update.',
    whatsNewFeaturesTitle: 'New Features & Enhancements',
    whatsNewFixesTitle: 'Fixes & Polish',
    whatsNewStartTour: 'Show Feature Tips',
    whatsNewGotIt: 'Got it',
    featureTipSkip: 'Skip',
    featureTipPrev: 'Back',
    featureTipNext: 'Next',
    sortTracksLabel: 'Sort tracks',
    sortDefault: 'Default order',
    sortTitleAsc: 'Title (A-Z)',
    sortTitleDesc: 'Title (Z-A)',
    sortArtistAsc: 'Artist (A-Z)',
    sortDurationAsc: 'Duration (Shortest)',
    sortDurationDesc: 'Duration (Longest)',
    sortOfflineFirst: 'Offline available first',
    duplicatesFoundCount: '{count} duplicates',
    duplicateReviewTitle: 'Review duplicate tracks',
    duplicateReviewDesc: 'Select duplicate copies to remove ({count} found).',
    duplicateKeep: 'Keep',
    duplicateExact: 'Exact ID',
    duplicateSimilar: 'Similar title',
    removeSelectedDuplicates: 'Remove selected ({count})',
    duplicatesRemovedToast: 'Removed {count} duplicate tracks.',
    qaReview: 'Admin Mode',
    qaReviewTitle: 'Community Lyrics QA Review',
    qaReviewSubtitle: 'Verify word-by-word sync before approving',
    qaQueueEmpty: 'QA Queue is Empty',
    qaQueueEmptyDesc: 'No new word-synced lyrics contributions waiting for approval.',
    qaApprovePublish: 'Approve & Publish',
    qaReject: 'Reject',
    qaRejectReason: 'Rejection Reason:',
    qaRejectPlaceholder: 'e.g., 0.5s late on chorus (optional)',
    qaConfirmReject: 'Confirm Reject',
    verifiedLyrics: 'Verified Lyrics',
    wordSyncedBy: 'Word-synced lyrics by',
    adminSessionExpired: 'Login session expired — please log out and sign in with Discord again',
    adminAccessDenied: 'Access denied: this account is not an Admin',
    adminOverviewLoadFailed: 'Failed to load Admin Overview ({status})',
    adminUserDetailLoadFailed: 'Failed to fetch user details',
    wleCloseQaPreviewTooltip: 'Close QA preview before publishing lyrics for this song',
    activityTab: 'Activity',
    activityTitle: 'Playlist Activity',
    activityEmpty: 'No activity recorded yet.',
    activityAddedSong: 'added',
    activityRemovedSong: 'removed',
    activityJoinedCollab: 'joined as a collaborator',
    activityRestore: 'Restore',
    activityRestoredToast: 'Song restored to playlist!',
    activityJustNow: 'Just now',
    dynamicIslandLabel: 'DonPollo Island (Dynamic Island)',
    dynamicIslandDesc: 'Floating top-center capsule overlay for quick controls, queue, playlists & Quick Search (Ctrl+Shift+Space).',
    dynamicIslandModeLabel: 'Island Behavior',
    dynamicIslandModeDesc: 'Choose whether the pill stays visible or tucks neatly into the top edge when idle.',
    dynamicIslandModeAlways: 'Always Visible',
    dynamicIslandModeAutoHide: 'Auto-Hide (Tuck to Top)',
    dynamicIslandModeHidePaused: 'Hide When Paused / Idle',
    dynamicIslandTourBtn: 'Island Tour',
    diNowPlaying: 'Now Playing',
    diNoSongPlaying: 'No song playing',
    diOpenSearchToPlay: 'Open search to play',
    diPartyGuest: 'Party Guest',
    diBy: 'by',
    diSearch: 'Search',
    diAddToQueue: 'Add to Queue',
    diTypeSongOrArtist: 'Type a song or artist...',
    diFindSongToQueue: 'Find a song to queue...',
    diPartyGuestPlaceholder: 'Listening Party (Guest mode)',
    diArtists: 'Artists',
    diSongs: 'Songs',
    diArtistBadge: 'Artist',
    diSeeAllSongs: 'See all songs',
    diSearching: 'Searching...',
    diNoMatches: 'No matches found',
    diLoadingTracks: 'Loading tracks...',
    diNoSongsFound: 'No songs found',
    diNoMatchingTracks: 'No matching tracks',
    diPopular: 'Popular',
    diLatest: 'Latest',
    diSearchInArtist: 'Search in',
    diOpenArtistInApp: 'Open Artist in App',
    diQueue: 'Queue',
    diQueueEmpty: 'Queue is empty',
    diTrackSingular: 'track',
    diTrackPlural: 'tracks',
    diClear: 'Clear',
    diConfirm: 'Confirm?',
    diAuto: 'Auto',
    diDragToReorder: 'Drag to reorder',
    diAddSongToQueue: 'Add song to Queue',
    diRemoveFromQueue: 'Remove from Queue',
    diPlaylists: 'Playlists',
    diNoPlaylistsYet: 'No playlists yet',
    diFilterTracks: 'Filter tracks in playlist...',
    diPlaylistEmpty: 'Playlist is empty',
    diOpenInApp: 'Open in App',
    diShufflePlay: 'Shuffle Play',
    diPlayAll: 'Play All',
    diFilterSongs: 'Filter songs',
    diMoveToPlayNext: 'Move to Play Next',
    diPlayNext: 'Play Next',
    diRepeatOneMore: 'Repeat 1 More',
    diGoToArtist: 'Go to Artist',
    diLike: 'Like',
    diUnlike: 'Unlike',
    diMoreOptions: 'More options',
    diBack: 'Back',
    diForward: 'Forward',
    diClose: 'Close',
    diClearSearch: 'Clear search',
    diMute: 'Mute',
    diShuffle: 'Shuffle',
    diLoop: 'Loop',
    diOpenApp: 'Open Don Pollo Music',
    diQuickSearch: 'Quick Search (Ctrl+Shift+Space)',
    diPartyJustAdded: '{name} just added',
    diPartyBulkAddedTitle: '{name} added {count} songs',
    diPartyBulkAddedSub: 'Added to party queue',
    diPartyRemovedTitle: '{name} removed',
    diPartyClearedTitle: '{name} cleared the queue',
    diPartyClearedSub: 'Party queue updated',
    diPartyGuestJoinedTitle: '{name} joined',
    diPartyGuestJoinedSub: 'Joined the party',
    diPartyGuestLeftTitle: '{name} left',
    diPartyGuestLeftSub: 'Left the party',
    diPartyIncomingReqTitle: '{name} wants to join',
    diPartyIncomingReqSub: 'Open app to accept',
    diPartyJoinedHostTitle: 'Listening with {name}',
    diPartyJoinedHostSub: 'Connected to party',
    diPartyReqRejectedSub: 'Request declined',
    diPartyKickedTitle: 'Removed from party',
    diPartyKickedSub: 'The host removed you',
    diPartyYouKickedTitle: 'Removed {name}',
    diPartyYouKickedSub: 'Removed from your party',
    diPartyPeerKickedTitle: '{name} was kicked from party',
    diPartyPeerKickedSub: 'by the host',
    diPartyHostLeftTitle: 'Party ended',
    diPartyHostLeftSub: 'The host left the party',
    diTourSkip: 'Skip',
    diTourPrev: 'Back',
    diTourNext: 'Next',
    diTourDone: 'Done',
    diTourStep1Title: 'Playback & Live Tooltips',
    diTourStep1Desc: 'Hover or drag the progress bar for m:ss and volume for %. Top icons jump straight to Like, Queue, Playlists, Search, or the app.',
    diTourStep2Title: 'Spotlight Search (Ctrl+Shift+Space)',
    diTourStep2Desc: 'Search songs & artists (horizontal slideshow). Navigate with Mouse 4/5, and Search auto-hides after 4s idle.',
    diTourStep3Title: 'Interactive Queue & Requester Avatars',
    diTourStep3Desc: 'Drag the grip handle to reorder, inline Heart to like, "+" top-right, 2-tap Clear, and requester avatars during Listen Along.',
    diTourStep4Title: 'Vinyl Record Crate Playlists',
    diTourStep4Desc: 'Scroll horizontally with your mouse wheel, hover sleeves to spin out the vinyl disc, and click any track to play it solo.',
    diTourStep5Title: 'Auto-Hide & Settings Control',
    diTourStep5Desc: 'Auto-Hide tucks neatly to the top edge—hover the slim handle to reveal. Switch modes or disable anytime in Settings.',
  },

  ja: {
    // Login
    loginHeroTitle1: '音楽を、どこまでも。',
    loginHeroTitle2: '最高のオーディオ品質。',
    loginHeroSubtitle: 'エレガントなインターフェース、リアルタイムの同期歌詞、最高のオーディオ品質で、無制限の音楽ストリーミングを体験してください。',
    loginWelcome: 'ようこそ',
    loginWelcomeDesc: 'Discordアカウントでログインして、プレイリストを作成し、お気に入りの曲を保存しましょう。',
    loginFeat1: '高品質な音楽ストリーミング',
    loginFeat2: 'リアルタイム同期歌詞',
    loginFeat3: 'プレイリストを自由に管理',
    loginBtn: 'Discordでログイン',
    loginOr: 'または',
    loginGuestBtn: 'ゲストとして続ける（オフラインモード）',
    loginSecurityNote: 'Discord OAuth2による安全な公式認証',
    loginRequired: '先にDiscordでログインしてください。',
    // Nav / Sidebar
    home: 'ホーム',
    updateAvailable: 'アップデートが利用可能',
    updateDownloading: 'アップデートをダウンロード中',
    updateReady: '再起動してアップデート',
    settings: '設定',
    yourLibrary: 'マイライブラリ',
    liked: 'お気に入り',
    playlist: 'プレイリスト',
    guest: 'ゲスト',
    logoutDropdown: 'ログアウト',
    goToSettings: '設定へ（ログイン）',

    // Status & Join
    statusOnline: 'オンライン',
    statusIdle: '退席中',
    statusDnd: '取り込み中',
    askToJoin: '参加をリクエスト',
    joinRequestSent: 'リクエスト送信中...',
    joinRequestRejected: 'リクエストが拒否されました。',
    joinRequestReceived: 'さんが一緒に聴きたいと言っています！',
    accept: '承認',
    reject: '拒否',
    joinDisabled: '参加できません',
    friendActivityTitle: 'フレンドアクティビティ',
    friendActivitySubtitle: '友達と一緒に聴く',
    pendingRequests: '保留中のリクエスト',
    noFriendsOnline: '現在オンラインのフレンドはいません。',
    listenAlong: '一緒に聴く',
    leaveParty: '退出する',
    friends: 'フレンド',
    pendingFriendRequest: '件の保留中のフレンドリクエスト',

    // Profile Stats
    profileStats: 'プロフィール統計',
    statsSubtitle: '再生アクティビティのまとめ',
    totalSongsPlayed: '再生した曲数',
    listeningTime: '再生時間',
    listeningTimeHours: '時間',
    listeningTimeMins: '分',
    topArtist: 'よく聴くアーティスト',
    noneYet: 'まだなし',
    songsLikedStat: 'お気に入り曲数',
    playlistsCreated: '作成したプレイリスト',
    songsDownloaded: 'ダウンロード済みの曲',
    memberSince: 'メンバー登録日',
    rightClickForStatus: '右クリックでステータス変更',

    // Home Page
    goodMorning: 'おはようございます',
    goodAfternoon: 'こんにちは',
    goodEvening: 'こんばんは',
    recentlyPlayed: '最近再生した曲',
    recommendations: 'あなたへのおすすめ',
    playAll: 'すべて再生',
    viewAll: 'すべて表示',
    showLess: '閉じる',
    likedSongs: 'お気に入りの曲',
    noLikedSongs: 'お気に入りの曲がありません',
    noLikedDesc: '曲のハートアイコンを押してお気に入りに追加しましょう。',
    noHistory: '履歴がありません',
    noHistoryDesc: '曲を再生すると、ここに履歴が表示されます。',

    // Search
    searchPlaceholder: '曲・アーティスト・アルバムを検索...',
    searchResultsFor: '検索結果：',
    noResults: '結果が見つかりませんでした。',
    seeAllSongsBy: 'のすべての曲を見る',
    artistPage: 'アーティストページ',
    filterPopular: '人気',
    filterNewest: '最新',
    artistAlbums: 'アルバム＆シングル',
    artistSongsHeader: '人気の曲',
    artistSearchPlaceholder: '{artist}の曲やアルバムを検索...',
    artistBackToAll: 'すべての曲に戻る',
    artistAlbumTracksCount: '{count}曲',
    artistSearchingMore: '{artist}の他の曲を検索中...',
    artistAlbumLabel: 'アルバム',
    saveAlbumAsPlaylist: 'プレイリストに保存',
    addAlbumToPlaylist: 'プレイリストに追加',
    savingAlbum: '保存中...',
    albumSavedAsPlaylist: 'アルバム「{album}」をプレイリストに保存しました（{count}曲）',
    albumAddedToPlaylist: '「{album}」の{count}曲を「{playlist}」に追加しました',
    albumAllAlreadyInPlaylist: 'このアルバムの曲はすでにすべてプレイリストにあります。',
    artistFollow: 'フォロー',
    artistFollowing: 'フォロー中',
    artistFollowedToast: '{artist}をフォローしました！',
    artistUnfollowedToast: '{artist}のフォローを解除しました。',
    followedArtists: 'フォロー中のアーティスト',
    discographyAll: 'すべて',
    discographyAlbums: 'アルバム',
    discographySingles: 'シングル',
    artistShuffle: 'シャッフル',
    artistRadio: 'ラジオ',
    artistRadioStarted: '{artist}ラジオを開始中...',
    downloadAlbum: 'アルバムを保存',
    downloadingAlbum: '保存中...',
    albumDownloadStarted: '「{album}」の{count}曲をダウンロード中...',
    artistLabelShort: 'アーティスト',
    loadingSongs: '曲を読み込み中...',
    badgeAudio: '音源',
    badgeLyrics: '歌詞',
    badgeVideo: 'MV',
    searching: '検索中...',

    // Library / Playlist
    myLibrary: 'マイライブラリ',
    createPlaylist: 'プレイリストを作成',
    noPlaylists: 'プレイリストがありません',
    noPlaylistsDesc: '最初のプレイリストを作成しましょう！',
    addSongs: '曲を追加',
    songs: '曲',
    song: '曲',
    duration: '再生時間',
    removeFromPlaylist: 'プレイリストから削除',
    playNext: '次に再生',
    addToQueue: 'キューに追加',
    addToPlaylist: 'プレイリストに追加',
    repeatOneMore: 'もう1回リピート',
    deletePlaylist: 'プレイリストを削除',
    confirmDeletePlaylist: 'プレイリストを削除しますか？',
    cannotUndo: 'この操作は元に戻せません。',
    cancel: 'キャンセル',
    delete: '削除する',
    editName: '名前を編集',
    changeImage: '画像を変更',
    downloadSong: '曲をダウンロード',
    toastDownloadStarted: 'ダウンロード中',
    toastDownloadComplete: 'ダウンロードが完了しました',
    downloadDesktopOnly: 'ダウンロードはデスクトップアプリでのみ利用可能です',

    // Create Playlist Modal
    newPlaylistTitle: '新しいプレイリストを作成',
    playlistNamePlaceholder: 'プレイリスト名...',
    coverOptional: 'カバー画像（任意）',
    imageUrlPlaceholder: 'インターネットの画像URL...',
    create: '作成',
    back: '戻る',
    save: '保存',
    importPlaylist: 'YouTube Musicプレイリストをインポート',
    importPlaylistPlaceholder: 'https://music.youtube.com/playlist?list=... または DP-XXXXXX コード',
    importing: 'インポート中...',

    // Player
    nowPlaying: '再生中',
    queue: 'キュー',
    emptyQueue: 'キューに音楽がありません',
    clearQueue: 'キューをクリア',
    confirmClearQueueTitle: 'キューをすべてクリアしますか？',
    confirmClearQueueDesc: 'これにより、現在のキューからすべての曲が削除されます。よろしいですか？',
    loadingPleaseWait: '読み込み中、お待ちください...',
    normalizeAudio: 'オーディオの正規化',
    normalizeAudioDesc: 'すべての曲の音量が同じになるように調整します',
    prioritizeOfficialAudio: '公式オーディオを優先',
    prioritizeOfficialAudioDesc: '歌詞と曲の長さを正確に同期させるため、スタジオ公式音源を優先します',
    lyricsPanel: '歌詞',
    noLyrics: '歌詞はありません。',
    offsetLabel: 'オフセット',
    lyricsOffset: '歌詞の同期（オフセット）',

    // Settings
    settingsTitle: '設定',
    accountSection: 'アカウント',
    notLoggedIn: '未ログイン',
    loginToSync: 'デバイス間でデータを同期するためにログイン',
    loginDiscord: 'Discordでログイン',
    logout: 'ログアウト',
    discordActivity: 'Discord アクティビティステータス',
    discordActivityDesc: '現在聴いている曲をDiscordのプロフィールに表示します',
    autoplayLabel: '自動再生',
    autoplayDesc: 'キュー終了後に似た曲を自動で再生します',
    autoplayBadge: '自動再生',
    loopPlaylist: 'プレイリストループ: キュー内の全曲をリピート',
    loopOne: '1曲ループ: 現在の曲をリピート',
    loopOff: 'ループオフ',
    audioSection: 'オーディオ',
    audioOutputDevice: 'オーディオ出力デバイス',
    audioOutputDeviceDesc: '音楽再生に使用するスピーカーまたはヘッドフォンを選択します',
    defaultAudioDevice: 'システム既定',
    refreshAudioDevices: 'オーディオデバイス一覧を更新',
    defaultVolume: 'デフォルト音量',
    defaultVolumeDesc: 'アプリを起動したときの音量',
    audioQuality: '音質',
    audioQualityDesc: '高品質なほど多くのデータ通信を必要とします',
    qualityAuto: '自動（推奨）',
    qualityHigh: '高音質（最高）',
    qualityMedium: '標準（データ節約）',
    crossfadeLabel: 'クロスフェード (滑らかな移行)',
    crossfadeDesc: '曲間の無音をフェードイン/アウトでなくす',
    crossfadeOff: 'オフ',
    crossfadeSec: '秒',
    displaySection: '表示',
    autoLyrics: '歌詞を自動表示',
    autoLyricsDesc: '曲の再生時に歌詞パネルを自動で開く',
    autoSidebar: '右パネルを自動で開く',
    autoSidebarDesc: 'アプリ起動時にキュー/歌詞パネルを表示する',
    languageSection: '言語 / Language',
    languageLabel: 'アプリの言語',
    languageDesc: 'アプリ全体で表示する言語を選択してください',
    themeDisplay: 'テーマ表示',
    themeDefault: 'デフォルト',
    themeDefaultDesc: 'クラシック',
    themeMinimalist: 'ミニマリスト',
    themeMinimalistDesc: 'クリーン＆コンパクト',
    themeVibrant: 'Vibrant',
    themeVibrantDesc: '明るい色とボトムグラススタイル',
    themeXmas: 'XMAS',
    themeXmasDesc: 'クリスマス＆ウィンター装飾',
    dynamicBackground: 'ダイナミックバックグラウンド',
    dynamicBackgroundDesc: '背景がアルバムカバーの主な色に自動調整されます',
    accentColor: 'アクセントカラー',
    bgImageUrl: '背景画像URL',
    advCustomTitle: '高度なカスタマイズ',
    bgMain: 'メイン背景',
    bgSidebar: 'サイドバー背景',
    bgCard: 'カード背景',
    textPrimary: 'プライマリテキスト',
    textSecondary: 'セカンダリテキスト',
    layoutOrientation: 'レイアウトの向き',
    layoutLeft: '左サイドバー (デフォルト)',
    layoutRight: '右サイドバー',
    fontFamily: 'フォントファミリー',
    fontInter: 'Inter (デフォルト)',
    fontRoboto: 'Roboto',
    fontOutfit: 'Outfit',
    fontMono: 'Monospace',
    shapeStyle: '角の形状',
    shapeRounded: '丸み (デフォルト)',
    shapeSharp: 'シャープ',
    shapePill: 'ピル',
    dataSection: 'データ',
    playHistory: '再生履歴',
    savedSongs: '曲が保存されています',
    clearHistory: '履歴をクリア',
    confirmClearHistory: 'すべての再生履歴を消去してもよろしいですか？',
    playlistCount: 'プレイリスト数',
    deleteAllPlaylists: 'すべてのプレイリストを削除',
    confirmDeletePlaylists: '本当にすべてのプレイリストを削除しますか？この操作は元に戻せません。',
    btnKick: 'はい、キックします',
    cacheLocation: 'キャッシュフォルダの場所',
    cacheLocationDesc: 'ダウンロードした曲を保存するコンピュータ上のフォルダを選択します',
    changeLocation: '場所を変更',
    movingCache: 'キャッシュファイルを移動しています。お待ちください...',
    appVersion: 'アプリバージョン',
    clearAudioCache: 'ローカルオーディオキャッシュをクリア',
    confirmClearCache: '本当にオーディオキャッシュをクリアしますか？この操作は元に戻せません。',
    audioCacheDesc: 'キャッシュは曲を保存して、より高速に再生し、データを節約します',
    manualUpdateCheck: '手動アップデート確認',
    perfSectionTitle: 'パフォーマンス＆RAM節約モード',
    perfSectionSubtitle: 'オプション機能 — デフォルトは通常モードです。プリセットや各オプションを選ぶと即座に反映されます。',
    perfLiveRamLabel: 'アプリRAM',
    perfTrimNowBtn: 'メモリキャッシュを今すぐ解放',
    perfTrimDoneToast: 'キャッシュを解放しました！現在のRAM: {0} MB',
    perfTrimInMemoryToast: 'メモリ内キャッシュを解放しました！',
    perfTrimErrorToast: 'メモリキャッシュの解放に失敗しました',
    perfModeActivatedToast: '{0}モードを有効にしました！',
    perfBadgeDefault: 'デフォルト',
    perfBadgeActive: '有効',
    perfBadgeCustom: 'カスタム',
    perfPresetNormal: '通常 (Normal)',
    perfPresetNormalDesc: 'デフォルト設定。すべてのブラー効果・アニメーション・高解像度カバーを制限なく表示。',
    perfPresetBalanced: 'RAM節約',
    perfPresetBalancedDesc: '8GB PCやゲーム中におすすめ。見た目を保ちつつRAM使用量を大幅に削減します。',
    perfPresetUltra: 'ウルトラライト',
    perfPresetUltraDesc: '低スペックPC向けの最大省メモリモード。GPUブラー軽量化＆V8ヒープ制限を有効化。',
    perfAdvancedToggle: '詳細設定（機能ごと）',
    perfOptThumbnails: '軽量サムネイル (300px)',
    perfOptThumbnailsDesc: 'リスト・カードのカバー画像を300pxに最適化（ヒーローとフルスクリーンはHD維持）。',
    perfOptKuromoji: '日本語辞書をアイドル時に自動解放',
    perfOptKuromojiDesc: '日本語の曲を5分間再生しない場合、Kuromoji辞書（約100MB）を自動解放します。',
    perfOptPauseHidden: 'トレイ格納時にアニメーションを一時停止',
    perfOptPauseHiddenDesc: '最小化またはシステムトレイ格納時にUIアニメーションとビジュアライザーを停止。',
    perfOptReducedGpu: 'GPUブラーとレイヤーを軽量化',
    perfOptReducedGpuDesc: 'フルスクリーン・オーロラのブラー半径とVibrantカードのガラス負荷を軽減。',
    perfOptAutoTrim: 'メモリキャッシュ＆WebAudio自動整理',
    perfOptAutoTrimDesc: '検索・プロフィール・アバターキャッシュの上限設定、SVGメモ化、古いAudioノード解放。',
    perfOptChromiumFlags: 'Chromium＆V8省メモリモード',
    perfOptChromiumFlagsDesc: 'Chromiumディスク/メディアキャッシュ上限、スペルチェック無効化、V8ヒープ制限。',
    perfOptDisableHwAccel: 'ハードウェアアクセラレーション無効化（要再起動）',
    perfOptDisableHwAccelDesc: '統合GPU搭載PCでGPUプロセスのRAMを約100〜220MB節約。重いアニメーションはCPU描画。',
    perfOptDisableRomanize: '日本語・韓国語の自動ローマ字変換を無効化',
    perfOptDisableRomanizeDesc: 'Kuromoji辞書（約100MB）を一切RAMに読み込まないようにします。',
    perfOptDisableAnimations: 'すべてのUIアニメーション＆レコード回転を停止',
    perfOptDisableAnimationsDesc: 'オーロラ・ジャケット回転・EQバー・トランジションを停止（約30〜70MB節約）。',
    perfOptDisableVisualizer: 'オーディオビジュアライザーを無効化',
    perfOptDisableVisualizerDesc: '波形キャンバスを非表示にし60FPS描画ループを停止（約20〜45MB節約）。',
    perfOptLazyPodcasts: 'ポッドキャストをオンデマンド読み込み',
    perfOptLazyPodcastsDesc: '起動時に125件のポッドキャストを読み込まず、タブを開いた時のみ取得（約15〜40MB節約）。',
    perfOptDisablePrefetch: '次の曲のプリフェッチを無効化',
    perfOptDisablePrefetchDesc: 'バックグラウンドでの次の曲の事前ダウンロードを停止（約15〜35MB節約）。',
    perfOptDisableSocial: 'フレンドアクティビティ＆Discord RPC同期を停止',
    perfOptDisableSocialDesc: 'フレンド状態のポーリングとDiscord RPC接続を停止し超軽量ソロ再生（約10〜25MB節約）。',
    perfPendingBanner: 'RAMモードの変更が準備できました。完全に適用するには再起動が必要です。',
    perfApplyRestartBtn: '適用して再起動',
    perfDiscardBtn: 'キャンセル',
    perfRestartModalTitle: 'DonPollo Musicを再起動しますか？',
    perfRestartModalDesc: 'RAMモード設定を保存し、最適化をクリーンに適用するためアプリを自動的に再起動します。',
    perfRestartNowBtn: '今すぐ再起動',
    manualUpdateDesc: '新しいバージョンのDon Pollo Musicが利用可能か確認します。',
    checkingUpdate: 'アップデートを確認中...',
    alreadyLatest: '最新バージョンを使用しています。',
    noPublishedVersions: '公開されている新しいバージョンはありません。',
    downloads: 'ダウンロード',
    offlineMode: 'オフラインモード',
    noDownloads: 'ダウンロードがありません',
    noDownloadsDesc: 'キャッシュした曲はここに表示されます。',
    miniPlayer: 'ミニプレーヤー',
    closeToTray: 'トレイに閉じる',
    closeToTrayDesc: '閉じたときにアプリをシステムトレイに最小化する',
    shortcutsTitle: 'キーボードショートカット',
    shortcutPlayPause: '再生 / 一時停止 (Media Key)',
    shortcutNext: '次の曲 (Media Key)',
    shortcutPrev: '前の曲 (Media Key)',
    equalizer: 'イコライザー',
    eqEnabled: 'イコライザーを有効にする',
    eqEnabledDesc: 'オーディオ再生にイコライザー効果を適用する',
    eqPresetCustom: 'カスタム',
    eqPresetDefault: 'デフォルト（フラット）',
    eqPresetBassBooster: 'バスブースター',
    eqPresetPop: 'ポップ',
    eqPresetElectronic: 'エレクトロニック',
    eqPresetAcoustic: 'アコースティック',

    // Audio Cache Mode
    cacheModeLabel: 'オーディオキャッシュモード',
    cacheModeDesc: '再生中のオーディオファイルの処理方法を選択します',
    cacheModeSmartCache: 'スマートキャッシュ',
    cacheModeSmartCacheDesc: 'ダウンロードして永続的に保存。バッファリングなしですぐに再生',
    cacheModeStream: 'ストリーミング',
    cacheModeStreamDesc: 'ファイルを保存せずに直接再生。ストレージを節約、安定した接続が必要',
    cacheModeTemp: '一時キャッシュ',
    cacheModeTempDesc: '最高品質でダウンロード、曲が変わると自動削除',

    // Player Tooltips
    btnShuffle: 'シャッフル',
    btnPrevious: '前へ',
    btnPlay: '再生',
    btnPause: '一時停止',
    btnNext: '次へ',
    btnLoop: 'リピート',
    btnLike: 'お気に入り',
    btnUnlike: 'お気に入り解除',
    btnVolume: '音量',
    btnMute: 'ミュート',
    btnFullscreen: '全画面表示',
    btnExitFullscreen: '全画面表示を終了',
    btnSidebar: 'サイドバーを表示',
    btnHideSidebar: 'サイドバーを非表示',
    myProfile: 'マイプロフィール',
    followers: 'フォロワー',
    following: 'フォロー中',
    publicPlaylists: '公開プレイリスト',
    privacySettings: 'プライバシー設定',
    isPrivate: '非公開',
    isPublic: '公開',
    saveToLibrary: 'ライブラリに保存',
    removeFromLibrary: 'ライブラリから削除',
    toastPlaylistSaved: '素晴らしい！プレイリストがライブラリに保存されました。',
    toastPlaylistRemoved: 'プレイリストがライブラリから削除されました。',
    topTracks: 'トップトラック',
    savedToLibrary: 'ライブラリに保存しました',
    noLikedSongsYet: 'お気に入りの曲はまだありません。',
    topListener: '上位 {percent}% リスナー',
    confirmRemovePlaylist: 'このプレイリストをライブラリから削除してもよろしいですか？',

    // Update section (available)
    updateSectionTitle: 'アップデートが利用可能',
    appUpdateSectionTitle: 'アプリのアップデート',
    updateAvailableMsg: '新しいバージョンのDon Pollo Musicが利用可能です。',
    updateReadyMsg: 'アップデートのダウンロードが完了し、インストール準備ができました！',
    downloadingUpdateMsg: 'アップデートをダウンロード中...',
    downloadNow: '今すぐダウンロード',
    restartApp: 'アプリを再起動',

    // Offline Vault & Library
    offlineVault: 'オフラインボルト',
    songsAvailable: '曲が利用可能',
    playlists: 'プレイリスト',
    myPersonalCollection: 'マイ\nコレクション',
    favoriteCollectionDesc: 'お気に入りのコレクション',
    recentPlaybackDesc: '最近の再生履歴',
    localCollection: 'ローカルコレクション',
    availableOffline: 'オフラインで利用可能',
    storage: 'ストレージ',
    totalStorageUsed: '使用済みストレージ合計',
    listenUnlimited: '無制限で\n聴こう',
    listenUnlimitedDesc: '音楽はいつでもどこでもあなたと一緒です。',
    offlineDownloads: 'オフラインダウンロード',
    offlineSearchPlaceholder: 'オフライン曲やアーティストを検索...',
    offlineSortNewest: 'ダウンロードが新しい順',
    offlineSortOldest: 'ダウンロードが古い順',
    offlineSortTitle: 'タイトル (A–Z)',
    offlineCorruptBadge: '破損',
    songDetail: '曲の詳細',
    addSongToPlaylistLabel: 'このプレイリストに曲を追加',
    personalCollectionDesc: '再生してお気に入りにした曲がすべて、安全に保存されています。',

    // Toast
    toastLogout: 'ログアウトして再生を停止しました',
    confirmLogout: 'このアカウントからログアウトしてもよろしいですか？',
    hitsInt: 'グローバル・ヒット',
    hitsId: 'インドネシア・ヒット',
    hitsJp: 'J-Pop ヒット',
    hitsKr: 'K-Popトップ',
    hitsLatin: 'ラテン・ヒット',
    playSong: '曲を再生',
    likeSong: 'お気に入り',
    unlikeSong: 'お気に入りから削除',
    trendingLocal: 'トレンド:',
    toastHistoryCleared: '履歴を削除しました。',
    toastPlaylistDeleted: 'プレイリストを削除しました。',
    toastQueueCleared: 'キューをクリアしました。',
    toastPlaylistCreated: 'を作成しました！',
    toastImportSuccess: 'を正常にインポートしました！',
    toastAddedToPlaylist: '{playlist}に追加しました！',
    addedToPlaylist: 'プレイリストに追加済み',
    toastRemovedFromPlaylist: 'プレイリストから削除しました！',
    toastAlreadyInPlaylist: 'この曲はすでにプレイリストに含まれています。',
    toastLiked: 'お気に入りに追加しました',
    toastUnliked: 'お気に入りから削除しました',
    toastAddedToQueue: 'キューに追加しました',
    toastPlayNext: '次に再生に追加しました',
    toastRepeatOneMore: 'もう1回再生するように追加しました',
    toastWelcome: 'ようこそ',
    toastDiscordError: 'Discordプロフィールの取得に失敗しました。',
    toastSearchFail: '検索サーバーに接続できませんでした。',
    toastServerBlocked: 'メインサーバーがブロックされています。バックアップに切り替え中...',
    toastServerFallback: 'バックアップサーバーに接続しました！',
    toastVideoLocked: 'エラー：この動画はYouTubeによって制限されています。',
    lyricsSearching: '歌詞を検索中...',
    lyricsNotFound: '歌詞が見つかりません。',
    lyricsNotLRC: 'LRC形式の歌詞ではありません。',
    lyricsFailed: '歌詞の取得に失敗しました。',
    toastCacheCleared: 'ローカルオーディオキャッシュが正常にクリアされました！',
    trayPlay: '再生',
    trayPause: '一時停止',
    trayNext: '次の曲',
    trayPrev: '前の曲',
    trayShow: 'アプリを表示',
    trayQuit: '終了',
    kickedFromParty: 'パーティーから退出されました',
    hostLeftParty: 'ホストがListen Alongセッションを終了しました',
    partyMembers: 'パーティーメンバー',
    kickUser: 'ユーザーをキック',
    confirmKick: '本当にキックしますか:',
    hasBeenKicked: 'がパーティーからキックされました',
    addedByUser: '追加者',
    partyHost: 'ホスト',
    nowListeningWith: '一緒に聴いています',

    // Podcast
    podcast: 'ポッドキャスト',
    music: '音楽',
    topPodcasts: 'トップポッドキャスト',
    podcastByHost: '著:',
    loadingPodcasts: 'ポッドキャストを読み込み中...',
    podcastLinking: 'ポッドキャストを読み込み中...',
    searchPodcastPlaceholder: 'ポッドキャスト・ホスト・トピックを検索...',
    podcastNotFoundYt: 'YouTubeで見つかりません',
    profile: 'プロフィール',
    editBanner: 'バナーを編集',
    browsing: '検索中...',
    enterBannerUrl: 'バナーURLを入力（削除するには空白のままにしてください）:',
    playingOnMobile: 'モバイルで再生中',

    // Wrapped
    wrappedTitle: 'DonPollo Wrapped',
    wrappedSubtitle: 'あなたのリスニングまとめ',
    wrappedEditorialP1: 'あなたは音楽を聴くのに ',
    wrappedEditorialP2: ' 費やしました。最もよく聴いた雰囲気は ',
    wrappedEditorialP3: ' です。合計 ',
    wrappedEditorialP4: ' 曲があなたの日々に寄り添いました。',
    vibeCheckTitle: 'Vibe Check!',
    vibeCheckPrompt: '今日の気分はどうですか？',
    moodHappy: '楽しい',
    moodSad: '悲しい',
    moodChill: '落ち着く',
    moodEnergetic: '元気',
    moodSaved: '気分を保存しました！',
    vibeGenerating: '好みに合わせた選曲をキュレーション中...',
    vibeMixReady: 'バイブミックス完成！',
    playVibeMix: '今すぐ再生',
    saveAsPlaylist: 'プレイリストに保存',
    vibeMixSaved: 'プレイリストに保存しました！',
    vibeRadar: 'バイブレーダー',
    vibeRadarSubtitle: '気分にぴったりの曲を見つけましょう',
    vibeSettingTitle: 'バイブチェック & おすすめ機能',
    vibeSettingDesc: '音楽再生中に気分に合わせた曲を自動提案します',
    vibeInterval: 'バイブチェックの頻度',
    vibeIntervalSongs: '{0}曲ごと',
    vibeIntervalManual: '手動のみ（オフ）',
    topSongs: 'トップソング',
    topArtists: 'トップアーティスト',
    topMood: '主な気分',
    totalListenTime: '合計再生時間',
    storyWelcome: 'Wrappedへようこそ',
    storyMinutes: '今年、あなたは{0}分間音楽を聴きました。',
    storyMood: 'あなたの主な気分は{0}でした。',
    storyArtist: 'あなたのトップアーティストは{0}でした。',
    storySongs: 'これがあなたのトップソングです。',
    storyUniqueSongs: '今年は {0} 曲のユニークな曲を探索しました。',
    storyUniqueArtists: 'あなたの好みは幅広い！ {0} 人の異なるアーティストを聴きました。',
    storyTopSongTitle: 'しかし、あなたの一年を定義した曲が一つありました...',
    storyTopSongStats: '{0} 回再生 • 一緒に過ごした {1} 時間',
    storyTopArtistsList: 'トップ5アーティスト',
    storyFinalWrap: '最終まとめ',
    playYourTopSongs: 'トップソングを再生',
    viewYourStory: 'あなたのストーリー',
    storyTimeSpent: '再生時間',
    storyMinutesUnit: '分',
    storyYourVibe: 'あなたの気分',
    storyTopSongIntro: '今年のトップソング',
    storyBy: 'アーティスト',
    storyYourTopArtist: 'トップアーティスト',
    storyPlays: '{0} 回再生',
    storyNoMood: '気分データなし',
    openWrappedBtn: 'Wrappedを開く',
    wrappedSaveCard: 'PNGで保存',
    wrappedCopyCard: '画像をコピー',
    wrappedSavedToast: 'Wrappedカードを保存しました！',
    wrappedCopiedToast: 'クリップボードにコピーしました！',
    wrappedExportFailed: 'カードのエクスポートに失敗しました。',
    wrappedPlaysWord: '回再生',
    wrappedUniqueSongsShort: 'ユニーク曲数',
    wrappedRecapSub: 'ミュージックまとめ',
    wrappedMinutesShort: '分',
    wrappedHoursShort: '時間',
    wrappedTopTrackLabel: 'トップトラック',
    wrappedLocale: 'ja-JP',
    wrappedIntroKicker: '今年最初に再生した曲',
    wrappedIntroCaption: '{0} に再生',
    wrappedClockKicker: 'あなたのリスニング時計',
    wrappedClockPeak: 'ピーク時間: {0}',
    wrappedPersonaMorning: '朝型リスナー',
    wrappedPersonaDay: '昼のさすらい人',
    wrappedPersonaEvening: '夕暮れリスナー',
    wrappedPersonaNight: '夜ふかしフクロウ',
    wrappedReceiptTitle: 'リスニングレシート',
    wrappedReceiptPeak: '一番聴いた月: {0}',
    wrappedReceiptTotal: '合計',
    wrappedReceiptThanks: 'ご視聴ありがとうございました',
    wrappedNewArtistsShort: '新しいアーティスト',
    wrappedStreakKicker: '最長連続リスニング',
    wrappedDaysUnit: '日',
    wrappedActiveDays: '今年のアクティブ日数: {0}日',
    wrappedObsessionKicker: 'いちばんハマった日',
    wrappedObsessionDesc: '1日で{0}回再生',
    wrappedQuizKicker: 'クイズ',
    wrappedQuizQuestion: '一番聴いたアーティストは誰？',
    wrappedQuizCorrect: '正解！自分のことをよく分かっていますね。',
    wrappedQuizWrong: '惜しい！正解は {0} でした。',
    wrappedQuizClockQuestion: '一番よく音楽を聴く時間帯は？',
    wrappedQuizSongQuestion: '一番リピートした曲はどれ？',
    wrappedQuizScore: 'クイズ正解 {0}/{1}',
    wrappedTimeMorning: '朝 · 05–11',
    wrappedTimeDay: '昼 · 11–17',
    wrappedTimeEvening: '夕方 · 17–22',
    wrappedTimeNight: '深夜 · 22–05',
    wrappedTierBronze: 'ブロンズ',
    wrappedTierSilver: 'シルバー',
    wrappedTierGold: 'ゴールド',
    wrappedTierPlatinum: 'プラチナ',
    wrappedCardSongs: '異なる曲',
    wrappedCardFirstPlayed: '初再生',
    wrappedCardPeakMonth: 'ピーク月',
    wrappedCardShare: '再生シェア',
    wrappedStatusKicker: 'あなたのサウンドステータス',
    wrappedStatusLoyal: '一途',
    wrappedStatusLoyalDesc: '{0} が再生の {1}% を占めました。一途ですね。',
    wrappedStatusTriangle: '三角関係',
    wrappedStatusTriangleDesc: '{0} と {1} の間で心が揺れました。',
    wrappedStatusRepeat: '忘れられない',
    wrappedStatusRepeatDesc: '同じ曲をずっとリピート。「{0}」が証人です。',
    wrappedStatusExplorer: '自由な探検家',
    wrappedStatusExplorerDesc: '{0} 組のアーティスト。ひとつに縛られません。',
    wrappedStatusBalanced: '複雑な関係',
    wrappedStatusBalancedDesc: '少し一途で、少し好奇心旺盛。絶妙なバランス。',
    wrappedCompletion: '平均で各曲の {0}% を再生',
    wrappedShareSlide: 'このスライドを保存',
    wrappedStamp: '認定リスナー',

    // Focus Mode / Pomodoro
    focusMode: 'フォーカスモード',
    focusModeDesc: 'ポモドーロタイマーでフォーカスモードに入る',
    focusStart: 'フォーカス開始',
    focusStop: 'フォーカス停止',
    focusDuration: '時間',
    focusRecap: 'フォーカスまとめ',
    focusSongsPlayed: '曲再生',
    focusTotalTime: '合計フォーカス時間',
    focusSessionComplete: 'フォーカスセッション完了！',
    focusSetup25: '25分',
    focusSetup45: '45分',
    focusSetup60: '60分',
    focusCustom: 'カスタム',
    focusActive: 'フォーカスモード',
    focusMinutes: '分',
    focusSessionHistory: 'セッション履歴',
    focusNoSessions: 'まだセッションがありません',
    focusTotalSessions: '合計セッション',
    focusTotalFocusTime: '合計フォーカス時間',
    focusAvgSession: '平均セッション',
    focusClose: '閉じる',
    downloadingCount: '{0}曲をダウンロード中...',

    // Time Capsule
    timeCapsule: 'タイムカプセル',
    moodCanvas: 'ムードキャンバス',
    modeLinearGradients: 'リニアグラデーション',
    modeWaveFills: 'ウェーブフィル',

    modeGradientBars: 'グラデーションバー',
    modePolarCoordinates: '極座標',
    modeRadialGradients: '放射状グラデーション',
    modeParticlesSystems: 'パーティクルシステム',

    createCapsule: 'カプセルを作成',
    myCapsules: 'マイカプセル',
    capsuleTitle: 'カプセルのタイトル',
    capsuleMessage: '未来へのメッセージ',
    capsuleUnlockDate: '解錠日',
    capsuleUnlockDateDesc: 'このカプセルを開く未来の日付を選択',
    capsuleSeal: 'タイムカプセルを封印',
    capsuleLocked: 'ロック',
    capsuleUnlocked: 'ロック解除',
    capsuleNoSongs: '曲がありません',
    capsuleAddCurrentSong: '現在の曲を追加',
    capsuleEmpty: 'タイムカプセルがありません。未来のために作成してください！',
    capsuleSuccess: 'タイムカプセルを封印しました！',
    capsuleOpened: 'タイムカプセルが開きました',
    capsuleDelete: 'カプセルを削除',
    capsules: 'カプセル',
    capsuleDesc: '封印された音楽の思い出',
    locked: 'ロック済み',
    waitingToBeOpened: '開封待ち',
    sealYourMemories: '思い出を\n封印',
    sealYourMemoriesDesc: '指定した未来の日付までプレイリストとメッセージをロックします。',
    noCapsules: 'カプセルがありません',
    noCapsulesDesc: '最初のタイムカプセルを作成しましょう！',
    unlocked: 'ロック解除',
    edit: '編集',

    // Sound Map
    soundMap: 'サウンドマップ',
    soundMapSubtitle: '世界の音楽探索',
    soundMapInstruction: '地図上の国を選択して、トレンドの曲を表示します！',
    soundMapTrendingIn: 'トレンド - ',
    soundMapNoData: 'トレンドデータが見つかりませんでした。',
    soundMapSelectCountry: '地図から国を選択してトレンド曲を表示してください。',
    soundMapLoading: '読み込み中...',

    // Search & Audio Preferences
    searchStorefront: '検索ストアフロント地域',
    searchStorefrontDesc: '関連性の高い検索結果を得るためにApple Music/iTunesのカタログ地域を選択',
    storefrontAuto: '自動（言語・地域に応じる）',
    storefrontId: '🇮🇩 インドネシア (ID)',
    storefrontUs: '🌐 グローバル / 米国 (US)',
    storefrontJp: '🇯🇵 日本 (JP)',
    storefrontKr: '🇰🇷 韓国 (KR)',

    // Vibe & Made For You Shelf
    madeForYou: 'あなたのための特別ミックス',
    madeForYouDesc: '再生履歴とお気に入りのアーティストに基づいたパーソナライズプレイリスト',
    vibeMoodChill: '落ち着く',
    vibeMoodHappy: '明るい',
    vibeMoodEnergetic: '元気',
    vibeMoodSad: '切ない',
    vibeTaglineChill: '心地よいLo-Fi、リラックスできるメロディと温かな雰囲気',
    vibeTaglineHappy: '気分が上がるアンセムと明るく爽快なリズム',
    vibeTaglineEnergetic: '高揚感あふれるアドレナリン、ワークアウト向けハイテンションビート',
    vibeTaglineSad: '深い哀愁、感情豊かなスローバラードと切ないソウル',
    mixMoodSelected: '注目のムードミックス',
    vibeChillMixDesc: 'リラックス音楽、Lo-Fi、気分を穏やかにする優しいメロディ。',
    vibeHappyMixDesc: '気分を高める明るくポジティブで元気な楽曲。',
    vibeEnergeticMixDesc: 'アップテンポでアドレナリンが湧き出るエネルギッシュなビート。',
    vibeSadMixDesc: '心に響く切ないバラードと感動的なトラック。',
    discoverWeekly: 'ディスカバー・ウィークリー',
    discoverWeeklyDesc: 'あなたの好みに合わせて毎週更新される新しい音楽の発見。',
    dailyMixTitle: 'デイリーミックス',
    dailyMixDesc: 'お気に入りの曲と試聴履歴に基づいたおすすめのミックス。',
    releaseRadar: 'リリース・レーダー',
    releaseRadarDesc: 'よく聴くお気に入りアーティストからの最新リリース。',
    weeklyUpdateBadge: '毎週更新',
    dailyUpdateBadge: 'デイリーミックス',
    newReleaseBadge: '新着リリース',
    readyToPlay: '再生準備完了',
    andOthers: 'ほか',
    mixSongsCount: '{0}曲が利用可能',
    tracklistPreview: '曲のプレビュー',
    playAllSongs: '再生 ({0}曲)',
    remixVibe: '再シャッフル',
    remixVibeTooltip: 'このムードの曲を再シャッフル',
    openMix: '開く',
    openMixTooltip: '完全なリストを表示',
    loadingMixRecommendation: 'おすすめの曲を準備中...',
    emptyMixPrompt: 'まだ曲が読み込まれていません。「再生」をクリックして開始してください。',

    // Daily Featured Highlights
    dailyMixShelfTitle: '今日の注目ミックス',
    dailyMixShelfDesc: 'お気に入り、再生履歴、パーソナライズされたおすすめの組み合わせ',
    tagJumpBackIn: 'もう一度聴く',
    tagTopPick: 'トップピック',
    tagFavorite: 'お気に入り',
    tagSuggested: 'おすすめ',
    tagRecentlyPlayed: '最近再生',
    tagTrending: 'トレンド',
    nowPlayingStatus: '再生中',
    playSongBtn: '曲を再生',

    // Playlist Actions & Modals
    chooseFile: 'ファイルを選択',
    noFileChosen: 'ファイルが選択されていません',
    fileChosen: '選択されたファイル',
    changeFile: 'ファイルを変更',
    importPlaylistHint: 'YouTube Musicプレイリストのリンク (music.youtube.com) または共有コードを入力してください (例: DP-XXXXXX)',
    downloadAll: 'すべてダウンロード',
    collabButton: 'コラボ ({0})',
    share: '共有',
    temporaryMix: '一時的なミックス',
    saveToPlaylist: 'プレイリストに保存',
    remixing: '生成中...',
    allSongsDownloaded: 'すべての曲はすでにダウンロードされています',
    startDownloadingSongs: '{0}曲のダウンロードを開始しています...',
    playlistSavedToLibrary: 'プレイリストがライブラリに保存されました！',
    collabModalTitle: 'コラボレーション・プレイリスト',
    collabModalDesc: '{0} の共同作業者を管理します。共同作業者は曲の追加、削除、並び替えができます。',
    currentCollabsLabel: '現在の共同作業者 ({0})',
    noCollabsYet: '共同作業者はまだいません。',
    removeCollab: '削除',
    inviteFriendsLabel: 'オンラインのフレンドを招待',
    close: '閉じる',
    collaboratorRemoved: '共同作業者を解除しました',
    inviteSent: 'コラボ招待を送信しました！',
    sendInvite: '招待',
    sharePlaylistTitle: 'プレイリストを共有',
    sharePlaylistDesc: 'このコードをフレンドに共有してください。コードは7日間有効です。',
    sharePlaylistHint: 'フレンドはこのコードを「プレイリストをインポート」ボタンに貼り付けるだけで読み込めます',
    copyCode: 'コードをコピー',
    codeCopied: 'コードをクリップボードにコピーしました！',
    shareCodeError: '共有コードの作成に失敗しました',
    syncProfile: 'プロフィールを同期',
    profileUpdated: 'Discordプロフィールが正常に更新されました！',

    // Custom Status
    customStatusTitle: 'カスタムステータス',
    customStatusDesc: '簡単なステータスメモを設定します。友達があなたのプロフィールにカーソルを合わせると表示されます。',
    customStatusPlaceholder: '今なにしてる？...',
    customStatusDuration: 'ステータスの期間',
    customStatus1h: '1時間',
    customStatus5h: '5時間',
    customStatus12h: '12時間',
    customStatus24h: '24時間',
    customStatusClear: 'ステータスをクリア',
    customStatusSet: 'カスタムステータスを設定',
    customStatusEdit: 'カスタムステータスを編集',
    customStatusTooltip: 'クリックしてステータスを編集',

    // Upgraded Features
    audioVisualizerLabel: 'オーディオビジュアライザー',
    audioVisualizerDesc: 'プレイヤーバーと全画面モードでリアルタイムの周波数スペクトルを表示',
    eqReset: 'リセット',
    eqPresetPlaceholder: 'プリセット名...',
    eqSave: '保存',
    eqSavedToast: 'EQプリセット「{name}」を保存しました',
    podcastResumedToast: '{time} からポッドキャストを再開しました',
    podcastSkipBack: '15秒戻る',
    podcastSkipForward: '30秒進む',
    podcastSpeedLabel: 'ポッドキャスト再生速度',
    resetOffsetTooltip: 'クリックしてオフセットをリセット',
    soundMapPlayTopMix: 'トップミックスを再生',
    soundMapQuickJump: '国名でクイック検索...',

    // Command Palette & Party Chat
    cmdPlaceholder: 'コマンド、プレイリスト、曲名を入力...',
    cmdNoResults: '一致する項目がありません。',
    cmdCatSearch: '検索',
    cmdCatSongs: 'ライブラリ',
    cmdCatActions: 'クイックアクション',
    cmdSearchOnline: '検索して再生',
    cmdSearchOnlineDesc: 'DonPollo Music 全体を検索',
    partyChatTitle: 'パーティーチャット',
    partyChatEmpty: '挨拶やリアクションを送りましょう。',
    partyChatPlaceholder: 'メッセージを入力',
    partyHistoryTab: '履歴',
    partyHistoryEmpty: 'このセッションで再生された曲はまだありません。',
    partyVoteSkip: 'スキップ投票',
    partySkippedByVote: '過半数の投票によりスキップされました。',
    partySynced: '同期済み',
    partySyncing: '同期中...',
    filterTracksPlaceholder: '曲名やアーティストで絞り込む',
    clearFilter: '絞り込みを解除',
    filterNoMatches: '一致する曲が見つかりません。',
    alreadyInPlaylistTitle: 'プレイリストに追加済み',
    alreadyInPlaylistConfirm: '「{song}」はすでに「{playlist}」に含まれています。それでも追加しますか？',
    addAnyway: 'そのまま追加',
    lastPlayedLabel: '最近の再生',
    libraryArtistsPill: 'アーティスト',
    saveAlbumToLibrary: 'アルバムを保存',
    savedAlbumInLibrary: '保存済み',
    albumSavedToast: '「{album}」をライブラリに保存しました。',
    albumRemovedToast: '「{album}」をライブラリから削除しました。',
    noSavedAlbumsHint: '保存したアルバムはありません。アーティストのアルバムから保存できます。',
    noFollowedArtistsHint: 'フォロー中のアーティストはいません。アーティストページからフォローできます。',
    importAction: 'インポート',
    importYtMusicOnlyError: 'YouTube Musicのプレイリストリンク (music.youtube.com/playlist?list=...) または DP-XXXXXX コードを使用してください。',
    removeCollabConfirmTitle: 'コラボレーターを削除',
    removeCollabConfirmDesc: '「{name}」を「{playlist}」から削除しますか？',
    shortcutsSubtitle: '以下のショートカットで素早く操作できます',
    shortcutsPlaybackSection: '再生とオーディオ',
    shortcutsPlayerSection: 'プレーヤー・歌詞・ナビゲーション',
    shortcutNextTrack: '次の曲',
    shortcutPrevTrack: '前の曲',
    shortcutSeekForward: '5秒早送り',
    shortcutSeekBack: '5秒巻き戻し',
    shortcutToggleShuffle: 'シャッフル切替',
    shortcutToggleRepeat: 'リピート切替',
    shortcutVolUp: '音量を上げる (+5%)',
    shortcutVolDown: '音量を下げる (-5%)',
    shortcutMute: 'ミュート切替',
    shortcutLikeSong: '曲をお気に入り登録',
    shortcutFullscreen: '全画面プレーヤー',
    shortcutToggleQueue: 'キューを開く / 閉じる',
    shortcutToggleLyrics: '歌詞を開く / 閉じる',
    shortcutRomanize: 'ローマ字表記 (A/文)',
    shortcutFloatingLyrics: 'フローティング歌詞',
    shortcutLockLyrics: 'フローティング歌詞を固定',
    shortcutGoHome: 'ホームへ移動',
    shortcutHistoryNav: '前のページ / 次のページ',
    shortcutCommandPalette: 'コマンドパレット',
    shortcutFocusSearch: '検索にフォーカス',
    shortcutCheatSheet: 'ショートカット一覧',
    shortcutCloseModal: '全画面 / モーダルを閉じる',
    goToArtist: 'アーティストへ移動',
    whatsNewTitle: 'v{version} の新機能',
    whatsNewSubtitle: 'このアップデートの新機能と修正内容の概要です。',
    whatsNewFeaturesTitle: '新機能と改善',
    whatsNewFixesTitle: '修正と調整',
    whatsNewStartTour: '機能ガイドを見る',
    whatsNewGotIt: '了解',
    featureTipSkip: 'スキップ',
    featureTipPrev: '戻る',
    featureTipNext: '次へ',
    sortTracksLabel: '並び替え',
    sortDefault: 'デフォルト順',
    sortTitleAsc: '曲名 (A-Z)',
    sortTitleDesc: '曲名 (Z-A)',
    sortArtistAsc: 'アーティスト (A-Z)',
    sortDurationAsc: '再生時間 (短い順)',
    sortDurationDesc: '再生時間 (長い順)',
    sortOfflineFirst: 'オフライン保存済みを優先',
    duplicatesFoundCount: '{count}件の重複',
    duplicateReviewTitle: '重複曲の確認',
    duplicateReviewDesc: '削除する重複コピーを選択してください（{count}件検出）。',
    duplicateKeep: '残す',
    duplicateExact: '同一ID',
    duplicateSimilar: '類似タイトル',
    removeSelectedDuplicates: '選択を削除 ({count})',
    duplicatesRemovedToast: '{count}件の重複曲を削除しました。',
    qaReview: '管理者モード',
    qaReviewTitle: 'コミュニティ歌詞QAレビュー',
    qaReviewSubtitle: '承認前に単語ごとの同期を確認',
    qaQueueEmpty: 'QAキューは空です',
    qaQueueEmptyDesc: '承認待ちの歌詞投稿はまだありません。',
    qaApprovePublish: '承認して公開',
    qaReject: '却下',
    qaRejectReason: '却下理由:',
    qaRejectPlaceholder: '例: サビが0.5秒遅れています（任意）',
    qaConfirmReject: '却下を確定',
    verifiedLyrics: '認証済み歌詞',
    wordSyncedBy: '単語同期歌詞:',
    adminSessionExpired: 'ログインセッションの有効期限が切れました。ログアウトしてDiscordで再ログインしてください',
    adminAccessDenied: 'アクセスが拒否されました：このアカウントは管理者ではありません',
    adminOverviewLoadFailed: '管理者概要の読み込みに失敗しました ({status})',
    adminUserDetailLoadFailed: 'ユーザー詳細の取得に失敗しました',
    wleCloseQaPreviewTooltip: 'この曲の歌詞を公開する前にQAプレビューを閉じてください',
    activityTab: 'アクティビティ',
    activityTitle: 'プレイリスト履歴',
    activityEmpty: 'まだアクティビティがありません。',
    activityAddedSong: '追加:',
    activityRemovedSong: '削除:',
    activityJoinedCollab: 'が共同編集者として参加しました',
    activityRestore: '復元',
    activityRestoredToast: '曲をプレイリストに復元しました！',
    activityJustNow: 'たった今',
    dynamicIslandLabel: 'DonPollo Island (Dynamic Island)',
    dynamicIslandDesc: 'クイック操作・キュー・プレイリスト・クイック検索用のフローティング上部カプセル (Ctrl+Shift+Space)。',
    dynamicIslandModeLabel: 'アイランドの動作',
    dynamicIslandModeDesc: '常に表示するか、アイドル時に画面上端へ自動で隠すかを選択できます。',
    dynamicIslandModeAlways: '常に表示',
    dynamicIslandModeAutoHide: '自動で上端に隠す (Auto-Hide)',
    dynamicIslandModeHidePaused: '一時停止・待機時に隠す',
    dynamicIslandTourBtn: 'ツアーを見る',
    diNowPlaying: '再生中',
    diNoSongPlaying: '再生中の曲はありません',
    diOpenSearchToPlay: '検索を開いて再生',
    diPartyGuest: 'パーティゲスト',
    diBy: '/',
    diSearch: '検索',
    diAddToQueue: 'キューに追加',
    diTypeSongOrArtist: '曲やアーティストを入力...',
    diFindSongToQueue: 'キューに入れる曲を検索...',
    diPartyGuestPlaceholder: 'リスニングパーティ (ゲスト)',
    diArtists: 'アーティスト',
    diSongs: '曲',
    diArtistBadge: 'アーティスト',
    diSeeAllSongs: 'すべての曲を見る',
    diSearching: '検索中...',
    diNoMatches: '見つかりません',
    diLoadingTracks: '読み込み中...',
    diNoSongsFound: '曲が見つかりません',
    diNoMatchingTracks: '一致する曲がありません',
    diPopular: '人気',
    diLatest: '最新',
    diSearchInArtist: '内を検索:',
    diOpenArtistInApp: 'アプリでアーティストを開く',
    diQueue: 'キュー',
    diQueueEmpty: 'キューは空です',
    diTrackSingular: '曲',
    diTrackPlural: '曲',
    diClear: 'クリア',
    diConfirm: '確定?',
    diAuto: '自動',
    diDragToReorder: 'ドラッグして並べ替え',
    diAddSongToQueue: 'キューに曲を追加',
    diRemoveFromQueue: 'キューから削除',
    diPlaylists: 'プレイリスト',
    diNoPlaylistsYet: 'プレイリストがありません',
    diFilterTracks: 'プレイリスト内を検索...',
    diPlaylistEmpty: 'プレイリストは空です',
    diOpenInApp: 'アプリで開く',
    diShufflePlay: 'シャッフル再生',
    diPlayAll: 'すべて再生',
    diFilterSongs: '曲を絞り込む',
    diMoveToPlayNext: '次に再生へ移動',
    diPlayNext: '次に再生',
    diRepeatOneMore: 'もう1回再生',
    diGoToArtist: 'アーティストを見る',
    diLike: 'いいね',
    diUnlike: 'いいね解除',
    diMoreOptions: 'その他',
    diBack: '戻る',
    diForward: '進む',
    diClose: '閉じる',
    diClearSearch: '検索をクリア',
    diMute: 'ミュート',
    diShuffle: 'シャッフル',
    diLoop: 'リピート',
    diOpenApp: 'Don Pollo Musicを開く',
    diQuickSearch: 'クイック検索 (Ctrl+Shift+Space)',
    diPartyJustAdded: '{name} が追加',
    diPartyBulkAddedTitle: '{name} が{count}曲を追加',
    diPartyBulkAddedSub: 'パーティーのキューに追加',
    diPartyRemovedTitle: '{name} が削除',
    diPartyClearedTitle: '{name} がキューをクリア',
    diPartyClearedSub: 'パーティーのキューが更新されました',
    diPartyGuestJoinedTitle: '{name} が参加',
    diPartyGuestJoinedSub: 'パーティーに参加しました',
    diPartyGuestLeftTitle: '{name} が退出',
    diPartyGuestLeftSub: 'パーティーから退出しました',
    diPartyIncomingReqTitle: '{name} が参加リクエスト',
    diPartyIncomingReqSub: 'アプリを開いて承認',
    diPartyJoinedHostTitle: '{name} と一緒に再生中',
    diPartyJoinedHostSub: '一緒に聴くに接続しました',
    diPartyReqRejectedSub: 'リクエストが拒否されました',
    diPartyKickedTitle: 'パーティーから退出させられました',
    diPartyKickedSub: 'ホストに退出させられました',
    diPartyYouKickedTitle: '{name} を退出させました',
    diPartyYouKickedSub: 'パーティーから退出させました',
    diPartyPeerKickedTitle: '{name} がキックされました',
    diPartyPeerKickedSub: 'ホストにより退出',
    diPartyHostLeftTitle: 'パーティーが終了',
    diPartyHostLeftSub: 'ホストが退出しました',
    diTourSkip: 'スキップ',
    diTourPrev: '戻る',
    diTourNext: '次へ',
    diTourDone: '完了',
    diTourStep1Title: '再生操作＆ライブツールチップ',
    diTourStep1Desc: 'シークバーで時間(m:ss)、音量で%を表示。上部アイコンからいいね・キュー・プレイリスト・検索・アプリ移動ができます。',
    diTourStep2Title: 'スポットライト検索 (Ctrl+Shift+Space)',
    diTourStep2Desc: '曲とアーティスト（横スライド）を検索。マウス4/5で戻る/進むができ、4秒間操作がないと自動で閉じます。',
    diTourStep3Title: 'インタラクティブキュー＆リクエスト者',
    diTourStep3Desc: 'グリップでドラッグ並び替え、インラインいいね、右上の「+」、2タップクリア、Listen Alongのリクエスト者アバターを表示。',
    diTourStep4Title: 'レコード風プレイリスト棚',
    diTourStep4Desc: 'ホイールで横スクロール、ジャケットにホバーするとレコードが飛び出し、曲クリックで単曲再生できます。',
    diTourStep5Title: '自動収納＆設定でオン/オフ',
    diTourStep5Desc: 'デフォルトで画面上端に収納され、ホバーで再表示。動作モード変更やオフ設定は設定画面からいつでも可能です。',
  },

  ko: {
    // Login
    loginHeroTitle1: '끝없는 음악.',
    loginHeroTitle2: '최고의 오디오 음질.',
    loginHeroSubtitle: '우아한 인터페이스, 실시간 가사 동기화, 최고의 음질로 무제한 음악 스트리밍을 경험하세요.',
    loginWelcome: '환영합니다',
    loginWelcomeDesc: 'Discord 계정으로 로그인하여 플레이리스트를 만들고 좋아하는 곡을 저장하세요.',
    loginFeat1: '고품질 음악 스트리밍',
    loginFeat2: '실시간 가사 동기화',
    loginFeat3: '자유롭게 플레이리스트 관리',
    loginBtn: 'Discord로 로그인',
    loginOr: '또는',
    loginGuestBtn: '게스트로 계속하기 (오프라인 모드)',
    loginSecurityNote: 'Discord OAuth2를 통한 안전한 공식 인증',
    loginRequired: '먼저 Discord로 로그인해 주세요.',

    // Nav / Sidebar
    home: '홈',
    updateAvailable: '업데이트 가능',
    updateDownloading: '업데이트 다운로드 중',
    updateReady: '재시작하여 업데이트',
    settings: '설정',
    yourLibrary: '내 라이브러리',
    liked: '좋아요',
    playlist: '플레이리스트',
    guest: '게스트',
    logoutDropdown: '로그아웃',
    goToSettings: '설정으로 이동 (로그인)',

    // Status & Join
    statusOnline: '온라인',
    statusIdle: '자리 비움',
    statusDnd: '방해 금지',
    askToJoin: '참여 요청',
    joinRequestSent: '요청 전송 중...',
    joinRequestRejected: '요청이 거절되었습니다.',
    joinRequestReceived: '님이 함께 듣고 싶어합니다!',
    accept: '수락',
    reject: '거절',
    joinDisabled: '참여할 수 없음',
    friendActivityTitle: '친구 활동',
    friendActivitySubtitle: '친구와 함께 듣기',
    pendingRequests: '대기 중인 요청',
    noFriendsOnline: '현재 온라인인 친구가 없습니다.',
    listenAlong: '함께 듣기',
    leaveParty: '파티 나가기',
    friends: '친구',
    pendingFriendRequest: '건의 대기 중인 친구 요청',

    // Profile Stats
    profileStats: '프로필 통계',
    statsSubtitle: '내 청취 활동 요약',
    totalSongsPlayed: '재생한 곡 수',
    listeningTime: '청취 시간',
    listeningTimeHours: '시간',
    listeningTimeMins: '분',
    topArtist: '최다 재생 아티스트',
    noneYet: '아직 없음',
    songsLikedStat: '좋아요한 곡',
    playlistsCreated: '만든 플레이리스트',
    songsDownloaded: '다운로드한 곡',
    memberSince: '가입일',
    rightClickForStatus: '우클릭으로 상태 변경',

    // Home Page
    goodMorning: '좋은 아침이에요',
    goodAfternoon: '좋은 오후에요',
    goodEvening: '좋은 저녁이에요',
    recentlyPlayed: '최근 재생',
    recommendations: '추천 곡',
    playAll: '전체 재생',
    viewAll: '전체 보기',
    showLess: '접기',
    likedSongs: '좋아요한 곡',
    noLikedSongs: '좋아요한 곡이 없습니다',
    noLikedDesc: '곡의 하트 아이콘을 눌러 좋아요를 추가하세요.',
    noHistory: '기록이 없습니다',
    noHistoryDesc: '곡을 재생하면 여기에 기록이 표시됩니다.',

    // Search
    searchPlaceholder: '곡, 아티스트, 앨범 검색...',
    searchResultsFor: '검색 결과:',
    noResults: '결과를 찾을 수 없습니다.',
    seeAllSongsBy: '의 모든 곡 보기',
    artistPage: '아티스트 페이지',
    filterPopular: '인기순',
    filterNewest: '최신순',
    artistAlbums: '앨범 및 싱글',
    artistSongsHeader: '인기 곡',
    artistSearchPlaceholder: '{artist}의 곡 또는 앨범 검색...',
    artistBackToAll: '모든 곡으로 돌아가기',
    artistAlbumTracksCount: '{count}곡',
    artistSearchingMore: '{artist}의 다른 곡 검색 중...',
    artistAlbumLabel: '앨범',
    saveAlbumAsPlaylist: '플레이리스트로 저장',
    addAlbumToPlaylist: '플레이리스트에 추가',
    savingAlbum: '저장 중...',
    albumSavedAsPlaylist: '앨범 "{album}"이(가) 플레이리스트로 저장되었습니다 ({count}곡)!',
    albumAddedToPlaylist: '"{album}"의 {count}곡을 "{playlist}"에 추가했습니다!',
    albumAllAlreadyInPlaylist: '이 앨범의 모든 곡이 이미 해당 플레이리스트에 있습니다.',
    artistFollow: '팔로우',
    artistFollowing: '팔로잉',
    artistFollowedToast: '{artist}님을 팔로우했습니다!',
    artistUnfollowedToast: '{artist}님 팔로우를 취소했습니다.',
    followedArtists: '팔로우한 아티스트',
    discographyAll: '전체',
    discographyAlbums: '앨범',
    discographySingles: '싱글',
    artistShuffle: '셔플',
    artistRadio: '라디오',
    artistRadioStarted: '{artist} 라디오 시작 중...',
    downloadAlbum: '앨범 다운로드',
    downloadingAlbum: '다운로드 중...',
    albumDownloadStarted: '"{album}"의 {count}곡을 다운로드 중...',
    artistLabelShort: '아티스트',
    loadingSongs: '곡 불러오는 중...',
    badgeAudio: '오디오',
    badgeLyrics: '가사',
    badgeVideo: 'MV',
    searching: '검색 중...',

    // Library / Playlist
    myLibrary: '내 라이브러리',
    createPlaylist: '플레이리스트 만들기',
    noPlaylists: '플레이리스트 없음',
    noPlaylistsDesc: '첫 번째 플레이리스트를 만들어 보세요!',
    addSongs: '곡 추가',
    songs: '곡',
    song: '곡',
    duration: '재생 시간',
    removeFromPlaylist: '플레이리스트에서 제거',
    playNext: '다음에 재생',
    addToQueue: '대기열에 추가',
    addToPlaylist: '플레이리스트에 추가',
    repeatOneMore: '1번 더 반복',
    deletePlaylist: '플레이리스트 삭제',
    confirmDeletePlaylist: '플레이리스트를 삭제할까요?',
    cannotUndo: '이 작업은 되돌릴 수 없습니다.',
    cancel: '취소',
    delete: '삭제',
    editName: '이름 편집',
    changeImage: '이미지 변경',
    downloadSong: '곡 다운로드',
    toastDownloadStarted: '다운로드 중',
    toastDownloadComplete: '다운로드 완료',
    downloadDesktopOnly: '다운로드는 데스크톱 앱에서만 가능합니다',

    // Create Playlist Modal
    newPlaylistTitle: '새 플레이리스트 만들기',
    playlistNamePlaceholder: '플레이리스트 이름...',
    coverOptional: '플레이리스트 커버 (선택)',
    imageUrlPlaceholder: '인터넷 이미지 URL...',
    create: '만들기',
    back: '뒤로',
    save: '저장',
    importPlaylist: 'YouTube Music 플레이리스트 가져오기',
    importPlaylistPlaceholder: 'https://music.youtube.com/playlist?list=... 또는 DP-XXXXXX 코드',
    importing: '가져오는 중...',

    // Player
    nowPlaying: '재생 중',
    queue: '대기열',
    emptyQueue: '대기열이 비어 있습니다',
    clearQueue: '대기열 지우기',
    confirmClearQueueTitle: '모든 대기열 지우기?',
    confirmClearQueueDesc: '현재 대기열에서 모든 노래가 제거됩니다. 계속하시겠습니까?',
    loadingPleaseWait: '로드 중, 잠시만 기다려주세요...',
    normalizeAudio: '오디오 정규화',
    normalizeAudioDesc: '모든 노래의 볼륨이 같도록 조정합니다',
    prioritizeOfficialAudio: '공식 오디오 우선',
    prioritizeOfficialAudioDesc: '가사와 노래 길이가 정확하게 동기화되도록 공식 스튜디오 음원을 우선합니다',
    lyricsPanel: '가사',
    noLyrics: '가사가 없습니다.',
    offsetLabel: '오프셋',
    lyricsOffset: '가사 동기화 (오프셋)',

    // Settings
    settingsTitle: '설정',
    accountSection: '계정',
    notLoggedIn: '로그인하지 않음',
    loginToSync: '기기 간 데이터를 동기화하려면 로그인하세요',
    loginDiscord: 'Discord로 로그인',
    logout: '로그아웃',
    discordActivity: 'Discord 활동 상태',
    discordActivityDesc: '현재 듣고 있는 노래를 Discord 프로필에 표시합니다',
    autoplayLabel: '자동 재생',
    autoplayDesc: '대기열이 끝나면 비슷한 곡을 자동으로 재생합니다',
    autoplayBadge: '자동 재생',
    loopPlaylist: '플레이리스트 반복: 대기열 전체 반복',
    loopOne: '한 곡 반복: 현재 곡 반복',
    loopOff: '반복 끄기',
    audioSection: '오디오',
    audioOutputDevice: '오디오 출력 장치',
    audioOutputDeviceDesc: '음악 재생에 사용할 스피커 또는 헤드폰 장치를 선택하세요',
    defaultAudioDevice: '시스템 기본값',
    refreshAudioDevices: '오디오 장치 목록 새로고침',
    defaultVolume: '기본 볼륨',
    defaultVolumeDesc: '앱이 처음 열릴 때 사용되는 볼륨',
    audioQuality: '음질',
    audioQualityDesc: '품질이 높을수록 더 많은 데이터를 사용합니다',
    qualityAuto: '자동 (권장)',
    qualityHigh: '높음 (최고)',
    qualityMedium: '보통 (데이터 절약)',
    crossfadeLabel: '크로스페이드 (부드러운 전환)',
    crossfadeDesc: '페이드 인/아웃 효과로 곡 사이의 공백을 없애세요',
    crossfadeOff: '끄기',
    crossfadeSec: '초',
    displaySection: '디스플레이',
    autoLyrics: '가사 자동 표시',
    autoLyricsDesc: '곡이 재생될 때 자동으로 가사 패널 열기',
    autoSidebar: '오른쪽 패널 자동 열기',
    autoSidebarDesc: '앱 시작 시 대기열/가사 패널 표시',
    languageSection: '언어 / Language',
    languageLabel: '앱 언어',
    languageDesc: '앱 전체에 표시할 언어를 선택하세요',
    themeDisplay: '테마',
    themeDefault: '기본',
    themeDefaultDesc: '클래식',
    themeMinimalist: '미니멀',
    themeMinimalistDesc: '깔끔 & 컴팩트',
    themeVibrant: 'Vibrant',
    themeVibrantDesc: '밝은 색상과 하단 유리 스타일',
    themeXmas: 'XMAS',
    themeXmasDesc: '크리스마스 & 겨울 눈 장식',
    dynamicBackground: '동적 배경',
    dynamicBackgroundDesc: '배경이 앨범 커버의 주요 색상에 맞춰 조정됩니다',
    accentColor: '포인트 색상',
    bgImageUrl: '배경 이미지 URL',
    advCustomTitle: '고급 사용자 지정',
    bgMain: '기본 배경',
    bgSidebar: '사이드바 배경',
    bgCard: '카드 배경',
    textPrimary: '기본 텍스트',
    textSecondary: '보조 텍스트',
    layoutOrientation: '레이아웃 방향',
    layoutLeft: '왼쪽 사이드바 (기본)',
    layoutRight: '오른쪽 사이드바',
    fontFamily: '글꼴',
    fontInter: 'Inter (기본)',
    fontRoboto: 'Roboto',
    fontOutfit: 'Outfit',
    fontMono: 'Monospace',
    shapeStyle: '모서리 모양',
    shapeRounded: '둥글게 (기본)',
    shapeSharp: '날카롭게',
    shapePill: '알약 모양',
    dataSection: '데이터',
    playHistory: '재생 기록',
    savedSongs: '곡 저장됨',
    clearHistory: '기록 지우기',
    confirmClearHistory: '모든 재생 기록을 지우시겠습니까?',
    playlistCount: '플레이리스트 수',
    deleteAllPlaylists: '모든 플레이리스트 삭제',
    confirmDeletePlaylists: '모든 플레이리스트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    btnKick: '예, 추방합니다',
    cacheLocation: '캐시 폴더 위치',
    cacheLocationDesc: '다운로드한 노래를 저장할 컴퓨터의 폴더를 선택하세요',
    changeLocation: '위치 변경',
    movingCache: '캐시 파일을 이동하는 중입니다. 잠시만 기다려주세요...',
    appVersion: '앱 버전',
    clearAudioCache: '로컬 오디오 캐시 삭제',
    confirmClearCache: '오디오 캐시를 지우시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    audioCacheDesc: '캐시는 더 빠른 재생과 데이터 절약을 위해 곡을 저장합니다',
    manualUpdateCheck: '수동 업데이트 확인',
    perfSectionTitle: '성능 및 RAM 절약 모드',
    perfSectionSubtitle: '선택 기능 — 기본값은 일반(Normal) 모드입니다. 프리셋이나 세부 옵션을 선택하면 즉시 적용됩니다.',
    perfLiveRamLabel: '앱 RAM',
    perfTrimNowBtn: '메모리 캐시 지금 정리',
    perfTrimDoneToast: '메모리 캐시를 정리했습니다! 현재 RAM: {0} MB',
    perfTrimInMemoryToast: '메모리 내 캐시를 정리했습니다!',
    perfTrimErrorToast: '메모리 캐시 정리에 실패했습니다',
    perfModeActivatedToast: '{0} 모드가 활성화되었습니다!',
    perfBadgeDefault: '기본값',
    perfBadgeActive: '활성화됨',
    perfBadgeCustom: '사용자 지정',
    perfPresetNormal: '일반 (Normal)',
    perfPresetNormalDesc: '기본 전체 환경. 모든 블러 효과, 애니메이션 및 고화질 커버를 제한 없이 사용합니다.',
    perfPresetBalanced: 'RAM 절약',
    perfPresetBalancedDesc: '8GB PC나 게임 중 사용에 적합합니다. 시각적 품질을 유지하면서 RAM을 크게 절약합니다.',
    perfPresetUltra: '울트라 라이트',
    perfPresetUltraDesc: '저사양 노트북용 최대 RAM 절약 모드. GPU 블러 경량화 및 V8 힙 제한을 적용합니다.',
    perfAdvancedToggle: '고급 설정 (기능별)',
    perfOptThumbnails: '경량 썸네일 (300px)',
    perfOptThumbnailsDesc: '목록/카드 커버 이미지를 300px로 최적화합니다 (히어로/전체화면은 HD 유지).',
    perfOptKuromoji: '일본어 사전 유휴 시 자동 해제',
    perfOptKuromojiDesc: '일본어 곡을 5분간 재생하지 않으면 Kuromoji 사전(약 100MB)을 자동으로 해제합니다.',
    perfOptPauseHidden: '트레이 최소화 시 애니메이션 일시정지',
    perfOptPauseHiddenDesc: '창이 최소화되거나 시스템 트레이에 숨겨지면 UI 애니메이션과 비주얼라이저를 중지합니다.',
    perfOptReducedGpu: 'GPU 블러 및 레이어 경량화',
    perfOptReducedGpuDesc: '전체화면/오로라 블러 반경과 Vibrant 카드의 글래스 레이어 부하를 줄입니다.',
    perfOptAutoTrim: '메모리 캐시 및 WebAudio 자동 정리',
    perfOptAutoTrimDesc: '검색/프로필/아바타 캐시 제한, SVG 메모이제이션 및 이전 오디오 노드 정리를 수행합니다.',
    perfOptChromiumFlags: 'Chromium 및 V8 절전 메모리 모드',
    perfOptChromiumFlagsDesc: 'Chromium 디스크/미디어 캐시 제한, 맞춤법 검사 비활성화 및 V8 힙 제한을 적용합니다.',
    perfOptDisableHwAccel: '하드웨어 가속 비활성화 (재시작 필요)',
    perfOptDisableHwAccelDesc: '내장 GPU 노트북에서 GPU 프로세스 RAM을 약 100~220MB 절약합니다. 무거운 애니메이션은 CPU로 렌더링됩니다.',
    perfOptDisableRomanize: '일본어/한국어 자동 로마자 변환 끄기',
    perfOptDisableRomanizeDesc: 'Kuromoji 사전(약 100MB)을 RAM에 전혀 로드하지 않습니다.',
    perfOptDisableAnimations: '모든 UI 애니메이션 및 바이닐 회전 끄기',
    perfOptDisableAnimationsDesc: '오로라, 회전 커버, EQ 바 및 전환 애니메이션을 끕니다 (약 30~70MB 절약).',
    perfOptDisableVisualizer: '오디오 비주얼라이저 끄기',
    perfOptDisableVisualizerDesc: '오디오 파형 캔버스를 숨기고 60FPS 루프를 중지합니다 (약 20~45MB 절약).',
    perfOptLazyPodcasts: '팟캐스트 온디맨드 로드 (시작 시 로드 안 함)',
    perfOptLazyPodcastsDesc: '시작 시 125개 팟캐스트를 로드하지 않고 팟캐스트 탭을 열 때만 불러옵니다 (약 15~40MB 절약).',
    perfOptDisablePrefetch: '다음 곡 프리페치 끄기',
    perfOptDisablePrefetchDesc: '백그라운드에서 다음 곡을 미리 다운로드하지 않습니다 (약 15~35MB 절약).',
    perfOptDisableSocial: '친구 활동 및 Discord RPC 동기화 끄기',
    perfOptDisableSocialDesc: '친구 상태 폴링 및 Discord RPC 소켓을 중지해 초경량 단독 재생을 지원합니다 (약 10~25MB 절약).',
    perfPendingBanner: 'RAM 모드 변경 사항이 준비되었습니다. 완전히 적용하려면 앱 재시작이 필요합니다.',
    perfApplyRestartBtn: '적용 및 앱 재시작',
    perfDiscardBtn: '취소',
    perfRestartModalTitle: 'DonPollo Music을 재시작할까요?',
    perfRestartModalDesc: 'RAM 모드 설정을 저장하고 메모리 최적화를 깔끔하게 적용하기 위해 앱을 자동으로 재시작합니다.',
    perfRestartNowBtn: '지금 재시작',
    manualUpdateDesc: '새로운 버전의 Don Pollo Music이 있는지 확인합니다.',
    checkingUpdate: '업데이트 확인 중...',
    alreadyLatest: '최신 버전을 사용하고 있습니다.',
    noPublishedVersions: '아직 게시된 새 버전이 없습니다.',
    downloads: '다운로드',
    offlineMode: '오프라인 모드',
    noDownloads: '다운로드 없음',
    noDownloadsDesc: '캐시한 곡이 여기에 표시됩니다.',
    miniPlayer: '미니 플레이어',
    closeToTray: '트레이로 최소화',
    closeToTrayDesc: '닫을 때 앱을 시스템 트레이로 최소화',
    shortcutsTitle: '전역 키보드 단축키',
    shortcutPlayPause: '재생 / 일시정지 (미디어 키)',
    shortcutNext: '다음 트랙 (미디어 키)',
    shortcutPrev: '이전 트랙 (미디어 키)',
    equalizer: '이퀄라이저',
    eqEnabled: '이퀄라이저 활성화',
    eqEnabledDesc: '오디오 재생에 이퀄라이저 효과 적용',
    eqPresetCustom: '사용자 정의',
    eqPresetDefault: '기본 (플랫)',
    eqPresetBassBooster: '베이스 부스터',
    eqPresetPop: '팝',
    eqPresetElectronic: '일렉트로닉',
    eqPresetAcoustic: '어쿠스틱',

    // Audio Cache Mode
    cacheModeLabel: '오디오 캐시 모드',
    cacheModeDesc: '재생 중 오디오 파일 처리 방법 선택',
    cacheModeSmartCache: '스마트 캐시',
    cacheModeSmartCacheDesc: '다운로드 후 영구 저장. 즉각 재생, 버퍼링 없음',
    cacheModeStream: '스트리밍',
    cacheModeStreamDesc: '파일 저장 없이 직접 재생. 저장 공간 절약, 안정적인 연결 필요',
    cacheModeTemp: '임시 캐시',
    cacheModeTempDesc: '최고 품질로 다운로드, 곡 변경 시 자동 삭제',

    // Player Tooltips
    btnShuffle: '셔플',
    btnPrevious: '이전',
    btnPlay: '재생',
    btnPause: '일시정지',
    btnNext: '다음',
    btnLoop: '반복',
    btnLike: '좋아요',
    btnUnlike: '좋아요 취소',
    btnVolume: '볼륨',
    btnMute: '음소거',
    btnFullscreen: '전체 화면',
    btnExitFullscreen: '전체 화면 종료',
    btnSidebar: '사이드바 표시',
    btnHideSidebar: '사이드바 숨기기',
    myProfile: '내 프로필',
    followers: '팔로워',
    following: '팔로잉',
    publicPlaylists: '공개 플레이리스트',
    privacySettings: '개인정보 설정',
    isPrivate: '비공개',
    isPublic: '공개',
    saveToLibrary: '라이브러리에 저장',
    removeFromLibrary: '라이브러리에서 제거',
    toastPlaylistSaved: '멋져요! 플레이리스트가 라이브러리에 저장되었습니다.',
    toastPlaylistRemoved: '플레이리스트가 라이브러리에서 제거되었습니다.',
    topTracks: '인기 트랙',
    savedToLibrary: '라이브러리에 저장됨',
    noLikedSongsYet: '아직 좋아하는 곡이 없습니다.',
    topListener: '상위 {percent}% 리스너',
    confirmRemovePlaylist: '라이브러리에서 이 플레이리스트를 제거하시겠습니까?',

    // Update section (available)
    updateSectionTitle: '업데이트 가능',
    appUpdateSectionTitle: '앱 업데이트',
    updateAvailableMsg: '새로운 버전의 Don Pollo Music이 있습니다.',
    updateReadyMsg: '업데이트 다운로드 완료, 설치 준비가 되었습니다!',
    downloadingUpdateMsg: '업데이트 다운로드 중...',
    downloadNow: '지금 다운로드',
    restartApp: '앱 재시작',

    // Offline Vault & Library
    offlineVault: '오프라인 보관함',
    songsAvailable: '곡 이용 가능',
    playlists: '플레이리스트',
    myPersonalCollection: '나의\n컬렉션',
    favoriteCollectionDesc: '내 즐겨찾기 컬렉션',
    recentPlaybackDesc: '최근 재생 기록',
    localCollection: '로컬 컬렉션',
    availableOffline: '오프라인 이용 가능',
    storage: '저장 공간',
    totalStorageUsed: '총 사용 저장 공간',
    listenUnlimited: '무제한\n청취',
    listenUnlimitedDesc: '음악은 언제 어디서나 당신과 함께합니다.',
    offlineDownloads: '오프라인 다운로드',
    offlineSearchPlaceholder: '오프라인 곡 또는 아티스트 검색...',
    offlineSortNewest: '최신 다운로드순',
    offlineSortOldest: '오래된 다운로드순',
    offlineSortTitle: '제목순 (A–Z)',
    offlineCorruptBadge: '손상됨',
    songDetail: '곡 상세',
    addSongToPlaylistLabel: '이 플레이리스트에 곡 추가',
    personalCollectionDesc: '재생하고 좋아요한 모든 곡이 안전하게 저장되어 있습니다.',

    // Toast
    toastLogout: '로그아웃하고 재생을 중단했습니다',
    confirmLogout: '이 계정에서 로그아웃하시겠습니까?',
    hitsInt: '글로벌 팝 히트',
    hitsId: '인도네시아 팝 히트',
    hitsJp: 'J-Pop 히트',
    hitsKr: 'K-Pop 히트',
    hitsLatin: '라틴 팝 히트',
    playSong: '곡 재생',
    likeSong: '좋아요',
    unlikeSong: '좋아요 취소',
    trendingLocal: '트렌딩:',
    toastHistoryCleared: '기록이 삭제되었습니다.',
    toastPlaylistDeleted: '플레이리스트가 삭제되었습니다.',
    toastQueueCleared: '대기열을 비웠습니다.',
    toastPlaylistCreated: '이(가) 생성되었습니다!',
    toastImportSuccess: '을(를) 성공적으로 가져왔습니다!',
    toastAddedToPlaylist: '{playlist}에 곡을 추가했습니다!',
    addedToPlaylist: '플레이리스트에 추가됨',
    toastRemovedFromPlaylist: '플레이리스트에서 곡을 제거했습니다!',
    toastAlreadyInPlaylist: '이 곡은 이미 플레이리스트에 있습니다.',
    toastLiked: '좋아요한 곡에 추가됨',
    toastUnliked: '좋아요한 곡에서 제거됨',
    toastAddedToQueue: '대기열에 추가됨',
    toastPlayNext: '다음 재생에 추가됨',
    toastRepeatOneMore: '1번 더 반복 재생하도록 추가됨',
    toastWelcome: '환영합니다',
    toastDiscordError: 'Discord 프로필을 가져오지 못했습니다.',
    toastSearchFail: '검색 서버에 연결하지 못했습니다.',
    toastServerBlocked: '메인 서버가 차단되었습니다. 백업으로 전환 중...',
    toastServerFallback: '백업 서버에 연결되었습니다!',
    toastVideoLocked: '실패: 이 영상은 YouTube에 의해 제한되어 있습니다.',
    lyricsSearching: '가사 검색 중...',
    lyricsNotFound: '가사를 찾을 수 없습니다.',
    lyricsNotLRC: '가사가 LRC 형식이 아닙니다.',
    lyricsFailed: '가사를 가져오지 못했습니다.',
    toastCacheCleared: '로컬 오디오 캐시가 성공적으로 삭제되었습니다!',
    trayPlay: '재생',
    trayPause: '일시정지',
    trayNext: '다음 트랙',
    trayPrev: '이전 트랙',
    trayShow: '앱 표시',
    trayQuit: '종료',
    kickedFromParty: '파티에서 추방됨',
    hostLeftParty: '호스트가 Listen Along 세션을 종료했습니다',
    partyMembers: '파티 멤버',
    kickUser: '유저 추방',
    confirmKick: '정말 추방하시겠습니까:',
    hasBeenKicked: '이 파티에서 추방되었습니다',
    addedByUser: '추가한 사람',
    partyHost: '호스트',
    nowListeningWith: '함께 듣는 중',

    // Podcast
    podcast: '팟캐스트',
    music: '음악',
    topPodcasts: '인기 팟캐스트',
    podcastByHost: '진행:',
    loadingPodcasts: '팟캐스트 로드 중...',
    podcastLinking: '팟캐스트 에피소드 로드 중...',
    searchPodcastPlaceholder: '팟캐스트, 진행자, 주제 검색...',
    podcastNotFoundYt: 'YouTube에서 찾을 수 없음',
    profile: '프로필',
    editBanner: '배너 편집',
    browsing: '탐색 중...',
    enterBannerUrl: '배너 URL 입력 (제거하려면 비워 두세요):',
    playingOnMobile: '모바일에서 재생 중',

    // Wrapped
    wrappedTitle: 'DonPollo Wrapped',
    wrappedSubtitle: '리스닝 요약',
    wrappedEditorialP1: '당신은 음악을 듣는 데 ',
    wrappedEditorialP2: '을(를) 보냈습니다. 가장 많이 들은 분위기는 ',
    wrappedEditorialP3: '입니다. 총 ',
    wrappedEditorialP4: '곡이 당신의 하루와 함께했습니다.',
    vibeCheckTitle: 'Vibe Check!',
    vibeCheckPrompt: '오늘 기분이 어떠신가요?',
    moodHappy: '행복함',
    moodSad: '슬픔',
    moodChill: '차분함',
    moodEnergetic: '활기참',
    moodSaved: '기분이 저장되었습니다!',
    vibeGenerating: '취향에 맞춘 곡을 큐레이션 중...',
    vibeMixReady: '바이브 믹스 준비 완료!',
    playVibeMix: '지금 재생',
    saveAsPlaylist: '플레이리스트에 저장',
    vibeMixSaved: '플레이리스트에 저장되었습니다!',
    vibeRadar: '바이브 레이더',
    vibeRadarSubtitle: '기분에 맞는 맞춤 곡을 발견하세요',
    vibeSettingTitle: '바이브 체크 & 스마트 추천',
    vibeSettingDesc: '음악 감상 중 기분에 맞는 곡을 자동으로 추천합니다',
    vibeInterval: '바이브 체크 주기',
    vibeIntervalSongs: '{0}곡마다',
    vibeIntervalManual: '수동 전용 (끄기)',
    topSongs: '인기 곡',
    topArtists: '인기 아티스트',
    topMood: '주요 기분',
    totalListenTime: '총 재생 시간',
    storyWelcome: 'Wrapped에 오신 것을 환영합니다',
    storyMinutes: '올해 음악을 듣는 데 {0}분을 보냈습니다.',
    storyMood: '주요 기분은 {0}이었습니다.',
    storyArtist: '최고의 아티스트는 {0}입니다.',
    storySongs: '인기 곡은 다음과 같습니다.',
    storyUniqueSongs: '올해 {0}곡의 다양한 노래를 탐색했습니다.',
    storyUniqueArtists: '취향이 참 다양하네요! {0}명의 다른 아티스트를 들었습니다.',
    storyTopSongTitle: '하지만 올 한 해를 정의한 하나의 노래가 있었습니다...',
    storyTopSongStats: '{0}번 재생 • 함께한 {1}시간',
    storyTopArtistsList: '최고의 아티스트 Top 5',
    storyFinalWrap: '나의 요약',
    playYourTopSongs: '인기 곡 재생',
    viewYourStory: '당신의 이야기',
    storyTimeSpent: '감상 시간',
    storyMinutesUnit: '분',
    storyYourVibe: '나의 바이브',
    storyTopSongIntro: '올해의 최고 곡',
    storyBy: '아티스트',
    storyYourTopArtist: '최고의 아티스트',
    storyPlays: '{0}회 재생',
    storyNoMood: '기록된 기분 없음',
    openWrappedBtn: 'Wrapped 열기',
    wrappedSaveCard: 'PNG 저장',
    wrappedCopyCard: '이미지 복사',
    wrappedSavedToast: 'Wrapped 카드가 저장되었습니다!',
    wrappedCopiedToast: '클립보드에 복사되었습니다!',
    wrappedExportFailed: '카드 내보내기에 실패했습니다.',
    wrappedPlaysWord: '회 재생',
    wrappedUniqueSongsShort: '고유 곡 수',
    wrappedRecapSub: '음악 요약',
    wrappedMinutesShort: '분',
    wrappedHoursShort: '시간',
    wrappedTopTrackLabel: '최고의 트랙',
    wrappedLocale: 'ko-KR',
    wrappedIntroKicker: '올해 처음 들은 노래',
    wrappedIntroCaption: '{0}에 재생',
    wrappedClockKicker: '나의 리스닝 시계',
    wrappedClockPeak: '피크 시간: {0}',
    wrappedPersonaMorning: '아침형 리스너',
    wrappedPersonaDay: '한낮의 리스너',
    wrappedPersonaEvening: '노을 리스너',
    wrappedPersonaNight: '올빼미족',
    wrappedReceiptTitle: '리스닝 영수증',
    wrappedReceiptPeak: '가장 많이 들은 달: {0}',
    wrappedReceiptTotal: '합계',
    wrappedReceiptThanks: '들어주셔서 감사합니다',
    wrappedNewArtistsShort: '새 아티스트',
    wrappedStreakKicker: '최장 연속 감상',
    wrappedDaysUnit: '일',
    wrappedActiveDays: '올해 활동한 날: {0}일',
    wrappedObsessionKicker: '가장 빠져 있던 날',
    wrappedObsessionDesc: '하루에 {0}번 재생',
    wrappedQuizKicker: '깜짝 퀴즈',
    wrappedQuizQuestion: '가장 많이 들은 아티스트는?',
    wrappedQuizCorrect: '정답! 자신을 잘 알고 있네요.',
    wrappedQuizWrong: '아쉬워요! 정답은 {0}입니다.',
    wrappedQuizClockQuestion: '언제 음악을 가장 많이 듣나요?',
    wrappedQuizSongQuestion: '가장 많이 반복 재생한 노래는?',
    wrappedQuizScore: '퀴즈 점수 {0}/{1}',
    wrappedTimeMorning: '아침 · 05–11',
    wrappedTimeDay: '낮 · 11–17',
    wrappedTimeEvening: '저녁 · 17–22',
    wrappedTimeNight: '심야 · 22–05',
    wrappedTierBronze: '브론즈',
    wrappedTierSilver: '실버',
    wrappedTierGold: '골드',
    wrappedTierPlatinum: '플래티넘',
    wrappedCardSongs: '다른 곡',
    wrappedCardFirstPlayed: '첫 재생',
    wrappedCardPeakMonth: '최고의 달',
    wrappedCardShare: '재생 비중',
    wrappedStatusKicker: '나의 사운드 상태',
    wrappedStatusLoyal: '일편단심',
    wrappedStatusLoyalDesc: '{0}이(가) 재생의 {1}%를 차지했어요. 진정한 일편단심.',
    wrappedStatusTriangle: '삼각관계',
    wrappedStatusTriangleDesc: '{0}와(과) {1} 사이에서 마음이 흔들렸어요.',
    wrappedStatusRepeat: '못 잊는 중',
    wrappedStatusRepeatDesc: '같은 노래를 계속 반복했어요. "{0}"이(가) 증인이에요.',
    wrappedStatusExplorer: '자유로운 탐험가',
    wrappedStatusExplorerDesc: '{0}명의 아티스트. 한 곳에 머물지 않아요.',
    wrappedStatusBalanced: '복잡한 관계',
    wrappedStatusBalancedDesc: '조금은 한결같고, 조금은 호기심 많은. 완벽한 균형.',
    wrappedCompletion: '평균적으로 곡의 {0}%까지 들었어요',
    wrappedShareSlide: '이 슬라이드 저장',
    wrappedStamp: '공인 리스너',

    // Focus Mode / Pomodoro
    focusMode: '집중 모드',
    focusModeDesc: '포모도로 타이머로 집중 모드 시작',
    focusStart: '집중 시작',
    focusStop: '집중 중지',
    focusDuration: '시간',
    focusRecap: '집중 요약',
    focusSongsPlayed: '곡 재생',
    focusTotalTime: '총 집중 시간',
    focusSessionComplete: '집중 세션 완료!',
    focusSetup25: '25분',
    focusSetup45: '45분',
    focusSetup60: '60분',
    focusCustom: '사용자 지정',
    focusActive: '집중 모드 활성',
    focusMinutes: '분',
    focusSessionHistory: '세션 기록',
    focusNoSessions: '아직 세션이 없습니다',
    focusTotalSessions: '총 세션',
    focusTotalFocusTime: '총 집중 시간',
    focusAvgSession: '평균 세션',
    focusClose: '닫기',
    downloadingCount: '{0}곡 다운로드 중...',

    // Time Capsule
    timeCapsule: '타임캡슐',
    moodCanvas: '무드 캔버스',
    modeLinearGradients: '선형 그라데이션',
    modeWaveFills: '웨이브 채우기',

    modeGradientBars: '그라데이션 바',
    modePolarCoordinates: '극좌표',
    modeRadialGradients: '방사형 그라데이션',
    modeParticlesSystems: '파티클 시스템',

    createCapsule: '캡슐 만들기',
    myCapsules: '내 캡슐',
    capsuleTitle: '캡슐 제목',
    capsuleMessage: '미래를 위한 메시지',
    capsuleUnlockDate: '열리는 날짜',
    capsuleUnlockDateDesc: '이 캡슐을 열 미래 날짜 선택',
    capsuleSeal: '타임캡슐 봉인',
    capsuleLocked: '잠김',
    capsuleUnlocked: '열림',
    capsuleNoSongs: '노래 없음',
    capsuleAddCurrentSong: '현재 노래 추가',
    capsuleEmpty: '타임캡슐이 없습니다. 미래를 위해 하나 만드세요!',
    capsuleSuccess: '타임캡슐 봉인 완료!',
    capsuleOpened: '타임 캡슐 열림',
    capsuleDelete: '캡슐 삭제',
    capsules: '캡슐',
    capsuleDesc: '봉인된 음악적 추억',
    locked: '잠김',
    waitingToBeOpened: '열리기를 기다리는 중',
    sealYourMemories: '추억을\n봉인하세요',
    sealYourMemoriesDesc: '미래의 지정된 날짜까지 플레이리스트와 메시지를 잠급니다.',
    noCapsules: '타임캡슐이 없습니다',
    noCapsulesDesc: '첫 번째 타임캡슐을 만드세요!',
    unlocked: '잠금 해제됨',
    edit: '편집',

    // Sound Map
    soundMap: '사운드 맵',
    soundMapSubtitle: '세계 음악 탐색',
    soundMapInstruction: '지도에서 국가를 선택하여 트렌드 곡을 확인하세요!',
    soundMapTrendingIn: '트렌드 - ',
    soundMapNoData: '데이터를 찾을 수 없습니다.',
    soundMapSelectCountry: '지도에서 국가를 선택하여 트렌드 곡을 확인하세요.',
    soundMapLoading: '로드 중...',

    // Search & Audio Preferences
    searchStorefront: '검색 스토어 지역',
    searchStorefrontDesc: '관련성 높은 검색 결과를 위해 Apple Music/iTunes 카탈로그 지역을 선택하세요',
    storefrontAuto: '자동 (언어/위치 기준)',
    storefrontId: '🇮🇩 인도네시아 (ID)',
    storefrontUs: '🌐 글로벌 / 미국 (US)',
    storefrontJp: '🇯🇵 일본 (JP)',
    storefrontKr: '🇰🇷 대한민국 (KR)',

    // Vibe & Made For You Shelf
    madeForYou: '당신을 위한 추천',
    madeForYouDesc: '감상 기록과 좋아하는 아티스트를 기반으로 한 맞춤 플레이리스트',
    vibeMoodChill: '차분함',
    vibeMoodHappy: '경쾌함',
    vibeMoodEnergetic: '활기참',
    vibeMoodSad: '감성・우울',
    vibeTaglineChill: '편안한 로파이, 힐링 멜로디와 포근한 분위기',
    vibeTaglineHappy: '기분 좋은 노래와 경쾌하고 밝은 리듬',
    vibeTaglineEnergetic: '넘치는 아드레날린, 운동용 에너지와 빠른 비트',
    vibeTaglineSad: '깊은 멜랑콜리, 느리고 감성적인 발라드와 소울',
    mixMoodSelected: '오늘의 무드 믹스',
    vibeChillMixDesc: '편안한 로파이와 기분을 달래주는 부드러운 멜로디.',
    vibeHappyMixDesc: '기분을 북돋아주는 밝고 긍정적인 노래.',
    vibeEnergeticMixDesc: '빠른 템포, 아드레날린을 자극하는 에너지 넘치는 비트.',
    vibeSadMixDesc: '마음을 울리는 감성적인 발라드와 멜랑콜리 음악.',
    discoverWeekly: '디스커버 위클리',
    discoverWeeklyDesc: '취향에 맞추어 매주 새롭게 추천되는 음악 믹스.',
    dailyMixTitle: '데일리 믹스',
    dailyMixDesc: '자주 듣는 곡과 감상 기록 기반의 특별 추천 믹스.',
    releaseRadar: '릴리즈 레이더',
    releaseRadarDesc: '자주 듣는 아티스트들의 따끈따끈한 최신 발매곡.',
    weeklyUpdateBadge: '매주 업데이트',
    dailyUpdateBadge: '일간 믹스',
    newReleaseBadge: '신규 릴리즈',
    readyToPlay: '재생 준비 완료',
    andOthers: '외 다수',
    mixSongsCount: '{0}곡 이용 가능',
    tracklistPreview: '곡 미리보기',
    playAllSongs: '재생 ({0}곡)',
    remixVibe: '다시 섞기',
    remixVibeTooltip: '이 무드의 곡 다시 추천받기',
    openMix: '열기',
    openMixTooltip: '전체 목록 보기',
    loadingMixRecommendation: '추천 곡을 준비하는 중...',
    emptyMixPrompt: '아직 로드된 곡이 없습니다. "재생"을 눌러 시작하세요.',

    // Daily Featured Highlights
    dailyMixShelfTitle: '오늘의 추천 믹스',
    dailyMixShelfDesc: '좋아하는 곡, 감상 기록, 맞춤 추천이 조화롭게 어우러진 믹스',
    tagJumpBackIn: '다시 듣기',
    tagTopPick: '오늘의 픽',
    tagFavorite: '좋아요한 곡',
    tagSuggested: '추천곡',
    tagRecentlyPlayed: '최근 재생',
    tagTrending: '인기 급상승',
    nowPlayingStatus: '현재 재생 중',
    playSongBtn: '곡 재생',

    // Playlist Actions & Modals
    chooseFile: '파일 선택',
    noFileChosen: '선택된 파일 없음',
    fileChosen: '선택된 파일',
    changeFile: '파일 변경',
    importPlaylistHint: 'YouTube Music 재생목록 링크(music.youtube.com) 또는 공유 코드를 입력하세요 (예: DP-XXXXXX)',
    downloadAll: '모두 다운로드',
    collabButton: '공동 작업 ({0})',
    share: '공유',
    temporaryMix: '맞춤 믹스',
    saveToPlaylist: '재생목록에 저장',
    remixing: '믹스 중...',
    allSongsDownloaded: '모든 곡이 이미 다운로드되었습니다',
    startDownloadingSongs: '{0}곡 다운로드를 시작합니다...',
    playlistSavedToLibrary: '재생목록이 라이브러리에 저장되었습니다!',
    collabModalTitle: '공동 작업 재생목록',
    collabModalDesc: '{0}의 공동 작업자를 관리합니다. 공동 작업자는 곡을 추가, 삭제 및 순서를 변경할 수 있습니다.',
    currentCollabsLabel: '현재 공동 작업자 ({0})',
    noCollabsYet: '아직 공동 작업자가 없습니다.',
    removeCollab: '삭제',
    inviteFriendsLabel: '온라인 친구 초대',
    close: '닫기',
    collaboratorRemoved: '공동 작업자가 삭제되었습니다',
    inviteSent: '공동 작업 초대가 전송되었습니다!',
    sendInvite: '초대',
    sharePlaylistTitle: '플레이리스트 공유',
    sharePlaylistDesc: '이 코드를 친구와 공유하세요. 코드는 7일 동안 유효합니다.',
    sharePlaylistHint: '친구는 "플레이리스트 가져오기" 버튼에 이 코드를 붙여넣기만 하면 됩니다',
    copyCode: '코드 복사',
    codeCopied: '코드가 클립보드에 복사되었습니다!',
    shareCodeError: '공유 코드 생성에 실패했습니다',
    syncProfile: '프로필 동기화',
    profileUpdated: 'Discord 프로필이 성공적으로 업데이트되었습니다!',

    // Custom Status
    customStatusTitle: '맞춤 상태',
    customStatusDesc: '간단한 상태 메모를 설정하세요. 친구가 프로필에 마우스를 올리면 이 상태가 표시됩니다.',
    customStatusPlaceholder: '지금 무슨 생각하세요?...',
    customStatusDuration: '상태 유지 시간',
    customStatus1h: '1시간',
    customStatus5h: '5시간',
    customStatus12h: '12시간',
    customStatus24h: '24시간',
    customStatusClear: '상태 지우기',
    customStatusSet: '맞춤 상태 설정',
    customStatusEdit: '맞춤 상태 변경',
    customStatusTooltip: '클릭하여 상태 변경',

    // Upgraded Features
    audioVisualizerLabel: '오디오 비주얼라이저',
    audioVisualizerDesc: '플레이어 바와 전체 화면에서 실시간 오디오 주파수 스펙트럼 표시',
    eqReset: '초기화',
    eqPresetPlaceholder: '프리셋 이름...',
    eqSave: '저장',
    eqSavedToast: 'EQ 프리셋 "{name}" 저장됨',
    podcastResumedToast: '{time}부터 팟캐스트 이어 듣기',
    podcastSkipBack: '15초 뒤로',
    podcastSkipForward: '30초 앞으로',
    podcastSpeedLabel: '팟캐스트 재생 속도',
    resetOffsetTooltip: '클릭하여 오프셋 초기화',
    soundMapPlayTopMix: '인기 믹스 재생',
    soundMapQuickJump: '국가 빠른 검색...',

    // Command Palette & Party Chat
    cmdPlaceholder: '명령어, 플레이리스트 또는 곡 제목 입력...',
    cmdNoResults: '일치하는 항목이 없습니다.',
    cmdCatSearch: '검색',
    cmdCatSongs: '보관함',
    cmdCatActions: '빠른 작업',
    cmdSearchOnline: '검색 및 재생',
    cmdSearchOnlineDesc: 'DonPollo Music 전체에서 검색',
    partyChatTitle: '파티 채팅',
    partyChatEmpty: '인사하거나 반응을 보내보세요.',
    partyChatPlaceholder: '메시지 입력',
    partyHistoryTab: '재생 기록',
    partyHistoryEmpty: '이 세션에서 재생된 곡이 아직 없습니다.',
    partyVoteSkip: '건너뛰기 투표',
    partySkippedByVote: '과반수 투표로 곡을 건너뛰었습니다.',
    partySynced: '동기화됨',
    partySyncing: '동기화 중...',
    filterTracksPlaceholder: '제목 또는 아티스트 필터',
    clearFilter: '필터 지우기',
    filterNoMatches: '일치하는 곡이 없습니다.',
    alreadyInPlaylistTitle: '플레이리스트에 이미 있음',
    alreadyInPlaylistConfirm: '"{song}"은(는) 이미 "{playlist}"에 있습니다. 그래도 추가하시겠습니까?',
    addAnyway: '그래도 추가',
    lastPlayedLabel: '최근 재생',
    libraryArtistsPill: '아티스트',
    saveAlbumToLibrary: '앨범 저장',
    savedAlbumInLibrary: '저장됨',
    albumSavedToast: '"{album}" 앨범을 라이브러리에 저장했습니다.',
    albumRemovedToast: '"{album}" 앨범을 라이브러리에서 삭제했습니다.',
    noSavedAlbumsHint: '저장된 앨범이 없습니다. 아티스트 앨범에서 저장할 수 있습니다.',
    noFollowedArtistsHint: '팔로우한 아티스트가 없습니다. 아티스트 페이지에서 팔로우할 수 있습니다.',
    importAction: '가져오기',
    importYtMusicOnlyError: 'YouTube Music 재생목록 링크(music.youtube.com/playlist?list=...) 또는 DP-XXXXXX 코드를 사용해 주세요.',
    removeCollabConfirmTitle: '공동 작업자 제거',
    removeCollabConfirmDesc: '"{playlist}"에서 "{name}"님을 제거하시겠습니까?',
    shortcutsSubtitle: '아래 단축키로 빠르게 제어할 수 있습니다',
    shortcutsPlaybackSection: '재생 및 오디오',
    shortcutsPlayerSection: '플레이어, 가사 및 탐색',
    shortcutNextTrack: '다음 곡',
    shortcutPrevTrack: '이전 곡',
    shortcutSeekForward: '5초 앞으로',
    shortcutSeekBack: '5초 뒤로',
    shortcutToggleShuffle: '셔플 전환',
    shortcutToggleRepeat: '반복 전환',
    shortcutVolUp: '볼륨 높이기 (+5%)',
    shortcutVolDown: '볼륨 낮추기 (-5%)',
    shortcutMute: '음소거 전환',
    shortcutLikeSong: '현재 곡 좋아요',
    shortcutFullscreen: '전체 화면 플레이어',
    shortcutToggleQueue: '재생목록 열기 / 닫기',
    shortcutToggleLyrics: '가사 열기 / 닫기',
    shortcutRomanize: '로마자 표기 (A/文)',
    shortcutFloatingLyrics: '플로팅 가사 오버레이',
    shortcutLockLyrics: '플로팅 가사 잠금',
    shortcutGoHome: '홈으로 이동',
    shortcutHistoryNav: '이전 / 다음 페이지',
    shortcutCommandPalette: '명령 팔레트',
    shortcutFocusSearch: '검색 포커스',
    shortcutCheatSheet: '단축키 모음',
    shortcutCloseModal: '전체 화면 / 모달 닫기',
    goToArtist: '아티스트로 이동',
    whatsNewTitle: 'v{version} 새로운 기능',
    whatsNewSubtitle: '이번 업데이트의 주요 기능과 개선 사항입니다.',
    whatsNewFeaturesTitle: '새 기능 및 개선',
    whatsNewFixesTitle: '수정 및 다듬기',
    whatsNewStartTour: '기능 팁 보기',
    whatsNewGotIt: '확인',
    featureTipSkip: '건너뛰기',
    featureTipPrev: '이전',
    featureTipNext: '다음',
    sortTracksLabel: '정렬',
    sortDefault: '기본 순서',
    sortTitleAsc: '제목 (A-Z)',
    sortTitleDesc: '제목 (Z-A)',
    sortArtistAsc: '아티스트 (A-Z)',
    sortDurationAsc: '재생 시간 (짧은 순)',
    sortDurationDesc: '재생 시간 (긴 순)',
    sortOfflineFirst: '오프라인 저장 우선',
    duplicatesFoundCount: '중복 {count}곡',
    duplicateReviewTitle: '중복 곡 검토',
    duplicateReviewDesc: '삭제할 중복 항목을 선택하세요 ({count}개 발견).',
    duplicateKeep: '유지',
    duplicateExact: '동일 ID',
    duplicateSimilar: '유사 제목',
    removeSelectedDuplicates: '선택 항목 삭제 ({count})',
    duplicatesRemovedToast: '중복 곡 {count}개를 삭제했습니다.',
    qaReview: '관리자 모드',
    qaReviewTitle: '커뮤니티 가사 QA 리뷰',
    qaReviewSubtitle: '승인 전에 단어별 싱크를 확인하세요',
    qaQueueEmpty: 'QA 대기열이 비어 있습니다',
    qaQueueEmptyDesc: '승인 대기 중인 가사 기여가 없습니다.',
    qaApprovePublish: '승인 및 게시',
    qaReject: '거절',
    qaRejectReason: '거절 사유:',
    qaRejectPlaceholder: '예: 후렴구 타이밍이 0.5초 늦음 (선택)',
    qaConfirmReject: '거절 확인',
    verifiedLyrics: '인증된 가사',
    wordSyncedBy: '단어 싱크 가사:',
    adminSessionExpired: '로그인 세션이 만료되었습니다 — 로그아웃 후 Discord로 다시 로그인해 주세요',
    adminAccessDenied: '접근이 거부되었습니다: 이 계정은 관리자가 아닙니다',
    adminOverviewLoadFailed: '관리자 개요 데이터를 불러오지 못했습니다 ({status})',
    adminUserDetailLoadFailed: '사용자 세부 정보를 가져오지 못했습니다',
    wleCloseQaPreviewTooltip: '이 곡의 가사를 게시하기 전에 QA 미리보기를 닫으세요',
    activityTab: '활동',
    activityTitle: '플레이리스트 활동',
    activityEmpty: '아직 기록된 활동이 없습니다.',
    activityAddedSong: '추가:',
    activityRemovedSong: '삭제:',
    activityJoinedCollab: '님이 공동 편집자로 참여했습니다',
    activityRestore: '복원',
    activityRestoredToast: '곡이 플레이리스트에 복원되었습니다!',
    activityJustNow: '방금 전',
    dynamicIslandLabel: 'DonPollo Island (Dynamic Island)',
    dynamicIslandDesc: '빠른 제어, 대기열, 플레이리스트 및 빠른 검색을 위한 상단 플로팅 캡슐 (Ctrl+Shift+Space).',
    dynamicIslandModeLabel: '아일랜드 동작',
    dynamicIslandModeDesc: '항상 표시할지, 유휴 상태일 때 화면 상단으로 자동 숨길지 선택하세요.',
    dynamicIslandModeAlways: '항상 표시',
    dynamicIslandModeAutoHide: '상단으로 자동 숨김 (Auto-Hide)',
    dynamicIslandModeHidePaused: '일시정지 / 대기 시 숨김',
    dynamicIslandTourBtn: '투어 보기',
    diNowPlaying: '재생 중',
    diNoSongPlaying: '재생 중인 곡 없음',
    diOpenSearchToPlay: '검색을 열어 재생',
    diPartyGuest: '파티 게스트',
    diBy: '-',
    diSearch: '검색',
    diAddToQueue: '대기열에 추가',
    diTypeSongOrArtist: '곡 또는 아티스트 입력...',
    diFindSongToQueue: '대기열에 넣을 곡 검색...',
    diPartyGuestPlaceholder: '리스닝 파티 (게스트 모드)',
    diArtists: '아티스트',
    diSongs: '곡',
    diArtistBadge: '아티스트',
    diSeeAllSongs: '모든 곡 보기',
    diSearching: '검색 중...',
    diNoMatches: '결과 없음',
    diLoadingTracks: '곡 불러오는 중...',
    diNoSongsFound: '곡을 찾을 수 없음',
    diNoMatchingTracks: '일치하는 곡 없음',
    diPopular: '인기',
    diLatest: '최신',
    diSearchInArtist: '내 검색:',
    diOpenArtistInApp: '앱에서 아티스트 열기',
    diQueue: '대기열',
    diQueueEmpty: '대기열이 비어 있습니다',
    diTrackSingular: '곡',
    diTrackPlural: '곡',
    diClear: '비우기',
    diConfirm: '확인?',
    diAuto: '자동',
    diDragToReorder: '드래그하여 순서 변경',
    diAddSongToQueue: '대기열에 곡 추가',
    diRemoveFromQueue: '대기열에서 삭제',
    diPlaylists: '플레이리스트',
    diNoPlaylistsYet: '플레이리스트가 없습니다',
    diFilterTracks: '플레이리스트 내 검색...',
    diPlaylistEmpty: '플레이리스트가 비어 있습니다',
    diOpenInApp: '앱에서 열기',
    diShufflePlay: '셔플 재생',
    diPlayAll: '모두 재생',
    diFilterSongs: '곡 필터',
    diMoveToPlayNext: '다음 곡으로 이동',
    diPlayNext: '다음 곡 재생',
    diRepeatOneMore: '1회 더 반복',
    diGoToArtist: '아티스트 보기',
    diLike: '좋아요',
    diUnlike: '좋아요 취소',
    diMoreOptions: '더 보기',
    diBack: '뒤로',
    diForward: '앞으로',
    diClose: '닫기',
    diClearSearch: '검색 지우기',
    diMute: '음소거',
    diShuffle: '셔플',
    diLoop: '반복',
    diOpenApp: 'Don Pollo Music 열기',
    diQuickSearch: '빠른 검색 (Ctrl+Shift+Space)',
    diPartyJustAdded: '{name}님이 추가했어요',
    diPartyBulkAddedTitle: '{name}님이 {count}곡을 추가했어요',
    diPartyBulkAddedSub: '파티 대기열에 추가되었어요',
    diPartyRemovedTitle: '{name}님이 삭제했어요',
    diPartyClearedTitle: '{name}님이 대기열을 비웠어요',
    diPartyClearedSub: '파티 대기열이 업데이트되었어요',
    diPartyGuestJoinedTitle: '{name}님 참여',
    diPartyGuestJoinedSub: '함께 듣기에 참여했어요',
    diPartyGuestLeftTitle: '{name}님 퇴장',
    diPartyGuestLeftSub: '함께 듣기에서 나갔어요',
    diPartyIncomingReqTitle: '{name}님의 참여 요청',
    diPartyIncomingReqSub: '앱을 열어 수락하세요',
    diPartyJoinedHostTitle: '{name}님과 함께 듣는 중',
    diPartyJoinedHostSub: '함께 듣기에 연결되었어요',
    diPartyReqRejectedSub: '요청이 거절되었어요',
    diPartyKickedTitle: '파티에서 제외되었어요',
    diPartyKickedSub: '호스트가 내보냈어요',
    diPartyYouKickedTitle: '{name}님을 내보냈어요',
    diPartyYouKickedSub: '파티에서 제외했어요',
    diPartyPeerKickedTitle: '{name}님이 강퇴되었어요',
    diPartyPeerKickedSub: '호스트에 의해',
    diPartyHostLeftTitle: '파티가 종료되었어요',
    diPartyHostLeftSub: '호스트가 파티를 나갔어요',
    diTourSkip: '건너뛰기',
    diTourPrev: '이전',
    diTourNext: '다음',
    diTourDone: '완료',
    diTourStep1Title: '재생 제어 & 실시간 툴팁',
    diTourStep1Desc: '진행 바는 m:ss, 볼륨은 %로 표시됩니다. 상단 아이콘으로 좋아요·대기열·플레이리스트·검색·앱 열기가 가능합니다.',
    diTourStep2Title: '스포트라이트 검색 (Ctrl+Shift+Space)',
    diTourStep2Desc: '곡과 아티스트(가로 슬라이드)를 검색하세요. 마우스 4/5로 뒤로/앞으로 이동하며 4초 유휴 시 자동 숨김됩니다.',
    diTourStep3Title: '인터랙티브 대기열 & 요청자 아바타',
    diTourStep3Desc: '그립으로 순서 변경, 인라인 좋아요, 우측 상단 "+", 2번 탭 비우기, Listen Along 요청자 아바타를 지원합니다.',
    diTourStep4Title: '바이닐 플레이리스트 보관함',
    diTourStep4Desc: '마우스 휠로 가로 스크롤하고 커버에 호버하면 레코드판이 나오며, 곡을 눌러 개별 재생할 수 있습니다.',
    diTourStep5Title: '자동 숨김 & 설정에서 켜기/끄기',
    diTourStep5Desc: '기본적으로 상단에 깔끔히 숨겨지며 호버하면 나타납니다. 모드 변경이나 비활성화는 설정에서 언제든 할 수 있습니다.',
  }
};

export function createTranslator(lang: Language) {
  return function t(key: keyof TranslationKeys, params?: Record<string, string>): string {
    let text = translations[lang][key] ?? translations['id'][key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), () => v);
      }
    }
    // Fallback cleanup if {playlist} placeholder was not provided in params
    if (text.includes('{playlist}')) {
      const defaultPlaylistWord: Record<Language, string> = {
        id: 'playlist',
        en: 'playlist',
        ja: 'プレイリスト',
        ko: '플레이리스트'
      };
      text = text.replace(/\{playlist\}/g, defaultPlaylistWord[lang] || 'playlist');
    }
    return text;
  };
}
