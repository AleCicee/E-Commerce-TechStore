document.addEventListener('DOMContentLoaded', () => {
  if (!isAdmin()) {
    showToast('Accesso riservato agli amministratori', 'error');
    setTimeout(() => window.location.href = 'index.html', 1000);
    return;
  }

  initTabs();
  loadAdminProducts();
  loadAdminDiscounts();
  loadAdminOrders();

  // Product form
  const prodForm = document.getElementById('product-form');
  if (prodForm) prodForm.addEventListener('submit', handleProductSubmit);

  // Discount form
  const discForm = document.getElementById('discount-form');
  if (discForm) discForm.addEventListener('submit', handleDiscountSubmit);
});

/* ========== TABS ========== */
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

/* ========== PRODUCTS ========== */
async function loadAdminProducts() {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6"><div class="spinner"></div></td></tr>';

  try {
    const res = await fetch(`${API_BASE_URL}/products`);
    const products = await res.json();

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-secondary" style="padding:40px">Nessun prodotto</td></tr>';
      return;
    }

    tbody.innerHTML = products.map(p => `
      <tr>
        <td>
          <div class="admin-product-row">
            <img src="${escapeHtml(p.image_url)}" alt="" onerror="this.src='https://placehold.co/50x50/1a1a2e/444?text=?'">
            <div>
              <strong>${escapeHtml(p.name)}</strong>
              <div style="font-size:0.75rem;color:var(--text-tertiary)">${escapeHtml(p.category || '')}</div>
            </div>
          </div>
        </td>
        <td>${formatPrice(p.price)}</td>
        <td>${p.discount ? `<span class="badge badge-elaborazione">-${p.discount.percentage}%</span>` : '—'}</td>
        <td>${p.discounted_price ? formatPrice(p.discounted_price) : '—'}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">Elimina</button>
        </td>
      </tr>
    `).join('');

    // Also populate discount product select
    const select = document.getElementById('discount-product');
    if (select) {
      select.innerHTML = '<option value="">Seleziona prodotto...</option>' +
        products.map(p => `<option value="${p.id}">${escapeHtml(p.name)} (${formatPrice(p.price)})</option>`).join('');
    }
  } catch {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-secondary">Errore nel caricamento</td></tr>';
  }
}

