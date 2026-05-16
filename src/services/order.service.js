const prisma = require('../config/db');
const AppError = require('../utils/AppError');

const TRANSITIONS = {
  PENDING: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
};

const ROLE_TRANSITIONS = {
  CHEF: ['PENDING', 'PREPARING'],       
  WAITER: ['READY'],                   
  ADMIN: ['PENDING', 'PREPARING', 'READY'],
};

const createOrder = async ({ sessionId, items }) => {

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) throw new AppError('Session not found.', 404);
  if (session.status !== 'ACTIVE') throw new AppError('Cannot add orders to a closed session.', 400);

  const menuItemIds = items.map((i) => i.menuItemId);
  const menuItems = await prisma.menuItem.findMany({ where: { id: { in: menuItemIds } } });

  if (menuItems.length !== menuItemIds.length) {
    throw new AppError('One or more menu items were not found.', 404);
  }

  const unavailable = menuItems.filter((m) => !m.isAvailable);
  if (unavailable.length > 0) {
    const names = unavailable.map((m) => m.name).join(', ');
    throw new AppError(`The following items are currently unavailable: ${names}`, 400);
  }

  const priceMap = Object.fromEntries(menuItems.map((m) => [m.id, m.price]));

  const order = await prisma.order.create({
    data: {
      sessionId,
      status: 'PENDING',
      items: {
        create: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          notes: item.notes ?? null,
          priceAtTime: priceMap[item.menuItemId],
        })),
      },
    },
    include: {
      items: { include: { menuItem: { select: { name: true, price: true } } } },
      session: { include: { table: true } },
    },
  });

  return order;
};

const updateOrderStatus = async (orderId, newStatus, userRole) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError('Order not found.', 404);
  if (order.status === 'CANCELLED') throw new AppError('Cannot update a cancelled order.', 400);

  const expectedNext = TRANSITIONS[order.status];
  if (expectedNext !== newStatus) {
    throw new AppError(
      `Invalid status transition: ${order.status} → ${newStatus}. Expected next: ${expectedNext ?? 'none'}.`,
      400
    );
  }

  const allowedFromStatuses = ROLE_TRANSITIONS[userRole];
  if (!allowedFromStatuses) throw new AppError('Your role cannot update order statuses.', 403);
  if (!allowedFromStatuses.includes(order.status)) {
    throw new AppError(`Your role (${userRole}) cannot move an order from ${order.status}.`, 403);
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus },
    include: {
      items: { include: { menuItem: { select: { name: true } } } },
      session: { include: { table: true } },
    },
  });

  return updated;
};

const cancelOrder = async (orderId, reason) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError('Order not found.', 404);
  if (order.status === 'SERVED') throw new AppError('Cannot cancel an already served order.', 400);
  if (order.status === 'CANCELLED') throw new AppError('Order is already cancelled.', 400);

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status: 'CANCELLED', cancellationReason: reason ?? null },
    include: {
      items: { include: { menuItem: { select: { name: true } } } },
      session: { include: { table: true } },
    },
  });

  return updated;
};

module.exports = { createOrder, updateOrderStatus, cancelOrder };
