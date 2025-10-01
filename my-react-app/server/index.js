const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
	cors: {
		origin: '*',
		methods: ['GET', 'POST']
	}
});

const users = {};

io.on('connection', (socket) => {
	
	socket.on('joinRoom', ({ username, room }) => {r
		socket.join(room);
		users[socket.id] = { username, room };
	
		socket.to(room).emit('userJoined', { username });
	
		socket.emit('welcome', { username, room });
	});


	socket.on('sendMessage', ({ message }) => {
		const user = users[socket.id];
		if (user && user.room) {
			io.to(user.room).emit('receiveMessage', {
				username: user.username,
				message,
				time: new Date().toISOString()
			});
		}
	});

	socket.on('disconnect', () => {
		const user = users[socket.id];
		if (user && user.room) {
			socket.to(user.room).emit('userLeft', { username: user.username });
			delete users[socket.id];
		}
	});
});

app.get('/', (req, res) => {
	res.send('Socket.IO Chat Server Running');
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
	console.log(`Server listening on port ${PORT}`);
});
