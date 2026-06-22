@echo off
REM Electrician Simulator - Quick Start
cd /d "%~dp0"
setlocal

echo.
echo ============================================
echo   ⚡ Electrician Simulator
echo ============================================
echo.

REM Check Node.js
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Download from: https://nodejs.org/
  pause
  exit /b 1
)

echo Node version:
node --version
echo.

REM Install dependencies if missing
if not exist node_modules (
  echo Installing dependencies... this may take a few minutes.
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
  echo.
)

echo Starting dev server at http://localhost:5173
echo Press Ctrl+C to stop.
echo.
call npm run dev
pause
