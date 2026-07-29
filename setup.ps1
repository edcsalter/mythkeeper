# Windows Bootstrap Script — MythKeeper
# Run this once after cloning. Idempotent: safe to re-run.
# Requires: PowerShell 5+ and winget (App Installer from the Microsoft Store).

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Is-Installed([string]$cmd) {
    return $null -ne (Get-Command $cmd -ErrorAction SilentlyContinue)
}

Write-Host "=== MythKeeper Windows Bootstrap ===" -ForegroundColor Cyan

# ── 1. Node LTS ────────────────────────────────────────────────────────────────
if (-not (Is-Installed 'node')) {
    Write-Host "Installing Node.js LTS..." -ForegroundColor Yellow
    winget install --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
} else {
    Write-Host "Node.js already installed: $(node --version)" -ForegroundColor Green
}

# ── 2. Git ─────────────────────────────────────────────────────────────────────
if (-not (Is-Installed 'git')) {
    Write-Host "Installing Git..." -ForegroundColor Yellow
    winget install --id Git.Git --accept-source-agreements --accept-package-agreements
} else {
    Write-Host "Git already installed: $(git --version)" -ForegroundColor Green
}

# ── 3. Android Studio ──────────────────────────────────────────────────────────
$androidStudioExe = "${env:ProgramFiles}\Android\Android Studio\bin\studio64.exe"
if (-not (Test-Path $androidStudioExe)) {
    Write-Host "Installing Android Studio..." -ForegroundColor Yellow
    winget install --id Google.AndroidStudio --accept-source-agreements --accept-package-agreements
} else {
    Write-Host "Android Studio already installed." -ForegroundColor Green
}

# ── 4. Android SDK tools ───────────────────────────────────────────────────────
$androidHome = $env:ANDROID_HOME
if (-not $androidHome) {
    $androidHome = "$env:LOCALAPPDATA\Android\Sdk"
}
$sdkmanager = "$androidHome\cmdline-tools\latest\bin\sdkmanager.bat"

if (Test-Path $sdkmanager) {
    Write-Host "Installing Android SDK platform-tools and API 34 image..." -ForegroundColor Yellow
    & $sdkmanager "platform-tools" "system-images;android-34;google_apis;x86_64"
    # Auto-accept all SDK licenses (sdkmanager requires one 'y' per license prompt)
    (1..30 | ForEach-Object { 'y' }) | & $sdkmanager --licenses
} else {
    Write-Host "WARNING: sdkmanager not found at $sdkmanager" -ForegroundColor Red
    Write-Host "  Open Android Studio > SDK Manager and install:" -ForegroundColor Yellow
    Write-Host "    - Android SDK Platform-Tools" -ForegroundColor Yellow
    Write-Host "    - Android 14 (API 34) system image (Google APIs, x86_64)" -ForegroundColor Yellow
}

# ── 5. AVD — Pixel-class emulator named "dev" ──────────────────────────────────
$avdmanager = "$androidHome\cmdline-tools\latest\bin\avdmanager.bat"
if (Test-Path $avdmanager) {
    $existing = & $avdmanager list avd 2>&1 | Select-String 'Name: dev'
    if (-not $existing) {
        Write-Host "Creating AVD 'dev' (Pixel 6, API 34)..." -ForegroundColor Yellow
        echo 'no' | & $avdmanager create avd `
            --name 'dev' `
            --package 'system-images;android-34;google_apis;x86_64' `
            --device 'pixel_6'
    } else {
        Write-Host "AVD 'dev' already exists." -ForegroundColor Green
    }
} else {
    Write-Host "WARNING: avdmanager not found — skipping AVD creation." -ForegroundColor Red
}

# ── 6. Manual follow-ups ───────────────────────────────────────────────────────
Write-Host ""
Write-Host "=== Manual follow-ups required ===" -ForegroundColor Magenta
Write-Host "1. Set ANDROID_HOME environment variable:" -ForegroundColor Yellow
Write-Host "     [System Environment Variables] > ANDROID_HOME = $androidHome"
Write-Host "   Add to PATH: %ANDROID_HOME%\platform-tools"
Write-Host ""
Write-Host "2. Enable Windows Hypervisor Platform:" -ForegroundColor Yellow
Write-Host "     Settings > Apps > Optional features > More Windows features"
Write-Host "     Check 'Windows Hypervisor Platform', then reboot."
Write-Host ""
Write-Host "3. Install Maestro under WSL2:" -ForegroundColor Yellow
Write-Host "     In a WSL2 terminal: curl -Ls 'https://get.maestro.mobile.dev' | bash"
Write-Host ""
Write-Host "4. Authenticate with EAS:" -ForegroundColor Yellow
Write-Host "     npx eas login"
Write-Host ""
Write-Host "Bootstrap complete." -ForegroundColor Cyan
