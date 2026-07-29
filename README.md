# MythKeeper

A React Native app built with Expo (managed workflow), TypeScript, and Expo Router, targeting iOS and Android via EAS Build.

---

## Machine setup (3 steps)

### 1. Clone the repository

```bash
git clone https://github.com/edcsalter/mythkeeper.git
cd mythkeeper
```

### 2. Install JavaScript dependencies

```bash
npm install
```

### 3. Bootstrap your Windows development environment

```powershell
.\setup.ps1
```

This script installs Node.js LTS, Git, and Android Studio via `winget` (if missing), sets up the Android SDK with an API 34 system image, and creates a Pixel-class AVD named **"dev"**. It is idempotent — safe to re-run.

> **Manual steps** printed at the end of `setup.ps1`:
> - Set `ANDROID_HOME` and add `platform-tools` to `PATH`
> - Enable **Windows Hypervisor Platform** (Settings → Apps → Optional features)
> - Install Maestro inside WSL2: `curl -Ls 'https://get.maestro.mobile.dev' | bash`
> - Authenticate with EAS: `npx eas login`

---

## Starting the app

### Launch the Android emulator

```bash
# Start the "dev" AVD created by setup.ps1
%ANDROID_HOME%\emulator\emulator -avd dev
```

### Start the Expo development server

```bash
npx expo start
```

Press **`a`** in the terminal to open the app on the Android emulator, or scan the QR code with the **Expo Go** app on a physical device.

---

## EAS Build profiles

| Profile | Purpose |
|---|---|
| `development` | Development client build for internal testing |
| `preview` | Ad-hoc / internal distribution build |
| `production` | App Store / Play Store submission |

```bash
eas build --profile development --platform android
```

---

## Project conventions

See [CLAUDE.md](./CLAUDE.md) for the full list of conventions that must be followed when adding code (styling tokens, routing, lists, safe-area handling, Maestro flows).