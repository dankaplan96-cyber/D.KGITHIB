@echo off
rem LBA3: set up a new computer for the local agent. Double-click this file. (tools\setup\new-computer.ps1 does the work.)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0new-computer.ps1"
echo.
pause
