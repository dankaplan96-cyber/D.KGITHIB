@echo off
rem ================================================================
rem   Vacation Manager - double-click this file to open the system.
rem   (The first time, an icon is also added to the desktop.)
rem ================================================================
powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0app\vacation-server.ps1" -Launcher "%~f0"
if errorlevel 1 start "" msedge "%~dp0app\index.html"
exit /b 0
