const { io } = require('socket.io-client');

// Configuration
const SERVER_URL = 'http://localhost:3000';
const TEST_UUID = 'test-user-' + Date.now();
const TEST_ROOM = 'session:TEST123';

console.log('🚀 Starting Socket.IO Test Client');
console.log(`📡 Server: ${SERVER_URL}`);
console.log(`👤 UUID: ${TEST_UUID}`);
console.log(`🏠 Room: ${TEST_ROOM}`);

// Create socket connection
const socket = io(SERVER_URL, {
    auth: {
        uuid: TEST_UUID,
        room: TEST_ROOM
    },
    transports: ['websocket']
});

// Connection events
socket.on('connect', () => {
    console.log('✅ Connected to server');
    console.log(`🔗 Transport: ${socket.io.engine.transport.name}`);
    console.log(`🆔 Socket ID: ${socket.id}`);
    
    // Send test message
    setTimeout(() => {
        console.log('📤 Sending test message...');
        socket.emit('test-message', {
            message: 'Hello from test client!',
            timestamp: Date.now(),
            clientId: TEST_UUID
        });
    }, 1000);
});

socket.on('disconnect', (reason) => {
    console.log('❌ Disconnected:', reason);
});

socket.on('connect_error', (error) => {
    console.error('💥 Connection error:', error.message);
});

// Test message response
socket.on('test-message', (data) => {
    console.log('📥 Received test message response:', data);
});

// Game flow events
socket.on('session:start', (data) => {
    console.log('🎮 Session started:', data);
});

socket.on('session:question', (data) => {
    console.log('❓ New question:', data);
});

socket.on('session:winner', (data) => {
    console.log('🏆 Winner announced:', data);
});

socket.on('session:next', (data) => {
    console.log('➡️ Next question:', data);
});

socket.on('session:end', (data) => {
    console.log('🏁 Session ended:', data);
});

socket.on('session:participant_joined', (data) => {
    console.log('👥 Participant joined:', data);
});

socket.on('notification', (data) => {
    console.log('🔔 Notification:', data);
});

// Keep alive
process.on('SIGINT', () => {
    console.log('\n👋 Closing connection...');
    socket.disconnect();
    process.exit(0);
});

console.log('⏳ Waiting for connection...');
