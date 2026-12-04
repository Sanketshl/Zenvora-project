import {cart} from '../data/cart.js';
import {orders} from '../data/orders.js';

document.querySelector('.js-cart-quantity').textContent =
  cart.reduce((total, item) => total + item.quantity, 0);

const params = new URLSearchParams(window.location.search);
const order = orders.find((savedOrder) => savedOrder.id === params.get('orderId'));
const productId = params.get('productId');
const trackedItems = order
  ? order.items.filter((item) => !productId || item.productId === productId)
  : [];
const tracking = document.querySelector('.js-order-tracking');

if (!order || trackedItems.length === 0) {
  tracking.innerHTML = `
    <p>We could not find that order.</p>
    <a class="link-primary" href="orders.html">View all orders</a>
  `;
} else {
  tracking.innerHTML = `
    <a class="back-to-orders-link link-primary" href="orders.html">View all orders</a>
    <div class="tracking-order-id">Order ID: ${order.id}</div>
    ${trackedItems.map((item) => `
      <section class="tracked-item">
        <div class="delivery-date">Arriving on ${item.deliveryDate}</div>
        <div class="product-info">${item.productName}</div>
        <div class="product-info">Quantity: ${item.quantity}</div>
        <img class="product-image" src="${item.image}" alt="${item.productName}">
        <div class="progress-labels-container">
          <div class="progress-label current-status">Preparing</div>
          <div class="progress-label">Shipped</div>
          <div class="progress-label">Delivered</div>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar preparing-progress"></div>
        </div>
      </section>
    `).join('')}
  `;
}
