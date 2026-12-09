# Desktop distribution (GitHub Releases)

Kryptix Desktop is **fully offline**. It does not check for updates, download
installers, or contact any server after you install it.

New versions are published only on
[GitHub Releases](https://github.com/nima-mehr/Kryptix/releases). Users upgrade
by downloading the installer for their platform and running it. Local vault
data is not deleted by installers.

## Why local data survives

Vault ciphertext is stored by `tauri-plugin-store` in the OS application-data
directory (e.g. `%APPDATA%` / `~/Library/Application Support` / `~/.local/share`),
in a file named `kryptix-vault.json`. Installers replace application binaries
only; they do not touch the app-data directory. Biometric-protected master
password material (when enabled) lives in the OS key store, not in the install
tree.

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

3. The **Desktop release** workflow (`.github/workflows/desktop-release.yml`)
   builds Windows / macOS / Linux installers and attaches them to a GitHub
   Release for that tag.

No signing keys or updater endpoints are required for this flow.
