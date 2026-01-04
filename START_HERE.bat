@echo off
echo ========================================
echo   PREMIUM PRODUCT MANAGEMENT SYSTEM
echo   Quick Start Script
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

echo [1/3] Checking MySQL connection...
echo Make sure XAMPP MySQL is running!
echo.

echo [2/3] Starting FastAPI Backend Server...
echo Server will start at http://localhost:8000
echo API Docs available at http://localhost:8000/docs
echo.
start cmd /k "cd /d "%~dp0" && echo Starting FastAPI Server... && python -m uvicorn Project_api:app --reload"

timeout /t 3 >nul

echo [3/3] Opening Premium UI in browser...
echo.
start "" "%~dp0frontend\index.html"

echo ========================================
echo   SYSTEM READY!
echo ========================================
echo.
echo Backend: http://localhost:8000
echo Frontend: Opened in your default browser
echo.
echo Press any key to view this message again, or close to continue...
pause >nul
