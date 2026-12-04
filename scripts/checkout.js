import {
  cart,
  clearCart,
  removeFromCart,
  updateCartQuantity,
  updateDeliveryOption
} from '../data/cart.js';
import {
  convertUsdCentsToRupeesPaise,
  formatInRupees,
  formatRupeesPaise
} from '../data/currency.js';
import {saveOrder} from '../data/orders.js';
import {products} from '../data/products.js';

const deliveryOptions = [
  {id: 0, days: 7, priceCents: 0},
  {id: 1, days: 4, priceCents: 499},
  {id: 2, days: 2, priceCents: 999}
];

function getDeliveryDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function calculateOrderTotals() {
  const subtotalPaise = cart.reduce((total, item) => {
    const product = getProduct(item.productId);
    return total + (product
      ? convertUsdCentsToRupeesPaise(product.priceCents) * item.quantity
      : 0);
  }, 0);
  const shippingPaise = cart.reduce((total, item) => {
    const option = deliveryOptions[item.deliveryOption ?? 0] ?? deliveryOptions[0];
    return total + convertUsdCentsToRupeesPaise(option.priceCents) * item.quantity;
  }, 0);
  const totalBeforeTaxPaise = subtotalPaise + shippingPaise;
  const taxPaise = Math.round(totalBeforeTaxPaise * 0.1);

  return {
    subtotalPaise,
    shippingPaise,
    totalBeforeTaxPaise,
    taxPaise,
    orderTotalPaise: totalBeforeTaxPaise + taxPaise
  };
}

function renderCheckout() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector('.js-items-count').textContent =
    `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;

  const orderSummary = document.querySelector('.js-order-summary');
  orderSummary.innerHTML = cart.map((cartItem) => {
    const product = getProduct(cartItem.productId);
    if (!product) {
      return '';
    }

    const selectedOption = cartItem.deliveryOption ?? 0;
    const deliveryDate = getDeliveryDate(
      deliveryOptions[selectedOption]?.days ?? deliveryOptions[0].days
    );
    const optionsHTML = deliveryOptions.map((option) => `
      <label class="delivery-option">
        <input
          type="radio"
          class="delivery-option-input"
          name="delivery-option-${product.id}"
          value="${option.id}"
          data-delivery-option
          ${option.id === selectedOption ? 'checked' : ''}
        >
        <span>
          <span class="delivery-option-date">${getDeliveryDate(option.days)}</span>
          <span class="delivery-option-price">
            ${option.priceCents === 0 ? 'FREE Shipping' : `${formatInRupees(option.priceCents)} - Shipping`}
          </span>
        </span>
      </label>
    `).join('');

    return `
      <div class="cart-item-container" data-product-id="${product.id}">
        <div class="delivery-date">Delivery date: ${deliveryDate}</div>
        <div class="cart-item-details-grid">
          <img class="product-image" src="${product.image}" alt="${product.name}">
          <div class="cart-item-details">
            <div class="product-name">${product.name}</div>
            <div class="product-price">${formatInRupees(product.priceCents)}</div>
            <div class="product-quantity">
              <div class="quantity-display">
                <span>Quantity: <span class="quantity-label">${cartItem.quantity}</span></span>
                <button class="link-primary quantity-action js-update-quantity" type="button">Update</button>
                <button class="link-primary quantity-action js-delete-product" type="button">Delete</button>
              </div>
              <form class="quantity-edit js-quantity-edit" hidden>
                <label>
                  Quantity
                  <input
                    class="js-quantity-input"
                    type="number"
                    min="1"
                    step="1"
                    value="${cartItem.quantity}"
                    required
                  >
                </label>
                <button class="link-primary quantity-action js-save-quantity" type="submit">Save</button>
                <button class="link-primary quantity-action js-cancel-update" type="button">Cancel</button>
              </form>
            </div>
          </div>
          <div class="delivery-options">
            <div class="delivery-options-title">Choose a delivery option:</div>
            ${optionsHTML}
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (cart.length === 0) {
    orderSummary.innerHTML = '<p class="empty-cart-message">Your cart is empty.</p>';
  }

  renderPaymentSummary();
}

