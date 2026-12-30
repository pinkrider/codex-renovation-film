@echo off
cd /d "%~dp0site-film"
call npm install
if errorlevel 1 exit /b 1
node scripts/from-folder.cjs "../input"
if errorlevel 1 echo Build failed. Check the message above.
pause
