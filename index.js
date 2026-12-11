// index.js — entry point: env, app, socket.io, listen
import 'dotenv/config';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app.js';
import socketHandler from './socket/socketHandler.js';
import { db } from './db/connection.js';

const server = http.createServer(app);

// socket.io on the same HTTP server, CORS for the Vite dev origin
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});
socketHandler(io);

// Chat retention: purge non-flagged messages older than 90 days, daily.
const RETENTION_DAYS = 90;
setInterval(async () => {
  try {
    const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
    const g = await db('global_chat_messages').where('flagged', false).where('created_at', '<', cutoff).del();
    const z = await db('zone_chat_messages').where('flagged', false).where('created_at', '<', cutoff).del();
    if (g || z) console.log(`Retention sweep: ${g} global, ${z} zone messages purged`);
  } catch (err) {
    console.error('Retention sweep failed:', err.message);
  }
}, 24 * 60 * 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});