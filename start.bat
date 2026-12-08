@echo off
setlocal
cd /d "%~dp0"
title Learn Survivor

echo ============================================
echo   Learn Survivor
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 goto trypy

echo Starting with Node.js ...
echo.
node serve.js 8123
goto done

:trypy
where py >nul 2>nul
if errorlevel 1 goto trypython

echo Starting with Python ...
echo.
start "" http://localhost:8123/
py -m http.server 8123
goto done

:trypython
where python >nul 2>nul
if errorlevel 1 goto nonode

echo Starting with Python ...
echo.
start "" http://localhost:8123/
python -m http.server 8123
goto done

:nonode
echo [!] Node.js or Python is required.
echo     Install Node.js (recommended): https://nodejs.org
echo.
pause
goto done

:done
endlocal
