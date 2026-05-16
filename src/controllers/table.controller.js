const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { generateQrDataUri } = require('../utils/generateQr');

const getAllTables = asyncHandler(async (req, res) => {
  const tables = await prisma.restaurantTable.findMany({ orderBy: { tableNumber: 'asc' } });
  res.json({ success: true, data: tables });
});

const getTable = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const table = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!table) throw new AppError('Table not found.', 404);
  res.json({ success: true, data: table });
});

const createTable = asyncHandler(async (req, res) => {
  const { tableNumber } = req.body;
  const qrCodeUrl = `/customer/table/${tableNumber}`;

  const table = await prisma.restaurantTable.create({
    data: { tableNumber, qrCodeUrl, status: 'AVAILABLE' },
  });
  res.status(201).json({ success: true, data: table });
});

const updateTable = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!existing) throw new AppError('Table not found.', 404);

  const data = {};
  if (req.body.tableNumber !== undefined) {
    data.tableNumber = req.body.tableNumber;
    data.qrCodeUrl = `/customer/table/${req.body.tableNumber}`;
  }

  const table = await prisma.restaurantTable.update({ where: { id }, data });
  res.json({ success: true, data: table });
});

const deleteTable = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!existing) throw new AppError('Table not found.', 404);

  if (existing.status === 'OCCUPIED') {
    throw new AppError('Cannot delete a table that is currently occupied.', 400);
  }

  await prisma.restaurantTable.delete({ where: { id } });
  res.json({ success: true, message: 'Table deleted successfully.' });
});

const getTableQr = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const table = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!table) throw new AppError('Table not found.', 404);

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const qrText = `${clientUrl}/customer/table/${table.tableNumber}`;
  const dataUri = await generateQrDataUri(qrText);

  res.json({
    success: true,
    data: {
      tableNumber: table.tableNumber,
      qrCodeUrl: table.qrCodeUrl,
      qrDataUri: dataUri,
      fullUrl: qrText,
    },
  });
});

module.exports = { getAllTables, getTable, createTable, updateTable, deleteTable, getTableQr };
