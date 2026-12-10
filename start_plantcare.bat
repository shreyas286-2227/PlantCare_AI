
@echo off
setlocal
title PlantCare AI - Complete Startup
color 0A

set "ROOT=C:\AI\PlantCare_AI"
set "BACKEND=%ROOT%\backend"
set "PYTHON=%ROOT%\venv\Scripts\python.exe"
set "NGROK=%ROOT%\ngrok.exe"
set "DOMAIN=recite-spray-corned.ngrok-free.dev"

echo.
echo ==========================================
echo       PLANTCARE AI STARTUP
echo ==========================================
echo.

cd /d "%ROOT%"

REM CHECK REQUIRED FILES
if not exist "%PYTHON%" (
    echo ERROR: Python environment not found.
    pause
    exit /b 1
)

if not exist "%BACKEND%\main.py" (
    echo ERROR: Backend main.py not found.
    pause
    exit /b 1
)

if not exist "%NGROK%" (
    echo ERROR: ngrok.exe not found.
    pause
    exit /b 1
)

REM ==========================================
REM 1. MYSQL
REM ==========================================

echo [1/4] Checking MySQL...

sc query MySQL80 | findstr /I "RUNNING" >nul

if errorlevel 1 (
    echo Starting MySQL...
    net start MySQL80
) else (
    echo MySQL already running.
)

REM ==========================================
REM 2. OLLAMA
REM ==========================================

echo.
echo [2/4] Checking Ollama...

powershell -NoProfile -Command "try { Invoke-RestMethod 'http://127.0.0.1:11434/api/tags' -TimeoutSec 3 | Out-Null; exit 0 } catch { exit 1 }"

if errorlevel 1 (
    echo Starting Ollama...
    start "PlantCare Ollama" cmd /k "ollama serve"
)

REM Wait for Ollama
set "OLLAMA_OK=0"

for /L %%i in (1,1,20) do (
    powershell -NoProfile -Command "try { Invoke-RestMethod 'http://127.0.0.1:11434/api/tags' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"

    if not errorlevel 1 (
        set "OLLAMA_OK=1"
        goto OLLAMA_DONE
    )

    timeout /t 2 /nobreak >nul
)

:OLLAMA_DONE

if "%OLLAMA_OK%"=="0" (
    echo WARNING: Ollama is not responding.
) else (
    echo Ollama is ready.
)

ollama list | findstr /I "llama3.2:3b" >nul

if errorlevel 1 (
    echo WARNING: llama3.2:3b model not found.
    echo Run ollama pull llama3.2:3b
) else (
    echo AI model is available.
)

REM ==========================================
REM 3. FASTAPI
REM ==========================================

echo.
echo [3/4] Checking FastAPI...

powershell -NoProfile -Command "try { Invoke-RestMethod 'http://127.0.0.1:8000/api/health' -TimeoutSec 3 | Out-Null; exit 0 } catch { exit 1 }"

if errorlevel 1 (
    echo Starting FastAPI...

    start "PlantCare FastAPI" cmd /k "cd /d %BACKEND% && %PYTHON% -m uvicorn main:app --host 0.0.0.0 --port 8000"
)

set "API_OK=0"

for /L %%i in (1,1,20) do (
    powershell -NoProfile -Command "try { Invoke-RestMethod 'http://127.0.0.1:8000/api/health' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"

    if not errorlevel 1 (
        set "API_OK=1"
        goto API_DONE
    )

    timeout /t 2 /nobreak >nul
)

:API_DONE

if "%API_OK%"=="0" (
    echo ERROR: FastAPI did not start.
    echo Check the FastAPI terminal.
    pause
    exit /b 1
)

echo FastAPI is ready.

REM ==========================================
REM 4. NGROK
REM ==========================================

echo.
echo [4/4] Starting ngrok...

REM Stop old ngrok process to avoid ERR_NGROK_334
taskkill /IM ngrok.exe /F >nul 2>&1

timeout /t 2 /nobreak >nul

start "PlantCare ngrok" cmd /k "cd /d %ROOT% && %NGROK% http --domain=%DOMAIN% 127.0.0.1:8000"

timeout /t 5 /nobreak >nul

REM ==========================================
REM STARTUP COMPLETE
REM ==========================================

echo.
echo ==========================================
echo       PLANTCARE AI IS READY
echo ==========================================
echo.
echo LOCAL BACKEND:
echo http://127.0.0.1:8000
echo.
echo API DOCUMENTATION:
echo http://127.0.0.1:8000/docs
echo.
echo PUBLIC BACKEND:
echo https://%DOMAIN%
echo.
echo HEALTH CHECK:
echo https://%DOMAIN%/api/health
echo.
echo PLANT DATABASE:
echo https://%DOMAIN%/api/plants
echo.
echo FRONTEND:
echo Open frontend/index.html using VS Code Live Server.
echo.
echo MY GARDEN:
echo Browser localStorage enabled.
echo.
echo Keep FastAPI and ngrok windows open.
echo ==========================================

pause
