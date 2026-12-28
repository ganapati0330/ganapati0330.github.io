@echo off
cd /d "%~dp0"
title CAD Viewer

py -3 --version >nul 2>nul
if %ERRORLEVEL%==0 (
    set PY=py -3
    goto :run
)
python --version >nul 2>nul
if %ERRORLEVEL%==0 (
    set PY=python
    goto :run
)
python3 --version >nul 2>nul
if %ERRORLEVEL%==0 (
    set PY=python3
    goto :run
)

echo.
echo  Python was not detected by py / python / python3.
echo  Please verify your Python installation.
echo.
pause
exit /b 1

:run
echo ============================================
echo  CAD Viewer  (DXF / DWG / JWW)
echo ============================================
echo  Using interpreter: %PY%
echo  Server: http://localhost:8766
echo.
echo  Keep this window OPEN while using the app.
echo  Close it (or press Ctrl+C) to stop the server.
echo.
rem  --bind 127.0.0.1 : this PC only (not visible from other PCs on the network)
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8766/index.html"
%PY% -m http.server 8766 --bind 127.0.0.1
echo.
echo  The server has stopped. If port 8766 is already in use, close the other window and try again.
pause
