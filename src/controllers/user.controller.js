const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { hashPassword } = require('../utils/hashPassword');

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, username: true, role: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: users });
});

const createUser = asyncHandler(async (req, res) => {
  const { username, password, role } = req.body;
  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: { username, password: hashed, role },
    select: { id: true, username: true, role: true, createdAt: true },
  });
  res.status(201).json({ success: true, data: user });
});

const updateUser = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const { username, password, role } = req.body;

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found.', 404);

  const data = {};
  if (username) data.username = username;
  if (role) data.role = role;
  if (password) data.password = await hashPassword(password);

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, username: true, role: true, updatedAt: true },
  });
  res.json({ success: true, data: user });
});

const deleteUser = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found.', 404);
  if (existing.id === req.user.id) throw new AppError('You cannot delete your own account.', 400);

  await prisma.user.delete({ where: { id } });
  res.json({ success: true, message: 'User deleted successfully.' });
});

module.exports = { getAllUsers, createUser, updateUser, deleteUser };
