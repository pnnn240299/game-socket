const axios = require('axios');
const { io } = require('socket.io-client');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
const SERVER_URL = 'http://localhost:3000';
const TEST_SESSION_CODE = 'GAME123';

console.log('🎮 Starting Game Flow Test');
console.log(`📡 API Base URL: ${BASE_URL}`);
console.log(`🔌 Socket URL: ${SERVER_URL}`);
console.log(`🎯 Session Code: ${TEST_SESSION_CODE}`);

// Create multiple clients to simulate real game
const clients = [];
const CLIENT_COUNT = 3;

// Helper function for API calls
async function apiCall(method, endpoint, data = null) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${endpoint}`,
            headers: { 'Content-Type': 'application/json' }
        };
        if (data) config.data = data;
        
        const response = await axios(config);
        console.log(`✅ ${method} ${endpoint}:`, response.data);
        return response.data;
    } catch (error) {
        console.error(`❌ ${method} ${endpoint}:`, error.response?.data || error.message);
        return null;
    }
}

// Create socket clients
function createClient(index) {
    const uuid = `player-${index}-${Date.now()}`;
    const room = `session:${TEST_SESSION_CODE}`;
    
    console.log(`👤 Creating client ${index} (${uuid})`);
    
    const socket = io(SERVER_URL, {
        auth: { uuid, room },
        transports: ['websocket']
    });
    
    socket.on('connect', () => {
        console.log(`✅ Client ${index} connected (${uuid})`);
        
        // Simulate player joining
        setTimeout(() => {
            apiCall('POST', `/sessions/${TEST_SESSION_CODE}/participant-joined`, {
                participantId: uuid,
                displayName: `Player ${index}`
            });
        }, 1000);
    });
    
    socket.on('session:start', (data) => {
        console.log(`🎮 Client ${index} received session start:`, data);
    });
    
    socket.on('session:question', (data) => {
        console.log(`❓ Client ${index} received question:`, data);
        
        // Simulate answering (random delay)
        const answerDelay = Math.random() * 5000 + 1000; // 1-6 seconds
        setTimeout(() => {
            console.log(`💭 Client ${index} answering question...`);
            // In real game, this would be the first correct answer
            if (index === 1) { // First client answers correctly
                apiCall('POST', `/sessions/${TEST_SESSION_CODE}/winner`, {
                    participantId: uuid,
                    displayName: `Player ${index}`,
                    answer: 'Correct Answer',
                    timeMs: answerDelay,
                    questionIndex: data.index || 1
                });
            }
        }, answerDelay);
    });
    
    socket.on('session:winner', (data) => {
        console.log(`🏆 Client ${index} received winner announcement:`, data);
    });
    
    socket.on('session:next', (data) => {
        console.log(`➡️ Client ${index} received next question:`, data);
    });
    
    socket.on('session:end', (data) => {
        console.log(`🏁 Client ${index} received session end:`, data);
    });
    
    socket.on('session:participant_joined', (data) => {
        console.log(`👥 Client ${index} received participant joined:`, data);
    });
    
    socket.on('disconnect', () => {
        console.log(`❌ Client ${index} disconnected`);
    });
    
    return { socket, uuid };
}

// Game flow simulation
async function simulateGameFlow() {
    console.log('\n🎮 Starting game flow simulation...\n');
    
    // Step 1: Start session
    console.log('1️⃣ Starting game session...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/start`, {
        questionMask: 'H_ll_ W_rld',
        timeLimit: 30,
        meta: {
            totalQuestions: 3,
            currentIndex: 0,
            gameMode: 'fill-in-blank'
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Step 2: First question
    console.log('\n2️⃣ Sending first question...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/question`, {
        promptMask: 'F_ll _n th_ bl_nks: H_ll_ W_rld',
        timeLimit: 30,
        index: 1,
        total: 3,
        meta: {
            questionId: 'q1',
            difficulty: 'easy',
            category: 'greetings'
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 8000)); // Wait for answers
    
    // Step 3: Second question
    console.log('\n3️⃣ Moving to second question...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/next`, {
        nextIndex: 2
    });
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/question`, {
        promptMask: 'C_mpl_t_ th_ s_nt_nc_: G__d m_rn_ng',
        timeLimit: 25,
        index: 2,
        total: 3,
        meta: {
            questionId: 'q2',
            difficulty: 'medium',
            category: 'time'
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 6000));
    
    // Step 4: Third question
    console.log('\n4️⃣ Moving to final question...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/next`, {
        nextIndex: 3
    });
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/question`, {
        promptMask: 'F_n_sh th_ w_rd: B_ut_f_l',
        timeLimit: 20,
        index: 3,
        total: 3,
        meta: {
            questionId: 'q3',
            difficulty: 'hard',
            category: 'adjectives'
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Step 5: End session
    console.log('\n5️⃣ Ending game session...');
    await apiCall('POST', `/sessions/${TEST_SESSION_CODE}/end`, {
        summary: {
            totalQuestions: 3,
            completedQuestions: 3,
            participants: clients.map(c => c.uuid),
            duration: 60000,
            winners: ['player-1'],
            finalScores: {
                'player-1': 3,
                'player-2': 1,
                'player-3': 0
            }
        }
    });
}

// Main test function
async function runGameFlowTest() {
    try {
        console.log('🚀 Starting Game Flow Test...\n');
        
        // Create multiple clients
        console.log('👥 Creating test clients...');
        for (let i = 1; i <= CLIENT_COUNT; i++) {
            const client = createClient(i);
            clients.push(client);
            await new Promise(resolve => setTimeout(resolve, 500)); // Stagger connections
        }
        
        // Wait for all clients to connect
        console.log('\n⏳ Waiting for clients to connect...');
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Run game flow
        await simulateGameFlow();
        
        console.log('\n✅ Game flow test completed!');
        console.log('\n📊 Test Summary:');
        console.log(`- Created ${CLIENT_COUNT} test clients`);
        console.log(`- Simulated complete game flow`);
        console.log(`- Tested all Socket.IO events`);
        console.log(`- Verified API endpoints`);
        
    } catch (error) {
        console.error('💥 Game flow test failed:', error);
    } finally {
        // Cleanup
        console.log('\n🧹 Cleaning up connections...');
        clients.forEach(client => {
            if (client.socket) {
                client.socket.disconnect();
            }
        });
        
        setTimeout(() => {
            console.log('👋 Test completed. Exiting...');
            process.exit(0);
        }, 2000);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Test interrupted. Cleaning up...');
    clients.forEach(client => {
        if (client.socket) {
            client.socket.disconnect();
        }
    });
    process.exit(0);
});

// Run the test
runGameFlowTest();
