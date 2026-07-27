@echo off
REM Windows Batch File to Start Air Pollution Data Collector
REM This runs the hourly data collection system

setlocal enabledelayexpansion

cd /d "%~dp0"

echo.
echo ============================================================
echo  Air Pollution Project - Data Collector
echo ============================================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org
    pause
    exit /b 1
)

echo [INFO] Python found: 
python --version
echo.

REM Install dependencies if needed
echo [INFO] Checking dependencies...
pip install -q -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo [OK] Dependencies installed
echo.

REM Create logs directory
if not exist "..\logs" (
    mkdir ..\logs
    echo [OK] Created logs directory
)

REM Create data/collected directory  
if not exist "..\data\collected" (
    mkdir ..\data\collected
    mkdir ..\data\collected\by_city
    mkdir ..\data\collected\aggregated
    mkdir ..\data\collected\hourly_archives
    echo [OK] Created data collection directories
)

echo.
echo ============================================================
echo  Starting Data Collector...
echo  Hourly Collection: Every 1 hour
echo  Storage: ..\data\collected\
echo  Logs: ..\logs\data_collector.log
echo ============================================================
echo.
echo Press Ctrl+C to stop the collector
echo.

REM Start the collector
python data_collector.py

if errorlevel 1 (
    echo.
    echo ERROR: Data collector exited with error
    echo Check ..\logs\data_collector.log for details
    pause
)

endlocal
