function formatMoney(cents) {
  return '$' + (cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function openCart() {
  document.getElementById('cart-drawer').classList.add('cart-drawer--open');
  document.body.style.overflow = 'hidden';
  fetchCart();
}

function closeCart() {
  document.getElementById('cart-drawer').classList.remove('cart-drawer--open');
  document.body.style.overflow = '';
}

function fetchCart() {
  document.getElementById('cart-loading').style.display = 'flex';
  document.getElementById('cart-items').innerHTML = '';
  document.getElementById('cart-footer').style.display = 'none';
  document.getElementById('cart-empty').style.display = 'none';

  fetch('/cart.js')
    .then(r => r.json())
    .then(cart => renderCart(cart));
}

function renderCart(cart) {
  document.getElementById('cart-loading').style.display = 'none';

  if (cart.item_count === 0) {
    document.getElementById('cart-empty').style.display = 'flex';
    return;
  }

  document.getElementById('cart-footer').style.display = 'block';
  document.getElementById('cart-subtotal').textContent = formatMoney(cart.total_price);

  const html = cart.items.map(item => `
    <div class="cart-item" id="cart-item-${item.key}">
      <img class="cart-item__img" src="${item.image}" alt="${item.title}">
      <div class="cart-item__info">
        <p class="cart-item__title">${item.product_title}</p>
        ${item.variant_title !== 'Default Title' ? `<p class="cart-item__variant">${item.variant_title}</p>` : ''}
        <div class="cart-item__qty">
          <button class="cart-item__qty-btn" onclick="updateQty('${item.key}', ${item.quantity - 1})">−</button>
          <span class="cart-item__qty-num">${item.quantity}</span>
          <button class="cart-item__qty-btn" onclick="updateQty('${item.key}', ${item.quantity + 1})">+</button>
        </div>
      </div>
      <div class="cart-item__right">
        <span class="cart-item__price">${formatMoney(item.line_price)}</span>
        <button class="cart-item__remove" onclick="updateQty('${item.key}', 0)">Remove</button>
      </div>
    </div>
  `).join('');

  document.getElementById('cart-items').innerHTML = html;
  updateCartCount(cart.item_count);
}

function updateQty(key, qty) {
  fetch('/cart/change.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: key, quantity: qty })
  })
  .then(r => r.json())
  .then(cart => renderCart(cart));
}

function addToCart(variantId, quantity) {
  fetch('/cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: variantId, quantity: quantity })
  })
  .then(r => r.json())
  .then(() => {
    openCart();
  });
}

function updateCartCount(count) {
  const badges = document.querySelectorAll('.cart-count');
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'flex' : 'none';
  });
}

// Intercept Add to Cart form
document.addEventListener('DOMContentLoaded', function() {
  const form = document.querySelector('.pp__form');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const variantId = form.querySelector('[name=id]').value;
      const quantity = parseInt(form.querySelector('[name=quantity]').value) || 1;
      const btn = form.querySelector('.pp__add-to-cart');
      btn.textContent = 'Adding...';
      btn.disabled = true;
      addToCart(variantId, quantity);
      setTimeout(() => {
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg> Add to Cart`;
        btn.disabled = false;
      }, 1000);
    });
  }

  // Cart icon click
  document.querySelectorAll('[data-cart-trigger]').forEach(el => {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      openCart();
    });
  });
});