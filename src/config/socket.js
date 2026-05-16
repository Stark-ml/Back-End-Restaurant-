let io;

function initSocket(httpServer) {
  const { Server } = require('socket.io');
  io = new Server(httpServer, {
    cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] },
  });

  io.on('connection', (socket) => {
    socket.on('joinStaffRoom', ({ role }) => {
      if (role && ['ADMIN', 'CHEF', 'WAITER', 'CASHIER'].includes(role.toUpperCase())) {
        socket.join('role:' + role.toUpperCase());
      }
    });
    socket.on('joinSession', ({ sessionId }) => {
      if (sessionId) socket.join('session:' + sessionId);
    });
  });

  console.log('Socket.io ready');
  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

module.exports = { initSocket, getIO };
