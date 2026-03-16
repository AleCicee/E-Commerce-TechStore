/* ========== AUTH HELPERS ========== */
function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // Check expiry
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function isAdmin() {
  const user = getUser();
  return user && user.role === 'admin';
}

function logout() {
  localStorage.removeItem('token');
  window.location.href = 'index.html';
}

/* ========== FETCH ========== */
async function fetchWithAuth(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Remove Content-Type for FormData (browser sets it with boundary)
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
    return;
  }

  return res;
}

/* ========== FORMATTING ========== */
function formatPrice(n) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(n);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/* ========== TOAST ========== */
function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3200);
}

/* ========== CART HELPERS ========== */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find(i => i.product_id === productId);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ product_id: productId, quantity: 1 });
  }
  saveCart(cart);
  showToast('Prodotto aggiunto al carrello', 'success');
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const cart = getCart();
  const total = cart.reduce((sum, i) => sum + i.quantity, 0);
  if (total > 0) {
    badge.textContent = total;
    badge.style.display = '';
  } else {
    badge.textContent = '';
    badge.style.display = 'none';
  }
}

/* ========== STATUS BADGE ========== */
function getStatusBadgeClass(status) {
  const map = {
    'In elaborazione': 'badge-elaborazione',
    'Spedito': 'badge-spedito',
    'Consegnato': 'badge-consegnato',
    'Annullato': 'badge-annullato'
  };
  return map[status] || 'badge-elaborazione';
}

/* ========== NAVBAR ========== */
function initNavbar() {
  const user = getUser();

  // Show/hide auth-only links
  const ordersLink = document.querySelector('.nav-orders-link');
  const adminLink = document.querySelector('.nav-admin-link');
  const loginBtn = document.querySelector('.nav-login-btn');
  const registerBtn = document.querySelector('.nav-register-btn');
  const logoutBtn = document.querySelector('.nav-logout-btn');

  if (user) {
    if (ordersLink) ordersLink.style.display = '';
    if (loginBtn) loginBtn.style.display = 'none';
    if (registerBtn) registerBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = '';
  }

  if (isAdmin() && adminLink) {
    adminLink.style.display = '';
  }

  // Cart badge
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const cart = getCart();
    const count = cart.reduce((s, i) => s + i.quantity, 0);
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = '';
    }
  }

  // Hamburger toggle
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navbar-links');
  const navActions = document.getElementById('navbar-actions');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      if (navLinks) navLinks.classList.toggle('open');
      if (navActions) navActions.classList.toggle('open');
    });
  }
}

/* ========== BACKEND WAKE-UP ========== */
async function pingBackendOnLoad() {
  if (typeof BACKEND_BASE_URL === 'undefined') return;

  const doPing = async (timeoutMs) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      await fetch(`${BACKEND_BASE_URL}/api/health`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  };

  const firstTry = await doPing(10000);
  if (!firstTry) {
    setTimeout(() => {
      doPing(10000).catch(() => {});
    }, 1200);
  }
}

// Init navbar on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  pingBackendOnLoad().catch(() => {});
});
