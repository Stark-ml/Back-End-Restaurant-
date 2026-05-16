const { z } = require('zod');

const menuItemSchema = z.object({
  categoryId: z.number().int().positive('categoryId must be a positive integer'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  imageUrl: z.string().url('imageUrl must be a valid URL').optional().or(z.literal('')),
  isAvailable: z.boolean().optional().default(true),
});

const updateMenuItemSchema = menuItemSchema.partial();

const availabilitySchema = z.object({
  isAvailable: z.boolean({ required_error: 'isAvailable is required and must be a boolean' }),
});

module.exports = { menuItemSchema, updateMenuItemSchema, availabilitySchema };
