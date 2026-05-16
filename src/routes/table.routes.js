const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { tableSchema, updateTableSchema } = require('../validators/table.validator');
const {
  getAllTables,
  getTable,
  createTable,
  updateTable,
  deleteTable,
  getTableQr,
} = require('../controllers/table.controller');

router.get('/', authenticate, authorizeRoles('ADMIN', 'CASHIER'), getAllTables);
router.get('/:id', authenticate, authorizeRoles('ADMIN', 'CASHIER'), getTable);
router.get('/:id/qr', authenticate, authorizeRoles('ADMIN'), getTableQr);

router.post('/', authenticate, authorizeRoles('ADMIN'), validate(tableSchema), createTable);
router.put('/:id', authenticate, authorizeRoles('ADMIN'), validate(updateTableSchema), updateTable);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), deleteTable);

module.exports = router;
