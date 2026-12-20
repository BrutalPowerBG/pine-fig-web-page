@echo off
rem Start the shared wiki server and open Omurtag with saving enabled.
cd /d "%~dp0"
python server.py --open
if errorlevel 1 (
  echo.
  echo Could not start the wiki server. Is Python installed and on PATH?
  pause
)
