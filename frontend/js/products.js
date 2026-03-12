let allProducts = [];
let currentCategory = '';
let currentSearch = '';
let currentSort = '';

document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadProducts();

  // Search
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    let timeout;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        currentSearch = e.target.value.trim();
        loadProducts();
      }, 350);
    });
  }

  // Sort
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      loadProducts();
    });
  }
});

async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/products/categories`);
    const categories = await res.json();

    const container = document.getElementById('category-pills');
    if (!container) return;

    container.innerHTML = `<button class="pill active" data-category="">Tutti</button>`;
    categories.forEach(cat => {
      container.innerHTML += `<button class="pill" data-category="${cat}">${cat}</button>`;
    });

    container.addEventListener('click', (e) => {
      if (e.target.classList.contains('pill')) {
        container.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.dataset.category;
        loadProducts();
      }
    });
  } catch { /* ignore */ }
}

async function loadProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.innerHTML = '<div class="spinner"></div>';

  try {
    const params = new URLSearchParams();
    if (currentCategory) params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);
    if (currentSort) params.set('sort', currentSort);

    const res = await fetch(`${API_BASE_URL}/products?${params}`);
    const products = await res.json();
    allProducts = products;

    if (products.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
          </svg>
          <h3>Nessun prodotto trovato</h3>
          <p>Prova a cambiare i filtri di ricerca</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = products.map(p => renderProductCard(p)).join('');
  } catch {
    grid.innerHTML = `<p class="text-center text-secondary" style="grid-column:1/-1">Errore nel caricamento dei prodotti</p>`;
  }
}

function renderProductCard(product) {
  const hasDiscount = product.discount && product.discounted_price;
  const displayPrice = hasDiscount ? product.discounted_price : product.price;

  return `
    <div class="product-card">
      <div class="product-card-img-wrapper">
        <img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.name)}" class="product-card-img" loading="lazy" onerror="this.src='https://placehold.co/600x450/1a1a2e/444?text=Immagine'">
        ${hasDiscount ? `<span class="badge-discount">-${product.discount.percentage}%</span>` : ''}
      </div>
      <div class="product-card-body">
        <span class="product-card-category">${escapeHtml(product.category || '')}</span>
        <h3 class="product-card-name">${escapeHtml(product.name)}</h3>
        <p class="product-card-desc">${escapeHtml(product.description || '')}</p>
      </div>
      <div class="product-card-footer">
        <div class="price-group">
          <span class="price-current">${formatPrice(displayPrice)}</span>
          ${hasDiscount ? `<span class="price-original">${formatPrice(product.price)}</span>` : ''}
        </div>
        <button class="btn btn-primary btn-add-cart" onclick="addToCart('${product.id}')">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/></svg>
          Aggiungi
        </button>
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
