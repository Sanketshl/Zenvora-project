import {cart, addToCart} from '../data/cart.js';
import {formatInRupees} from '../data/currency.js';
import {products} from '../data/products.js';

window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    window.location.reload();
  }
});

const searchInput = document.querySelector('.search-bar');
const searchQuery = new URLSearchParams(window.location.search).get('search') || '';
const normalizedSearchQuery = searchQuery.trim().toLowerCase();
const visibleProducts = products.filter((product) => {
  const searchableText = `${product.name} ${product.keywords.join(' ')}`.toLowerCase();
  return searchableText.includes(normalizedSearchQuery);
});

searchInput.value = searchQuery;

let productsHTML = '';

visibleProducts.forEach((product) => {
    productsHTML += `   <div class="product-container">
                <div class="product-image-container">
                    <img class="product-image"
                    src="${product.image}">
                </div>

                <div class="product-name limit-text-to-2-lines">
                    ${product.name}
                </div>

                <div class="product-rating-container">
                    <img class="product-rating-stars"
                    src="images/ratings/rating-${product.rating.stars * 10}.png">
                    <div class="product-rating-count link-primary">
                    ${product.rating.count}
                    </div>
                </div>

                <div class="product-price">
                    ${formatInRupees(product.priceCents)}
                </div>

                <div class="product-quantity-container">
                    <select>
                    <option selected value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                    </select>
                </div>

                <div class="product-spacer"></div>

                <div class="added-to-cart">
                    <img src="images/icons/checkmark.png">
                    Added
                </div>

                <button class="add-to-cart-button button-primary js-add-to-cart" data-product-id="${product.id}">
                    Add to Cart
                </button>
                </div> `;

});
if (visibleProducts.length === 0) {
  productsHTML = `
    <div class="no-search-results">
      No products found. <a href="index.html">View all products</a>
    </div>
  `;
}

document.querySelector('.js-products-grid').innerHTML = productsHTML;
   
function getCartQuantity() {

  const cartQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelector('.js-cart-quantity').textContent = cartQuantity;
}

getCartQuantity();

const addedMessageTimeouts = new WeakMap();

document.querySelectorAll('.js-add-to-cart').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = button.dataset.productId;
      const productContainer = button.closest('.product-container');
      const quantity = Number(productContainer.querySelector('select').value);
      addToCart(productId, quantity);
      getCartQuantity();

      const addedMessage = productContainer.querySelector('.added-to-cart');
      addedMessage.style.opacity = '1';

      const existingTimeout = addedMessageTimeouts.get(addedMessage);
      if (existingTimeout) {
        window.clearTimeout(existingTimeout);
      }

      const timeoutId = window.setTimeout(() => {
        addedMessage.style.opacity = '0';
        addedMessageTimeouts.delete(addedMessage);
      }, 2000);

      addedMessageTimeouts.set(addedMessage, timeoutId);
    });
  });
