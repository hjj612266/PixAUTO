@echo off
chcp 65001 >nul
title PixAUTO Pack

cd /d "%~dp0"

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 exit /b 1
)

echo Building production bundle...
call npm run build
if errorlevel 1 (
    echo Build failed.
    pause
    exit /b 1
)

set "VER=0.5.0"
set "PKG_DIR=%TEMP%\pixauto-pkg"
set "ZIP_FILE=..\..\Release\PixAUTO-v%VER%.zip"

rmdir /s /q "%PKG_DIR%" 2>nul
mkdir "%PKG_DIR%\dist"
mkdir "%PKG_DIR%\PixAUTO"

echo Copying files...
xcopy /e /i /q "dist" "%PKG_DIR%\dist" >nul
copy "server.js" "%PKG_DIR%\" >nul
copy "package.json" "%PKG_DIR%\" >nul
copy "start.bat" "%PKG_DIR%\PixAUTO\" >nul

echo %VER%>"%PKG_DIR%\version.txt"

echo Creating package...
if exist "%ZIP_FILE%" del "%ZIP_FILE%"

powershell -NoProfile -Command ^
    "Add-Type -AssemblyName System.IO.Compression.FileSystem; ^
    [System.IO.Compression.ZipFile]::CreateFromDirectory('%PKG_DIR%', '%ZIP_FILE%')"

rmdir /s /q "%PKG_DIR%" 2>nul

echo.
echo Package created: %ZIP_FILE%
echo.
pause
