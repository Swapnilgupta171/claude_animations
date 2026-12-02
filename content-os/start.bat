@echo off
cd /d "%~dp0"
python -m pip install -r requirements.txt --quiet
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8765"
python -m app.server
pause
