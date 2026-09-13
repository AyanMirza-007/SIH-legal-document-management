@echo off
title DocSecure SDMS - Full Stack Server
color 0b
echo =======================================================
echo    DocSecure SDMS - Starting Full Stack Environment
echo =======================================================
echo.
echo [1/2] Checking XAMPP MySQL Database...
echo [2/2] Launching PHP Backend (Port 8000) ^& Vite Frontend (Port 3000)...
echo.
echo Frontend URL: http://localhost:3000/
echo Backend API:  http://localhost:8000/api
echo.
echo Press Ctrl+C in this window anytime to stop both servers.
echo =======================================================
node start-all.js
pause
