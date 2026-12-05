> Licensed under the Apache License, Version 2.0;
> you may not use this file except in compliance with the License.

<div align="center">

# DonPollo Music Desktop

**A fast, modern desktop music & podcast streaming app built with Electron, React 19, and TypeScript.**

![Version](https://img.shields.io/badge/version-1.4.3-5865F2?style=flat-square)
![Electron](https://img.shields.io/badge/Electron-42-47848F?style=flat-square&logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-Apache_2.0-2ea44f?style=flat-square)

[Features](#-key-features) • [Themes](#-themes--customization) • [Shortcuts](#%EF%B8%8F-keyboard-shortcuts) • [Development](#%EF%B8%8F-development-setup) • [Building](#-building-for-production) • [Community](#-community--support)

</div>

---

## ✨ Key Features

### 🎧 Audio Engine & Playback
- **Instant Streaming & Smart Ranking**: Searches and prioritizes official audio tracks with background pre-warming for fast queue transitions.
- **Dual-Audio Crossfade & Autoplay**: Smooth track crossfading plus automatic recommendations when your queue ends.
- **Web Audio API Pipeline**:
  - **5-Band Equalizer** (`60Hz`, `230Hz`, `910Hz`, `3.6kHz`, `14kHz`) with built-in presets (*Default*, *Bass Booster*, *Pop*, *Electronic*, *Acoustic*) and custom saved presets.
  - **Audio Normalization** (auto-gain + soft-knee limiter) and **Output Device Selector** (`setSinkId`).
  - **Real-time Audio Visualizer** in the player bar.
- **Offline Vault & Smart Cache**: Supports *Smart Cache*, *Temp Cache*, *Stream Only*, custom cache directories, and permanent offline downloads with automatic offline-mode fallback.
- **Native Desktop Media Controls**: Windows SMTC (`navigator.mediaSession`), global OS media keys, System Tray (*Close to Tray*), Windows Thumbar buttons, and **Mini Player** mode.

### 🎤 Lyrics, Karaoke & Fullscreen Player
- **Real-Time Synced Lyrics**: Auto-scrolling lyrics with click-to-seek and per-song manual offset (`-0.5s` / `+0.5s`).
- **Word-by-Word Karaoke & Community Studio**: Supports Enhanced LRC, NetEase YRC, and community-contributed word-synced lyrics with a built-in Tap & Hold editor and QA review workflow.
- **Auto Romanization**: Built-in Korean (`aromanize`) and Japanese (`kuroshiro` + `kuromoji`) romanization (`A/文`).
- **Floating Lyrics Overlay**: Frameless always-on-top lyrics window with click-through lock mode (`Ctrl+Shift+L` / `Ctrl+Shift+K`) for gaming or multitasking.
- **Fullscreen Player**: Dynamic blurred album cover backdrop, 3D tilt hover art, live synced karaoke lyrics, and quick sync controls.

### 🌍 Discovery & Podcast Mode
- **Made For You & Daily Mix**: Algorithmic playlists (*Discover Weekly*, *Daily Mix*, *Release Radar*, and mood-based *Vibe Mixes* powered by multi-signal genre/BPM classification) alongside personalized quick-picks.
- **Regional Charts & Artist Pages**: International, Indonesia, Japan, Korea, Latin, and Local trending hits, plus dedicated artist and album views.
- **Interactive Sound Map**: Explore a clickable world map (`react-simple-maps` + `d3-geo`) to discover and play trending songs from any country.
- **Podcast Mode**: Regional podcast charts, variable playback speed (`0.75x`–`2x`), `-15s` / `+30s` skip controls, and automatic episode resume.

### 👥 Discord, Social & Listen Along
- **Discord OAuth & Profiles**: Sign in with Discord to sync playlists, liked songs, custom profile banners, and live avatars — or browse right away in **Guest Mode**.
- **Pause-Aware Discord Rich Presence (RPC)**: Displays current track, artist, live elapsed/remaining timestamps, paused state, and party listening status.
- **Listen Along (Listening Party)**: Host or join synchronized listening sessions with drift correction, join/queue requests, **Live Party Chat**, and floating emoji reactions.
- **Collaborative Playlists & Sharing**: Invite friends to collaborate on playlists or share playlists via timed share codes (`DP-XXXXXX`).
- **Wrapped Story & Stats**: Interactive Wrapped recap with shareable card export, listener percentile stats, custom badges, and a QA Admin dashboard.

### ⚡ Performance & Localization
- **Opt-In Performance & RAM Saver Modes**: Switch between **Normal**, **Balanced**, **Ultra**, and **Custom** presets (compact thumbnails, auto-unload Kuromoji dictionary, pause when hidden, reduced GPU effects, disable animations/visualizer, lazy podcast loading, auto-trim memory, and Chromium memory flags).
- **Command Palette (`Ctrl+K`)**: Quickly search tracks, jump to pages/playlists, trigger playback actions, or switch themes from the keyboard.
- **4 Languages**: Localized in **English**, **Bahasa Indonesia**, **日本語 (Japanese)**, and **한국어 (Korean)**.
- **Silent Auto-Updates**: Automatic background updates via GitHub Releases (`electron-updater`).

---

## 🎨 Themes & Customization

Switch themes anytime in **Settings → Display Theme** or via the Command Palette (`Ctrl+K`):

| Theme | Style |
|---|---|
| **Default** | Classic Spotify-style dark island layout with floating frosted player bar |
| **Minimalist** | Ultra-clean monochrome view with collapsible floating Xbox-style Queue/Lyrics & Friend widgets |
| **Vibrant** | Neon cyan glassmorphism dashboard with top player bar and bento layout |
| **XMAS** | Seasonal Winter & Christmas edition built on the Default layout with snowfall canvas, twinkling fairy lights, holiday ornaments, candy-cane progress bar, and Fullscreen XMAS mode |

Also supports customizable **Font Family** (*Inter*, *Roboto*, *Outfit*, *Monospace*) and **Shape Style** (*Rounded*, *Sharp*, *Pill*).

---

## ⌨️ Keyboard Shortcuts

| Action | Shortcut | Action | Shortcut |
|---|---|---|---|
| Play / Pause | `Space` | Command Palette | `Ctrl + K` |
| Next / Previous Track | `Ctrl + →` / `Ctrl + ←` | Focus Search | `/` |
| Seek ±5s | `→` / `←` | Fullscreen Player | `F` |
| Volume ±5% | `↑` / `↓` | Toggle Queue / Lyrics | `Q` / `Y` |
| Mute / Like | `M` / `L` | Toggle Romanization | `A` |
| Shuffle / Repeat | `S` / `R` | Floating Lyrics Overlay | `Ctrl + Shift + L` |
| Go Home / Back / Forward | `H` / `Alt + ←` / `Alt + →` | Lock Floating Lyrics | `Ctrl + Shift + K` |
| Shortcut Cheat Sheet | `?` | Close Modal / Fullscreen | `Esc` |

---

## 🗂️ Project Structure

```text
donpollo-music-desktop/
├── src/
│   ├── App.tsx                  # Core app shell, audio engine, queue & social sync
│   ├── index.css                # Base styles, layout & animations
│   ├── themes.css               # Minimalist, Vibrant & XMAS themes
│   ├── translations.ts          # Localization (id, en, ja, ko)
│   ├── pages/                   # Home, Library, Playlist, Downloads, Artist, Profile, Settings, QA Review
│   ├── components/              # BottomPlayerBar, RightSidebar, FullscreenPlayer, SoundMap,
│   │                            # CommandPalette, LyricsOverlay, PartyChatOverlay, WrappedStoryModal,
│   │                            # WordLyricsEditorModal, FriendActivityPanel, XmasDecorations, etc.
│   ├── hooks/                   # useMediaSession (Windows SMTC)
│   ├── config/                  # Feature flags
│   └── utils/                   # Audio ranking, vibe/mood engine, karaoke parser, performance config, etc.
├── electron/
│   ├── main.ts                  # Main process, windowing, tray, RPC, MySQL, cache, romanization, IPC
│   ├── preload.ts               # Safe contextBridge API (`window.electronAPI`)
│   └── updater.ts               # Silent GitHub Releases auto-updater
├── api.py                       # External Python aiohttp + yt-dlp streaming & search backend
├── public/ & static/            # Icons, OAuth callback & static assets
└── FEATURES.md                  # Detailed technical & architecture reference
```

---

## 🚀 Tech Stack

- **Desktop & UI**: [Electron 42](https://www.electronjs.org/), [React 19](https://react.dev/), [TypeScript 6](https://www.typescriptlang.org/), [Lucide React](https://lucide.dev/)
- **Build Pipeline**: [Vite 8](https://vite.dev/), [tsup](https://tsup.egoist.dev/), [electron-builder](https://www.electron.build/)
- **Audio & Lyrics**: Web Audio API, `@stef-0012/synclyrics`, `aromanize`, `kuroshiro`, `kuroshiro-analyzer-kuromoji`
- **Maps & Visuals**: `react-simple-maps`, `d3-geo`, `country-list`, `fast-average-color`
- **Backend & Social**: `discord-rpc`, `mysql2`, `electron-updater`, Python `aiohttp` + `yt-dlp` (`api.py`)

---

## 🛠️ Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended) & `npm`
- Optional: Python 3.10+ with `yt-dlp` if running `api.py` locally

### 1. Clone & Install
```bash
git clone https://github.com/mukliesthethird-lab/donpollo-music-desktop.git
cd donpollo-music-desktop
npm install
```

### 2. Configure Environment (Optional)
Create a `.env` file in the project root if connecting your own Discord app or custom API endpoint:
```env
VITE_DISCORD_CLIENT_ID=your_discord_client_id
DONPOLLO_API_URL=http://localhost:7097
```

### 3. Run in Development Mode
```bash
npm run dev
```
This starts the Vite dev server (`localhost:5173`) and compiles + launches the Electron desktop app automatically.

---

## 📦 Building for Production

Typecheck and compile both the renderer (`dist/`) and Electron main/preload bundles (`dist-electron/`):
```bash
npm run build
```

Package a distributable installer (Windows `.exe` NSIS / macOS `.dmg` & `.zip`):
```bash
npm run dist
```
Compiled installers are output to the `release/` directory.

---

## 📋 Key Dependencies

| Package | Version | Purpose |
|---|---|---|
| `electron` | `^42.3.1` | Cross-platform desktop runtime |
| `react` / `react-dom` | `^19.2.7` | UI framework |
| `react-router-dom` | `^7.16.0` | Client-side routing |
| `lucide-react` | `^1.17.0` | Icon library |
| `@stef-0012/synclyrics` | `^2.5.10` | Synchronized lyrics fetching |
| `aromanize` | `^0.1.5` | Korean text romanization |
| `kuroshiro` & `kuroshiro-analyzer-kuromoji` | `^1.2.0` / `^1.1.0` | Japanese Kanji → Hiragana / Romaji conversion |
| `discord-rpc` | `^4.0.1` | Discord Rich Presence integration |
| `electron-updater` | `^6.8.3` | Silent auto-updates via GitHub Releases |
| `fast-average-color` | `^9.5.2` | Dominant album cover color extraction |
| `react-simple-maps` / `d3-geo` / `country-list` | `^3.0.0` / `^3.1.1` / `^2.4.1` | Interactive global Sound Map |
| `mysql2` | `^3.22.4` | MySQL sync for playlists, profiles, parties & lyrics QA |
| `dotenv` | `^17.4.2` | Environment variable loading |

---

## 🤝 Contributing

Contributions, bug reports, and feature requests are welcome! Check out the [Issues page](https://github.com/mukliesthethird-lab/donpollo-music-desktop/issues) or read [FEATURES.md](./FEATURES.md) for a deep dive into the internal architecture.

## 💬 Community & Support

Need help, want to suggest a feature, or just want to hang out with other music lovers?
**Join our official Discord Server: [https://discord.gg/usn49FDhMr](https://discord.gg/usn49FDhMr)**

---

*Built with ❤️ by the DonPollo Team.*