function renderPaymentSummary() {
  const totals = calculateOrderTotals();

  document.querySelector('.js-payment-summary').innerHTML = `
    <div class="payment-summary-title">Order Summary</div>
    <div class="payment-summary-row">
      <div>Items (${cart.reduce((total, item) => total + item.quantity, 0)}):</div>
      <div class="payment-summary-money">${formatRupeesPaise(totals.subtotalPaise)}</div>
    </div>
    <div class="payment-summary-row">
      <div>Shipping &amp; handling:</div>
      <div class="payment-summary-money">${formatRupeesPaise(totals.shippingPaise)}</div>
    </div>
    <div class="payment-summary-row subtotal-row">
      <div>Total before tax:</div>
      <div class="payment-summary-money">${formatRupeesPaise(totals.totalBeforeTaxPaise)}</div>
    </div>
    <div class="payment-summary-row">
      <div>Estimated tax (10%):</div>
      <div class="payment-summary-money">${formatRupeesPaise(totals.taxPaise)}</div>
    </div>
    <div class="payment-summary-row total-row">
      <div>Order total:</div>
      <div class="payment-summary-money">${formatRupeesPaise(totals.orderTotalPaise)}</div>
    </div>
    <button class="place-order-button button-primary" type="button" ${cart.length === 0 ? 'disabled' : ''}>
      Place your order
    </button>
  `;
}

function placeOrder() {
  const orderItems = cart.map((cartItem) => {
    const product = getProduct(cartItem.productId);
    if (!product) {
      return null;
    }

    const option = deliveryOptions[cartItem.deliveryOption ?? 0] ?? deliveryOptions[0];
    return {
      productId: product.id,
      productName: product.name,
      image: product.image,
      priceRupeesPaise: convertUsdCentsToRupeesPaise(product.priceCents),
      quantity: cartItem.quantity,
      deliveryDate: getDeliveryDate(option.days)
    };
  }).filter(Boolean);

  if (orderItems.length === 0) {
    return;
  }

  const order = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    placedAt: new Date().toISOString(),
    totalRupeesPaise: calculateOrderTotals().orderTotalPaise,
    items: orderItems
  };

  saveOrder(order);
  clearCart();
  window.location.href = `tracking.html?orderId=${encodeURIComponent(order.id)}`;
}

document.querySelector('.js-order-summary').addEventListener('click', (event) => {
  const productContainer = event.target.closest('[data-product-id]');
  if (!productContainer) {
    return;
  }

  const productId = productContainer.dataset.productId;

  if (event.target.closest('.js-delete-product')) {
    removeFromCart(productId);
    renderCheckout();
  } else if (event.target.closest('.js-update-quantity')) {
    productContainer.querySelector('.js-quantity-edit').hidden = false;
    productContainer.querySelector('.quantity-display').hidden = true;
    productContainer.querySelector('.js-quantity-input').focus();
  } else if (event.target.closest('.js-cancel-update')) {
    productContainer.querySelector('.js-quantity-edit').hidden = true;
    productContainer.querySelector('.quantity-display').hidden = false;
  }
});

document.querySelector('.js-order-summary').addEventListener('submit', (event) => {
  if (!event.target.matches('.js-quantity-edit')) {
    return;
  }

  event.preventDefault();
  const productContainer = event.target.closest('[data-product-id]');
  const quantity = Number(event.target.querySelector('.js-quantity-input').value);
  updateCartQuantity(productContainer.dataset.productId, quantity);
  renderCheckout();
});

document.querySelector('.js-order-summary').addEventListener('change', (event) => {
  if (!event.target.matches('[data-delivery-option]')) {
    return;
  }

  const productContainer = event.target.closest('[data-product-id]');
  updateDeliveryOption(productContainer.dataset.productId, Number(event.target.value));
  renderCheckout();
});

document.querySelector('.js-payment-summary').addEventListener('click', (event) => {
  if (event.target.closest('.place-order-button') && cart.length > 0) {
    placeOrder();
  }
});

renderCheckout();
