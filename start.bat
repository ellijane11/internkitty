@echo off
title Internkitty
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed. Get it from https://nodejs.org and run this again. & pause & exit /b 1)
echo Checking Internshala, Unstop and Simplify for internships. This takes a few minutes...
set DETAIL_LIMIT=60
node build.js || (pause & exit /b 1)
start "" "%~dp0dist\index.html"
