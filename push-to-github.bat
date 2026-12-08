@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo        AQMedTech Innovations - Push to GitHub
echo ========================================================
echo.

REM Always use clean user-folder Portable MinGit (completely bypasses locked C:\Program Files\Git)
set "GIT_EXE=%LOCALAPPDATA%\AQMedTech-MinGit\cmd\git.exe"

if not exist "%GIT_EXE%" (
    echo [*] Downloading clean Portable MinGit into your user folder...
    echo [*] This only happens once and avoids the locked Program Files folder.
    if not exist "%LOCALAPPDATA%\AQMedTech-MinGit" mkdir "%LOCALAPPDATA%\AQMedTech-MinGit"
    curl -L --progress-bar "https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/MinGit-2.47.1-64-bit.zip" -o "%TEMP%\mingit.zip"
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Download failed. Please check your internet connection and try again.
        pause
        exit /b 1
    )
    echo [*] Extracting Portable MinGit...
    tar -xf "%TEMP%\mingit.zip" -C "%LOCALAPPDATA%\AQMedTech-MinGit"
    del /q "%TEMP%\mingit.zip" >nul 2>nul
    if not exist "%GIT_EXE%" (
        echo [ERROR] Could not extract Portable Git.
        pause
        exit /b 1
    )
    echo [OK] Clean Portable Git is ready!
)

set "PATH=%LOCALAPPDATA%\AQMedTech-MinGit\cmd;%LOCALAPPDATA%\AQMedTech-MinGit\mingw64\bin;%PATH%"

REM 1. Vite project (Cloudflare builds dist automatically)
echo.
echo [*] Preparing Vite project files for GitHub and Cloudflare...

REM 2. Git Setup & Configuration
if not exist ".git" (
    echo [*] Initializing Git repository...
    "%GIT_EXE%" init -b main
) else (
    "%GIT_EXE%" branch -M main
)

"%GIT_EXE%" config user.name "AQmedtech"
"%GIT_EXE%" config user.email "abdullahiabdulqaharak@gmail.com"
"%GIT_EXE%" remote set-url origin https://github.com/AQmedtech/aqmedtech-website.git 2>nul || "%GIT_EXE%" remote add origin https://github.com/AQmedtech/aqmedtech-website.git

echo [*] Ensuring official company logo is copied into public\logo.jpg...
if exist "C:\Users\HomePC\.gemini\antigravity\brain\cb508389-ab09-4fc8-9aa4-a573b846b8dc\.user_uploaded\media_1796756411584_18ebce53.jpg" (
    copy /Y "C:\Users\HomePC\.gemini\antigravity\brain\cb508389-ab09-4fc8-9aa4-a573b846b8dc\.user_uploaded\media_1796756411584_18ebce53.jpg" "public\logo.jpg" >nul
)

echo [*] Generating square PNG PWA icons (180x180 iOS, 192x192 & 512x512 Android)...
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\generate-pwa-icons.ps1"

echo [*] Staging all files...
"%GIT_EXE%" add .

echo [*] Committing changes...
"%GIT_EXE%" commit -m "fix: generate square PNG PWA icons (180, 192, 512) for Android and iOS install"

echo.
echo [*] Pushing to GitHub (aqmedtech-website)...
"%GIT_EXE%" push origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================================
    echo  [SUCCESS] Pushed to GitHub successfully!
    echo  Cloudflare will update your live site in ~1 minute:
    echo  https://aqmedtech.com/
    echo ========================================================
) else (
    echo.
    echo [!] Retrying push with upstream tracking...
    "%GIT_EXE%" push -u origin main
)

echo.
pause
