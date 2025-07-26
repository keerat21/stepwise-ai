/**
 * StepwiseAI Authentication Module
 * Handles Google OAuth authentication and user session management
 */

// Configuration
const AUTH_CONFIG = {
    googleClientId: window.ENV_VARS?.GOOGLE_CLIENT_ID,
    tokenKey: 'stepwise_auth_token',
    userKey: 'stepwise_user',
    redirectUrl: window.ENV_VARS?.REDIRECT_URL || 'index.html',
    loginUrl: window.ENV_VARS?.LOGIN_URL || 'login.html'
};

// Check if user is authenticated on page load
document.addEventListener('DOMContentLoaded', function () {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const isLoginPage = currentPage === 'login.html';

    // Show fallback Google button if the Google Sign-In doesn't load properly
    setTimeout(() => {
        const googleButton = document.querySelector('.g_id_signin div[role="button"]');
        const fallbackButton = document.getElementById('manual-google-btn');

        if (fallbackButton && (!googleButton || googleButton.offsetHeight === 0)) {
            fallbackButton.style.display = 'flex';
            fallbackButton.addEventListener('click', initiateGoogleLogin);
        }
    }, 2000);

    // Check auth state and redirect accordingly
    const isAuthenticated = checkAuthentication();

    if (isAuthenticated && isLoginPage) {
        // Redirect to main page if already logged in
        window.location.href = AUTH_CONFIG.redirectUrl;
    } else if (!isAuthenticated && !isLoginPage) {
        // Redirect to login if not authenticated and trying to access protected pages
        window.location.href = AUTH_CONFIG.loginUrl;
    } else if (isAuthenticated && !isLoginPage) {
        // Update UI for authenticated user
        updateUserInterface();
    }
});

/**
 * Handle credential response from Google Sign-In
 * @param {Object} response - Google credential response
 */
function handleCredentialResponse(response) {
    console.log('handleCredentialResponse called with:', response);

    if (response && response.credential) {
        // Parse the JWT ID token from Google
        const token = response.credential;
        console.log('Token received:', token.substring(0, 20) + '...');

        const userData = parseJwt(token);
        console.log('Parsed user data:', userData);

        if (userData) {
            // Save authentication data
            console.log('Saving user data to localStorage');
            localStorage.setItem(AUTH_CONFIG.tokenKey, token);
            localStorage.setItem(AUTH_CONFIG.userKey, JSON.stringify({
                id: userData.sub,
                name: userData.name,
                email: userData.email,
                picture: userData.picture,
                firstName: userData.given_name,
                lastName: userData.family_name
            }));

            // Redirect to main page
            console.log('Redirecting to:', AUTH_CONFIG.redirectUrl);
            window.location.href = AUTH_CONFIG.redirectUrl;
        } else {
            console.error('Failed to parse user data from token');
            showAuthError('Unable to process login information.');
        }
    } else {
        console.error('No credential in response:', response);
        showAuthError('Authentication failed. Please try again.');
    }
}

/**
 * Parse JWT token to get user information
 * @param {string} token - JWT token
 * @returns {Object|null} - Decoded JWT payload or null if invalid
 */
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);
    } catch (e) {
        console.error('Error parsing JWT token:', e);
        return null;
    }
}

/**
 * Manually initiate Google login if the Google button fails to load
 */
function initiateGoogleLogin() {
    // This is a fallback method that will open Google sign-in
    if (google && google.accounts && google.accounts.id) {
        google.accounts.id.prompt();
    } else {
        showAuthError('Google authentication is not available at the moment.');
    }
}

/**
 * Check if the user is authenticated
 * @returns {boolean} - Authentication status
 */
function checkAuthentication() {
    const token = localStorage.getItem(AUTH_CONFIG.tokenKey);
    if (!token) return false;

    try {
        // Check if token is expired
        const payload = parseJwt(token);
        const isExpired = payload.exp && (payload.exp * 1000 < Date.now());

        if (isExpired) {
            logout();
            return false;
        }

        return true;
    } catch (e) {
        logout();
        return false;
    }
}

/**
 * Update the UI based on the authenticated user
 */
function updateUserInterface() {
    try {
        const userDataStr = localStorage.getItem(AUTH_CONFIG.userKey);
        if (!userDataStr) return;

        const userData = JSON.parse(userDataStr);

        // Update username in the sidebar
        const usernameElement = document.getElementById('username');
        if (usernameElement) {
            usernameElement.textContent = `Hi, ${userData.firstName || userData.name}`;
        }

        // Update profile image if exists
        const profileImages = document.querySelectorAll('.avatar img');
        if (profileImages.length && userData.picture) {
            profileImages.forEach(img => {
                img.src = userData.picture;
                img.alt = `${userData.name}'s profile`;
            });
        }

        // Add logout functionality to profile button
        const profileBtn = document.querySelector('.profile-btn');
        if (profileBtn) {
            profileBtn.addEventListener('click', function () {
                // Simple dropdown menu for logout
                const existingMenu = document.querySelector('.profile-dropdown');

                if (existingMenu) {
                    existingMenu.remove();
                    return;
                }

                const dropdown = document.createElement('div');
                dropdown.className = 'profile-dropdown';
                dropdown.innerHTML = `
                    <div class="dropdown-item user-info">
                        <img src="${userData.picture}" alt="${userData.name}'s profile">
                        <div>
                            <p class="name">${userData.name}</p>
                            <p class="email">${userData.email}</p>
                        </div>
                    </div>
                    <div class="dropdown-divider"></div>
                    <div class="dropdown-item logout-btn">
                        <i class="fas fa-sign-out-alt"></i> Sign Out
                    </div>
                `;

                // Position the dropdown
                const headerActions = document.querySelector('.header-actions');
                headerActions.appendChild(dropdown);

                // Add logout handler
                const logoutBtn = dropdown.querySelector('.logout-btn');
                logoutBtn.addEventListener('click', logout);

                // Close dropdown when clicking outside
                document.addEventListener('click', function closeDropdown(e) {
                    if (!dropdown.contains(e.target) && e.target !== profileBtn) {
                        dropdown.remove();
                        document.removeEventListener('click', closeDropdown);
                    }
                });
            });
        }
    } catch (error) {
        console.error('Error updating UI with user data:', error);
    }
}

/**
 * Logout user and redirect to login page
 */
function logout() {
    localStorage.removeItem(AUTH_CONFIG.tokenKey);
    localStorage.removeItem(AUTH_CONFIG.userKey);
    window.location.href = AUTH_CONFIG.loginUrl;
}

/**
 * Display authentication error message
 * @param {string} message - Error message to display
 */
function showAuthError(message) {
    const container = document.querySelector('.login-container');

    // Remove any existing error messages
    const existingError = document.querySelector('.auth-error');
    if (existingError) existingError.remove();

    // Create new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'auth-error';
    errorDiv.style.cssText = `
        background-color: rgba(231, 76, 60, 0.1);
        border-left: 3px solid var(--error-color);
        color: var(--error-color);
        padding: 12px;
        margin: 20px 0;
        border-radius: 4px;
        text-align: left;
    `;
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;

    // Insert at appropriate position
    const socialLogin = document.querySelector('.social-login');
    if (socialLogin) {
        container.insertBefore(errorDiv, socialLogin.nextSibling);
    } else {
        container.appendChild(errorDiv);
    }
}
