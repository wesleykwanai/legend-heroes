@echo off
cd /d "%~dp0"
echo Building single-file HTML...
node build-single.js
if errorlevel 1 (
  echo.
  echo [!] Build failed. Need Node.js and internet (for esbuild).
  pause
  exit /b 1
)
echo.
start "" "learn_survivor.html"
pause