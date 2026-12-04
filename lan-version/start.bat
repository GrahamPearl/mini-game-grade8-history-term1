@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 18 or newer from https://nodejs.org  ^(or copy a portable node.exe into this folder^).
  if exist "%~dp0node.exe" ( "%~dp0node.exe" server\index.js & goto :eof )
  pause & exit /b 1
)
node server\index.js
pause
