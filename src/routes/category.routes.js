const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { categorySchema } = require('../validators/category.validator');
const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/category.controller');

router.get('/', getAllCategories);

router.post('/', authenticate, authorizeRoles('ADMIN'), validate(categorySchema), createCategory);
router.put('/:id', authenticate, authorizeRoles('ADMIN'), validate(categorySchema), updateCategory);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), deleteCategory);

module.exports = router;
