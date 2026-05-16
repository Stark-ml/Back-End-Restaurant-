const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  res.json({ success: true, data: categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await prisma.category.create({ data: { name: req.body.name } });
  res.status(201).json({ success: true, data: category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw new AppError('Category not found.', 404);

  const category = await prisma.category.update({
    where: { id },
    data: { name: req.body.name },
  });
  res.json({ success: true, data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw new AppError('Category not found.', 404);

  // Check if any menu items reference this category
  const count = await prisma.menuItem.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new AppError(
      `Cannot delete category with ${count} menu item(s). Reassign or delete those items first.`,
      409
    );
  }

  await prisma.category.delete({ where: { id } });
  res.json({ success: true, message: 'Category deleted successfully.' });
});

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };
