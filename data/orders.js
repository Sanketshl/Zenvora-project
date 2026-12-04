const ORDERS_STORAGE_KEY = 'amazon-orders';

function loadOrders() {
  const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
  return savedOrders ? JSON.parse(savedOrders) : [];
}

export const orders = loadOrders();

export function saveOrder(order) {
  orders.unshift(order);
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}
