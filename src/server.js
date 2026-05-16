const http = require('http');
const app = require('./app');
const { initSocket } = require('./config/socket');
const prisma = require('./config/db');

const PORT = 5000;

const server = http.createServer(app);
initSocket(server);

server.listen(PORT, async () => {
  console.log('Restaurant QR Backend running on http://localhost:' + PORT);
  try {
    await prisma.$connect();
    console.log('Database connected');
  } catch (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
