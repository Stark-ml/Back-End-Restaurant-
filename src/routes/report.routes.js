const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/role.middleware');
const { dailySales, topItems, dashboardSummary } = require('../controllers/report.controller');

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/daily-sales', dailySales);
router.get('/top-items', topItems);
router.get('/dashboard-summary', dashboardSummary);

module.exports = router;
