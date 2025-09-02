// Theme Detection and Management for Login/Signup Pages
// Extracted from main.js to provide consistent theme detection across all pages

// System theme detection
function detectSystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
    }
    return 'light'; // Default fallback
}

// Apply theme to the application
function applyTheme(theme) {
    console.log('Applying theme:', theme);
    
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    
    console.log('Theme applied successfully:', theme);
}

// Listen for system theme changes
function setupSystemThemeListener() {
    if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', function(e) {
            // Only auto-switch if user hasn't manually set a preference
            const userPreference = localStorage.getItem('theme-preference');
            if (!userPreference) {
                console.log('System theme changed to:', e.matches ? 'dark' : 'light');
                const newTheme = e.matches ? 'dark' : 'light';
                applyTheme(newTheme);
            }
        });
    }
}

// Load theme preference on page load
function loadThemePreference() {
    console.log('Loading theme preference...');
    
    // Check if user has manually set a preference
    const userPreference = localStorage.getItem('theme-preference');
    
    if (userPreference) {
        // User has manually set a preference, use it
        console.log('Using user preference:', userPreference);
        applyTheme(userPreference);
    } else {
        // No user preference, detect system theme
        const systemTheme = detectSystemTheme();
        console.log('No user preference, using system theme:', systemTheme);
        applyTheme(systemTheme);
    }
    
    // Setup system theme change listener
    setupSystemThemeListener();
}

// Initialize theme detection when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadThemePreference();
});

