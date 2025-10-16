# Socket.IO WebSocket Force Demo

Ứng dụng demo Socket.IO với cấu hình force WebSocket transport.

## Tính năng

- **Force WebSocket**: Chỉ sử dụng WebSocket transport, không fallback về HTTP long polling
- **Real-time Communication**: Giao tiếp real-time giữa client và server
- **Room-based Messaging**: Hỗ trợ messaging theo room
- **Push Notifications**: API để gửi push notifications
- **Demo UI**: Giao diện demo để test WebSocket connection

## Cấu hình WebSocket Force

### Server-side (bin/www)
```javascript
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: false
  },
  transports: ['websocket'], // Force WebSocket only
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000
});
```

### Client-side
```javascript
const socket = io({
  auth: {
    uuid: 'user-uuid',
    room: 'room-name'
  },
  transports: ['websocket'] // Force WebSocket on client
});
```

## Cài đặt và chạy

### Development
```bash
# Cài đặt dependencies
npm install

# Chạy ứng dụng
npm start
```

### Production với Docker
```bash
# Build và chạy với Docker Compose
docker-compose up --build

# Hoặc build image riêng
docker build -f deploys/Dockerfile.production -t websocket-io:latest .

# Chạy container
docker run -p 3000:3000 websocket-io:latest
```

Ứng dụng sẽ chạy tại `http://localhost:3000`

## API Endpoints

### 1. Push Notification
```bash
POST /api/push-notification
Content-Type: application/json

{
  "uuid": "user-uuid",
  "batch_id": "batch-123",
  "payload": { "message": "Hello" },
  "event": "notification"
}
```

### 2. Test Notification
```bash
POST /api/test-notification
Content-Type: application/json

{
  "room": "test-room",
  "message": "Test message"
}
```

### 3. Get Connected Users
```bash
GET /api/users
```

## Demo UI

Truy cập `http://localhost:3000` để sử dụng demo UI:

1. **Connect**: Kết nối WebSocket với UUID và Room
2. **Status**: Hiển thị trạng thái kết nối và transport type
3. **Messages**: Hiển thị các message real-time
4. **Test**: Gửi test message và nhận response từ server

## Kiểm tra WebSocket Force

### 1. Browser Developer Tools
- Mở Network tab
- Kết nối WebSocket
- Kiểm tra chỉ có WebSocket connection, không có HTTP polling

### 2. Server Logs
```
User test-user-123 has connected to room test-room using transport: websocket
```

### 3. Client Transport Info
Trong demo UI, transport sẽ hiển thị "websocket"

## Lưu ý

- **WebSocket Only**: Ứng dụng sẽ không hoạt động nếu WebSocket không được hỗ trợ
- **Fallback Disabled**: Không có fallback về HTTP long polling
- **Browser Support**: Cần browser hỗ trợ WebSocket
- **Proxy/Firewall**: Một số proxy/firewall có thể block WebSocket

## Troubleshooting

### Connection Failed
- Kiểm tra browser hỗ trợ WebSocket
- Kiểm tra proxy/firewall settings
- Xem server logs để debug

### Transport Not WebSocket
- Đảm bảo client cũng force WebSocket: `transports: ['websocket']`
- Kiểm tra server configuration
- Clear browser cache

## Dependencies

- Express 5.0.0
- Socket.IO 4.8.1
- Jade template engine
- CORS support