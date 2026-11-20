@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 set "PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
if not exist "node_modules\vinext\dist\cli.js" (
  echo Please install dependencies first: pnpm install
  pause
  exit /b 1
)
echo KTASKS: http://127.0.0.1:5173
echo Keep this window open. Press Ctrl+C to stop the website.
node scripts\run-framework.mjs dev --host 127.0.0.1
if errorlevel 1 pause
