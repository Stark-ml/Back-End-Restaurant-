const { z } = require('zod');

const startSessionSchema = z.object({
  tableNumber: z.number().int().positive('tableNumber must be a positive integer'),
});

module.exports = { startSessionSchema };
