@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo   Starting Sentinel-8...
echo ========================================

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Download Node.js from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

set PORT=3000
echo Opening http://localhost:%PORT% ...
start "" "http://localhost:%PORT%"

node src\server.js
if errorlevel 1 (
  echo.
  echo [ERROR] Sentinel-8 exited with an error.
  pause
)
endlocal
