const { z } = require('zod');

const orderItemSchema = z.object({
  menuItemId: z.number().int().positive(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  notes: z.string().optional(),
});

const createOrderSchema = z.object({
  sessionId: z.number().int().positive('sessionId is required'),
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['PREPARING', 'READY', 'SERVED']),
});

const cancelOrderSchema = z.object({
  reason: z.string().optional(),
});

module.exports = { createOrderSchema, updateOrderStatusSchema, cancelOrderSchema };
