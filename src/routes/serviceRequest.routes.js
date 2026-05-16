const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { serviceRequestSchema } = require('../validators/serviceRequest.validator');
const {
  createServiceRequest,
  getActiveServiceRequests,
  markHandled,
} = require('../controllers/serviceRequest.controller');

router.post('/', validate(serviceRequestSchema), createServiceRequest);


router.get(
  '/active',
  authenticate,
  authorizeRoles('ADMIN', 'WAITER', 'CASHIER'),
  getActiveServiceRequests
);
router.patch(
  '/:id/handled',
  authenticate,
  authorizeRoles('ADMIN', 'WAITER', 'CASHIER'),
  markHandled
);

module.exports = router;
