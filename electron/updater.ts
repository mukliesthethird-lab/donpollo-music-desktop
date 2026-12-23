import { app, BrowserWindow, ipcMain } from "electron";
import { autoUpdater } from "electron-updater";

let mainWindowGetter: (() => BrowserWindow | null) | null = null;

/**
 * Inject main window reference
 */
export function setMainWindowGetter(getter: () => BrowserWindow | null) {
  mainWindowGetter = getter;
}

/**
 * Get main window safely
 */
function getMainWindow() {
  return mainWindowGetter?.() ?? null;
}

/**
 * INIT UPDATER
 */
export function setupUpdater() {
  // ================================
  // CONFIG (WAJIB STABIL)
  // ================================
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;

  // 🔥 IMPORTANT: force GitHub feed (avoid silent mismatch)
  autoUpdater.setFeedURL({
    provider: "github",
    owner: "mukliesthethird-lab",
    repo: "donpollo-music-desktop",
  });

  // ================================
  // LOGGING (DEBUG WAJIB)
  // ================================
  autoUpdater.logger = console as any;
  (autoUpdater as any).logLevel = "info";

  console.log("🚀 Updater initialized");

  // ================================
  // EVENTS
  // ================================
  autoUpdater.on("checking-for-update", () => {
    console.log("🔍 Checking for update...");
  });

  autoUpdater.on("update-available", (info) => {
    console.log("⬇️ Update available:", info.version);

    const win = getMainWindow();
    win?.webContents.send("update-available", info);
  });

  autoUpdater.on("update-not-available", (info) => {
    console.log("✔️ No update available:", info.version);
  });

  autoUpdater.on("download-progress", (progress) => {
    const percent = Math.round(progress.percent);
    console.log(`⬇️ Downloading: ${percent}%`);

    const win = getMainWindow();
    win?.webContents.send("download-progress", progress);
  });

  autoUpdater.on("update-downloaded", (info) => {
    console.log("✅ Update downloaded:", info.version);

    const win = getMainWindow();
    win?.webContents.send("update-downloaded", info);
  });

  autoUpdater.on("error", (err) => {
    console.error("❌ Updater error:", err);

    const win = getMainWindow();
    win?.webContents.send("update-error", err?.message || String(err));
  });

  // ================================
  // IPC (renderer control)
  // ================================
  ipcMain.handle("check-for-updates", async () => {
    console.log("📡 Manual update check triggered");
    if (!app.isPackaged) {
      return false;
    }

    try {
      const result = await autoUpdater.checkForUpdates();
      if (!result) return false;
      const toNums = (v: string) => v.replace(/^v/i, '').split('-')[0].split('.').map(n => parseInt(n, 10) || 0);
      const remote = toNums(result.updateInfo.version);
      const local = toNums(app.getVersion());
      const len = Math.max(remote.length, local.length);
      let isNewVersion = false;
      for (let i = 0; i < len; i++) {
        const r = remote[i] ?? 0;
        const l = local[i] ?? 0;
        if (r > l) { isNewVersion = true; break; }
        if (r < l) break;
      }
      return isNewVersion;
    } catch (err: any) {
      const msg = err?.message || String(err);
      console.error("❌ checkForUpdates failed:", msg);
      if (msg.includes("404") || msg.includes("releases.atom")) {
        throw new Error("No published versions on GitHub");
      }
      throw new Error("Gagal memeriksa pembaruan. Periksa koneksi internet Anda.");
    }
  });

  ipcMain.on("download-update", () => {
    console.log("⬇️ Manual download triggered");
    autoUpdater.downloadUpdate().catch((err) => {
      console.error("❌ downloadUpdate failed:", err);
      const win = getMainWindow();
      if (win && !win.isDestroyed()) {
        win.webContents.send("update-error", err?.message || String(err));
      }
    });
  });

  ipcMain.on("install-update", () => {
    console.log("🚀 Installing update silently...");
    autoUpdater.quitAndInstall(true, true);
  });
}

/**
 * AUTO CHECK (SAFE VERSION)
 */
export function startAutoUpdateCheck(isDev: boolean) {
  if (isDev) return;

  setTimeout(() => {
    console.log("⏱ Auto update check started");

    autoUpdater.checkForUpdates().catch((err) => {
      console.error("❌ Auto update check failed:", err);
    });
  }, 3000);
}

/**
 * CLI MODE (--update)
 */
export async function checkUpdateCLI() {
  console.log("🧪 CLI update check...");

  try {
    const result = await autoUpdater.checkForUpdates();
    console.log("📦 CLI result:", result);
  } catch (err: any) {
    console.error("❌ CLI update failed:", err?.message || err);
  }

  app.quit();
}