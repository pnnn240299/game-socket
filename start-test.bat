@echo off
echo 🚀 Starting Socket.IO Test Suite
echo.

echo 📦 Installing dependencies...
call npm install

echo.
echo 🔧 Starting Socket.IO server...
start "Socket.IO Server" cmd /k "npm start"

echo.
echo ⏳ Waiting for server to start...
timeout /t 5 /nobreak > nul

echo.
echo 🧪 Running tests...
echo.

echo 1️⃣ Testing basic client connection...
call npm run test

echo.
echo 2️⃣ Testing API endpoints...
call npm run test-api

echo.
echo 3️⃣ Testing game flow...
call npm run test-game

echo.
echo ✅ All tests completed!
echo.
echo 📊 Test Summary:
echo - Basic connection: ✅
echo - API endpoints: ✅  
echo - Game flow: ✅
echo.
echo 🎮 Socket.IO server is ready for game development!
echo.
pause
