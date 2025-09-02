class Auth {
    constructor() {
        this.isAuthenticated = false;
        this.password = localStorage.getItem('expense_tracker_password');
        
        if (!this.password) {
            // Set default password on first run
            this.password = 'admin123';
            localStorage.setItem('expense_tracker_password', this.password);
        }

        this.setupEventListeners();
    }

    setupEventListeners() {
        const loginForm = document.getElementById('login-form');
        const logoutBtn = document.getElementById('logout-btn');

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        logoutBtn.addEventListener('click', () => {
            this.logout();
        });
    }

    login() {
        const passwordInput = document.getElementById('password');
        const enteredPassword = passwordInput.value;

        if (enteredPassword === this.password) {
            this.isAuthenticated = true;
            localStorage.setItem('isAuthenticated', 'true');
            
            // Hide login screen and show main content
            document.getElementById('login-screen').classList.add('d-none');
            document.getElementById('main-content').classList.remove('d-none');
            
            // Clear password field
            passwordInput.value = '';
            
            // Update dashboard and setup event listeners
            if (window.expenseTracker) {
                window.expenseTracker.setupEventListeners();
                window.expenseTracker.updateDashboard();
            }
            
            // Show welcome toast
            if (window.expenseTracker && window.expenseTracker.showToast) {
                window.expenseTracker.showToast('Welcome back! Dashboard loaded successfully.', 'success');
            }
        } else {
            // Show error message
            if (window.expenseTracker && window.expenseTracker.showToast) {
                window.expenseTracker.showToast('Invalid password! Please try again.', 'error');
            } else {
                alert('Invalid password! Please try again.');
            }
            
            // Add shake animation to login card
            const loginCard = document.querySelector('.login-card');
            loginCard.style.animation = 'shake 0.5s ease-in-out';
            setTimeout(() => {
                loginCard.style.animation = '';
            }, 500);
        }
    }

    logout() {
        this.isAuthenticated = false;
        localStorage.setItem('isAuthenticated', 'false');
        
        // Hide main content and show login screen
        document.getElementById('main-content').classList.add('d-none');
        document.getElementById('login-screen').classList.remove('d-none');
        
        // Clear any sensitive data from memory
        if (window.expenseTracker) {
            window.expenseTracker.filteredExpenses = [];
        }
        
        // Show logout message
        if (window.expenseTracker && window.expenseTracker.showToast) {
            window.expenseTracker.showToast('Logged out successfully. Your data is secure.', 'info');
        }
    }

    // Method to change password
    changePassword(newPassword) {
        if (newPassword && newPassword.length >= 6) {
            this.password = newPassword;
            localStorage.setItem('expense_tracker_password', newPassword);
            
            if (window.expenseTracker && window.expenseTracker.showToast) {
                window.expenseTracker.showToast('Password changed successfully!', 'success');
            }
            return true;
        } else {
            if (window.expenseTracker && window.expenseTracker.showToast) {
                window.expenseTracker.showToast('Password must be at least 6 characters long.', 'error');
            }
            return false;
        }
    }

    // Method to check if user is currently authenticated
    checkAuthStatus() {
        return this.isAuthenticated || localStorage.getItem('isAuthenticated') === 'true';
    }
}

// Initialize authentication
const auth = new Auth();

// Add shake animation CSS
const shakeCSS = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
}
`;

const style = document.createElement('style');
style.textContent = shakeCSS;
document.head.appendChild(style);
