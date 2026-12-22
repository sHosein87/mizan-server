@echo off
rem Double-click to take a Mizan backup. See backup-windows.ps1 for details.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0backup-windows.ps1" %*
echo.
pause
