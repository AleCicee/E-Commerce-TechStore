document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  if (!user) {
    showToast('Effettua il login per procedere al checkout', 'error');
    setTimeout(() => window.location.href = 'login.html', 1000);
    return;
  }

  loadCheckout();

  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', submitOrder);
  }
});

async function loadCheckout() {
  const cart = getCart();
  const itemsContainer = document.getElementById('checkout-items');
  const totalEl = document.getElementById('checkout-total');

  if (cart.length === 0) {
    showToast('Il carrello è vuoto', 'error');
    setTimeout(() => window.location.href = 'index.html', 1000);
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/products`);
    const allProducts = await res.json();
    const productsMap = {};
    allProducts.forEach(p => productsMap[p.id] = p);

    let total = 0;
    let html = '';

    for (const item of cart) {
      const product = productsMap[item.product_id];
      if (!product) continue;

      const price = product.discounted_price || product.price;
      const subtotal = price * item.quantity;
      total += subtotal;

      html += `
        <div class="checkout-item">
          <img src="${escapeHtml(product.image_url)}" alt="" onerror="this.src='https://placehold.co/48x48/1a1a2e/444?text=?'">
          <div class="checkout-item-info">
            <h4>${escapeHtml(product.name)}</h4>
            <span>Qtà: ${item.quantity}</span>
          </div>
          <span class="checkout-item-price">${formatPrice(subtotal)}</span>
        </div>
      `;
    }

    if (itemsContainer) itemsContainer.innerHTML = html;
    if (totalEl) totalEl.textContent = formatPrice(total);
  } catch {
    showToast('Errore nel caricamento del riepilogo', 'error');
  }
}

async function submitOrder(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Invio ordine...';

  try {
    const cart = getCart();
    if (cart.length === 0) throw new Error('Carrello vuoto');

    const res = await fetchWithAuth(`${API_BASE_URL}/orders`, {
      method: 'POST',
      body: JSON.stringify({ items: cart })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    // Clear cart
    localStorage.removeItem('cart');
    updateCartBadge();

    // Show confirmation
    document.querySelector('.checkout-page').innerHTML = `
      <div class="confirmation-page anim-scale-in">
        <div class="check-icon">✓</div>
        <h2>Ordine Confermato!</h2>
        <p class="text-secondary mt-1">Il tuo ordine è stato ricevuto ed è in elaborazione.</p>
        <p class="mt-2" style="font-size:0.9rem;color:var(--text-tertiary)">ID Ordine: ${data.id ? data.id.substring(0, 8) : 'N/A'}...</p>
        <div style="margin-top:28px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <a href="orders.html" class="btn btn-primary">I Miei Ordini</a>
          <a href="index.html" class="btn btn-secondary">Continua lo Shopping</a>
        </div>
      </div>
    `;
  } catch (err) {
    showToast(err.message || 'Errore nella creazione dell\'ordine', 'error');
    btn.disabled = false;
    btn.textContent = 'Conferma Ordine';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
