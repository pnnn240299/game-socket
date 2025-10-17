# 🧪 Socket.IO Test Guide

Hướng dẫn test Socket.IO server cho game đố điền từ thời gian thực.

## 📋 Yêu cầu

- Node.js 16+
- Socket.IO server đang chạy trên port 3000
- Các dependencies đã được cài đặt

## 🚀 Cài đặt

```bash
# Cài đặt dependencies
npm install

# Hoặc cài đặt thêm dependencies cho test
npm install axios socket.io-client
```

## 🧪 Các loại test

### 1. Test Client Connection (`test-client.js`)

Test kết nối Socket.IO client cơ bản:

```bash
npm run test
# hoặc
node test-client.js
```

**Chức năng:**
- Kết nối đến Socket.IO server
- Gửi/nhận test message
- Lắng nghe các game events
- Test transport (WebSocket)

### 2. Test API Endpoints (`test-api.js`)

Test các REST API endpoints:

```bash
npm run test-api
# hoặc
node test-api.js
```

**Chức năng:**
- Test broadcast endpoint
- Test game flow endpoints (start, question, winner, next, end)
- Test participant joined
- Test notification
- Test users info
- Test push notification

### 3. Test Game Flow (`test-game-flow.js`)

Test flow game hoàn chỉnh với multiple clients:

```bash
npm run test-game
# hoặc
node test-game-flow.js
```

**Chức năng:**
- Tạo multiple clients (3 players)
- Simulate complete game flow
- Test tất cả Socket.IO events
- Test API integration
- Simulate real game scenario

### 4. Test All (`test-all`)

Chạy tất cả tests:

```bash
npm run test-all
```

## 📊 Test Scenarios

### Scenario 1: Basic Connection
- Client kết nối với UUID và room
- Server xác nhận connection
- Test message exchange

### Scenario 2: Game Session Flow
1. **Start Session**: Host bắt đầu game
2. **Question**: Gửi câu hỏi với mask pattern
3. **Winner**: Người chơi trả lời đúng đầu tiên
4. **Next**: Chuyển sang câu tiếp theo
5. **End**: Kết thúc session

### Scenario 3: Multi-Player
- Multiple clients join cùng room
- Simulate real-time gameplay
- Test concurrent events

## 🔧 Configuration

### Server Configuration
```javascript
// Port: 3000
// CORS: Allowed for all origins
// Transport: WebSocket only
// Ping timeout: 60s
// Ping interval: 25s
```

### Client Configuration
```javascript
// Auth: UUID + Room required
// Transport: WebSocket only
// Auto-reconnect: Enabled
```

## 📡 API Endpoints Tested

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/sessions/:code/broadcast` | POST | Generic broadcast |
| `/api/sessions/:code/start` | POST | Start game session |
| `/api/sessions/:code/question` | POST | Send question |
| `/api/sessions/:code/winner` | POST | Announce winner |
| `/api/sessions/:code/next` | POST | Next question |
| `/api/sessions/:code/end` | POST | End session |
| `/api/sessions/:code/participant-joined` | POST | Player joined |
| `/api/test-notification` | POST | Test notification |
| `/api/users` | GET | Connected users |
| `/api/push-notification` | POST | Push notification |

## 🎮 Socket.IO Events Tested

| Event | Direction | Purpose |
|-------|-----------|---------|
| `test-message` | Client ↔ Server | Test communication |
| `session:start` | Server → Client | Game started |
| `session:question` | Server → Client | New question |
| `session:winner` | Server → Client | Winner announced |
| `session:next` | Server → Client | Next question |
| `session:end` | Server → Client | Game ended |
| `session:participant_joined` | Server → Client | Player joined |
| `notification` | Server → Client | General notification |

## 🐛 Troubleshooting

### Connection Issues
```bash
# Check if server is running
curl http://localhost:3000/api/users

# Check server logs
# Look for connection/disconnection messages
```

### Transport Issues
- Server forces WebSocket only
- Check firewall/proxy settings
- Verify CORS configuration

### Event Issues
- Ensure proper room joining
- Check event names match exactly
- Verify payload structure

## 📈 Performance Testing

### Load Testing
```bash
# Run multiple clients simultaneously
for i in {1..10}; do
  node test-client.js &
done
```

### Memory Testing
- Monitor server memory usage
- Check for memory leaks
- Test long-running connections

## 🔍 Debug Mode

Enable debug logging:
```bash
DEBUG=socket.io* node test-client.js
```

## 📝 Test Results

Expected output for successful tests:
- ✅ Connection established
- ✅ Events received correctly
- ✅ API calls successful
- ✅ Game flow completed
- ✅ Multiple clients working

## 🚨 Common Issues

1. **Connection refused**: Server not running
2. **CORS errors**: Check server CORS config
3. **Transport errors**: WebSocket not supported
4. **Event not received**: Wrong room or event name
5. **API errors**: Check endpoint URLs and payload

## 📞 Support

Nếu gặp vấn đề:
1. Check server logs
2. Verify configuration
3. Test individual components
4. Check network connectivity
