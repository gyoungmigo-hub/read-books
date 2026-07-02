@echo off
cd /d "%~dp0"
echo.
echo ========================================
echo   Kids Readings - Local Server
echo ========================================
echo.
echo Open in browser: http://localhost:8765
echo Press Ctrl+C to stop the server.
echo.

where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8765
  goto end
)

where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 8765
  goto end
)

echo Python is not installed.
echo Please use VS Code Live Server instead.
echo.
pause

:end
