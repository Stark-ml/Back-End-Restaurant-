const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { createOrder, updateOrderStatus, cancelOrder } = require('../services/order.service');
const {
  emitNewOrder,
  emitOrderStatusUpdated,
  emitOrderReady,
} = require('../services/socket.service');

const include = {
  items: { include: { menuItem: { select: { name: true, imageUrl: true } } } },
  session: { include: { table: { select: { tableNumber: true } } } },
};

const createOrderController = asyncHandler(async (req, res) => {
  const order = await createOrder(req.body);
  emitNewOrder(order);
  res.status(201).json({ success: true, data: order });
});

const getActiveOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: {
      status: { notIn: ['CANCELLED'] },
      session: { status: 'ACTIVE' },
    },
    include,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: orders });
});

const getOrder = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const order = await prisma.order.findUnique({ where: { id }, include });
  if (!order) throw new AppError('Order not found.', 404);
  res.json({ success: true, data: order });
});

const updateOrderStatusController = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  const role = req.user.role;

  const order = await updateOrderStatus(id, status, role);

  emitOrderStatusUpdated(order.sessionId, order);
  if (status === 'READY') emitOrderReady(order);

  res.json({ success: true, data: order });
});

const cancelOrderController = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const { reason } = req.body;

  const order = await cancelOrder(id, reason);

  emitOrderStatusUpdated(order.sessionId, order);

  res.json({ success: true, data: order });
});

module.exports = {
  createOrderController,
  getActiveOrders,
  getOrder,
  updateOrderStatusController,
  cancelOrderController,
};
