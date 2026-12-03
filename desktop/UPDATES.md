# Desktop auto-updates (GitHub Releases)

Kryptix Desktop uses **Tauri’s updater plugin** with a static `latest.json`
hosted on **GitHub Releases**. Existing installs check that endpoint, verify a
minisign signature, download the new installer, and apply it **without wiping
local vault data**.

## Why local data survives

Vault ciphertext is stored by `tauri-plugin-store` in the OS application-data
directory (e.g. `%APPDATA%` / `~/Library/Application Support` / `~/.local/share`),
in a file named `kryptix-vault.json`. Installers only replace the application
binaries; they do not touch the app-data directory. Biometric-protected master
password material (when enabled) also lives in the OS key store, not in the
install tree.

## One-time signing setup

Tauri requires signed update artifacts. Generate a key pair **once** on a
trusted machine:

```bash
cd desktop
npx tauri signer generate -w ~/.tauri/kryptix.key
```

1. Copy the **public** key string into `src-tauri/tauri.conf.json` →
   `plugins.updater.pubkey` (replace `REPLACE_WITH_TAURI_UPDATER_PUBLIC_KEY`).
2. Never commit the private key file.
3. In the GitHub repo: **Settings → Secrets and variables → Actions**, add:
   - `TAURI_SIGNING_PRIVATE_KEY` — entire contents of `~/.tauri/kryptix.key`
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — the password you chose (empty if none)

If you lose the private key, users on older builds cannot verify new updates;
you would need a new key and a forced reinstall path.

## Endpoint

Configured in `tauri.conf.json`:

```text
https://github.com/nima-mehr/Kryptix/releases/latest/download/latest.json
```

`latest` always points at the newest GitHub Release. The release workflow
(`/.github/workflows/desktop-release.yml`) builds multi-platform installers and
attaches `latest.json` via `tauri-apps/tauri-action` (`includeUpdaterJson: true`).

## Publishing a new version

1. Bump `version` in:
   - `desktop/package.json`
   - `desktop/src-tauri/tauri.conf.json`
   - `desktop/src-tauri/Cargo.toml` (optional but recommended)
2. Commit and tag:

   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```

3. The **Desktop release** workflow builds Windows / macOS / Linux artifacts,
   signs them, creates a GitHub Release, and uploads `latest.json`.

## In-app behaviour

- After unlock, the app silently checks for updates.
- A banner appears when a newer version is available.
- **Settings → Updates → Check for updates** runs a manual check.
- **Install** downloads, verifies the signature, and installs. Windows uses a
  passive NSIS installer (app exits during install). macOS / Linux install then
  relaunch via `tauri-plugin-process`.

## Manual install (no auto-update)

Users can always download installers from
[Releases](https://github.com/nima-mehr/Kryptix/releases). Manual upgrades also
preserve the app-data vault.
