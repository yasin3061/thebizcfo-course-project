@echo off
rem Checks that this PC has everything the course needs: one line for each thing, and how to fix it.
rem It changes nothing. The checks are in scripts\check.ps1.
setlocal
cd /d "%~dp0"
title Finance Tracker setup check

"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File scripts\check.ps1
set "RESULT=%errorlevel%"
rem Claude Code changes the title when it is asked for its version.
title Finance Tracker setup check
echo.
pause
exit /b %RESULT%
