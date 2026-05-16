const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { emitWaiterCalled, emitBillRequested } = require('../services/socket.service');

const createServiceRequest = asyncHandler(async (req, res) => {
  const { sessionId, type } = req.body;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { table: true },
  });
  if (!session) throw new AppError('Session not found.', 404);
  if (session.status !== 'ACTIVE') throw new AppError('Session is not active.', 400);

  const request = await prisma.serviceRequest.create({
    data: {
      sessionId,
      tableId: session.tableId,
      type,
      status: 'PENDING',
    },
    include: { session: { include: { table: true } } },
  });

  if (type === 'CALL_WAITER') emitWaiterCalled(request);
  if (type === 'REQUEST_BILL') emitBillRequested(request);

  res.status(201).json({ success: true, data: request });
});

const getActiveServiceRequests = asyncHandler(async (req, res) => {
  const requests = await prisma.serviceRequest.findMany({
    where: { status: 'PENDING' },
    include: { session: { include: { table: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: requests });
});

const markHandled = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.serviceRequest.findUnique({ where: { id } });
  if (!existing) throw new AppError('Service request not found.', 404);
  if (existing.status === 'HANDLED') throw new AppError('Request is already handled.', 400);

  const request = await prisma.serviceRequest.update({
    where: { id },
    data: { status: 'HANDLED', handledAt: new Date() },
    include: { session: { include: { table: true } } },
  });

  res.json({ success: true, data: request });
});

module.exports = { createServiceRequest, getActiveServiceRequests, markHandled };
