const { getIO } = require('../config/socket');


const emit = (room, event, data) => {
  try {
    getIO().to(room).emit(event, data);
  } catch (err) {
    console.error(`[socket emit] ${event} → ${room} failed:`, err.message);
  }
};


const broadcast = (event, data) => {
  try {
    getIO().emit(event, data);
  } catch (err) {
    console.error(`[socket broadcast] ${event} failed:`, err.message);
  }
};

const emitNewOrder = (order) => {
  emit('role:CHEF',    'newOrder', order);
  emit('role:CASHIER', 'newOrder', order);
};

const emitOrderStatusUpdated = (sessionId, order) => {
  emit(`session:${sessionId}`, 'orderStatusUpdated', order);
  emit('role:CASHIER',         'orderStatusUpdated', order);
  emit('role:ADMIN',           'orderStatusUpdated', order);
};

const emitOrderReady = (order) => {
  emit('role:WAITER', 'orderReady', order);
};

const emitWaiterCalled = (serviceRequest) => {
  emit('role:WAITER', 'waiterCalled', serviceRequest);
};

const emitBillRequested = (serviceRequest) => {
  emit('role:WAITER',  'billRequested', serviceRequest);
  emit('role:CASHIER', 'billRequested', serviceRequest);
};

const emitSessionCheckedOut = (sessionId, data) => {
  emit(`session:${sessionId}`, 'sessionCheckedOut', data);
  emit('role:CASHIER',         'sessionCheckedOut', data);
  emit('role:ADMIN',           'sessionCheckedOut', data);
};

const emitTableStatusUpdated = (tableData) => {
  emit('role:CASHIER', 'tableStatusUpdated', tableData);
  emit('role:ADMIN',   'tableStatusUpdated', tableData);
};

const emitMenuAvailabilityUpdated = (menuItem) => {
  broadcast('menuAvailabilityUpdated', menuItem);
};

module.exports = {
  emitNewOrder,
  emitOrderStatusUpdated,
  emitOrderReady,
  emitWaiterCalled,
  emitBillRequested,
  emitSessionCheckedOut,
  emitTableStatusUpdated,
  emitMenuAvailabilityUpdated,
};
