// Tracks online sockets per user so bans can sever live connections instantly.

const sessions = new Map(); // userId -> Set<socket>

const register = (socket) => {
  const { userId } = socket.data;
  if (!sessions.has(userId)) sessions.set(userId, new Set());
  sessions.get(userId).add(socket);
};

const unregister = (socket) => {
  sessions.get(socket.data.userId)?.delete(socket);
  // Map entry cleanup when empty
  if (sessions.get(socket.data.userId)?.size === 0) {
    sessions.delete(socket.data.userId);
  }
};

const kickUser = (userId) => {
  const sockets = sessions.get(userId);
  if (!sockets) return 0;
  for (const socket of sockets) {
    socket.disconnect(true); // closes the connection immediately
  }
  sessions.delete(userId);
  return sockets.size;
};

export { register, unregister, kickUser };