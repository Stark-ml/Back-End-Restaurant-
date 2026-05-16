const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasourceUrl: 'postgresql://postgres:1234@localhost:5432/restaurant_qr',
});

module.exports = prisma;
