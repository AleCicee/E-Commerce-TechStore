document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();

  // If already logged in, redirect
  const isLoginPage = window.location.pathname.includes('login');
  const isRegisterPage = window.location.pathname.includes('register');
  const isForgotPage = window.location.pathname.includes('forgot-password');
  const isResetPage = window.location.pathname.includes('reset-password');
  if (user && (isLoginPage || isRegisterPage || isForgotPage || isResetPage)) {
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

  // Forgot password form
  const forgotForm = document.getElementById('forgot-password-form');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = forgotForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Invio in corso...';

      try {
        const email = document.getElementById('forgot-email').value.trim().toLowerCase();

        const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        showToast(data.message || 'Se l\'email esiste, riceverai un link di reset.', 'success');
        forgotForm.reset();
      } catch (err) {
        showToast(err.message || 'Errore durante l\'invio del link', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Invia link di reset';
      }
    });
  }

  // Reset password form
  const resetForm = document.getElementById('reset-password-form');
  if (resetForm) {
    resetForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = resetForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Aggiornamento...';

      try {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        const email = params.get('email');
        const password = document.getElementById('reset-password').value;
        const confirmPassword = document.getElementById('reset-confirm-password').value;

        if (!token || !email) {
          throw new Error('Link non valido o incompleto');
        }

        if (password !== confirmPassword) {
          throw new Error('Le password non coincidono');
        }

        const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, email, password })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        showToast('Password aggiornata con successo. Ora effettua il login.', 'success');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1000);
      } catch (err) {
        showToast(err.message || 'Errore durante il reset della password', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Aggiorna password';
      }
    });
  }
});
