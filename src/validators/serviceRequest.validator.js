const { z } = require('zod');

const serviceRequestSchema = z.object({
  sessionId: z.number().int().positive('sessionId is required'),
  type: z.enum(['CALL_WAITER', 'REQUEST_BILL']),
});

module.exports = { serviceRequestSchema };
