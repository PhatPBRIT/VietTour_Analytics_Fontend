@echo off
echo Starting VietTour Analytics with .NET Core Backend...

echo.
echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [2/4] Navigating to Angular project directory...
cd /d "%~dp0viettour-analytics"
if %errorlevel% neq 0 (
    echo ERROR: Could not find viettour-analytics directory
    pause
    exit /b 1
)

echo [3/4] Installing Angular dependencies...
if not exist node_modules (
    echo Installing Angular packages...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install Angular dependencies
        pause
        exit /b 1
    )
)

echo [4/4] Starting Angular development server...
echo.
echo ========================================
echo IMPORTANT: Make sure your .NET Core backend is running!
echo Backend URL: https://localhost:7079
echo Swagger URL: https://localhost:7079/swagger/index.html
echo ========================================
echo.

echo Starting Angular frontend on http://localhost:4200
start "Angular Frontend" cmd /k "npm start"

echo.
echo ========================================
echo Development environment is ready!
echo Frontend: http://localhost:4200
echo Backend:  https://localhost:7079
echo Swagger:  https://localhost:7079/swagger/index.html
echo ========================================
echo.
echo Press any key to open the application in your browser...
pause >nul

start http://localhost:4200

echo.
echo Frontend is running!
echo Make sure your .NET Core backend is also running.
echo Press any key to exit...
pause >nul