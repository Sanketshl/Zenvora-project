import {cart} from '../data/cart.js';
import {formatInRupees, formatRupeesPaise} from '../data/currency.js';
import {orders} from '../data/orders.js';

function formatOrderDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

document.querySelector('.js-cart-quantity').textContent =
  cart.reduce((total, item) => total + item.quantity, 0);

const ordersGrid = document.querySelector('.js-orders-grid');

if (orders.length === 0) {
  ordersGrid.innerHTML = '<p>You have not placed any orders yet.</p>';
} else {
  ordersGrid.innerHTML = orders.map((order) => `
    <div class="order-container">
      <div class="order-header">
        <div class="order-header-left-section">
          <div class="order-date">
            <div class="order-header-label">Order Placed:</div>
            <div>${formatOrderDate(order.placedAt)}</div>
          </div>
          <div class="order-total">
            <div class="order-header-label">Total:</div>
            <div>${order.totalRupeesPaise === undefined
              ? formatInRupees(order.totalCents)
              : formatRupeesPaise(order.totalRupeesPaise)}</div>
          </div>
        </div>
        <div class="order-header-right-section">
          <div class="order-header-label">Order ID:</div>
          <div>${order.id}</div>
        </div>
      </div>
      <div class="order-details-grid">
        ${order.items.map((item) => `
          <div class="product-image-container">
            <img src="${item.image}" alt="${item.productName}">
          </div>
          <div class="product-details">
            <div class="product-name">${item.productName}</div>
            <div class="product-delivery-date">Arriving on: ${item.deliveryDate}</div>
            <div class="product-quantity">Quantity: ${item.quantity}</div>
          </div>
          <div class="product-actions">
            <a href="tracking.html?orderId=${encodeURIComponent(order.id)}&amp;productId=${encodeURIComponent(item.productId)}">
              <button class="track-package-button button-secondary" type="button">Track package</button>
            </a>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}
