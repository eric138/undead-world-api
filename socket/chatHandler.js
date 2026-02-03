module.exports = (socket, io) => {
  socket.on('joinRoom', (room) => {
    socket.join(room);
    console.log(`${socket.id} joined room ${room}`);
  });

  socket.on('sendMessage', (data) => {
    // Emit message to everyone in the room
    io.to(data.room).emit('newMessage', { user: data.user, message: data.message });
  });

  // Other chat-related events...
};