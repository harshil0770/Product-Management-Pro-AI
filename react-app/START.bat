@echo off
echo ========================================
echo   PRODUCTION REACT APP - SETUP
echo ========================================
echo.

echo [Step 1/3] Finding Node.js installation...
echo.

REM Try common Node.js installation paths
set NPM_PATH=

if exist "C:\Program Files\nodejs\npm.cmd" (
    set NPM_PATH=C:\Program Files\nodejs\npm.cmd
    echo Found: C:\Program Files\nodejs\npm.cmd
)

if exist "%APPDATA%\npm\npm.cmd" (
    set NPM_PATH=%APPDATA%\npm\npm.cmd
    echo Found: %APPDATA%\npm\npm.cmd
)

if exist "C:\Program Files (x86)\nodejs\npm.cmd" (
    set NPM_PATH=C:\Program Files (x86)\nodejs\npm.cmd
    echo Found: C:\Program Files (x86)\nodejs\npm.cmd
)

if "%NPM_PATH%"=="" (
    echo.
    echo ERROR: Could not find npm.cmd
    echo Please install Node.js from https://nodejs.org/
    echo Or manually run: npm install then npm run dev
    pause
    exit /b 1
)

echo Using: %NPM_PATH%
echo.

echo [Step 2/3] Installing dependencies...
echo This may take a few minutes...
echo.
cd "%~dp0"
"%NPM_PATH%" install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: npm install failed
    pause
    exit /b 1
)

echo.
echo [Step 3/3] Starting development server...
echo.
echo The app will open at: http://localhost:3000
echo Backend API is at: http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.

start http://localhost:3000

"%NPM_PATH%" run dev

pause
