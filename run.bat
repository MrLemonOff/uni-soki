@echo off
setlocal
title Sokidoki
cd /d "%~dp0"

echo.
echo   ====================
echo        S O K I D O K I
echo   ====================
echo.

where node >nul 2>nul
if errorlevel 1 goto :nonode

if exist "node_modules\next\" goto :start
echo [Soki] First run - installing packages (only happens once)...
call npm install
if errorlevel 1 goto :installfail

:start
echo [Soki] Starting... the browser will open by itself.
echo.
echo   App ............ http://localhost:3300
echo.
echo [Soki] To stop Soki, close this window (or press Ctrl+C).
echo.

if exist "razzia\packages\socket\dist\index.cjs" start "" /b node razzia\start.mjs

start "" /min powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 240;$i++){ $c=New-Object Net.Sockets.TcpClient; try{ if($c.ConnectAsync('localhost',3300).Wait(500)){ break } }catch{} finally{ $c.Dispose() }; Start-Sleep -Milliseconds 500 }; Start-Process 'http://localhost:3300'"

call npm run dev
goto :end

:nonode
echo [Soki] Node.js is not installed.
echo        Download the LTS version from https://nodejs.org then run this file again.
goto :end

:installfail
echo [Soki] Installing packages failed. Check your internet connection and try again.

:end
echo.
pause
