const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { comparePassword } = require('../utils/hashPassword');
const AppError = require('../utils/AppError');

const JWT_SECRET = 'restaurant_secret_key';

const login = async ({ username, password }) => {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await comparePassword(password, user.password))) {
    throw new AppError('Invalid username or password.', 401);
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { token, user: { id: user.id, username: user.username, role: user.role } };
};

module.exports = { login };
