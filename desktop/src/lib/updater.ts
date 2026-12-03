/**
 * Desktop auto-update helpers.
 *
 * Uses tauri-plugin-updater against GitHub Releases
 * (https://github.com/nima-mehr/Kryptix/releases/latest/download/latest.json).
 *
 * Vault data lives in the OS app-data directory via tauri-plugin-store
 * (`kryptix-vault.json`), not inside the install folder, so updates do not
 * wipe local encrypted secrets.
 */
import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

export type UpdateProgress = {
  event: "Started" | "Progress" | "Finished";
  contentLength?: number;
  chunkLength?: number;
};

export type AvailableUpdate = {
  version: string;
  currentVersion: string;
  date?: string;
  body?: string;
  raw: Update;
};

/** Check GitHub Releases for a newer signed build. Returns null if up to date or offline. */
export async function checkForUpdate(): Promise<AvailableUpdate | null> {
  try {
    const update = await check();
    if (!update) return null;
    return {
      version: update.version,
      currentVersion: update.currentVersion,
      date: update.date,
      body: update.body,
      raw: update,
    };
  } catch (err) {
    // Network errors, missing pubkey, or no latest.json yet — treat as no update.
    console.warn("[kryptix] update check failed:", err);
    throw err;
  }
}

/**
 * Download, verify signature, and install. On Windows the process exits after
 * the installer launches. On macOS/Linux call relaunchAfterUpdate() afterward.
 */
export async function downloadAndInstallUpdate(
  update: AvailableUpdate,
  onProgress?: (p: UpdateProgress) => void
): Promise<void> {
  await update.raw.downloadAndInstall((event) => {
    if (!onProgress) return;
    if (event.event === "Started") {
      onProgress({
        event: "Started",
        contentLength: event.data.contentLength ?? undefined,
      });
    } else if (event.event === "Progress") {
      onProgress({
        event: "Progress",
        chunkLength: event.data.chunkLength,
      });
    } else if (event.event === "Finished") {
      onProgress({ event: "Finished" });
    }
  });
}

/** Relaunch the app after a successful install (macOS / Linux). */
export async function relaunchAfterUpdate(): Promise<void> {
  await relaunch();
}
