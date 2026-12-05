@echo off
cd /d "%~dp0.."
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 22 or newer, then run this file again.
 pause
 exit /b 1
)
if not exist "app\pdf-vendor\pdf.min.mjs" (
 echo Installing PDF Toolkit libraries for local use...
 call npm run vendor:pdf
 if errorlevel 1 echo PDF Toolkit installation failed. Existing scan and OCR can still run.
)
echo Open http://127.0.0.1:1455/ in your browser after startup.
node local/server.mjs
pause
