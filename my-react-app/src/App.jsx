
import { useState, useEffect, useRef } from 'react';
import socket from './socket';
import './index.css';

function App() {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('');
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!joined) return;

    socket.on('welcome', ({ username, room }) => {
      setNotifications((prev) => [...prev, `Welcome ${username}! Joined room: ${room}`]);
    });
    socket.on('userJoined', ({ username }) => {
      setNotifications((prev) => [...prev, `${username} joined the room.`]);
    });
    socket.on('userLeft', ({ username }) => {
      setNotifications((prev) => [...prev, `${username} left the room.`]);
    });
    socket.on('receiveMessage', (data) => {
      setMessages((prev) => [...prev, data]);
    });
    return () => {
      socket.off('welcome');
      socket.off('userJoined');
      socket.off('userLeft');
      socket.off('receiveMessage');
    };
  }, [joined]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username && room) {
      socket.emit('joinRoom', { username, room });
      setJoined(true);
      setMessages([]);
      setNotifications([]);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim()) {
      socket.emit('sendMessage', { message });
      setMessage('');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white rounded-lg shadow-lg p-6">
      {!joined ? (
        <form className="flex flex-col gap-4" onSubmit={handleJoin}>
          <h2 className="text-2xl font-bold mb-4">Join a Chat Room</h2>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="p-3 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            placeholder="Room name"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            required
            className="p-3 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white font-semibold py-3 rounded hover:bg-indigo-700 transition"
          >
            Join
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-gray-200 pb-2">
            <h2 className="text-xl font-semibold">Room: {room}</h2>
            <span className="text-gray-600">User: {username}</span>
          </div>
          <div className="overflow-y-auto max-h-72 bg-gray-50 rounded p-4 space-y-2">
            {notifications.map((note, idx) => (
              <div key={idx} className="text-center text-gray-500 text-sm">
                {note}
              </div>
            ))}
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2 p-2 rounded ${
                  msg.username === username ? 'bg-green-100 justify-end' : 'bg-purple-100 justify-start'
                }`}
              >
                <b>{msg.username}</b>: {msg.message}
                <span className="text-xs text-gray-400 ml-2">
                  {new Date(msg.time).toLocaleTimeString()}
                </span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form className="flex gap-2" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="flex-grow p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white font-semibold px-4 rounded hover:bg-indigo-700 transition"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
