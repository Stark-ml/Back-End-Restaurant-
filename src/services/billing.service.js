const prisma = require('../config/db');
const AppError = require('../utils/AppError');

const getBill = async (sessionId) => {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      table: true,
      orders: {
        where: { status: { not: 'CANCELLED' } },
        include: {
          items: {
            include: { menuItem: { select: { name: true } } },
          },
        },
      },
    },
  });

  if (!session) throw new AppError('Session not found.', 404);

  let total = 0;

  const orders = session.orders.map((order) => {
    const items = order.items.map((item) => {
      const subtotal = parseFloat(item.priceAtTime) * item.quantity;
      total += subtotal;
      return {
        id: item.id,
        menuItemId: item.menuItemId,
        name: item.menuItem.name,
        quantity: item.quantity,
        priceAtTime: parseFloat(item.priceAtTime),
        subtotal,
        notes: item.notes,
      };
    });

    return {
      orderId: order.id,
      status: order.status,
      createdAt: order.createdAt,
      items,
    };
  });

  return {
    sessionId: session.id,
    tableNumber: session.table.tableNumber,
    sessionStatus: session.status,
    orders,
    total: parseFloat(total.toFixed(2)),
  };
};

module.exports = { getBill };
