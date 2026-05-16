const express = require('express');
const router = express.Router();

router.use('/auth',             require('./auth.routes'));
router.use('/users',            require('./user.routes'));
router.use('/categories',       require('./category.routes'));
router.use('/menu',             require('./menu.routes'));
router.use('/tables',           require('./table.routes'));
router.use('/sessions',         require('./session.routes'));
router.use('/orders',           require('./order.routes'));
router.use('/service-requests', require('./serviceRequest.routes'));
router.use('/reports',          require('./report.routes'));

module.exports = router;
