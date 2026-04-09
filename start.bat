@echo off
REM DeerWeb 單一啟動腳本 (Windows)
setlocal

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "PYTHON_EXE=%ROOT_DIR%.venv\Scripts\python.exe"
set "BACKEND_PS=Set-Location '%BACKEND_DIR%'; if (-not (Test-Path '.env') -and (Test-Path '.env.example')) { Copy-Item '.env.example' '.env' -Force }; & '%PYTHON_EXE%' manage.py migrate; & '%PYTHON_EXE%' manage.py runserver 0.0.0.0:8000"
set "FRONTEND_PS=Set-Location '%FRONTEND_DIR%'; if (-not (Test-Path 'node_modules')) { npm.cmd install }; npm.cmd run dev"

REM 切換到腳本所在目錄，避免從其他路徑啟動時失敗
cd /d "%ROOT_DIR%"

echo.
echo Starting DeerWeb...
echo.

if not exist "%BACKEND_DIR%\manage.py" (
    echo [ERROR] Backend directory not found: %BACKEND_DIR%
    exit /b 1
)

if not exist "%FRONTEND_DIR%\package.json" (
    echo [ERROR] Frontend directory not found: %FRONTEND_DIR%
    exit /b 1
)

if not exist "%PYTHON_EXE%" (
    echo [ERROR] Python virtual env not found: %PYTHON_EXE%
    echo Please create .venv first, then run start.bat again.
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH
    exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm.cmd is not installed or not in PATH
    exit /b 1
)

echo [OK] Python: %PYTHON_EXE%
echo [OK] Node/npm ready

echo.
echo Starting Backend window...
start "DeerWeb Backend" powershell -NoExit -ExecutionPolicy Bypass -Command "%BACKEND_PS%"

echo Waiting for backend on 8000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$deadline=(Get-Date).AddSeconds(45); do { $ok=Get-NetTCPConnection -State Listen -LocalPort 8000 -ErrorAction SilentlyContinue; if ($ok) { exit 0 }; Start-Sleep -Milliseconds 500 } while ((Get-Date) -lt $deadline); exit 1"
if errorlevel 1 (
    echo [ERROR] Backend failed to start on port 8000.
    exit /b 1
)

echo Starting Frontend window...
start "DeerWeb Frontend" powershell -NoExit -ExecutionPolicy Bypass -Command "%FRONTEND_PS%"

echo Waiting for frontend on 3000...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$deadline=(Get-Date).AddSeconds(45); do { $ok=Get-NetTCPConnection -State Listen -LocalPort 3000 -ErrorAction SilentlyContinue; if ($ok) { exit 0 }; Start-Sleep -Milliseconds 500 } while ((Get-Date) -lt $deadline); exit 1"
if errorlevel 1 (
    echo [ERROR] Frontend failed to start on port 3000.
    exit /b 1
)

start "" "http://localhost:3000"

echo.
echo DeerWeb started.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:8000
echo Admin:    http://localhost:8000/admin
echo.
echo Keep Backend/Frontend windows open while using the site.
