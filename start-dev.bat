@echo off
REM Sweet Shop Management System - Development Script for Windows
REM This script starts both backend and frontend servers

echo 🚀 Starting Sweet Shop Management System...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

REM Install backend dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing backend dependencies...
    npm install
)

REM Install frontend dependencies if node_modules doesn't exist
if not exist "frontend\node_modules" (
    echo 📦 Installing frontend dependencies...
    cd frontend
    npm install
    cd ..
)

REM Check if database exists, if not run migrations and seed
if not exist "prisma\dev.db" (
    echo 🗄️ Setting up database...
    npm run db:generate
    npm run db:migrate
    npm run db:seed
)

echo ✅ All dependencies installed and database ready!

echo.
echo 🎉 Sweet Shop Management System is ready to start!
echo 📱 Frontend will be available at: http://localhost:3001
echo 🔧 Backend API will be available at: http://localhost:3000
echo.
echo 👤 Default Admin Credentials:
echo    Email: admin@example.com
echo    Password: admin123
echo.
echo Press any key to start both servers...
pause >nul

REM Start backend server
echo 🔧 Starting backend server on port 3000...
start "Backend Server" cmd /k "npm run dev"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server
echo 🎨 Starting frontend server on port 3001...
cd frontend
start "Frontend Server" cmd /k "npm run dev"
cd ..

echo.
echo ✅ Both servers are starting up!
echo Press any key to exit this script...
pause >nul
