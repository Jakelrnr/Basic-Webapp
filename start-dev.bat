@echo off
setlocal

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

set "BACKEND_DIR=%ROOT%\backend"
set "FRONTEND_DIR=%ROOT%\my-react-app"
set "PORTABLE_NODE=%ROOT%\..\node-v24.22.0-win-x64\node-v24.22.0-win-x64"
set "FALLBACK_NODE=G:\DEVELOPMENT\node-v24.22.0-win-x64\node-v24.22.0-win-x64"

if not exist "%BACKEND_DIR%" (
    echo [ERROR] Backend directory not found: "%BACKEND_DIR%"
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%" (
    echo [ERROR] Frontend directory not found: "%FRONTEND_DIR%"
    pause
    exit /b 1
)

echo Starting Backend (FastAPI) and Frontend (Vite)...

start "Backend - FastAPI" /D "%BACKEND_DIR%" powershell.exe -NoExit -ExecutionPolicy Bypass -Command "Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force; if (Test-Path '.\.venv\Scripts\Activate.ps1') { . '.\.venv\Scripts\Activate.ps1' } else { Write-Warning '.venv not found in backend directory.' }; python -m uvicorn main:app --reload --port 8001"

start "Frontend - Vite" /D "%FRONTEND_DIR%" powershell.exe -NoExit -ExecutionPolicy Bypass -Command "Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force; if (Test-Path '%PORTABLE_NODE%') { $env:Path += ';%PORTABLE_NODE%' }; if (Test-Path '%FALLBACK_NODE%') { $env:Path += ';%FALLBACK_NODE%' }; npm run dev"

endlocal
