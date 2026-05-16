const asyncHandler = require('../utils/asyncHandler');
const { getDailySales, getTopItems, getDashboardSummary } = require('../services/report.service');

const dailySales = asyncHandler(async (req, res) => {
  const data = await getDailySales();
  res.json({ success: true, data });
});

const topItems = asyncHandler(async (req, res) => {
  const data = await getTopItems();
  res.json({ success: true, data });
});

const dashboardSummary = asyncHandler(async (req, res) => {
  const data = await getDashboardSummary();
  res.json({ success: true, data });
});

module.exports = { dailySales, topItems, dashboardSummary };
