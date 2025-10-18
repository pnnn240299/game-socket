const express = require('express');
const router = express.Router();

// Helper to emit to a session room with consistent naming
function emitToSession(code, event, payload) {
	if (!global.io) {
		return { ok: false, status: 500, body: { error: 'Socket.IO not initialized' } };
	}
	if (!payload) payload = {};
	var room = 'session:' + code;
	global.io.to(room).emit(event, { room: room, event: event, payload: payload, serverTime: Date.now() });
	return { ok: true, status: 200, body: { status: 'ok', room: room, event: event } };
}

router.post('/push-notification', (req, res) => {

	const { uuid, batch_id, payload, event } = req.body;
	const user = global.users ? global.users[uuid] : null;

	console.log(`Push notification to uuid: ${uuid} - batch id: ${batch_id} - event: ${event}`);

	if (user && global.io) {
		const { room } = user;
		console.log(`Push notification to room: ${room}`);
		global.io.to(room).emit(event, { uuid, batch_id, payload });

		return res.send({ status: 'ok' });
	}

	return res.status(404).send({ error: 'User not found' });
});

// Generic broadcast to a session room
router.post('/sessions/:code/broadcast', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const event = body.event;
	const payload = body.payload;
	if (!event) {
		return res.status(400).send({ error: 'event is required' });
	}
	const result = emitToSession(code, event, payload);
	return res.status(result.status).send(result.body);
});

// Specific events for the game flow
router.post('/sessions/:code/start', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const payload = { questionMask: body.questionMask, timeLimit: body.timeLimit, meta: body.meta };
	const result = emitToSession(code, 'session:start', payload);
	return res.status(result.status).send(result.body);
});

router.post('/sessions/:code/question', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const payload = { promptMask: body.promptMask, timeLimit: body.timeLimit, index: body.index, total: body.total, meta: body.meta };
	const result = emitToSession(code, 'session:question', payload);
	return res.status(result.status).send(result.body);
});

router.post('/sessions/:code/winner', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const payload = { participantId: body.participantId, displayName: body.displayName, answer: body.answer, timeMs: body.timeMs, questionIndex: body.questionIndex };
	const result = emitToSession(code, 'session:winner', payload);
	return res.status(result.status).send(result.body);
});

router.post('/sessions/:code/next', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const payload = { nextIndex: body.nextIndex };
	const result = emitToSession(code, 'session:next', payload);
	return res.status(result.status).send(result.body);
});

router.post('/sessions/:code/end', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const payload = { summary: body.summary };
	const result = emitToSession(code, 'session:end', payload);
	return res.status(result.status).send(result.body);
});

// Optional: participant joined event (after REST join)
router.post('/sessions/:code/participant-joined', (req, res) => {
	const code = req.params.code;
	const body = req.body || {};
	const payload = { participantId: body.participantId, displayName: body.displayName };
	const result = emitToSession(code, 'session:participant_joined', payload);
	return res.status(result.status).send(result.body);
});

// Test endpoint to send notification to all users in a room
router.post('/test-notification', (req, res) => {
	const { room, message } = req.body;

	if (!room) {
		return res.status(400).send({ error: 'Room is required' });
	}

	console.log(`Sending test notification to room: ${room}`);

	if (global.io) {
		global.io.to(room).emit('notification', {
			message: message || 'Test notification',
			timestamp: Date.now(),
			room: room
		});

		return res.send({
			status: 'ok',
			message: `Notification sent to room: ${room}`,
			timestamp: Date.now()
		});
	}

	return res.status(500).send({ error: 'Socket.IO not initialized' });
});

// Generic emit endpoint for Laravel
router.post('/emit', (req, res) => {
	const { event, data, room } = req.body;

	if (!event) {
		return res.status(400).send({ error: 'event is required' });
	}

	if (!global.io) {
		return res.status(500).send({ error: 'Socket.IO not initialized' });
	}

	try {
		if (room) {
			// Check how many clients are in the room
			const roomClients = global.io.sockets.adapter.rooms.get(room);
			const clientCount = roomClients ? roomClients.size : 0;
			console.log(`📡 Room '${room}' has ${clientCount} clients`);

			// Emit to specific room
			global.io.to(room).emit(event, data);
			console.log(`✅ Emitted event '${event}' to room '${room}' (${clientCount} clients)`, data);
		} else {
			// Emit to all connected clients
			global.io.emit(event, data);
			console.log(`✅ Emitted event '${event}' to all clients`, data);
		}

		return res.json({
			status: 'ok',
			event,
			room: room || 'all',
			timestamp: Date.now()
		});
	} catch (error) {
		console.error('Error emitting event:', error);
		return res.status(500).send({ error: 'Failed to emit event' });
	}
});

// Get connected users info
router.get('/users', (req, res) => {
	if (!global.users) {
		return res.json({ users: {} });
	}

	const usersInfo = Object.keys(global.users).map(uuid => ({
		uuid,
		room: global.users[uuid].room,
		connected: global.users[uuid].socket.connected,
		transport: global.users[uuid].socket.conn.transport.name
	}));

	return res.json({
		users: usersInfo,
		total: usersInfo.length
	});
});

module.exports = router;

