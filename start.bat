@echo off
chcp 65001 >nul
title PixAUTO Server

cd /d "%~dp0"

if not exist "node_modules" (
    echo [1/3] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Failed: npm install failed. Make sure Node.js is installed.
        pause
        exit /b 1
    )
)

echo [2/3] Building production bundle...
call npm run build
if errorlevel 1 (
    echo Failed: Build failed.
    pause
    exit /b 1
)

echo [3/3] Starting PixAUTO server...
echo.
echo Open browser at: http://localhost:3500
echo Press Ctrl+C to stop.
echo.
npx --yes serve dist -l 3500 --no-clipboard
pause
