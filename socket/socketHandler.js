import chatHandler from './chatHandler.js';

export default (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('create-something', (data) => {
      console.log(`Create event received from ${socket.id}:`, data);
      socket.emit('foo', data);
    });

    chatHandler(socket, io);

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};