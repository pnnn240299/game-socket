const { io } = require('socket.io-client');
const axios = require('axios');

console.log('🧪 Quick Socket.IO Test');
console.log('======================');

// Test configuration
const SERVER_URL = 'http://localhost:3000';
const API_URL = 'http://localhost:3000/api';
const TEST_SESSION = 'QUICK123';

// Test 1: Check if server is running
async function testServerStatus() {
    console.log('\n1️⃣ Testing server status...');
    try {
        const response = await axios.get(`${API_URL}/users`);
        console.log('✅ Server is running');
        console.log('📊 Connected users:', response.data.total);
        return true;
    } catch (error) {
        console.log('❌ Server not running or not accessible');
        console.log('💡 Make sure to run: npm start');
        return false;
    }
}

// Test 2: Socket.IO connection
async function testSocketConnection() {
    console.log('\n2️⃣ Testing Socket.IO connection...');
    
    return new Promise((resolve) => {
        const socket = io(SERVER_URL, {
            auth: {
                uuid: 'test-user-' + Date.now(),
                room: `session:${TEST_SESSION}`
            },
            transports: ['websocket'],
            timeout: 5000
        });
        
        socket.on('connect', () => {
            console.log('✅ Socket.IO connected');
            console.log('🔗 Transport:', socket.io.engine.transport.name);
            console.log('🆔 Socket ID:', socket.id);
            
            // Send test message
            socket.emit('test-message', {
                message: 'Quick test message',
                timestamp: Date.now()
            });
            
            setTimeout(() => {
                socket.disconnect();
                resolve(true);
            }, 2000);
        });
        
        socket.on('connect_error', (error) => {
            console.log('❌ Socket.IO connection failed:', error.message);
            resolve(false);
        });
        
        socket.on('test-message', (data) => {
            console.log('📥 Received test response:', data.message);
        });
    });
}

// Test 3: API endpoints
async function testAPIEndpoints() {
    console.log('\n3️⃣ Testing API endpoints...');
    
    try {
        // Test broadcast
        const broadcastResponse = await axios.post(`${API_URL}/sessions/${TEST_SESSION}/broadcast`, {
            event: 'quick-test',
            payload: { message: 'Quick test broadcast' }
        });
        console.log('✅ Broadcast endpoint working');
        
        // Test notification
        const notificationResponse = await axios.post(`${API_URL}/test-notification`, {
            room: `session:${TEST_SESSION}`,
            message: 'Quick test notification'
        });
        console.log('✅ Notification endpoint working');
        
        return true;
    } catch (error) {
        console.log('❌ API endpoints failed:', error.message);
        return false;
    }
}

// Main test runner
async function runQuickTest() {
    console.log('🚀 Starting quick test...\n');
    
    const results = {
        server: false,
        socket: false,
        api: false
    };
    
    // Test server status
    results.server = await testServerStatus();
    
    if (!results.server) {
        console.log('\n❌ Server not running. Please start the server first:');
        console.log('   npm start');
        return;
    }
    
    // Test socket connection
    results.socket = await testSocketConnection();
    
    // Test API endpoints
    results.api = await testAPIEndpoints();
    
    // Summary
    console.log('\n📊 Test Results:');
    console.log('================');
    console.log(`Server Status: ${results.server ? '✅' : '❌'}`);
    console.log(`Socket.IO: ${results.socket ? '✅' : '❌'}`);
    console.log(`API Endpoints: ${results.api ? '✅' : '❌'}`);
    
    const allPassed = results.server && results.socket && results.api;
    
    if (allPassed) {
        console.log('\n🎉 All tests passed! Socket.IO server is ready.');
        console.log('\n📚 Next steps:');
        console.log('- Run full test suite: npm run test-all');
        console.log('- Check TEST-GUIDE.md for detailed testing');
        console.log('- Start developing your game!');
    } else {
        console.log('\n⚠️ Some tests failed. Check the errors above.');
        console.log('\n🔧 Troubleshooting:');
        console.log('- Make sure server is running: npm start');
        console.log('- Check port 3000 is available');
        console.log('- Verify dependencies are installed: npm install');
    }
}

// Run the test
runQuickTest().catch(console.error);
