export const APP_FONT_MAP: Record<string, string> = {
  Inter: "'Inter', sans-serif",
  Roboto: "'Roboto', sans-serif",
  Outfit: "'Outfit', sans-serif",
  monospace: 'monospace',
};

/** Resolve a saved font key into its CSS font-family stack, defaulting to Inter. */
export function resolveAppFontFamily(fontKey?: string | null): string {
  if (fontKey && APP_FONT_MAP[fontKey]) {
    return APP_FONT_MAP[fontKey];
  }
  return APP_FONT_MAP.Inter;
}

/** Read the persisted app font key from donpollo_settings in localStorage. */
export function readSavedFontKey(): string {
  try {
    const raw = localStorage.getItem('donpollo_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.fontFamily === 'string' && parsed.fontFamily) {
        return parsed.fontFamily;
      }
    }
  } catch {
    // Ignore storage parse failures and fall back to Inter
  }
  return 'Inter';
}
