const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { startSessionSchema } = require('../validators/session.validator');
const {
  startSession,
  getActiveSessions,
  getSession,
  getSessionBill,
  checkoutSession,
} = require('../controllers/session.controller');

// Public
router.post('/start', validate(startSessionSchema), startSession);

// Staff-only
router.get('/active', authenticate, authorizeRoles('ADMIN', 'CASHIER'), getActiveSessions);
router.get('/:id', authenticate, authorizeRoles('ADMIN', 'CASHIER'), getSession);
router.get('/:id/bill', authenticate, authorizeRoles('ADMIN', 'CASHIER'), getSessionBill);
router.put('/:id/checkout', authenticate, authorizeRoles('ADMIN', 'CASHIER'), checkoutSession);

module.exports = router;
