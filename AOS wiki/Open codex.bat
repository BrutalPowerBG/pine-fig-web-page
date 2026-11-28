@echo off
rem Double-click to start the local codex server and open the wiki with saving enabled.
rem Keep the window that opens; closing it stops saving.
cd /d "%~dp0"
python server.py --open
if errorlevel 1 (
  echo.
  echo Could not start the codex. Is Python installed and on PATH?
  pause
)
