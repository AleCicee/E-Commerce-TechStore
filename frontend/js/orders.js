document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }
  loadOrders();
});

async function loadOrders() {
  const container = document.getElementById('orders-list');
  if (!container) return;

  container.innerHTML = '<div class="spinner"></div>';

  try {
    const res = await fetchWithAuth(`${API_BASE_URL}/orders/my`);
    const orders = await res.json();

    if (!orders || orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          <h3>Nessun ordine</h3>
          <p>Non hai ancora effettuato ordini</p>
          <a href="index.html" class="btn btn-primary mt-2">Vai alla Vetrina</a>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(order => renderOrderCard(order)).join('');
  } catch {
    container.innerHTML = '<p class="text-center text-secondary">Errore nel caricamento degli ordini</p>';
  }
}

function renderOrderCard(order) {
  const itemCount = order.order_items ? order.order_items.length : 0;
  const badgeClass = getStatusBadgeClass(order.status);

  const itemsHtml = (order.order_items || []).map(item => {
    const pName = item.products ? item.products.name : 'Prodotto';
    const pImg = item.products ? item.products.image_url : '';

    return `
      <div class="order-detail-item">
        <img src="${escapeHtml(pImg)}" alt="" onerror="this.src='https://placehold.co/40x40/1a1a2e/444?text=?'">
        <span style="flex:1">${escapeHtml(pName)}</span>
        <span style="color:var(--text-secondary)">×${item.quantity}</span>
        <span style="font-weight:700">${formatPrice(item.price_at_purchase * item.quantity)}</span>
      </div>
    `;
  }).join('');

  return `
    <div class="order-card glass" onclick="this.classList.toggle('expanded')">
      <div class="order-card-header">
        <div>
          <h4>Ordine #${order.id.substring(0, 8)}...</h4>
          <div class="order-meta">
            <span>${formatDate(order.created_at)}</span>
            <span>${itemCount} prodott${itemCount === 1 ? 'o' : 'i'}</span>
            <span style="font-weight:700">${formatPrice(order.total)}</span>
          </div>
        </div>
        <span class="badge ${badgeClass}">${order.status}</span>
      </div>
      <div class="order-details">
        ${itemsHtml}
      </div>
    </div>
  `;
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
