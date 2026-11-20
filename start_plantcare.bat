
@echo off
title PlantCare AI

echo Starting Ollama...
start "Ollama" cmd /k "ollama serve"

timeout /t 5 /nobreak >nul

echo Starting FastAPI...
cd /d D:\AI\PlantCare_AI\backend

call ..\venv\Scripts\activate.bat

python -m uvicorn main:app --host 127.0.0.1 --port 8000

pause
