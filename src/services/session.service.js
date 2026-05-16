const prisma = require('../config/db');
const AppError = require('../utils/AppError');


const startOrGetSession = async (tableNumber) => {
  const table = await prisma.restaurantTable.findUnique({ where: { tableNumber } });
  if (!table) throw new AppError(`Table ${tableNumber} not found.`, 404);

  if (table.status === 'OCCUPIED') {
    const existing = await prisma.session.findFirst({
      where: { tableId: table.id, status: 'ACTIVE' },
      include: { table: true },
    });
    if (existing) return { session: existing, created: false };
  }

  const [session] = await prisma.$transaction([
    prisma.session.create({
      data: { tableId: table.id, status: 'ACTIVE' },
      include: { table: true },
    }),
    prisma.restaurantTable.update({
      where: { id: table.id },
      data: { status: 'OCCUPIED' },
    }),
  ]);

  return { session, created: true };
};

module.exports = { startOrGetSession };
