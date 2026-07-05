/**
 * register.js - Registration Page Logic
 * Validates user inputs, manages local storage users, shows notifications, and redirects.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Redirection if user is already logged in
  const currentUser = localStorage.getItem('currentUser');
  if (currentUser) {
    window.location.href = 'dashboard.html';
    return;
  }

  // 2. DOM Elements
  const form = document.getElementById('registerForm');
  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const toastContainer = document.getElementById('toastContainer');

  // 3. Password Visibility Toggles
  const toggles = document.querySelectorAll('.password-toggle');
  toggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const targetId = toggle.getAttribute('data-target');
      const targetInput = document.getElementById(targetId);
      if (targetInput) {
        const isPassword = targetInput.type === 'password';
        targetInput.type = isPassword ? 'text' : 'password';
        
        // Update SVG toggle icon representation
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
    
    // Animate in
    setTimeout(() => toast.classList.add('show'), 50);
    
    // Remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  };

  // 5. Input Validation Logic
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

  const validateUsername = () => {
    const value = usernameInput.value.trim();
    if (!value) {
      setError(usernameInput, 'Username is required');
      return false;
    }
    if (value.length < 3 || value.length > 20) {
      setError(usernameInput, 'Username must be between 3 and 20 characters');
      return false;
    }
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(value)) {
      setError(usernameInput, 'Username can only contain letters, numbers, and underscores');
      return false;
    }
    setSuccess(usernameInput);
    return true;
  };

  const validateEmail = () => {
    const value = emailInput.value.trim();
    if (!value) {
      setError(emailInput, 'Email is required');
      return false;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(value)) {
      setError(emailInput, 'Please enter a valid email address');
      return false;
    }
    setSuccess(emailInput);
    return true;
  };

  const validatePassword = () => {
    const value = passwordInput.value;
    if (!value) {
      setError(passwordInput, 'Password is required');
      return false;
    }
    if (value.length < 8) {
      setError(passwordInput, 'Password must be at least 8 characters long');
      return false;
    }
    // Custom requirements: At least 1 number, 1 uppercase, 1 lowercase
    const hasNumber = /\d/.test(value);
    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    if (!hasNumber || !hasUpper || !hasLower) {
      setError(passwordInput, 'Password must contain uppercase, lowercase, and a number');
      return false;
    }
    setSuccess(passwordInput);
    return true;
  };

  const validateConfirmPassword = () => {
    const confirmVal = confirmPasswordInput.value;
    const passwordVal = passwordInput.value;
    if (!confirmVal) {
      setError(confirmPasswordInput, 'Please confirm your password');
      return false;
    }
    if (confirmVal !== passwordVal) {
      setError(confirmPasswordInput, 'Passwords do not match');
      return false;
    }
    setSuccess(confirmPasswordInput);
    return true;
  };

  // 6. Bind Event Listeners for Real-time Validations
  usernameInput.addEventListener('input', validateUsername);
  emailInput.addEventListener('input', validateEmail);
  passwordInput.addEventListener('input', () => {
    validatePassword();
    if (confirmPasswordInput.value) {
      validateConfirmPassword();
    }
  });
  confirmPasswordInput.addEventListener('input', validateConfirmPassword);

  // 7. Handle Form Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Trigger validation on all fields
    const isUserValid = validateUsername();
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    const isConfirmValid = validateConfirmPassword();

    if (!isUserValid || !isEmailValid || !isPasswordValid || !isConfirmValid) {
      showToast('Please correct validation errors', 'error');
      return;
    }

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Fetch existing users from local storage
    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Check if username already exists
    const userExists = users.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (userExists) {
      setError(usernameInput, 'Username is already taken');
      showToast('Username is already taken', 'error');
      return;
    }

    // Check if email already exists
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      setError(emailInput, 'Email is already registered');
      showToast('Email is already registered', 'error');
      return;
    }

    // Save user to database
    const newUser = {
      username,
      email,
      password, // Note: In a production environment, never store plain text passwords.
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    showToast('Registration successful! Redirecting...', 'success');

    // Disable form to prevent duplicate submissions
    form.querySelectorAll('input, button').forEach(el => el.disabled = true);

    // Redirect to login page
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  });
});
