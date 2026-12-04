const CART_STORAGE_KEY = 'amazon-cart';

function loadCart() {
  const savedCart = localStorage.getItem(CART_STORAGE_KEY);
  if (!savedCart) {
    return [];
  }

  const parsedCart = JSON.parse(savedCart);
  if (!Array.isArray(parsedCart) || parsedCart.some((item) => (
    !item ||
    typeof item.productId !== 'string' ||
    !Number.isInteger(item.quantity) ||
    item.quantity < 1
  ))) {
    throw new Error('Saved cart data is invalid. Clear the amazon-cart browser storage and reload.');
  }

  return parsedCart;
}

export const cart = loadCart();

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

export function addToCart(productId, quantity = 1) {
  if (typeof productId !== 'string' || productId.length === 0) {
    throw new TypeError('A product ID is required to add an item to the cart.');
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError('Quantity must be a positive whole number.');
  }

  const matchingItem = cart.find((item) => item.productId === productId);
  if (matchingItem) {
    matchingItem.quantity += quantity;
  } else {
    cart.push({
      productId,
      quantity,
      deliveryOption: 0
    });
  }

  saveCart();
}

export function updateCartQuantity(productId, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError('Quantity must be a positive whole number.');
  }

  const matchingItem = cart.find((item) => item.productId === productId);
  if (!matchingItem) {
    return;
  }

  matchingItem.quantity = quantity;
  saveCart();
}

export function removeFromCart(productId) {
  const itemIndex = cart.findIndex((item) => item.productId === productId);
  if (itemIndex === -1) {
    return;
  }

  cart.splice(itemIndex, 1);
  saveCart();
}

export function clearCart() {
  cart.splice(0, cart.length);
  saveCart();
}

export function updateDeliveryOption(productId, deliveryOption) {
  if (!Number.isInteger(deliveryOption) || deliveryOption < 0) {
    throw new RangeError('Delivery option must be a non-negative whole number.');
  }

  const matchingItem = cart.find((item) => item.productId === productId);
  if (!matchingItem) {
    return;
  }

  matchingItem.deliveryOption = deliveryOption;
  saveCart();
}
