let ioInstance = null;

function initSocket(server) {
  const { Server } = require('socket.io');
  const FRONTEND_URL = process.env.FRONTEND_URL || `http://localhost:${process.env.PORT || 8080}`;
  const io = new Server(server, { cors: { origin: FRONTEND_URL } });
  io.on('connection', (socket) => {
    console.log('Socket connected', socket.id);

    socket.on('admin-join', () => {
      socket.join('admins');
    });

    socket.on('disconnect', () => {
      
    });
  });

  ioInstance = io;
  return io;
}

function getIO() {
  if (!ioInstance) throw new Error('Socket.io not initialized');
  return ioInstance;
}

module.exports = { initSocket, getIO };
