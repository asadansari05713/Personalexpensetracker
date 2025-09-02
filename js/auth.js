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
            document.getElementById('login-screen').classList.add('d-none');
            document.getElementById('main-content').classList.remove('d-none');
            passwordInput.value = '';
        } else {
            alert('Invalid password!');
        }
    }

    logout() {
        this.isAuthenticated = false;
        document.getElementById('main-content').classList.add('d-none');
        document.getElementById('login-screen').classList.remove('d-none');
    }
}

// Initialize authentication
const auth = new Auth();
