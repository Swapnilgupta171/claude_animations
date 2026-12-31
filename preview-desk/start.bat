@echo off
title Preview Desk
cd /d "%~dp0"
python -B desk.py open
timeout /t 5
