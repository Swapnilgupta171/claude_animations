@echo off
setlocal
set "FH=%FACELESS_HOME%"
if "%FH%"=="" set "FH=%USERPROFILE%\.faceless-shorts"
if exist "%FH%\venv\Scripts\python.exe" (
    "%FH%\venv\Scripts\python.exe" %*
    exit /b %errorlevel%
)
python %*

