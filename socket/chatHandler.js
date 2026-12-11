// Global chat: authenticated send + broadcast. Zone/whisper handlers come later.

import { db } from '../db/connection.js';

const CHAT_MAX_LENGTH = 280;

const chatHandler = (io) => {
  io.on('connection', (socket) => {
    socket.on('chat:send', async (payload) => {
      const body = typeof payload?.body === 'string' ? payload.body.trim() : '';

      if (body.length === 0 || body.length > CHAT_MAX_LENGTH) {
        socket.emit('chat:error', { message: 'Message must be 1-280 characters.' });
        return;
      }

      try {
        const [row] = await db('global_chat_messages')
          .insert({ user_id: socket.data.userId, body })
          .returning(['id', 'body', 'created_at']);

        io.emit('chat:message', {
          id: row.id,
          userId: socket.data.userId,
          characterName: socket.data.characterName,
          body: row.body,
          createdAt: row.created_at,
        });
      } catch (err) {
        socket.emit('chat:error', { message: 'Failed to send message.' });
      }
    });
  });
};

export default chatHandler;