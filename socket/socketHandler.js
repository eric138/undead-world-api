// Socket entry: auth gate first, then feature handlers.

import socketAuth from './socketAuth.js';
import chatHandler from './chatHandler.js';
import { unregister } from './registry.js';

const socketHandler = (io) => {
  socketAuth(io);
  chatHandler(io);
  io.on('connection', (socket) => {
    socket.on('disconnect', () => unregister(socket));
  });
};

export default socketHandler;