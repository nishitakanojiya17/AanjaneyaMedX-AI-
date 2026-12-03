/**
 * MedX AI — Demo Authentication & Lightweight Session State
 * States: NOT_AUTHENTICATED | AUTHENTICATED
 * Never stores medical files, reports, or passwords.
 */

const SESSION_KEY = 'medx_demo_session';

export function getAuthState() {
  const active =
    sessionStorage.getItem(SESSION_KEY) === 'AUTHENTICATED' ||
    localStorage.getItem(SESSION_KEY) === 'AUTHENTICATED';
  return active ? 'AUTHENTICATED' : 'NOT_AUTHENTICATED';
}

export function isAuthenticated() {
  return getAuthState() === 'AUTHENTICATED';
}

export function loginDemoSession(rememberMe = false) {
  sessionStorage.setItem(SESSION_KEY, 'AUTHENTICATED');
  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, 'AUTHENTICATED');
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function logoutDemoSession() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  const logoutUrl = (window.MEDX_ROUTES && window.MEDX_ROUTES.logout) || 'login.html?loggedOut=1';
  window.location.href = logoutUrl;
}

export function requireDemoAuth() {
  // If Flask has already authenticated the user (MEDX_USER injected by Jinja2),
  // skip the localStorage check entirely — Flask-Login is the authority.
  if (window.MEDX_USER && window.MEDX_USER.authenticated === true) {
    return true;
  }
  if (!isAuthenticated()) {
    const loginUrl = (window.MEDX_ROUTES && window.MEDX_ROUTES.login) || 'login.html';
    const current = window.location.pathname.split('/').pop() || 'dashboard';
    window.location.href = `${loginUrl}?redirect=${encodeURIComponent(current)}`;
    return false;
  }
  return true;
}

export function initLoginPage() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const togglePwdBtn = document.getElementById('togglePasswordBtn');
  const rememberCheck = document.getElementById('rememberMe');
  const signInBtn = document.getElementById('signInSubmitBtn');
  const demoBtn = document.getElementById('demoLoginBtn');
  const logoutNotice = document.getElementById('logoutNotice');

  const params = new URLSearchParams(window.location.search);
  const redirectTarget = params.get('redirect') || 'dashboard.html';

  if (params.get('loggedOut') === '1' && logoutNotice) {
    logoutNotice.hidden = false;
  }

  // If already authenticated, proceed directly
  if (isAuthenticated() && params.get('loggedOut') !== '1') {
    window.location.href = redirectTarget;
    return;
  }

  // Password visibility toggle
  if (togglePwdBtn && passwordInput) {
    togglePwdBtn.addEventListener('click', () => {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      togglePwdBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      togglePwdBtn.setAttribute('aria-pressed', String(isHidden));
    });
  }

  const clearErrors = () => {
    emailInput?.classList.remove('is-invalid');
    passwordInput?.classList.remove('is-invalid');
    if (emailError) emailError.textContent = '';
    if (passwordError) passwordError.textContent = '';
  };

  const completeLogin = (btnEl) => {
    if (btnEl) {
      btnEl.classList.add('is-loading');
      btnEl.innerHTML = '<span class="spinner-sm" aria-hidden="true"></span><span>Signing in...</span>';
    }
    loginDemoSession(Boolean(rememberCheck?.checked));
    setTimeout(() => {
      window.location.href = redirectTarget;
    }, 650);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const emailVal = (emailInput?.value || '').trim();
    const pwdVal = passwordInput?.value || '';
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

    let hasError = false;
    if (!emailVal || !emailValid) {
      emailInput?.classList.add('is-invalid');
      if (emailError) emailError.textContent = 'Please enter a valid email address.';
      hasError = true;
    }

    if (!pwdVal.trim()) {
      passwordInput?.classList.add('is-invalid');
      if (passwordError) passwordError.textContent = 'Password is required.';
      hasError = true;
    }

    if (hasError) return;
    completeLogin(signInBtn);
  });

  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      clearErrors();
      completeLogin(demoBtn);
    });
  }
}
