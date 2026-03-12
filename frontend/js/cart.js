let cartProducts = {};

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
});

async function loadCart() {
  const container = document.getElementById('cart-items');
  const summaryEl = document.getElementById('cart-summary');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
        </svg>
        <h3>Il carrello è vuoto</h3>
        <p>Esplora la vetrina per aggiungere prodotti</p>
        <a href="index.html" class="btn btn-primary mt-2">Vai alla Vetrina</a>
      </div>
    `;
    if (summaryEl) summaryEl.style.display = 'none';
    return;
  }

  container.innerHTML = '<div class="spinner"></div>';

  // Fetch product details from server
  try {
    const productIds = cart.map(i => i.product_id);
    const res = await fetch(`${API_BASE_URL}/products`);
    const allProducts = await res.json();

    cartProducts = {};
    allProducts.forEach(p => {
      cartProducts[p.id] = p;
    });

    renderCart();
  } catch {
    container.innerHTML = '<p class="text-center text-secondary">Errore nel caricamento del carrello</p>';
  }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const summaryEl = document.getElementById('cart-summary');
  const cart = getCart();

  if (cart.length === 0) {
    loadCart();
    return;
  }

  let total = 0;
  let html = '';

  for (const item of cart) {
    const product = cartProducts[item.product_id];
    if (!product) continue;

    const price = product.discounted_price || product.price;
    const subtotal = price * item.quantity;
    total += subtotal;

    html += `
      <div class="cart-item">
        <img src="${escapeHtml(product.image_url)}" alt="" class="cart-item-img" onerror="this.src='https://placehold.co/80x80/1a1a2e/444?text=?'">
        <div class="cart-item-info">
          <h4>${escapeHtml(product.name)}</h4>
          <span class="price">${formatPrice(price)}</span>
        </div>
        <div class="cart-qty">
          <button onclick="changeQty('${product.id}', -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQty('${product.id}', 1)">+</button>
        </div>
        <span class="cart-item-total">${formatPrice(subtotal)}</span>
        <button class="cart-item-remove" onclick="removeFromCart('${product.id}')" title="Rimuovi">✕</button>
      </div>
    `;
  }

  container.innerHTML = html;

  if (summaryEl) {
    summaryEl.style.display = 'flex';
    document.getElementById('cart-total').innerHTML = `Totale: <span>${formatPrice(total)}</span>`;
  }
}

function changeQty(productId, delta) {
  const cart = getCart();
  const item = cart.find(i => i.product_id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    saveCart(cart.filter(i => i.product_id !== productId));
  } else {
    saveCart(cart);
  }
  renderCart();
}

function removeFromCart(productId) {
  const cart = getCart().filter(i => i.product_id !== productId);
  saveCart(cart);
  if (cart.length === 0) {
    loadCart();
  } else {
    renderCart();
  }
  showToast('Prodotto rimosso dal carrello', 'info');
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
