@echo off
setlocal EnableExtensions

:: Always run from the project root directory
cd /d "%~dp0"
title RailStatus - PNR Tracker Setup & Launcher

echo ============================================
echo   RailStatus - PNR Tracker Setup ^& Run
echo ============================================
echo.

:: 1. Verify Node.js and npm are installed
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed or not in PATH.
    echo Please reinstall Node.js LTS from https://nodejs.org/ and try again.
    echo.
    pause
    exit /b 1
)

for /f "delims=" %%v in ('node -v') do set "NODE_VER=%%v"
echo [OK] Node.js %NODE_VER% detected.

:: 2. Ensure .env exists (copy from .env.example if missing)
if not exist ".env" (
    if exist ".env.example" (
        echo [SETUP] .env not found. Creating .env from .env.example...
        copy /Y ".env.example" ".env" >nul
        echo [INFO] Created .env. Update VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY if using Supabase,
        echo        or leave as-is to use localStorage offline fallback.
    ) else (
        echo [WARN] Neither .env nor .env.example was found. Continuing with defaults...
    )
) else (
    echo [OK] .env file found.
)

:: 3. Install dependencies if node_modules is missing or --install is passed
set "FORCE_INSTALL=0"
if /I "%~1"=="--install" set "FORCE_INSTALL=1"

if "%FORCE_INSTALL%"=="1" (
    echo [SETUP] Reinstalling npm dependencies...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else if not exist "node_modules" (
    echo [SETUP] Installing npm dependencies ^(first-time setup^)...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [OK] node_modules already present ^(pass --install to reinstall^).
)

:: 4. Start the Vite development server (Vite opens the browser automatically once running)
echo.
echo [START] Launching RailStatus on http://localhost:3000 ...
echo         Your browser will open automatically once the server is ready.
echo         Press Ctrl+C to stop the server.
echo.
call npm run dev

if errorlevel 1 (
    echo.
    echo [ERROR] Development server exited with an error.
    pause
    exit /b 1
)

endlocal
