const prisma = require('../config/db');

const getDailySales = async () => {
  const sessions = await prisma.session.findMany({
    where: { status: 'CLOSED', closedAt: { not: null } },
    include: {
      orders: {
        where: { status: { not: 'CANCELLED' } },
        include: { items: true },
      },
    },
  });

  const byDate = {};

  for (const session of sessions) {
    const date = session.closedAt.toISOString().split('T')[0];
    if (!byDate[date]) byDate[date] = { date, totalSales: 0, totalPaidSessions: 0 };

    byDate[date].totalPaidSessions += 1;

    for (const order of session.orders) {
      for (const item of order.items) {
        byDate[date].totalSales += parseFloat(item.priceAtTime) * item.quantity;
      }
    }
  }

  return Object.values(byDate)
    .map((d) => ({ ...d, totalSales: parseFloat(d.totalSales.toFixed(2)) }))
    .sort((a, b) => b.date.localeCompare(a.date));
};

const getTopItems = async () => {
  const items = await prisma.orderItem.groupBy({
    by: ['menuItemId'],
    where: { order: { status: { not: 'CANCELLED' } } },
    _sum: { quantity: true, priceAtTime: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 10,
  });

  const result = [];

  for (const item of items) {
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: item.menuItemId },
      select: { name: true },
    });

    const rows = await prisma.orderItem.findMany({
      where: { menuItemId: item.menuItemId, order: { status: { not: 'CANCELLED' } } },
      select: { priceAtTime: true, quantity: true },
    });
    const totalRevenue = rows.reduce((acc, r) => acc + parseFloat(r.priceAtTime) * r.quantity, 0);

    result.push({
      menuItemId: item.menuItemId,
      name: menuItem?.name ?? 'Unknown',
      totalQuantitySold: item._sum.quantity,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    });
  }

  return result;
};

const getDashboardSummary = async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    todaySessions,
    totalTables,
    occupiedTables,
    pendingOrders,
    readyOrders,
    servedOrders,
  ] = await Promise.all([
    prisma.session.findMany({
      where: { status: 'CLOSED', closedAt: { gte: todayStart } },
      include: {
        orders: {
          where: { status: { not: 'CANCELLED' } },
          include: { items: true },
        },
      },
    }),
    prisma.restaurantTable.count(),
    prisma.restaurantTable.count({ where: { status: 'OCCUPIED' } }),
    prisma.order.count({ where: { status: 'PENDING', session: { status: 'ACTIVE' } } }),
    prisma.order.count({ where: { status: 'READY', session: { status: 'ACTIVE' } } }),
    prisma.order.count({ where: { status: 'SERVED', session: { status: 'ACTIVE' } } }),
  ]);

  let totalSalesToday = 0;
  for (const session of todaySessions) {
    for (const order of session.orders) {
      for (const item of order.items) {
        totalSalesToday += parseFloat(item.priceAtTime) * item.quantity;
      }
    }
  }

  return {
    totalSalesToday: parseFloat(totalSalesToday.toFixed(2)),
    totalTables,
    occupiedTables,
    availableTables: totalTables - occupiedTables,
    pendingOrders,
    readyOrders,
    servedOrders,
  };
};

module.exports = { getDailySales, getTopItems, getDashboardSummary };
