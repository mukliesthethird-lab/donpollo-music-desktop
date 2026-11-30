export type RamModePreset = 'normal' | 'balanced' | 'ultra' | 'custom';

export interface PerformanceConfig {
  ramMode: RamModePreset;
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

export const DEFAULT_PERFORMANCE_CONFIG: PerformanceConfig = {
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

export const RAM_MODE_PRESETS: Record<'normal' | 'balanced' | 'ultra', PerformanceConfig> = {
  normal: {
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
  },
  balanced: {
    ramMode: 'balanced',
    compactThumbnails: true,
    autoUnloadKuromoji: true,
    pauseWhenHidden: true,
    reducedGpuEffects: false,
    autoTrimMemory: true,
    chromiumMemoryFlags: true,
    disableHardwareAcceleration: false,
    disableAutoRomanization: false,
    disableAnimations: false,
    disableVisualizer: false,
    lazyLoadPodcasts: true,
    disablePrefetch: false,
    disableSocialSync: false,
  },
  ultra: {
    ramMode: 'ultra',
    compactThumbnails: true,
    autoUnloadKuromoji: true,
    pauseWhenHidden: true,
    reducedGpuEffects: true,
    autoTrimMemory: true,
    chromiumMemoryFlags: true,
    disableHardwareAcceleration: false,
    disableAutoRomanization: true,
    disableAnimations: true,
    disableVisualizer: true,
    lazyLoadPodcasts: true,
    disablePrefetch: true,
    disableSocialSync: false,
  },
};

export function normalizePerformanceConfig(raw?: Partial<PerformanceConfig> | null): PerformanceConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PERFORMANCE_CONFIG };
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

const PERFORMANCE_BOOL_KEYS: Array<keyof Omit<PerformanceConfig, 'ramMode'>> = [
  'compactThumbnails',
  'autoUnloadKuromoji',
  'pauseWhenHidden',
  'reducedGpuEffects',
  'autoTrimMemory',
  'chromiumMemoryFlags',
  'disableHardwareAcceleration',
  'disableAutoRomanization',
  'disableAnimations',
  'disableVisualizer',
  'lazyLoadPodcasts',
  'disablePrefetch',
  'disableSocialSync',
];

export function detectRamPreset(cfg: PerformanceConfig): RamModePreset {
  for (const presetName of ['normal', 'balanced', 'ultra'] as const) {
    const preset = RAM_MODE_PRESETS[presetName];
    if (PERFORMANCE_BOOL_KEYS.every((k) => cfg[k] === preset[k])) return presetName;
  }
  return 'custom';
}

export function isSamePerformanceConfig(a: PerformanceConfig, b: PerformanceConfig): boolean {
  return PERFORMANCE_BOOL_KEYS.every((k) => a[k] === b[k]);
}
