const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { menuItemSchema, updateMenuItemSchema, availabilitySchema } = require('../validators/menu.validator');
const {
  getAllMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  updateAvailability,
} = require('../controllers/menu.controller');

// Public
router.get('/', getAllMenuItems);
router.get('/:id', getMenuItem);

// Admin-only
router.post('/', authenticate, authorizeRoles('ADMIN'), validate(menuItemSchema), createMenuItem);
router.put('/:id', authenticate, authorizeRoles('ADMIN'), validate(updateMenuItemSchema), updateMenuItem);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), deleteMenuItem);
router.patch('/:id/availability', authenticate, authorizeRoles('ADMIN'), validate(availabilitySchema), updateAvailability);

module.exports = router;
