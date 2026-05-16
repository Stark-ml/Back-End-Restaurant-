const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { emitMenuAvailabilityUpdated } = require('../services/socket.service');

const include = { category: { select: { id: true, name: true } } };

const getAllMenuItems = asyncHandler(async (req, res) => {
  const items = await prisma.menuItem.findMany({
    include,
    orderBy: [{ categoryId: 'asc' }, { name: 'asc' }],
  });
  res.json({ success: true, data: items });
});

const getMenuItem = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const item = await prisma.menuItem.findUnique({ where: { id }, include });
  if (!item) throw new AppError('Menu item not found.', 404);
  res.json({ success: true, data: item });
});

const createMenuItem = asyncHandler(async (req, res) => {
  const { categoryId, name, description, price, imageUrl, isAvailable } = req.body;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new AppError('Category not found.', 404);

  const item = await prisma.menuItem.create({
    data: { categoryId, name, description, price, imageUrl, isAvailable },
    include,
  });
  res.status(201).json({ success: true, data: item });
});

const updateMenuItem = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) throw new AppError('Menu item not found.', 404);

  if (req.body.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: req.body.categoryId } });
    if (!category) throw new AppError('Category not found.', 404);
  }

  const item = await prisma.menuItem.update({ where: { id }, data: req.body, include });
  res.json({ success: true, data: item });
});

const deleteMenuItem = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) throw new AppError('Menu item not found.', 404);

  await prisma.menuItem.delete({ where: { id } });
  res.json({ success: true, message: 'Menu item deleted successfully.' });
});

const updateAvailability = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.menuItem.findUnique({ where: { id } });
  if (!existing) throw new AppError('Menu item not found.', 404);

  const item = await prisma.menuItem.update({
    where: { id },
    data: { isAvailable: req.body.isAvailable },
    include,
  });

  emitMenuAvailabilityUpdated(item);
  res.json({ success: true, data: item });
});

module.exports = {
  getAllMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  updateAvailability,
};
