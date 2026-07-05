/**
 * dashboard.js - Protected Dashboard Logic
 * Validates active session state, handles logout, updates layout with session metadata.
 */

(function () {
  // Guard access immediately before full page load
  const sessionUser = JSON.parse(localStorage.getItem('currentUser'));

  if (!sessionUser) {
    // Immediate redirect to login if unauthorized
    window.location.replace('login.html');
    return;
  }

  // If authorized, show the body
  document.documentElement.style.visibility = 'visible';
  document.body.style.display = 'flex';
})();

document.addEventListener('DOMContentLoaded', () => {
  const sessionUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!sessionUser) return; // Guard clause in case above immediately executes

  // 1. DOM Elements
  const navUsername = document.getElementById('navUsername');
  const welcomeUsername = document.getElementById('welcomeUsername');
  const userAvatar = document.getElementById('userAvatar');
  const profileLargeAvatar = document.getElementById('profileLargeAvatar');
  const profileUsername = document.getElementById('profileUsername');
  const profileEmail = document.getElementById('profileEmail');
  const totalUsersCountEl = document.getElementById('totalUsersCount');
  const profileSessionId = document.getElementById('profileSessionId');
  const profileBrowser = document.getElementById('profileBrowser');
  const authLogsTable = document.getElementById('authLogsTable');
  const logoutBtn = document.getElementById('btnLogout');
  const durationEl = document.getElementById('sessionDuration');
  const toastContainer = document.getElementById('toastContainer');

  // 2. Populate UI with User Profile Data
  const username = sessionUser.username;
  const email = sessionUser.email;
  const firstLetter = username.charAt(0).toUpperCase();

  navUsername.textContent = username;
  welcomeUsername.textContent = username;
  userAvatar.textContent = firstLetter;
  profileLargeAvatar.textContent = firstLetter;
  profileUsername.textContent = username;
  profileEmail.textContent = email;

  // 3. System Statistics
  const users = JSON.parse(localStorage.getItem('users')) || [];
  totalUsersCountEl.textContent = users.length;

  // Generate a random stable Session ID for mock purposes
  const generateSessionId = () => {
    let result = '';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `SES-${result}`;
  };
  profileSessionId.textContent = generateSessionId();

  // Detect basic browser context
  const getBrowserOS = () => {
    const userAgent = navigator.userAgent;
    let browser = "Unknown Browser";
    let os = "Unknown OS";

    if (userAgent.indexOf("Chrome") > -1) browser = "Chrome";
    else if (userAgent.indexOf("Safari") > -1) browser = "Safari";
    else if (userAgent.indexOf("Firefox") > -1) browser = "Firefox";
    else if (userAgent.indexOf("MSIE") > -1 || !!document.documentMode === true) browser = "IE";

    if (userAgent.indexOf("Win") > -1) os = "Windows";
    else if (userAgent.indexOf("Mac") > -1) os = "macOS";
    else if (userAgent.indexOf("Linux") > -1) os = "Linux";
    else if (userAgent.indexOf("Android") > -1) os = "Android";
    else if (userAgent.indexOf("like Mac") > -1) os = "iOS";

    return `${browser} (${os})`;
  };
  const browserOSInfo = getBrowserOS();
  profileBrowser.textContent = browserOSInfo;

  // 4. Session Timer
  const loginTime = new Date(sessionUser.loginTime).getTime();
  
  const updateSessionDuration = () => {
    const now = new Date().getTime();
    const difference = now - loginTime;

    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');

    durationEl.textContent = `${formattedMinutes}:${formattedSeconds}`;
  };

  updateSessionDuration();
  setInterval(updateSessionDuration, 1000);

  // 5. Populate Authentication History
  const loadAuthEvents = () => {
    // Generate some mock historical logins, plus the current active login
    const events = [
      {
        type: 'Active Session Start',
        status: 'Completed',
        timestamp: new Date(sessionUser.loginTime).toLocaleString(),
        device: browserOSInfo
      },
      {
        type: 'Database Fetch',
        status: 'Completed',
        timestamp: new Date(loginTime - 500).toLocaleString(),
        device: browserOSInfo
      },
      {
        type: 'Credential Validation',
        status: 'Completed',
        timestamp: new Date(loginTime - 1200).toLocaleString(),
        device: browserOSInfo
      }
    ];

    authLogsTable.innerHTML = events.map(evt => `
      <tr>
        <td><strong>${evt.type}</strong></td>
        <td><span class="status-pill completed">${evt.status}</span></td>
        <td>${evt.timestamp}</td>
        <td>${evt.device}</td>
      </tr>
    `).join('');
  };
  loadAuthEvents();

  // 6. Toast Notification Utility
  const showToast = (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>
    `;

    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 50);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 2500);
  };

  showToast(`Logged in successfully as ${username}`, 'info');

  // 7. Handle Logout Flow
  logoutBtn.addEventListener('click', () => {
    // Clear user session
    localStorage.removeItem('currentUser');
    
    showToast('Logging out... Redirecting to Sign In.', 'info');

    // Prevent interactions
    logoutBtn.disabled = true;

    // Redirect to login page
    setTimeout(() => {
      window.location.replace('login.html');
    }, 1200);
  });
});
