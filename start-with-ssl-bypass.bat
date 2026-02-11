@echo off
echo Starting VietTour Analytics with SSL Bypass...
echo ===============================================

REM Set environment variable to bypass SSL certificate validation
set NODE_TLS_REJECT_UNAUTHORIZED=0

echo ✅ SSL Certificate validation disabled for development
echo 🔧 Backend URL: https://localhost:7079
echo 🚀 Starting Angular development server...
echo.

REM Start Angular development server
ng serve --port 4200 --open

pause