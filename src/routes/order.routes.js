const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  createOrderSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
} = require('../validators/order.validator');
const {
  createOrderController,
  getActiveOrders,
  getOrder,
  updateOrderStatusController,
  cancelOrderController,
} = require('../controllers/order.controller');

router.post('/', validate(createOrderSchema), createOrderController);

router.get(
  '/active',
  authenticate,
  authorizeRoles('ADMIN', 'CHEF', 'WAITER', 'CASHIER'),
  getActiveOrders
);
router.get(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN', 'CHEF', 'WAITER', 'CASHIER'),
  getOrder
);

router.put(
  '/:id/status',
  authenticate,
  authorizeRoles('ADMIN', 'CHEF', 'WAITER'),
  validate(updateOrderStatusSchema),
  updateOrderStatusController
);

router.patch(
  '/:id/cancel',
  authenticate,
  authorizeRoles('ADMIN', 'CHEF'),
  validate(cancelOrderSchema),
  cancelOrderController
);

module.exports = router;