async function handleProductSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;

  try {
    let imageUrl = '';

    // Upload image if present
    const fileInput = document.getElementById('product-image');
    if (fileInput && fileInput.files[0]) {
      const formData = new FormData();
      formData.append('image', fileInput.files[0]);

      const uploadRes = await fetchWithAuth(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error);
      imageUrl = uploadData.url;
    }

    const productData = {
      name: document.getElementById('product-name').value.trim(),
      description: document.getElementById('product-description').value.trim(),
      price: parseFloat(document.getElementById('product-price').value),
      category: document.getElementById('product-category').value.trim(),
      image_url: imageUrl || document.getElementById('product-image-url').value.trim()
    };

    if (!productData.name || !productData.price) {
      throw new Error('Nome e prezzo sono obbligatori');
    }

    const res = await fetchWithAuth(`${API_BASE_URL}/products`, {
      method: 'POST',
      body: JSON.stringify(productData)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    showToast('Prodotto creato con successo!', 'success');
    e.target.reset();
    loadAdminProducts();
  } catch (err) {
    showToast(err.message || 'Errore nella creazione del prodotto', 'error');
  } finally {
    btn.disabled = false;
  }
}

async function deleteProduct(id) {
  if (!confirm('Sei sicuro di voler eliminare questo prodotto?')) return;

  try {
    const res = await fetchWithAuth(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    showToast('Prodotto eliminato', 'success');
    loadAdminProducts();
  } catch (err) {
    showToast(err.message || 'Errore nell\'eliminazione', 'error');
  }
}

/* ========== DISCOUNTS ========== */
async function loadAdminDiscounts() {
  const tbody = document.getElementById('admin-discounts-tbody');
  if (!tbody) return;

  try {
    const res = await fetchWithAuth(`${API_BASE_URL}/discounts/all`);
    const discounts = await res.json();

    if (!discounts || discounts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary" style="padding:40px">Nessuno sconto</td></tr>';
      return;
    }

    tbody.innerHTML = discounts.map(d => `
      <tr>
        <td>${d.products ? escapeHtml(d.products.name) : 'N/A'}</td>
        <td><span class="badge badge-elaborazione">-${d.percentage}%</span></td>
        <td>${d.start_date}</td>
        <td>${d.end_date}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteDiscount('${d.id}')">Elimina</button>
        </td>
      </tr>
    `).join('');
  } catch {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary">Errore</td></tr>';
  }
}

async function handleDiscountSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;

  try {
    const discountData = {
      product_id: document.getElementById('discount-product').value,
      percentage: parseInt(document.getElementById('discount-percentage').value),
      start_date: document.getElementById('discount-start').value,
      end_date: document.getElementById('discount-end').value
    };

    if (!discountData.product_id || !discountData.percentage || !discountData.start_date || !discountData.end_date) {
      throw new Error('Tutti i campi sono obbligatori');
    }

    const res = await fetchWithAuth(`${API_BASE_URL}/discounts`, {
      method: 'POST',
      body: JSON.stringify(discountData)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    showToast('Sconto creato!', 'success');
    e.target.reset();
    loadAdminDiscounts();
    loadAdminProducts();
  } catch (err) {
    showToast(err.message || 'Errore nella creazione dello sconto', 'error');
  } finally {
    btn.disabled = false;
  }
}

async function deleteDiscount(id) {
  if (!confirm('Eliminare questo sconto?')) return;

  try {
    const res = await fetchWithAuth(`${API_BASE_URL}/discounts/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Errore');

    showToast('Sconto eliminato', 'success');
    loadAdminDiscounts();
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/* ========== ORDERS ========== */
async function loadAdminOrders() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  try {
    const res = await fetchWithAuth(`${API_BASE_URL}/orders/all`);
    const orders = await res.json();

    if (!orders || orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-secondary" style="padding:40px">Nessun ordine</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(o => {
      const userName = o.users ? `${escapeHtml(o.users.name)} (${escapeHtml(o.users.email)})` : 'N/A';
      const itemCount = o.order_items ? o.order_items.length : 0;
      const badgeClass = getStatusBadgeClass(o.status);

      return `
        <tr>
          <td title="${o.id}">#${o.id.substring(0, 8)}</td>
          <td>${userName}</td>
          <td>${itemCount} prodott${itemCount === 1 ? 'o' : 'i'}</td>
          <td style="font-weight:700">${formatPrice(o.total)}</td>
          <td>
            <select class="form-control" style="padding:8px 12px;font-size:0.8rem;min-width:150px" onchange="updateOrderStatus('${o.id}', this.value)">
              <option value="In elaborazione" ${o.status === 'In elaborazione' ? 'selected' : ''}>In elaborazione</option>
              <option value="Spedito" ${o.status === 'Spedito' ? 'selected' : ''}>Spedito</option>
              <option value="Consegnato" ${o.status === 'Consegnato' ? 'selected' : ''}>Consegnato</option>
              <option value="Annullato" ${o.status === 'Annullato' ? 'selected' : ''}>Annullato</option>
            </select>
          </td>
          <td>${formatDate(o.created_at)}</td>
        </tr>
      `;
    }).join('');
  } catch {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-secondary">Errore</td></tr>';
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    const res = await fetchWithAuth(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Errore');

    showToast(`Stato aggiornato a "${status}"`, 'success');
  } catch (err) {
    showToast(err.message || 'Errore nell\'aggiornamento', 'error');
    loadAdminOrders();
  }
}

/* ========== UTILS ========== */
function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
