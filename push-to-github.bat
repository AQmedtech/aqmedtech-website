@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo        AQMedTech Innovations - Push to GitHub
echo ========================================================
echo.

REM 0. Locate git.exe if not already on PATH
where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    if exist "C:\Program Files\Git\cmd\git.exe" (
        set "PATH=C:\Program Files\Git\cmd;%PATH%"
    ) else if exist "C:\Git\cmd\git.exe" (
        set "PATH=C:\Git\cmd;%PATH%"
    ) else if exist "C:\Program Files (x86)\Git\cmd\git.exe" (
        set "PATH=C:\Program Files (x86)\Git\cmd;%PATH%"
    ) else if exist "%LOCALAPPDATA%\Programs\Git\cmd\git.exe" (
        set "PATH=%LOCALAPPDATA%\Programs\Git\cmd;%PATH%"
    ) else (
        for /d %%D in ("%LOCALAPPDATA%\GitHubDesktop\app-*") do (
            if exist "%%D\resources\app\git\cmd\git.exe" (
                set "PATH=%%D\resources\app\git\cmd;%PATH%"
            )
        )
    )
)

where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Git was not found on this computer!
    echo Please install Git for Windows from: https://git-scm.com/download/win
    echo Or open GitHub Desktop to commit and push your changes.
    echo.
    pause
    exit /b 1
)

REM 1. Vite project (Cloudflare builds dist automatically)
echo [*] Preparing Vite project files for GitHub and Cloudflare...

REM 2. Git Setup & Configuration
if not exist ".git" (
    echo [*] Initializing Git repository...
    git init -b main
) else (
    git branch -M main
)

git config user.name "AQmedtech"
git config user.email "abdullahiabdulqaharak@gmail.com"
git remote set-url origin https://github.com/AQmedtech/aqmedtech-website.git 2>nul || git remote add origin https://github.com/AQmedtech/aqmedtech-website.git

echo [*] Staging all files...
git add .

echo [*] Committing changes...
git commit -m "fix: clean portfolio/ad links, open clicked homepage articles directly, and fix image blob uploads"

echo.
echo [*] Pushing to GitHub (aqmedtech-website)...
git push origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================================
    echo  [SUCCESS] Pushed to GitHub successfully!
    echo  Cloudflare will update your live site in ~1 minute:
    echo  https://aqmedtech-website.abdullahiabdulqaharak.workers.dev/
    echo ========================================================
) else (
    echo.
    echo [!] Retrying push with upstream tracking...
    git push -u origin main
)

echo.
pause
