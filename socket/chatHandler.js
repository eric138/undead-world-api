export default (socket, io) => {
  socket.on('joinRoom', (room) => {
    socket.join(room);
    console.log(`${socket.id} joined room ${room}`);
  });

  socket.on('sendMessage', (data) => {
    io.to(data.room).emit('newMessage', { user: data.user, message: data.message });
  });
};