const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
const TEST_SESSION_CODE = 'TEST123';

console.log('🧪 Starting API Test Suite');
console.log(`📡 Base URL: ${BASE_URL}`);
console.log(`🎯 Session Code: ${TEST_SESSION_CODE}`);

// Helper function to make API calls
async function apiCall(method, endpoint, data = null) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${endpoint}`,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (data) {
            config.data = data;
        }
        
        const response = await axios(config);
        console.log(`✅ ${method} ${endpoint}:`, response.data);
        return response.data;
    } catch (error) {
        console.error(`❌ ${method} ${endpoint}:`, error.response?.data || error.message);
        return null;
    }
}

// Test functions
async function testBroadcast() {
    console.log('\n📢 Testing broadcast endpoint...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/broadcast`, {
        event: 'test-broadcast',
        payload: {
            message: 'This is a test broadcast',
            timestamp: Date.now()
        }
    });
}

async function testGameFlow() {
    console.log('\n🎮 Testing game flow endpoints...');
    
    // Start session
    console.log('\n1️⃣ Starting session...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/start`, {
        questionMask: 'H_ll_ W_rld',
        timeLimit: 30,
        meta: {
            totalQuestions: 5,
            currentIndex: 0
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Send question
    console.log('\n2️⃣ Sending question...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/question`, {
        promptMask: 'F_ll _n th_ bl_nks',
        timeLimit: 30,
        index: 1,
        total: 5,
        meta: {
            questionId: 'q1',
            difficulty: 'easy'
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Announce winner
    console.log('\n3️⃣ Announcing winner...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/winner`, {
        participantId: 'user123',
        displayName: 'Test Player',
        answer: 'Hello World',
        timeMs: 15000,
        questionIndex: 1
    });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Next question
    console.log('\n4️⃣ Moving to next question...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/next`, {
        nextIndex: 2
    });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // End session
    console.log('\n5️⃣ Ending session...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/end`, {
        summary: {
            totalQuestions: 5,
            completedQuestions: 1,
            participants: ['user123'],
            duration: 30000
        }
    });
}

async function testParticipantJoined() {
    console.log('\n👥 Testing participant joined...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/participant-joined`, {
        participantId: 'user456',
        displayName: 'New Player'
    });
}

async function testNotification() {
    console.log('\n🔔 Testing notification...');
    await apiCall('POST', '/test-notification', {
        room: `session:${TEST_SESSION_CODE}`,
        message: 'Test notification from API'
    });
}

async function testUsers() {
    console.log('\n👤 Testing users endpoint...');
    await apiCall('GET', '/users');
}

async function testPushNotification() {
    console.log('\n📱 Testing push notification...');
    await apiCall('POST', '/push-notification', {
        uuid: 'test-user-123',
        batch_id: 'batch-456',
        payload: {
            title: 'Test Push',
            message: 'This is a test push notification'
        },
        event: 'push-notification'
    });
}

// Main test runner
async function runTests() {
    try {
        console.log('🚀 Starting API tests...\n');
        
        // Test basic endpoints
        await testUsers();
        await testBroadcast();
        await testNotification();
        
        // Test participant flow
        await testParticipantJoined();
        
        // Test game flow
        await testGameFlow();
        
        // Test push notification
        await testPushNotification();
        
        console.log('\n✅ All tests completed!');
        
    } catch (error) {
        console.error('💥 Test suite failed:', error);
    }
}

// Run tests
runTests();
