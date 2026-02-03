module.exports = (io) => {
  // Handle socket connection
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // General event handlers
    socket.on('create-something', (data) => {
      console.log(`Create event received from ${socket.id}:`, data);
      socket.emit('foo', data);
    });

    //Specific event handlers
    require('./chatHandler')(socket, io);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};