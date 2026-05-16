const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { startOrGetSession } = require('../services/session.service');
const { getBill } = require('../services/billing.service');
const {
  emitSessionCheckedOut,
  emitTableStatusUpdated,
} = require('../services/socket.service');

const startSession = asyncHandler(async (req, res) => {
  const { tableNumber } = req.body;
  const { session, created } = await startOrGetSession(tableNumber);
  res.status(created ? 201 : 200).json({ success: true, data: session });
});

const getActiveSessions = asyncHandler(async (req, res) => {
  const sessions = await prisma.session.findMany({
    where: { status: 'ACTIVE' },
    include: { table: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: sessions });
});

const getSession = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const session = await prisma.session.findUnique({
    where: { id },
    include: {
      table: true,
      orders: {
        include: {
          items: { include: { menuItem: { select: { name: true } } } },
        },
      },
    },
  });
  if (!session) throw new AppError('Session not found.', 404);
  res.json({ success: true, data: session });
});

const getSessionBill = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const bill = await getBill(id);
  res.json({ success: true, data: bill });
});

const checkoutSession = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const session = await prisma.session.findUnique({
    where: { id },
    include: { table: true },
  });
  if (!session) throw new AppError('Session not found.', 404);
  if (session.status === 'CLOSED') throw new AppError('Session is already closed.', 400);

  const [updatedSession, updatedTable] = await prisma.$transaction([
    prisma.session.update({
      where: { id },
      data: { status: 'CLOSED', closedAt: new Date() },
      include: { table: true },
    }),
    prisma.restaurantTable.update({
      where: { id: session.tableId },
      data: { status: 'AVAILABLE' },
    }),
  ]);

  emitSessionCheckedOut(id, { sessionId: id, tableNumber: updatedTable.tableNumber });
  emitTableStatusUpdated({ tableId: updatedTable.id, tableNumber: updatedTable.tableNumber, status: 'AVAILABLE' });

  res.json({ success: true, data: updatedSession });
});

module.exports = {
  startSession,
  getActiveSessions,
  getSession,
  getSessionBill,
  checkoutSession,
};
