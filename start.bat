@echo off
rem Sets up whatever this PC is missing, then starts Finance Tracker and opens it in the browser.
rem Safe to run again: it keeps your data. The steps are in scripts\start-local.mjs.
rem "start.bat --no-browser" leaves the browser alone.
setlocal
cd /d "%~dp0"
title Finance Tracker

where node >nul 2>nul
if errorlevel 1 goto no_node
set "NODE_MAJOR="
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set "NODE_MAJOR=%%v"
if not defined NODE_MAJOR goto no_node
if %NODE_MAJOR% LSS 24 goto old_node

call :read_pnpm_major
if not defined PNPM_MAJOR goto install_pnpm
if %PNPM_MAJOR% LSS 9 goto install_pnpm

:run
node scripts\start-local.mjs %*
if %errorlevel% neq 0 goto failed
exit /b 0

:install_pnpm
echo The app needs pnpm 9 or later. Installing it now...
call npm install --global pnpm@9.12.0
if %errorlevel% neq 0 goto failed
call :read_pnpm_major
if not defined PNPM_MAJOR goto no_pnpm
if %PNPM_MAJOR% LSS 9 goto no_pnpm
goto run

:read_pnpm_major
set "PNPM_MAJOR="
where pnpm >nul 2>nul
if errorlevel 1 exit /b 0
for /f "tokens=1 delims=." %%v in ('pnpm --version 2^>nul') do set "PNPM_MAJOR=%%v"
exit /b 0

:no_node
echo Node.js isn't installed on this PC.
echo Install Node.js 24 from https://nodejs.org and run start.bat again.
goto failed

:old_node
echo The app needs Node.js 24 or later, and this PC has Node.js %NODE_MAJOR%.
echo Install a newer one from https://nodejs.org and run start.bat again.
goto failed

:no_pnpm
echo pnpm was installed, but this window can't find it yet.
echo Close this window and run start.bat again.
goto failed

:failed
echo.
echo The app didn't start. Read the message above.
pause
exit /b 1
