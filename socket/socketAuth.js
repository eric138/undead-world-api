// Socket handshake auth: verifies JWT from handshake.auth.token,
// rejects banned users, attaches identity to socket.data.

import jwt from 'jsonwebtoken';
import { db } from '../db/connection.js';
import { register } from './registry.js';

const socketAuth = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));

      let payload;
      try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
      } catch {
        return next(new Error('Invalid or expired token'));
      }

      const ban = await db('bans')
        .where('user_id', payload.sub)
        .where((q) => q.whereNull('expires_at').orWhere('expires_at', '>', new Date()))
        .first();

      if (ban) return next(new Error('Account suspended'));

      socket.data.userId = payload.sub;
      socket.data.characterName = payload.name;
      register(socket);
      next();
    } catch (err) {
      console.error('SOCKET AUTH ERROR:', err);
      next(new Error('Internal auth error'));
    }
  });
};

export default socketAuth;