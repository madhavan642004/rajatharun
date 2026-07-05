/**
 * login.js - Login Page Logic
 * Validates credentials against localStorage, updates user session, and handles routing.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Redirection if user is already logged in
  const currentUser = localStorage.getItem('currentUser');
  if (currentUser) {
    window.location.href = 'dashboard.html';
    return;
  }

  // 2. DOM Elements
  const form = document.getElementById('loginForm');
  const identifierInput = document.getElementById('identifier');
  const passwordInput = document.getElementById('password');
  const toastContainer = document.getElementById('toastContainer');

  // 3. Password Visibility Toggle
  const toggle = document.querySelector('.password-toggle');
  toggle.addEventListener('click', () => {
    const targetInput = document.getElementById(toggle.getAttribute('data-target'));
    if (targetInput) {
      const isPassword = targetInput.type === 'password';
      targetInput.type = isPassword ? 'text' : 'password';
      
      if (isPassword) {
        toggle.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
          </svg>
        `;
      } else {
        toggle.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        `;
      }
    }
  });

  // 4. Toast Notification Utility
  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = '';
    if (type === 'success') {
      icon = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
    } else if (type === 'error') {
      icon = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      `;
    } else {
      icon = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      `;
    }

    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 50);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  };

  // 5. Validation Helpers
  const setSuccess = (element) => {
    const parent = element.closest('.form-group');
    parent.classList.add('success');
    parent.classList.remove('error');
    const errorMsg = parent.querySelector('.form-error-msg');
    if (errorMsg) errorMsg.textContent = '';
  };

  const setError = (element, message) => {
    const parent = element.closest('.form-group');
    parent.classList.add('error');
    parent.classList.remove('success');
    const errorMsg = parent.querySelector('.form-error-msg');
    if (errorMsg) errorMsg.textContent = message;
  };

  const validateIdentifier = () => {
    const value = identifierInput.value.trim();
    if (!value) {
      setError(identifierInput, 'Please enter your email or username');
      return false;
    }
    setSuccess(identifierInput);
    return true;
  };

  const validatePassword = () => {
    const value = passwordInput.value;
    if (!value) {
      setError(passwordInput, 'Password is required');
      return false;
    }
    setSuccess(passwordInput);
    return true;
  };

  // Real-time listener
  identifierInput.addEventListener('input', validateIdentifier);
  passwordInput.addEventListener('input', validatePassword);

  // 6. Handle Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const isIdentValid = validateIdentifier();
    const isPassValid = validatePassword();

    if (!isIdentValid || !isPassValid) {
      showToast('Please correct validation errors', 'error');
      return;
    }

    const identifier = identifierInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    // Load registered users database
    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Find matching user
    const matchedUser = users.find(u => 
      u.email.toLowerCase() === identifier || 
      u.username.toLowerCase() === identifier
    );

    if (!matchedUser) {
      setError(identifierInput, 'Invalid credentials');
      setError(passwordInput, 'Invalid credentials');
      showToast('Account not found or password incorrect', 'error');
      return;
    }

    // Verify Password
    if (matchedUser.password !== password) {
      setError(passwordInput, 'Incorrect password');
      showToast('Incorrect password', 'error');
      return;
    }

    // Login successful
    const userSession = {
      username: matchedUser.username,
      email: matchedUser.email,
      loginTime: new Date().toISOString()
    };

    localStorage.setItem('currentUser', JSON.stringify(userSession));

    showToast('Login successful! Welcome back.', 'success');

    // Disable components during transition
    form.querySelectorAll('input, button').forEach(el => el.disabled = true);

    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1200);
  });
});
