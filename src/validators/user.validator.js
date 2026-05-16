const { z } = require('zod');

const createUserSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'CHEF', 'WAITER', 'CASHIER']),
});

const updateUserSchema = z.object({
  username: z.string().min(3).optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['ADMIN', 'CHEF', 'WAITER', 'CASHIER']).optional(),
});

module.exports = { createUserSchema, updateUserSchema };
