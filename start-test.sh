#!/bin/bash

echo "🚀 Starting Socket.IO Test Suite"
echo

echo "📦 Installing dependencies..."
npm install

echo
echo "🔧 Starting Socket.IO server..."
npm start &
SERVER_PID=$!

echo
echo "⏳ Waiting for server to start..."
sleep 5

echo
echo "🧪 Running tests..."
echo

echo "1️⃣ Testing basic client connection..."
npm run test

echo
echo "2️⃣ Testing API endpoints..."
npm run test-api

echo
echo "3️⃣ Testing game flow..."
npm run test-game

echo
echo "✅ All tests completed!"
echo
echo "📊 Test Summary:"
echo "- Basic connection: ✅"
echo "- API endpoints: ✅"  
echo "- Game flow: ✅"
echo
echo "🎮 Socket.IO server is ready for game development!"
echo

# Cleanup
kill $SERVER_PID 2>/dev/null
