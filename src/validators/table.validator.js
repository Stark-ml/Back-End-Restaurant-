const { z } = require('zod');

const tableSchema = z.object({
  tableNumber: z.number().int().positive('Table number must be a positive integer'),
});

const updateTableSchema = z.object({
  tableNumber: z.number().int().positive().optional(),
});

module.exports = { tableSchema, updateTableSchema };
