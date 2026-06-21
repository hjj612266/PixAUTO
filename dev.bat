@echo off
cd /d "%~dp0"
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo npm install failed. Check Node.js is installed.
        pause
        exit /b 1
    )
)
echo Starting PixAUTO dev server...
start /min cmd /c "npm run dev && pause"
echo Dev server started at http://localhost:3500
echo Close the minimized window to stop.
