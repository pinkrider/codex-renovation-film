@echo off
cd /d "%~dp0site-film"
call npm install
if errorlevel 1 exit /b 1
node scripts/build.cjs story.json "../output-%RANDOM%-%RANDOM%"
pause
