
const API = 'http://localhost:5001/api';
const FRONTEND_BASE = 'http://localhost:3000';

const loginForm = document.getElementById('adminLoginForm');
const registerForm = document.getElementById('adminRegisterForm');
const tabs = document.querySelectorAll('.auth-tab');
const loginTabButton = document.querySelector('.auth-tab[data-tab="login"]');
const registerTabButton = document.querySelector('.auth-tab[data-tab="register"]');

function showTab(tabName) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));

  const loginEl = document.getElementById('adminLoginForm');
  const registerEl = document.getElementById('adminRegisterForm');
  if (loginEl && registerEl) {
    if (tabName === 'login') {
      loginEl.classList.add('active');
      loginEl.style.display = 'block';
      registerEl.classList.remove('active');
      registerEl.style.display = 'none';
    } else {
      registerEl.classList.add('active');
      registerEl.style.display = 'block';
      loginEl.classList.remove('active');
      loginEl.style.display = 'none';
    }
  }
}

if (tabs && tabs.length) {
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      const name = tab.dataset.tab;
      if (name) showTab(name);
    });
  });
}

showTab('login');

async function checkBackend() {
  try {
    const res = await fetch(`${API}/health`, { method: 'GET', mode: 'cors', cache: 'no-cache' });
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return true;
  } catch (err) {
    console.error('Backend unreachable:', err);
    alert('Cannot reach backend server at http://localhost:5000. Make sure backend is running (run `npm run dev`) and frontend is served via http://localhost:3000.');
    return false;
  }
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const alive = await checkBackend();
    if (!alive) return;

    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;

    if (!email || !password) {
      alert('Please enter both email and password.');
      return;
    }

    try {
      const res = await fetch(`${API}/admin/login`, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      let data = null;
      try { data = await res.json(); } catch (err) { /* ignore parse error */ }

      if (!res.ok) {
        const msg = data?.message || `Login failed (status ${res.status})`;
        alert(msg);
        return;
      }

      localStorage.setItem('adminToken', data.token);
      window.location.href = `${FRONTEND_BASE}/admin/admin-dashboard.html`;
    } catch (err) {
      console.error('Fetch error on admin login:', err);
      alert('Network error while connecting to backend. Check server and CORS.');
    }
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const alive = await checkBackend();
    if (!alive) return;

    const fullName = document.getElementById('adminFullName').value.trim();
    const email = document.getElementById('adminRegEmail').value.trim();
    const password = document.getElementById('adminRegPassword').value;
    const confirmPassword = document.getElementById('adminConfirmPassword')?.value;
    const secretKey = document.getElementById('adminSecretKey').value;

    if (!fullName || !email || !password || !confirmPassword || !secretKey) {
      alert('Please fill all required fields for registration.');
      return;
    }

    if (password !== confirmPassword) {
      alert('Password and Confirm Password do not match.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      alert('Password must be at least 6 characters long.');
      return;
    }

    try {
      const res = await fetch(`${API}/admin/register`, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fullName, 
          email, 
          password, 
          secretKey 
        })
      });

      let data = null;
      try { 
        data = await res.json(); 
      } catch (err) { 
        console.error('JSON parse error:', err);
        alert('Server response error. Please try again.');
        return;
      }

      if (!res.ok) {
        const msg = data?.message || `Register failed (status ${res.status})`;
        alert(msg);
        return;
      }

      alert('Admin account created successfully. Please switch to Login tab to sign in.');
      
      registerForm.reset();
      
      showTab('login');
      
    } catch (err) {
      console.error('Fetch error on admin register:', err);
      alert('Network error while connecting to backend. Check server and CORS.');
    }
  });
}

document.addEventListener('DOMContentLoaded', function() {
  const backToDashboardLink = document.querySelector('.auth-link a');
  if (backToDashboardLink) {
    backToDashboardLink.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = `${FRONTEND_BASE}/register.html`;
    });
  }
});