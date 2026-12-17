const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static(path.join(__dirname)));
const rooms = new Map();
io.on('connection', socket => {
  socket.on('join', ({ room, name }) => {
    room = String(room || 'ISLAND').toUpperCase().slice(0, 12);
    socket.data.room = room;
    socket.data.name = String(name || 'Player').slice(0, 16);
    socket.join(room);
    const players = [...(rooms.get(room) || new Map()).entries()].map(([id, p]) => ({ id, ...p }));
    socket.emit('welcome', { id: socket.id, players });
    if (!rooms.has(room)) rooms.set(room, new Map());
    rooms.get(room).set(socket.id, { name: socket.data.name, x: 0, z: 0, rot: 0 });
    socket.to(room).emit('playerJoined', { id: socket.id, name: socket.data.name });
  });
  socket.on('move', data => {
    const room = socket.data.room; if (!room) return;
    const map = rooms.get(room); if (map && map.has(socket.id)) map.set(socket.id, { ...map.get(socket.id), ...data });
    socket.to(room).volatile.emit('playerMove', { id: socket.id, ...data });
  });
  socket.on('shot', data => { if (socket.data.room) socket.to(socket.data.room).emit('remoteShot', data); });
  socket.on('disconnect', () => {
    const room = socket.data.room; if (!room) return;
    const map = rooms.get(room); if (map) { map.delete(socket.id); if (!map.size) rooms.delete(room); }
    socket.to(room).emit('playerLeft', socket.id);
  });
});
const port = process.env.PORT || 3000;
server.listen(port, '0.0.0.0', () => console.log(`Military Island server on ${port}`));
