document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();

  // If already logged in, redirect
  const isLoginPage = window.location.pathname.includes('login');
  const isRegisterPage = window.location.pathname.includes('register');
  if (user && (isLoginPage || isRegisterPage)) {
    window.location.href = 'index.html';
    return;
  }

  // Login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Accesso in corso...';

      try {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        localStorage.setItem('token', data.token);
        showToast('Accesso effettuato!', 'success');
        setTimeout(() => window.location.href = 'index.html', 500);
      } catch (err) {
        showToast(err.message || 'Errore durante il login', 'error');
        btn.disabled = false;
        btn.textContent = 'Accedi';
      }
    });
  }

  // Register form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = registerForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Registrazione...';

      try {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (password !== confirmPassword) {
          throw new Error('Le password non coincidono');
        }

        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, name })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        localStorage.setItem('token', data.token);
        showToast('Registrazione completata!', 'success');
        setTimeout(() => window.location.href = 'index.html', 500);
      } catch (err) {
        showToast(err.message || 'Errore durante la registrazione', 'error');
        btn.disabled = false;
        btn.textContent = 'Registrati';
      }
    });
  }
});
