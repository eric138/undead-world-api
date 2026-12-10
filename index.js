// index.js — entry point: env, app, socket.io, listen
import 'dotenv/config';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app.js';
import socketHandler from './socket/socketHandler.js';

const server = http.createServer(app);

// socket.io on the same HTTP server, CORS for the Vite dev origin
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});
socketHandler(io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});