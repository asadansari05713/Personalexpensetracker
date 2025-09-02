// Global variables
let expenses = [];
let budgetSettings = {
    monthly: 1000,
    daily: 50,
    currency: '₹',
    warning: 80,
    preferred_currency: 'USD'
};
let currentCurrency = 'USD';
let exchangeRates = {};
let searchResults = [];

// Modal scroll prevention utilities
function preventBodyScroll() {
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.top = `-${window.scrollY}px`;
}

function restoreBodyScroll() {
    const scrollY = document.body.style.top;
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
    document.body.style.top = '';
    window.scrollTo(0, parseInt(scrollY || '0') * -1);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the dashboard page (user is authenticated)
    if (document.getElementById('main-content')) {
        // Wait a bit for Bootstrap to load
        setTimeout(() => {
            initializeApp();
        }, 100);
    }
});

async function initializeApp() {
    try {
        console.log('🚀 Initializing app...');
        console.log('Current page URL:', window.location.href);
        console.log('Current page pathname:', window.location.pathname);
        
        // Check if we're on the dashboard page
        if (window.location.pathname === '/dashboard') {
            console.log('✅ On dashboard page');
        } else {
            console.log('⚠️ Not on dashboard page, current path:', window.location.pathname);
        }
        
        // Check if Bootstrap is available
        if (typeof bootstrap === 'undefined') {
            console.error('Bootstrap is not loaded. Waiting...');
            // Wait a bit more and try again
            setTimeout(() => {
                if (typeof bootstrap !== 'undefined') {
                    console.log('Bootstrap loaded, initializing app...');
                    initializeApp();
        } else {
                    console.error('Bootstrap still not loaded after waiting');
                    showToast('Error: Bootstrap not loaded. Please refresh the page.', 'error');
                }
            }, 1000);
            return;
        }
        
        console.log('Bootstrap is available, proceeding with initialization...');
        
        // Load initial data
        await loadExpenses();
        await loadExpenseSummary();
        
        // Load budget settings FIRST and ensure they persist
        await loadBudgetSettings();
        
        // Load currency data AFTER budget settings to prevent override
        await loadCurrencyData();
        
        // Setup event listeners
        setupEventListeners();
        
        // Update UI
        updateDashboard();
        
        // Ensure dashboard is visible
        showDashboard();
        
        // Update budget display to ensure it shows the loaded settings
        updateBudgetDisplay();
        
        // Load theme preference
        initializeDropdowns();
        
        console.log('✅ App initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing app:', error);
        showToast('Error loading data. Please refresh the page.', 'error');
    }
}

// Initialize dropdown functionality
function initializeDropdowns() {
    console.log('🔧 Initializing dropdowns...');
    
    // Initialize currency dropdown
    const currencyDropdown = document.querySelector('.currency-selector .dropdown-toggle');
    if (currencyDropdown) {
        console.log('✅ Found currency dropdown');
        const dropdown = new bootstrap.Dropdown(currencyDropdown);
        
        // Add click event for currency selection
        const currencyItems = document.querySelectorAll('.currency-dropdown-menu .dropdown-item[data-currency]');
        currencyItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                const currency = this.getAttribute('data-currency');
                console.log('Currency selected:', currency);
                selectCurrency(currency);
                dropdown.hide();
            });
        });
    } else {
        console.warn('⚠️ Currency dropdown not found');
    }
    
    // Initialize profile dropdown
    const profileDropdown = document.querySelector('.profile-selector .dropdown-toggle');
    if (profileDropdown) {
        console.log('✅ Found profile dropdown');
        const dropdown = new bootstrap.Dropdown(profileDropdown);
        
        // Add click events for profile menu items
        const budgetSettingsBtn = document.getElementById('budget-settings');
        if (budgetSettingsBtn) {
            budgetSettingsBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Budget settings clicked');
                // Ensure dashboard is visible first
                showDashboard();
                // Then open budget modal
                setTimeout(() => {
                    openBudgetModal();
                }, 100);
                dropdown.hide();
            });
        }
        
        const themeToggleBtn = document.getElementById('theme-toggle');
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Theme toggle clicked');
                // Ensure dashboard is visible first
                showDashboard();
                // Then toggle theme
                setTimeout(() => {
                    toggleTheme();
                }, 100);
                dropdown.hide();
            });
        }
    } else {
        console.warn('⚠️ Profile dropdown not found');
    }
    
    console.log('✅ Dropdowns initialized');
    

    

    
    // Initialize budget settings modal
    initializeBudgetSettings();
}

// Ensure dashboard is visible and properly loaded
function showDashboard() {
    console.log('🔄 Showing dashboard...');
    
    // Ensure main content is visible
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.style.display = 'block';
        mainContent.style.visibility = 'visible';
        mainContent.style.opacity = '1';
    }
    
    // Ensure dashboard container is visible
    const dashboardContainer = document.querySelector('.container-fluid');
    if (dashboardContainer) {
        dashboardContainer.style.display = 'block';
        dashboardContainer.style.visibility = 'visible';
    }
    
    // Refresh dashboard data
    updateDashboard();
    
    // Ensure all dashboard elements are visible
    const dashboardElements = document.querySelectorAll('.dashboard-header-modern, .summary-card, .smart-search-header, .expense-records-card');
    dashboardElements.forEach(element => {
        if (element) {
            element.style.display = 'block';
            element.style.visibility = 'visible';
            element.style.opacity = '1';
        }
    });
    
    console.log('✅ Dashboard should now be visible');
}









// Initialize Budget Settings Modal
function initializeBudgetSettings() {
    console.log('🔄 Initializing budget settings...');
    
    // The budget modal should already be initialized by the existing openBudgetModal function
    // This function ensures the budget button works properly
    const budgetTrigger = document.getElementById('budget-trigger');
    
    if (budgetTrigger) {
        budgetTrigger.addEventListener('click', function() {
            console.log('Budget settings clicked');
            openBudgetModal();
        });
        
        console.log('✅ Budget settings initialized');
    }
}

// Handle currency selection
function selectCurrency(currency) {
    console.log('🔄 Selecting currency:', currency);
    
    // Update the displayed currency
    const currentCurrencyElement = document.getElementById('current-currency');
    if (currentCurrencyElement) {
        currentCurrencyElement.textContent = currency;
    }
    
    // Update global currency
    currentCurrency = currency;
    
    // Update budget settings
    budgetSettings.preferred_currency = currency;
    
    // Save to localStorage
    localStorage.setItem('preferred_currency', currency);
    
    // Update the UI
    updateDashboard();
    
    // Show success message
    showToast(`Currency changed to ${currency}`, 'success');
}

// Setup all event listeners
function setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Add expense button
        const addExpenseBtn = document.getElementById('add-expense-btn');
        if (addExpenseBtn) {
        console.log('Found add expense button');
        console.log('Button text:', addExpenseBtn.textContent);
        console.log('Button onclick attribute:', addExpenseBtn.getAttribute('onclick'));
        
        // Remove any existing click listeners to prevent conflicts
        addExpenseBtn.replaceWith(addExpenseBtn.cloneNode(true));
        const newAddExpenseBtn = document.getElementById('add-expense-btn');
        
        // Add new click listener that explicitly calls openExpenseModal with no parameters
        newAddExpenseBtn.addEventListener('click', function(event) {
            console.log('🎯 ADD EXPENSE BUTTON CLICKED!');
            console.log('Event:', event);
            console.log('Calling openExpenseModal() with no parameters');
            openExpenseModal(); // Explicitly call with no parameters
        });
        
        // Test if button is clickable
        console.log('Add expense button clickable:', !newAddExpenseBtn.disabled);
        } else {
        console.warn('Add expense button not found');
        }



        // Theme toggle
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        console.log('Found theme toggle button');
        themeToggleBtn.addEventListener('click', toggleTheme);
    } else {
        console.warn('Theme toggle button not found');
    }

    // Search functionality
    const searchInput = document.getElementById('expense-search');
    if (searchInput) {
        searchInput.addEventListener('input', filterExpenses);
        
        // Add Enter key support for search
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                console.log('Enter key pressed in search input, triggering advanced search');
                performAdvancedSearch();
            }
        });
    }

    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterExpenses);
    }

    // Enhanced search functionality (search button removed, using Enter key instead)

    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }

    const advancedFiltersToggle = document.getElementById('advanced-filters-toggle');
    if (advancedFiltersToggle) {
        advancedFiltersToggle.addEventListener('click', toggleAdvancedFilters);
    }

    // Currency functionality
    const currencyDropdown = document.querySelectorAll('[data-currency]');
    console.log('Found currency dropdown items:', currencyDropdown.length);
    
    currencyDropdown.forEach(item => {
        item.addEventListener('click', function(e) {
            console.log('Currency dropdown item clicked:', this.getAttribute('data-currency'));
            e.preventDefault();
            e.stopPropagation();
            
            const currency = this.getAttribute('data-currency');
            console.log('Selected currency:', currency);
            
            // Close the dropdown immediately using multiple methods
            const dropdownMenu = this.closest('.dropdown-menu');
            const dropdownToggle = this.closest('.dropdown').querySelector('.dropdown-toggle');
            
            console.log('Dropdown elements found:', { dropdownMenu: !!dropdownMenu, dropdownToggle: !!dropdownToggle });
            
            if (dropdownMenu) {
                // Method 1: Try Bootstrap dropdown instance
                try {
                    const dropdownInstance = bootstrap.Dropdown.getInstance(dropdownToggle);
                    if (dropdownInstance) {
                        console.log('Closing dropdown via Bootstrap instance');
                        dropdownInstance.hide();
                    } else {
                        console.log('No Bootstrap dropdown instance found');
                    }
                } catch (error) {
                    console.log('Error with Bootstrap dropdown instance:', error);
                }
                
                // Method 2: Manual hide
                dropdownMenu.classList.remove('show');
                dropdownToggle.setAttribute('aria-expanded', 'false');
                
                // Method 3: Remove show class from parent
                const dropdownParent = dropdownMenu.closest('.dropdown');
                if (dropdownParent) {
                    dropdownParent.classList.remove('show');
                }
                
                console.log('Dropdown closed using manual methods');
            }
            
            // Change currency
            setTimeout(() => {
                changeUserCurrency(currency);
            }, 100);
        });
    });

    const currencySettingsBtn = document.getElementById('currency-settings');
    if (currencySettingsBtn) {
        currencySettingsBtn.addEventListener('click', openCurrencyModal);
    }

    // Fix currency dropdown scrolling
    setupCurrencyDropdownScrolling();
    
    // Add manual dropdown close for currency selector
    const currencySelector = document.querySelector('.currency-selector');
    if (currencySelector) {
        const dropdownToggle = currencySelector.querySelector('.dropdown-toggle');
        const dropdownMenu = currencySelector.querySelector('.dropdown-menu');
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!currencySelector.contains(e.target)) {
                const dropdownInstance = bootstrap.Dropdown.getInstance(dropdownToggle);
                if (dropdownInstance) {
                    dropdownInstance.hide();
                }
            }
        });
    }

        // Export/Import buttons
    const exportCsvBtn = document.getElementById('export-csv');
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', exportToCSV);
    }

    const exportPdfBtn = document.getElementById('export-pdf');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportToPDF);
    }

    const importBtn = document.getElementById('import-csv');
    if (importBtn) {
        importBtn.addEventListener('click', () => {
            document.getElementById('csv-file-input').click();
        });
    }

    const fileInput = document.getElementById('csv-file-input');
    if (fileInput) {
        fileInput.addEventListener('change', importFromCSV);
    }

    // Form submissions - DIRECT HANDLERS
    const expenseForm = document.getElementById('expense-form');
    if (expenseForm) {
        console.log('Found expense form, attaching DIRECT submit listener');
        
        // Remove any existing listeners
        expenseForm.removeEventListener('submit', handleExpenseSubmit);
        
        // Add new listener
        expenseForm.addEventListener('submit', function(event) {
            console.log('DIRECT FORM SUBMIT EVENT TRIGGERED!');
            console.log('Form ID:', event.target.id);
            console.log('Submit button clicked');
            handleExpenseSubmit(event);
        });
        
        // Also add click handler to submit button as backup
        const submitBtn = expenseForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            console.log('Found submit button, adding click handler as backup');
            submitBtn.addEventListener('click', function(event) {
                console.log('SUBMIT BUTTON CLICKED!');
                // Don't prevent default here, let the form submit naturally
            });
        }
        
        console.log('Expense form listener attached successfully');
    } else {
        console.warn('Expense form not found during initial setup');
    }

    const budgetForm = document.getElementById('budget-form');
    if (budgetForm) {
        console.log('Found budget form, attaching listener');
        budgetForm.addEventListener('submit', handleBudgetSubmit);
    } else {
        console.warn('Budget form not found during initial setup');
    }
    
    // Add click outside to close functionality for budget modal
    const budgetModal = document.getElementById('budgetModal');
    if (budgetModal) {
        budgetModal.addEventListener('click', function(e) {
            if (e.target === budgetModal) {
                closeBudgetModal();
            }
        });
    }



    // Set default date for expense form
    const expenseDateInput = document.getElementById('expense-date');
    if (expenseDateInput) {
        expenseDateInput.value = new Date().toISOString().split('T')[0];
    }
    

    
    console.log('Event listeners setup complete');
    
    // Test modal elements exist
    testModalElements();
    
    // Add modal cleanup event listeners
    setupModalCleanup();
    
    // Setup search summary close button
    const closeSearchSummaryBtn = document.getElementById('close-search-summary');
    if (closeSearchSummaryBtn) {
        closeSearchSummaryBtn.addEventListener('click', function() {
            const summaryEl = document.getElementById('search-results-summary');
            if (summaryEl) {
                summaryEl.style.display = 'none';
            }
        });
    }
    
    // Profile Modal Event Listeners
    console.log('Setting up profile modal event listeners...');
    
    // Profile trigger button
    const profileTrigger = document.getElementById('profile-trigger');
    if (profileTrigger) {
        console.log('✅ Found profile trigger, adding click listener');
        profileTrigger.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 PROFILE TRIGGER CLICKED!');
            openProfileModal();
        });
    } else {
        console.warn('⚠️ Profile trigger not found');
    }
    
    // Theme toggle buttons
    const lightToggle = document.querySelector('.light-toggle');
    const darkToggle = document.querySelector('.dark-toggle');
    
    if (lightToggle) {
        console.log('✅ Found light toggle, adding click listener');
        lightToggle.addEventListener('click', function() {
            console.log('Light theme selected');
            toggleTheme('light');
        });
    } else {
        console.warn('⚠️ Light toggle not found');
    }
    
    if (darkToggle) {
        console.log('✅ Found dark toggle, adding click listener');
        darkToggle.addEventListener('click', function() {
            console.log('Dark theme selected');
            toggleTheme('dark');
        });
    } else {
        console.warn('⚠️ Dark toggle not found');
    }
    
    // Currency preference change
    const preferredCurrency = document.getElementById('preferredCurrency');
    if (preferredCurrency) {
        console.log('✅ Found preferred currency select, adding change listener');
        preferredCurrency.addEventListener('change', function() {
            const currency = this.value;
            console.log('Currency preference changed to:', currency);
            selectCurrency(currency);
        });
    } else {
        console.warn('⚠️ Preferred currency select not found');
    }
    
    // Avatar change functionality
    const changeAvatarBtn = document.getElementById('changeAvatarBtn');
    const avatarFileInput = document.getElementById('avatarFileInput');
    
    if (changeAvatarBtn && avatarFileInput) {
        console.log('✅ Found avatar change elements, adding listeners');
        changeAvatarBtn.addEventListener('click', function() {
            console.log('Avatar change button clicked');
            avatarFileInput.click();
        });
        
        avatarFileInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                console.log('Avatar file selected:', file.name);
                handleAvatarUpload(file);
            }
        });
    } else {
        console.warn('⚠️ Avatar change elements not found');
    }
    
    console.log('Event listeners setup complete');
}

// Setup modal cleanup to prevent interaction issues
function setupModalCleanup() {
    const expenseModal = document.getElementById('expenseModal');
    const budgetModal = document.getElementById('budgetModal');
    
    if (expenseModal) {
        expenseModal.addEventListener('hidden.bs.modal', function() {
            console.log('Expense modal hidden, cleaning up...');
            // Reset form
            const form = document.getElementById('expense-form');
            if (form) {
                form.reset();
            }
            // Reset pointer events
            expenseModal.style.pointerEvents = '';
        });
    }
    
    if (budgetModal) {
        budgetModal.addEventListener('hidden.bs.modal', function() {
            console.log('Budget modal hidden, cleaning up...');
            // Reset form
            const form = document.getElementById('budget-form');
            if (form) {
                form.reset();
            }
            // Reset pointer events
            budgetModal.style.pointerEvents = '';
        });
    }
}

// Test function to verify modal elements exist
function testModalElements() {
    console.log('Testing modal elements...');
    
    const expenseModal = document.getElementById('expenseModal');
    const budgetModal = document.getElementById('budgetModal');
    const suggestionsModal = document.getElementById('suggestionsModal');
    const profileModal = document.getElementById('profileModal');
    
    console.log('Expense modal exists:', !!expenseModal);
    console.log('Budget modal exists:', !!budgetModal);
    console.log('Suggestions modal exists:', !!suggestionsModal);
    console.log('Profile modal exists:', !!profileModal);
    
    if (expenseModal) {
        console.log('Expense modal classes:', expenseModal.className);
    }
    if (budgetModal) {
        console.log('Budget modal classes:', budgetModal.className);
    }
    if (profileModal) {
        console.log('Profile modal classes:', profileModal.className);
    }
}

// Modal opening functions with proper error handling
function openExpenseModal(expense = null) {
    try {
        console.log('🎯 openExpenseModal called with expense:', expense);
        console.log('Opening expense modal...');
        
        const modalElement = document.getElementById('expenseModal');
        if (!modalElement) {
            console.error('Expense modal element not found');
            showToast('Error: Modal not found', 'error');
            return;
        }
        
        // Get the form and set the data attribute for editing
        const expenseForm = document.getElementById('expense-form');
        if (expenseForm) {
            if (expense && expense.id) {
                console.log('Setting expense ID for editing:', expense.id);
                expenseForm.setAttribute('data-expense-id', expense.id);
            } else {
                console.log('Removing expense ID for adding new expense');
                expenseForm.removeAttribute('data-expense-id');
            }
        }
        
        // Update modal title and submit button text
        const titleEl = modalElement.querySelector('.expense-modal-title');
        const submitBtn = modalElement.querySelector('#expense-form button[type="submit"]');
        
        if (expense && expense.id) {
            console.log('Setting modal to EDIT mode');
            if (titleEl) titleEl.textContent = 'Edit Expense';
            if (submitBtn) {
                const span = submitBtn.querySelector('span');
                if (span) span.textContent = 'SAVE CHANGES';
            }
        } else {
            console.log('Setting modal to ADD mode');
            if (titleEl) titleEl.textContent = 'Add New Expense';
            if (submitBtn) {
                const span = submitBtn.querySelector('span');
                if (span) span.textContent = 'ADD EXPENSE';
            }
        }
        
        // Prefill or reset form values
        const expenseDateInput = document.getElementById('expense-date');
        const amountInput = document.getElementById('expense-amount');
        const categorySelect = document.getElementById('expense-category');
        const notesInput = document.getElementById('expense-notes');
        
        if (expense && expense.id) {
            console.log('Prefilling form with expense data:', expense);
            if (expenseDateInput) expenseDateInput.value = expense.date;
            if (amountInput) amountInput.value = expense.amount;
            if (categorySelect) categorySelect.value = expense.category;
            if (notesInput) notesInput.value = expense.notes || '';
        } else {
            console.log('Resetting form for new expense');
            if (expenseDateInput) expenseDateInput.value = new Date().toISOString().split('T')[0];
            if (amountInput) amountInput.value = '';
            if (categorySelect) categorySelect.value = '';
            if (notesInput) notesInput.value = '';
        }
        
        // Show the modal using custom overlay (no scroll manipulation)
        modalElement.style.display = 'flex';
        setTimeout(() => {
            modalElement.classList.add('show');
        }, 10);
        
        // Add click outside to close functionality
        modalElement.addEventListener('click', function(e) {
            if (e.target === modalElement) {
                closeExpenseModal();
            }
        });
        
        console.log('Expense modal opened successfully');
        attachExpenseFormListener();
        setTimeout(() => { attachExpenseFormListener(); }, 100);
    } catch (error) {
        console.error('Error opening expense modal:', error);
        showToast('Error opening modal. Please try again.', 'error');
    }
}

function closeExpenseModal() {
    console.log('🎯 closeExpenseModal() called');
    const expenseModal = document.getElementById('expenseModal');
    console.log('Expense modal element found:', !!expenseModal);
    
    if (expenseModal) {
        console.log('✅ Expense modal found, closing...');
        expenseModal.classList.remove('show');
        setTimeout(() => {
            expenseModal.style.display = 'none';
            // No scroll restoration needed
            console.log('✅ Expense modal should now be hidden');
        }, 400);
    } else {
        console.error('❌ Expense modal element not found for closing!');
    }
}

function openBudgetModal() {
    try {
        console.log('🎯 openBudgetModal() called!');
        console.log('Opening budget modal...');
        const modalElement = document.getElementById('budgetModal');
        console.log('Modal element found:', !!modalElement);
        
        if (!modalElement) {
            console.error('Budget modal element not found');
            showToast('Error: Modal not found', 'error');
            return;
        }
        
        console.log('Modal element:', modalElement);
        console.log('Modal current display:', modalElement.style.display);
        
        // Prevent body scrolling
        preventBodyScroll();
        
        // Show the modal overlay
        modalElement.style.display = 'flex';
        console.log('Modal display set to flex');
        
        // Add show classes for animation
        setTimeout(() => {
            modalElement.classList.add('show');
            const modalContent = modalElement.querySelector('.budget-modal');
            console.log('Modal content found:', !!modalContent);
            if (modalContent) {
                modalContent.classList.add('show');
                console.log('Show classes added to modal content');
            }
        }, 10);
        
        // Load current budget settings
        loadCurrentBudgetSettings();
        
        console.log('Budget modal opened successfully');
        
    } catch (error) {
        console.error('Error opening budget modal:', error);
        showToast('Error opening modal. Please try again.', 'error');
    }
}

// Function to attach expense form listener
function attachExpenseFormListener() {
    console.log('Attempting to attach expense form listener...');
    const expenseForm = document.getElementById('expense-form');
    if (expenseForm) {
        console.log('Found expense form, removing old listener and adding new one');
        // Remove existing listener to prevent duplicates
        expenseForm.removeEventListener('submit', handleExpenseSubmit);
        // Add new listener
        expenseForm.addEventListener('submit', handleExpenseSubmit);
        console.log('Expense form listener attached successfully');
        
        // Test if the form is properly accessible
        const submitBtn = expenseForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            console.log('Submit button found:', submitBtn.textContent);
        } else {
            console.warn('Submit button not found in expense form');
        }
    } else {
        console.error('Expense form not found when trying to attach listener');
    }
}

function closeBudgetModal() {
    console.log('🎯 closeBudgetModal() called!');
    const modal = document.getElementById('budgetModal');
    console.log('Modal element found:', !!modal);
    
    if (modal) {
        console.log('Removing show classes...');
        modal.classList.remove('show');
        const modalContent = modal.querySelector('.budget-modal');
        console.log('Modal content found:', !!modalContent);
        if (modalContent) {
            modalContent.classList.remove('show');
            console.log('Show classes removed from modal content');
        }
        
        console.log('Setting timeout to hide modal...');
        setTimeout(() => {
            modal.style.display = 'none';
            // Restore body scrolling
            restoreBodyScroll();
            console.log('Modal display set to none');
        }, 400);
    } else {
        console.error('Modal element not found in closeBudgetModal');
    }
}

function loadCurrentBudgetSettings() {
    // Load current budget settings from localStorage
    const currentSettings = JSON.parse(localStorage.getItem('budgetSettings')) || {
        currency: 'INR',
        monthly: 1000,
        warning: 80
    };
    
    // Update global budgetSettings variable
    budgetSettings.monthly = currentSettings.monthly;
    budgetSettings.currency = currentSettings.currency;
    budgetSettings.warning = currentSettings.warning;
    
    // CRITICAL: Sync currentCurrency
    currentCurrency = currentSettings.currency;
    
    console.log('✅ Budget settings loaded:', budgetSettings);
    console.log('✅ Current currency synced to:', currentCurrency);
    
    // Populate form fields
    const currencySelect = document.getElementById('budget-currency');
    const amountInput = document.getElementById('monthly-budget');
    const warningInput = document.getElementById('budget-warning');
    
    if (currencySelect) currencySelect.value = currentSettings.currency;
    if (amountInput) amountInput.value = currentSettings.monthly;
    if (warningInput) warningInput.value = currentSettings.warning;
}

// Handle budget form submission
function handleBudgetSubmit(event) {
    console.log('🎯 handleBudgetSubmit() called!');
    event.preventDefault();
    
    const budgetData = {
        monthly: parseFloat(document.getElementById('monthly-budget').value),
        currency: document.getElementById('budget-currency').value,
        warning: parseFloat(document.getElementById('budget-warning').value)
    };
    
    console.log('Budget data to save:', budgetData);
    
    // Update global budgetSettings variable
    budgetSettings.monthly = budgetData.monthly;
    budgetSettings.currency = budgetData.currency;
    budgetSettings.warning = budgetData.warning;
    
    // CRITICAL: Sync currentCurrency with budget currency
    currentCurrency = budgetData.currency;
    console.log('✅ Budget settings updated and currentCurrency synced to:', currentCurrency);
    
    // Save to localStorage
    localStorage.setItem('budgetSettings', JSON.stringify(budgetData));
    console.log('✅ Budget settings saved to localStorage');
    
    // Show success message
    showToast('Budget settings saved successfully!', 'success');
    console.log('Success toast shown');
    
    // Close modal
    console.log('Closing budget modal...');
    closeBudgetModal();
    
    // Update dashboard to reflect new budget settings
    console.log('Updating dashboard with new budget settings...');
    updateDashboard();
    
    // Also update budget display specifically
    updateBudgetDisplay();
    
    console.log('Budget form submission completed successfully!');
}

// Function to update budget display specifically
function updateBudgetDisplay() {
    console.log('🎯 updateBudgetDisplay() called!');
    console.log('Current budgetSettings:', budgetSettings);
    
    // Calculate budget remaining and percentage
    const totalExpensesEl = document.getElementById('total-expenses');
    let totalSpent = 0;
    
    if (totalExpensesEl) {
        const totalText = totalExpensesEl.textContent;
        totalSpent = parseFloat(totalText.replace(/[^\d.-]/g, '')) || 0;
        console.log('Total expenses from display:', totalSpent);
    }
    
    const budgetAmount = budgetSettings.monthly || 0;
    const remaining = budgetAmount - totalSpent;
    const percentage = budgetAmount > 0 ? (totalSpent / budgetAmount) * 100 : 0;
    
    console.log('Budget calculations:', {
        totalSpent,
        budgetAmount,
        remaining,
        percentage
    });
    
    // Update budget remaining display
    const budgetRemainingEl = document.getElementById('budget-remaining');
    if (budgetRemainingEl) {
        budgetRemainingEl.textContent = formatCurrency(remaining, budgetSettings.currency);
        console.log('Updated budget remaining:', budgetRemainingEl.textContent);
    } else {
        console.warn('Budget remaining element not found');
    }
    
    // Update budget percentage display
    const budgetPercentageEl = document.getElementById('budget-percentage');
    if (budgetPercentageEl) {
        budgetPercentageEl.textContent = `${percentage.toFixed(1)}%`;
        console.log('Updated budget percentage:', budgetPercentageEl.textContent);
    } else {
        console.warn('Budget percentage element not found');
    }
}

// Function to attach budget form listeners
function attachBudgetFormListeners() {
    console.log('Attempting to attach budget form listeners...');
    const budgetForm = document.getElementById('budget-form');
    if (budgetForm) {
        console.log('Found budget form, removing old listener and adding new one');
        // Remove existing listener to prevent duplicates
        budgetForm.removeEventListener('submit', handleBudgetSubmit);
        // Add new listener
        budgetForm.addEventListener('submit', handleBudgetSubmit);
        console.log('Budget form listener attached successfully');
        
        // Test if the form is properly accessible
        const submitBtn = budgetForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            console.log('Budget submit button found:', submitBtn.textContent);
        } else {
            console.warn('Budget submit button not found in budget form');
        }
    } else {
        console.error('Budget form not found when trying to attach listener');
    }
}

// Load expenses from API
async function loadExpenses() {
    try {
        console.log('Loading expenses from API...');
        const response = await fetch('/api/expenses');
        console.log('API response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('Raw API data received:', data);
            
            // Ensure data is an array and update global expenses
            if (Array.isArray(data)) {
                expenses = data;
                console.log('Expenses loaded successfully, count:', expenses.length);
            } else {
                console.error('API returned non-array data:', typeof data, data);
                expenses = [];
            }
        } else {
            console.error('API response not ok:', response.status, response.statusText);
            expenses = [];
        }
    } catch (error) {
        console.error('Error loading expenses:', error);
        expenses = [];
    }
}

// Load budget settings - SIMPLIFIED AND RELIABLE
async function loadBudgetSettings() {
    try {
        console.log('🔄 Loading budget settings...');
        
        // Load from localStorage
        const savedSettings = localStorage.getItem('budgetSettings');
        
        if (savedSettings) {
            const parsedSettings = JSON.parse(savedSettings);
            console.log('✅ Found saved budget settings:', parsedSettings);
            
            // Update global budgetSettings
            budgetSettings.monthly = parsedSettings.monthly || 1000;
            budgetSettings.currency = parsedSettings.currency || 'INR';
            budgetSettings.warning = parsedSettings.warning || 80;
            
            // CRITICAL: Set currentCurrency to match budget currency
            currentCurrency = parsedSettings.currency;
            console.log('✅ Budget settings loaded and currentCurrency set to:', currentCurrency);
        } else {
            console.log('⚠️ No saved settings, using defaults');
            // Set default currency to INR to match the form
            currentCurrency = 'INR';
            budgetSettings.currency = 'INR';
        }
        
        console.log('✅ Final budgetSettings:', budgetSettings);
        console.log('✅ Current currency:', currentCurrency);
        
    } catch (error) {
        console.error('❌ Error loading budget settings:', error);
        // Set safe defaults
        currentCurrency = 'INR';
        budgetSettings.currency = 'INR';
    }
}

// Load expense summary
async function loadExpenseSummary() {
    try {
        const response = await fetch('/api/expenses/summary');
        if (response.ok) {
            const summary = await response.json();
            updateSummaryCards(summary);
        }
    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

// Load currency data - SIMPLIFIED TO NOT OVERRIDE BUDGET CURRENCY
async function loadCurrencyData() {
    try {
        console.log('🔄 Loading currency data...');
        console.log('🔄 Current currency before loading:', currentCurrency);
        
        // ONLY load exchange rates, don't change currentCurrency
        await loadExchangeRates();
        
        // Update currency display to show current currency (from budget settings)
        const currencyDisplay = document.getElementById('current-currency');
        if (currencyDisplay) {
            currencyDisplay.textContent = currentCurrency;
            console.log('✅ Currency display updated to:', currentCurrency);
        }
        
        console.log('✅ Currency data loaded, currentCurrency preserved as:', currentCurrency);
    } catch (error) {
        console.error('❌ Error loading currency data:', error);
        // Don't change currentCurrency on error
    }
}

// Load exchange rates
async function loadExchangeRates(baseCurrency = 'USD') {
    try {
        console.log('Loading exchange rates for base currency:', baseCurrency);
        const response = await fetch(`/api/currency/rates?base=${baseCurrency}`);
        console.log('Exchange rates response status:', response.status);
        
        if (response.ok) {
            const data = await response.json();
            console.log('Exchange rates API response:', data);
            
            exchangeRates = data.rates;
            // DON'T override currentCurrency - preserve budget currency
            console.log('🔄 Exchange rates loaded, preserving currentCurrency as:', currentCurrency);
            
            console.log('Exchange rates loaded successfully:');
            console.log('- Number of currencies:', Object.keys(exchangeRates).length);
            console.log('- Current currency:', currentCurrency);
            console.log('- All rates:', exchangeRates);
            console.log('- Sample rates:', {
                USD: exchangeRates['USD'],
                EUR: exchangeRates['EUR'],
                GBP: exchangeRates['GBP'],
                INR: exchangeRates['INR']
            });
        } else {
            console.warn('Failed to load exchange rates, response:', response.status, response.statusText);
            // Set fallback rates
            exchangeRates = {
                'USD': 1.0, 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25,
                'AUD': 1.35, 'CHF': 0.92, 'CNY': 6.45, 'INR': 74.5, 'BRL': 5.2,
                'MXN': 20.0, 'SGD': 1.35, 'HKD': 7.75, 'NZD': 1.4, 'SEK': 8.5,
                'NOK': 8.7, 'DKK': 6.3, 'PLN': 3.8, 'CZK': 21.5, 'HUF': 300.0
            };
            console.log('Using fallback exchange rates:', exchangeRates);
        }
    } catch (error) {
        console.error('Error loading exchange rates:', error);
        // Set fallback rates on error
        exchangeRates = {
            'USD': 1.0, 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25,
            'AUD': 1.35, 'CHF': 0.92, 'CNY': 6.45, 'INR': 74.5, 'BRL': 5.2,
            'MXN': 20.0, 'SGD': 1.35, 'HKD': 7.75, 'NZD': 1.4, 'SEK': 8.5,
            'NOK': 8.7, 'DKK': 6.3, 'PLN': 3.8, 'CZK': 21.5, 'HUF': 300.0
        };
        console.log('Using fallback exchange rates due to error:', exchangeRates);
    }
}

// Convert currency for display
function convertCurrencyForDisplay(amount, fromCurrency, toCurrency = currentCurrency) {
    try {
        console.log('=== CURRENCY CONVERSION DEBUG ===');
        console.log('Input:', { amount, fromCurrency, toCurrency, currentCurrency });
        console.log('Exchange rates available:', exchangeRates ? Object.keys(exchangeRates) : 'None');
        
        if (!fromCurrency || !toCurrency || fromCurrency === toCurrency) {
            console.log('No conversion needed, returning original amount:', amount);
            return parseFloat(amount);
        }
        
        // Ensure amount is a number
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount)) {
            console.log('Invalid amount, returning original:', amount);
            return parseFloat(amount);
        }
        
        // Get exchange rates
        if (exchangeRates && exchangeRates[fromCurrency] && exchangeRates[toCurrency]) {
            console.log('Using API exchange rates:', {
                fromRate: exchangeRates[fromCurrency],
                toRate: exchangeRates[toCurrency]
            });
            
            // Use the correct conversion formula: (originalAmount / rates[originalCurrency]) * rates[preferredCurrency]
            const convertedAmount = (numericAmount / exchangeRates[fromCurrency]) * exchangeRates[toCurrency];
            const result = Math.round(convertedAmount * 100) / 100;
            console.log('API conversion calculation:', {
                original: numericAmount,
                fromRate: exchangeRates[fromCurrency],
                toRate: exchangeRates[toCurrency],
                convertedAmount: convertedAmount,
                result: result
            });
            return result;
        }
        
        // Fallback: use mock rates if API rates are not available
        const mockRates = {
            'USD': 1.0, 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25,
            'AUD': 1.35, 'CHF': 0.92, 'CNY': 6.45, 'INR': 74.5, 'BRL': 5.2,
            'MXN': 20.0, 'SGD': 1.35, 'HKD': 7.75, 'NZD': 1.4, 'SEK': 8.5,
            'NOK': 8.7, 'DKK': 6.3, 'PLN': 3.8, 'CZK': 21.5, 'HUF': 300.0
        };
        
        if (mockRates[fromCurrency] && mockRates[toCurrency]) {
            console.log('Using mock exchange rates:', {
                fromRate: mockRates[fromCurrency],
                toRate: mockRates[toCurrency]
            });
            
            // Use the same conversion formula with mock rates
            const convertedAmount = (numericAmount / mockRates[fromCurrency]) * mockRates[toCurrency];
            const result = Math.round(convertedAmount * 100) / 100;
            console.log('Mock conversion calculation:', {
                original: numericAmount,
                fromRate: mockRates[fromCurrency],
                toRate: mockRates[toCurrency],
                convertedAmount: convertedAmount,
                result: result
            });
            return result;
        }
        
        console.log('No conversion rates available, returning original amount:', amount);
        return parseFloat(amount);
    } catch (error) {
        console.error('Currency conversion error:', error);
        return parseFloat(amount);
    }
}

// Format currency display
function formatCurrency(amount, currency = currentCurrency) {
    try {
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        return formatter.format(amount);
    } catch (error) {
        // Fallback formatting
        return `${currency}${parseFloat(amount).toFixed(2)}`;
    }
}

// Update dashboard with current data
function updateDashboard() {
    console.log('Updating dashboard...');
    console.log('Current expenses count:', expenses.length);
    
    // Force refresh the expenses list
    renderExpensesList();
    
            // Update summary cards
        updateSummaryCards();
        
        console.log('Dashboard update completed');
}

// Force refresh function for debugging
function forceRefresh() {
    console.log('Force refreshing dashboard...');
    loadExpenses().then(() => {
        updateDashboard();
        console.log('Force refresh completed');
    }).catch(error => {
        console.error('Force refresh failed:', error);
    });
}

// Render expenses list (recent transactions only)
function renderExpensesList() {
    console.log('Rendering recent expenses list...');
    console.log('Current expenses array:', expenses);
    
    const tbody = document.getElementById('expenses-list');
    if (!tbody) {
        console.error('Expenses list tbody not found!');
        console.error('Available elements with similar names:');
        const allElements = document.querySelectorAll('*[id*="expense"]');
        allElements.forEach(el => console.log('Found element:', el.id, el.tagName));
        return;
    }
    
    console.log('Found tbody, expenses count:', expenses.length);

    if (expenses.length === 0) {
        console.log('No expenses to display, showing empty state');
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    No expenses found
                </td>
            </tr>
        `;
        return;
    }

    // Take only the latest 5 transactions (no sorting by amount)
    const recentExpenses = [...expenses].slice(0, 5); // Show latest 5 transactions
    
    console.log('Rendering', recentExpenses.length, 'recent expenses in original order');
    
    tbody.innerHTML = recentExpenses.map(expense => {
        console.log('Processing expense:', expense);
        
        // Convert amount to user's preferred currency if different
        let displayAmount;
        if (expense.currency !== currentCurrency) {
            console.log('Converting expense amount:', {
                original: expense.amount,
                fromCurrency: expense.currency,
                toCurrency: currentCurrency
            });
            displayAmount = convertCurrencyForDisplay(expense.amount, expense.currency, currentCurrency);
            console.log('Converted amount:', displayAmount);
        } else {
            displayAmount = expense.amount;
            console.log('No conversion needed, using original amount:', displayAmount);
        }
        
        const displayCurrency = currentCurrency;
        
        // Show conversion info if currency is different
        const showConversion = expense.currency !== currentCurrency;
        const conversionInfo = showConversion ? 
            `<br><small class="text-muted">Original: ${expense.currency}${parseFloat(expense.amount).toFixed(2)}</small>` : '';
        
        return `
            <tr>
                <td>
                    <span class="badge bg-secondary me-2">${formatDate(expense.date)}</span>
                    </td>
                <td>
                    <span class="badge bg-info me-2">${expense.time || '-'}</span>
                </td>
                <td>
                <span class="badge bg-${getCategoryColor(expense.category)} me-2">
                    <i class="bi bi-${getCategoryIcon(expense.category)}"></i>
                    </span>
                ${expense.category}
                </td>
                <td>
                <span class="fw-bold">${formatCurrency(displayAmount, displayCurrency)}</span>
                ${conversionInfo}
                </td>
            <td>${expense.notes || '-'}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                                            <button class="btn btn-outline-primary" onclick="editExpense(${expense.id}, event)">
                            <i class="bi bi-pencil"></i>
                        </button>
                    <button class="btn btn-outline-danger" onclick="deleteExpense(${expense.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
        </tr>
    `;
    }).join('');
    
    console.log('Expenses list rendered successfully');
}

// Update summary cards
function updateSummaryCards(summary = null) {
    try {
        console.log('=== UPDATING SUMMARY CARDS ===');
        console.log('Current currency:', currentCurrency);
        console.log('Summary provided:', summary);
        
        if (!summary) {
            // Calculate from local data with currency conversion
            let total = 0;
            let highest = {amount: 0, category: '-', currency: currentCurrency};
            
            console.log('Calculating summary from local expenses:', expenses.length);
            
            expenses.forEach(exp => {
                const amount = parseFloat(exp.amount || 0);
                let convertedAmount;
                
                if (exp.currency !== currentCurrency) {
                    console.log('Converting expense:', {
                        original: amount,
                        fromCurrency: exp.currency,
                        toCurrency: currentCurrency
                    });
                    convertedAmount = convertCurrencyForDisplay(amount, exp.currency, currentCurrency);
                    console.log('Converted amount:', convertedAmount);
                } else {
                    convertedAmount = amount;
                    console.log('No conversion needed for expense:', amount);
                }
                
                total += convertedAmount;
                
                if (convertedAmount > parseFloat(highest.amount || 0)) {
                    highest = {
                        amount: convertedAmount,
                        category: exp.category,
                        currency: currentCurrency
                    };
                }
            });
            
            const count = expenses.length;
            const avg = count > 0 ? total / count : 0;

            summary = {
                total_spent: total || 0,
                total_count: count || 0,
                highest_category: highest.category || '-',
                highest_amount: parseFloat(highest.amount || 0),
                monthly_average: avg || 0
            };
        }

        // Ensure all summary values are numbers
        summary.total_spent = parseFloat(summary.total_spent || 0);
        summary.total_count = parseInt(summary.total_count || 0);
        summary.highest_amount = parseFloat(summary.highest_amount || 0);
        summary.monthly_average = parseFloat(summary.monthly_average || 0);

        // Update cards with proper currency formatting
        const totalExpensesEl = document.getElementById('total-expenses');
        if (totalExpensesEl) {
            totalExpensesEl.textContent = formatCurrency(summary.total_spent, currentCurrency);
        }

        const highestCategoryEl = document.getElementById('highest-category');
        if (highestCategoryEl) {
            highestCategoryEl.textContent = `${summary.highest_category}: ${formatCurrency(summary.highest_amount, currentCurrency)}`;
        }

        const monthlyAvgEl = document.getElementById('monthly-avg');
        if (monthlyAvgEl) {
            monthlyAvgEl.textContent = formatCurrency(summary.monthly_average, currentCurrency);
        }

        // Update budget remaining (convert budget to current currency if needed)
        console.log('🔄 Budget conversion check:', {
            budgetCurrency: budgetSettings.currency,
            currentCurrency: currentCurrency,
            budgetAmount: budgetSettings.monthly,
            areEqual: budgetSettings.currency === currentCurrency
        });
        
        let budgetInCurrentCurrency;
        if (budgetSettings.currency !== currentCurrency) {
            console.log('🔄 Converting budget:', {
                original: budgetSettings.monthly,
                fromCurrency: budgetSettings.currency,
                toCurrency: currentCurrency
            });
            budgetInCurrentCurrency = convertCurrencyForDisplay(budgetSettings.monthly, budgetSettings.currency, currentCurrency);
            console.log('✅ Converted budget:', budgetInCurrentCurrency);
        } else {
            budgetInCurrentCurrency = budgetSettings.monthly;
            console.log('✅ No budget conversion needed:', budgetInCurrentCurrency);
        }
        
        const remaining = budgetInCurrentCurrency - summary.total_spent;
        const percentage = budgetInCurrentCurrency > 0 ? (summary.total_spent / budgetInCurrentCurrency) * 100 : 0;
        
        const budgetRemainingEl = document.getElementById('budget-remaining');
        if (budgetRemainingEl) {
            budgetRemainingEl.textContent = formatCurrency(remaining, currentCurrency);
        }

        const budgetPercentageEl = document.getElementById('budget-percentage');
        if (budgetPercentageEl) {
            budgetPercentageEl.textContent = `${percentage.toFixed(1)}%`;
        }
        
        const progressBar = document.getElementById('budget-progress');
        if (progressBar) {
            progressBar.style.width = `${Math.min(percentage, 100)}%`;
            progressBar.className = `progress-bar ${percentage > 80 ? 'bg-danger' : percentage > 60 ? 'bg-warning' : 'bg-success'}`;
        }
    } catch (error) {
        console.error('Error updating summary cards:', error);
        // Set default values if there's an error
        const defaultSummary = {
            total_spent: 0,
            total_count: 0,
            highest_category: '-',
            highest_amount: 0,
            monthly_average: 0
        };
        updateSummaryCards(defaultSummary);
    }
}

// Handle expense form submission
async function handleExpenseSubmit(event) {
    console.log('🎯 EXPENSE FORM SUBMISSION FUNCTION CALLED!');
    console.log('=== EXPENSE FORM SUBMISSION STARTED ===');
    console.log('Event type:', event.type);
    console.log('Event target:', event.target);
    console.log('Event target ID:', event.target.id);
    
    // Prevent default form submission
    event.preventDefault();
    
    // Get form data directly from elements
    const expenseData = {
        date: document.getElementById('expense-date').value,
        amount: document.getElementById('expense-amount').value,
        category: document.getElementById('expense-category').value,
        notes: document.getElementById('expense-notes').value,
        currency: budgetSettings.currency // Use default currency from budget settings
    };
    
    console.log('Form data collected:', expenseData);
    
    // Check if editing or adding
    const form = event.target;
    const expenseId = form.getAttribute('data-expense-id');
    const isEditing = !!expenseId;
    
    console.log('=== FORM MODE DETECTION ===');
    console.log('Form element:', form);
    console.log('Form data-expense-id attribute:', expenseId);
    console.log('Is editing:', isEditing);
    console.log('Expense ID:', expenseId);
    
    // Validate required fields
    if (!expenseData.date || !expenseData.amount || !expenseData.category) {
        console.log('Validation failed - missing required fields');
        showToast('Please fill in all required fields (Date, Amount, Category)', 'error');
        return;
    }
    
    console.log('Validation passed, proceeding with API call...');
    
    try {
        // Prepare request
        const url = isEditing ? `/api/expenses/${expenseId}` : '/api/expenses';
        const method = isEditing ? 'PUT' : 'POST';
        
        console.log('=== API REQUEST DETAILS ===');
        console.log('Request URL:', url);
        console.log('Request method:', method);
        console.log('Request body:', expenseData);
        
        // Make the request
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(expenseData)
        });
        
        console.log('Response received:', response);
        console.log('Response status:', response.status);
        
        // Check if request was successful
        if (response.ok || response.status === 201 || response.status === 200) {
            console.log('Request successful!');
            
            // Show success message
            if (isEditing) {
                showToast('Expense updated successfully!', 'success');
                console.log('Expense updated successfully');
            } else {
                showToast('Expense added successfully!', 'success');
                console.log('Expense added successfully');
            }
            
            // Close modal
            closeExpenseModal();
            
            // Reset form
            form.reset();
            form.removeAttribute('data-expense-id');
            
            // Set default date
            const dateInput = document.getElementById('expense-date');
            if (dateInput) {
                dateInput.value = new Date().toISOString().split('T')[0];
            }
            

            
            // Force immediate refresh
            console.log('Refreshing data immediately...');
            
            // Clear current expenses array first
            expenses = [];
            
            // Reload everything from server
            await loadExpenses();
            console.log('Expenses loaded, new count:', expenses.length);
            
            await loadExpenseSummary();
            console.log('Summary loaded');
            
            // Force update the dashboard
            updateDashboard();
            console.log('Dashboard updated');
            
            console.log('Expense submission completed successfully');
            
        } else {
            // Request failed
            console.error('Request failed with status:', response.status);
            let errorMessage = 'Server error occurred';
            
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorData.message || errorMessage;
            } catch (e) {
                try {
                    errorMessage = await response.text();
                } catch (e2) {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                }
            }
            
            showToast(errorMessage, 'error');
            console.error('Error message:', errorMessage);
        }
        
    } catch (error) {
        // Network or other error
        console.error('Exception caught:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        
        let userMessage = 'Network error. Please check your connection and try again.';
        
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            userMessage = 'Network error. Please check your connection and try again.';
        }
        
        showToast(userMessage, 'error');
        console.error('User message:', userMessage);
    }
}





// Filter expenses
function filterExpenses() {
    const searchTerm = document.getElementById('expense-search')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('category-filter')?.value || '';
    
    const filtered = expenses.filter(expense => {
        const matchesSearch = expense.category.toLowerCase().includes(searchTerm) ||
                            expense.notes?.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || expense.category === categoryFilter;
        
        return matchesSearch && matchesCategory;
    });
    
    renderFilteredExpenses(filtered);
}

// Enhanced search with advanced filters
async function performAdvancedSearch() {
    try {
        const searchParams = new URLSearchParams();
        
        // Get all filter values
        const searchTerm = document.getElementById('expense-search')?.value.trim();
        const category = document.getElementById('category-filter')?.value;
        const currency = document.getElementById('currency-filter')?.value;
        const dateFrom = document.getElementById('date-from')?.value;
        const dateTo = document.getElementById('date-to')?.value;
        const amountMin = document.getElementById('amount-min')?.value;
        const amountMax = document.getElementById('amount-max')?.value;
        
        // Add non-empty parameters
        if (searchTerm) searchParams.append('q', searchTerm);
        if (category) searchParams.append('category', category);
        if (currency) searchParams.append('currency', currency);
        if (dateFrom) searchParams.append('date_from', dateFrom);
        if (dateTo) searchParams.append('date_to', dateTo);
        if (amountMin) searchParams.append('amount_min', amountMin);
        if (amountMax) searchParams.append('amount_max', amountMax);
        
        const response = await fetch(`/api/expenses/search?${searchParams.toString()}`);
        if (response.ok) {
            const data = await response.json();
            searchResults = data.expenses;
            
            // Show search results
            renderSearchResults(searchResults);
            showSearchSummary(data.total_count, data.search_params);
            
            console.log('Search completed:', data.total_count, 'results');
        } else {
            throw new Error('Search failed');
        }
    } catch (error) {
        console.error('Search error:', error);
        showToast('Error performing search. Please try again.', 'error');
    }
}

// Render search results
function renderSearchResults(results) {
    const tbody = document.getElementById('expenses-list');
    if (!tbody) return;
    
    if (results.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <i class="bi bi-search fs-1 d-block mb-2"></i>
                    No expenses match your search criteria
                </td>
            </tr>
        `;
        return;
    }

    // Use search results in original order (no sorting by amount)
    const resultsToShow = [...results];

    tbody.innerHTML = resultsToShow.map(expense => {
        const displayAmount = expense.converted_amount || expense.amount;
        const displayCurrency = expense.converted_currency || expense.currency;
        
        return `
            <tr>
                <td>
                    <span class="badge bg-light text-dark me-2">${formatDate(expense.date)}</span>
                </td>
                <td>
                    <span class="badge bg-${getCategoryColor(expense.category)} me-2">
                        <i class="bi bi-${getCategoryIcon(expense.category)}"></i>
                    </span>
                    ${expense.category}
                </td>
                <td>
                    <span class="fw-bold">${formatCurrency(displayAmount, displayCurrency)}</span>
                    ${expense.converted_amount ? `<br><small class="text-muted">Original: ${expense.currency}${expense.amount}</small>` : ''}
                </td>
                <td>${expense.notes || '-'}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="editExpense(${expense.id}, event)">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="deleteExpense(${expense.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Show search summary
function showSearchSummary(count, params) {
    const summaryEl = document.getElementById('search-results-summary');
    const countEl = document.getElementById('search-results-count');
    const currencyEl = document.getElementById('search-results-currency');
    
    if (summaryEl && countEl && currencyEl) {
        countEl.textContent = count;
        currencyEl.textContent = `(in ${currentCurrency})`;
        summaryEl.style.display = 'block';
    }
}

// Clear all filters
function clearAllFilters() {
    // Reset all filter inputs
    document.getElementById('expense-search').value = '';
    document.getElementById('category-filter').value = '';
    document.getElementById('currency-filter').value = '';
    document.getElementById('date-from').value = '';
    document.getElementById('date-to').value = '';
    document.getElementById('amount-min').value = '';
    document.getElementById('amount-max').value = '';
    
    // Hide advanced filters
    const advancedFilters = document.getElementById('advanced-filters');
    if (advancedFilters) {
        advancedFilters.style.display = 'none';
    }
    
    // Reset advanced filter button
    const toggleBtn = document.getElementById('advanced-filters-toggle');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="bi bi-funnel"></i>';
        toggleBtn.classList.remove('btn-info');
        toggleBtn.classList.add('btn-outline-info');
        toggleBtn.title = 'Show Advanced Filters';
    }
    
    // Hide search summary
    const summaryEl = document.getElementById('search-results-summary');
    if (summaryEl) {
        summaryEl.style.display = 'none';
    }
    
    // Reset to show all expenses
    searchResults = [];
    renderExpensesList();
}

// Toggle advanced filters with smooth slide animation
function toggleAdvancedFilters() {
    const advancedFilters = document.getElementById('advanced-filters');
    const toggleBtn = document.getElementById('advanced-filters-toggle');
    
    if (!advancedFilters.classList.contains('show')) {
        // Show advanced filters
        advancedFilters.classList.add('show');
        toggleBtn.innerHTML = '<i class="bi bi-funnel-fill"></i>';
        toggleBtn.classList.remove('btn-outline-info');
        toggleBtn.classList.add('btn-info');
        toggleBtn.title = 'Hide Advanced Filters';
    } else {
        // Hide advanced filters
        advancedFilters.classList.remove('show');
        toggleBtn.innerHTML = '<i class="bi bi-funnel"></i>';
        toggleBtn.classList.remove('btn-info');
        toggleBtn.classList.add('btn-outline-info');
        toggleBtn.title = 'Show Advanced Filters';
    }
}

// Currency management functions
async function changeUserCurrency(currency) {
    try {
        console.log('=== CHANGING USER CURRENCY ===');
        console.log('Changing from:', currentCurrency, 'to:', currency);
        
        const response = await fetch('/api/currency/preference', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ currency: currency })
        });
        
        if (response.ok) {
            // Update current currency immediately
            currentCurrency = currency;
            budgetSettings.preferred_currency = currency;
            
            console.log('Currency preference updated, new currentCurrency:', currentCurrency);
            
            // Update UI immediately
            const currencyDisplay = document.getElementById('current-currency');
            if (currencyDisplay) {
                currencyDisplay.textContent = currency;
            }
            
            // Reload exchange rates for the new currency
            console.log('Loading exchange rates...');
            await loadExchangeRates();
            console.log('Exchange rates loaded:', exchangeRates);
            
            // Force immediate update of all displayed data
            console.log('Forcing immediate dashboard update...');
            
            // Update summary cards with new currency
            updateSummaryCards();
            
            // Re-render expenses list with new currency
            renderExpensesList();
            
            // Show success message
            showToast(`Currency changed to ${currency}. All amounts converted using current exchange rates.`, 'success');
            
            console.log('=== CURRENCY CHANGE COMPLETED ===');
        } else {
            throw new Error('Failed to update currency');
        }
    } catch (error) {
        console.error('Error changing currency:', error);
        showToast('Error changing currency. Please try again.', 'error');
    }
}

// Open currency modal
function openCurrencyModal() {
    try {
        const modalElement = document.getElementById('currencySettingsModal');
        if (!modalElement) {
            console.error('Currency modal element not found');
            return;
        }
        
        // Set current preferred currency
        const preferredCurrencySelect = document.getElementById('preferred-currency');
        if (preferredCurrencySelect) {
            preferredCurrencySelect.value = currentCurrency;
        }
        
        // Load exchange rates
        loadExchangeRatesForModal();
        
        // Show modal
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
        
        // Setup modal event listeners
        setupCurrencyModalListeners();
        
    } catch (error) {
        console.error('Error opening currency modal:', error);
        showToast('Error opening currency modal. Please try again.', 'error');
    }
}

// Load exchange rates for modal
async function loadExchangeRatesForModal() {
    try {
        const baseCurrency = document.getElementById('exchange-base-currency')?.value || 'USD';
        const response = await fetch(`/api/currency/rates?base=${baseCurrency}`);
        
        if (response.ok) {
            const data = await response.json();
            displayExchangeRates(data.rates, baseCurrency);
        } else {
            throw new Error('Failed to load exchange rates');
        }
    } catch (error) {
        console.error('Error loading exchange rates for modal:', error);
        displayExchangeRatesError();
    }
}

// Display exchange rates in modal
function displayExchangeRates(rates, baseCurrency) {
    const displayEl = document.getElementById('exchange-rates-display');
    if (!displayEl) return;
    
    const topCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR'];
    
    const ratesHtml = topCurrencies.map(currency => {
        if (currency === baseCurrency) return '';
        const rate = rates[currency];
        if (!rate) return '';
        
        return `
            <div class="d-flex justify-content-between align-items-center py-1">
                <span class="fw-bold">${currency}</span>
                <span class="text-muted">${rate.toFixed(4)}</span>
            </div>
        `;
    }).filter(html => html).join('');
    
    displayEl.innerHTML = `
        <div class="border rounded p-3">
            <h6 class="mb-3">1 ${baseCurrency} =</h6>
            ${ratesHtml}
            <hr>
            <small class="text-muted">Last updated: ${new Date().toLocaleString()}</small>
        </div>
    `;
}

// Display exchange rates error
function displayExchangeRatesError() {
    const displayEl = document.getElementById('exchange-rates-display');
    if (!displayEl) return;
    
    displayEl.innerHTML = `
        <div class="alert alert-warning">
            <i class="bi bi-exclamation-triangle me-2"></i>
            Unable to load exchange rates. Please try again later.
        </div>
    `;
}

// Setup currency dropdown scrolling
function setupCurrencyDropdownScrolling() {
    // Get the currency dropdown element
    const currencyDropdownToggle = document.querySelector('.currency-selector .dropdown-toggle');
    const currencyDropdownMenu = document.querySelector('.currency-dropdown-menu');
    
    if (currencyDropdownToggle && currencyDropdownMenu) {
        // Handle dropdown show event
        currencyDropdownToggle.addEventListener('show.bs.dropdown', function() {
            // Add class to body to prevent scrolling
            document.body.classList.add('dropdown-open');
            
            // Set max height based on viewport
            const viewportHeight = window.innerHeight;
            const dropdownTop = currencyDropdownToggle.getBoundingClientRect().bottom;
            const maxHeight = viewportHeight - dropdownTop - 20; // 20px margin
            
            currencyDropdownMenu.style.maxHeight = Math.min(400, maxHeight) + 'px';
        });
        
        // Handle dropdown hide event
        currencyDropdownToggle.addEventListener('hide.bs.dropdown', function() {
            // Remove class from body to restore scrolling
            document.body.classList.remove('dropdown-open');
        });
        
        // Alternative approach using shown.bs.dropdown event
        currencyDropdownToggle.addEventListener('shown.bs.dropdown', function() {
            // Ensure dropdown is properly positioned and scrollable
            setTimeout(() => {
                currencyDropdownMenu.style.display = 'block';
                currencyDropdownMenu.style.overflowY = 'auto';
            }, 10);
        });
        
        // Prevent dropdown from closing when clicking inside it
        currencyDropdownMenu.addEventListener('click', function(e) {
            e.stopPropagation();
        });
        
        // Handle scroll events within dropdown
        currencyDropdownMenu.addEventListener('scroll', function(e) {
            e.stopPropagation();
        });
        
        // Handle wheel events within dropdown
        currencyDropdownMenu.addEventListener('wheel', function(e) {
            e.stopPropagation();
            
            // Check if we're at the top or bottom of the dropdown
            const { scrollTop, scrollHeight, clientHeight } = this;
            
            if ((scrollTop === 0 && e.deltaY < 0) || 
                (scrollTop + clientHeight >= scrollHeight && e.deltaY > 0)) {
                e.preventDefault();
            }
        });
    }
}

// Setup currency modal event listeners
function setupCurrencyModalListeners() {
    // Save currency preference
    const saveBtn = document.getElementById('save-currency-preference');
    if (saveBtn) {
        saveBtn.addEventListener('click', async function() {
            const currency = document.getElementById('preferred-currency')?.value;
            if (currency) {
                await changeUserCurrency(currency);
                
                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('currencySettingsModal'));
                if (modal) {
                    modal.hide();
                }
            }
        });
    }
    
    // Refresh exchange rates
    const refreshBtn = document.getElementById('refresh-rates-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadExchangeRatesForModal);
    }
    
    // Change base currency for exchange rates
    const baseCurrencySelect = document.getElementById('exchange-base-currency');
    if (baseCurrencySelect) {
        baseCurrencySelect.addEventListener('change', loadExchangeRatesForModal);
    }
}

// Render filtered expenses
function renderFilteredExpenses(filteredExpenses) {
    const tbody = document.getElementById('expenses-list');
    if (!tbody) return;
    
    if (filteredExpenses.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    <i class="bi bi-search fs-1 d-block mb-2"></i>
                    No expenses match your search criteria
                </td>
            </tr>
        `;
        return;
    }

    // Use filtered expenses in original order (no sorting by amount)
    const filteredExpensesToShow = [...filteredExpenses];

    tbody.innerHTML = filteredExpensesToShow.map(expense => `
        <tr>
            <td>
                <span class="badge bg-light text-dark me-2">${formatDate(expense.date)}</span>
            </td>
            <td>
                <span class="badge bg-${getCategoryColor(expense.category)} me-2">
                    <i class="bi bi-${getCategoryIcon(expense.category)}"></i>
                </span>
                ${expense.category}
            </td>
            <td>
                <span class="fw-bold">${expense.currency || '₹'}${parseFloat(expense.amount).toFixed(2)}</span>
            </td>
            <td>${expense.notes || '-'}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editExpense(${expense.id}, event)">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteExpense(${expense.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Export to CSV
function exportToCSV() {
    const headers = ['Date', 'Category', 'Amount', 'Currency', 'Notes'];
        const csvContent = [
            headers.join(','),
        ...expenses.map(expense => [
            expense.date,
            expense.category,
            expense.amount,
            expense.currency || '₹',
            `"${expense.notes || ''}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    window.URL.revokeObjectURL(url);
        
    showToast('Expenses exported successfully!', 'success');
}

// Export to PDF
function exportToPDF() {
    console.log('PDF export requested');
    console.log('window.jspdf:', window.jspdf);
    console.log('typeof window.jspdf:', typeof window.jspdf);
    console.log('window.jsPDF:', window.jsPDF);
    console.log('typeof window.jsPDF:', typeof window.jsPDF);
    
    // Check if jsPDF is available (try multiple possible locations)
    let jsPDFConstructor = null;
    
    if (typeof window.jspdf !== 'undefined') {
        jsPDFConstructor = window.jspdf.jsPDF;
        console.log('Found jsPDF in window.jspdf.jsPDF');
    } else if (typeof window.jsPDF !== 'undefined') {
        jsPDFConstructor = window.jsPDF;
        console.log('Found jsPDF in window.jsPDF');
    } else if (typeof jsPDF !== 'undefined') {
        jsPDFConstructor = jsPDF;
        console.log('Found jsPDF in global jsPDF');
    }
    
    if (!jsPDFConstructor) {
        console.error('jsPDF library not found in any expected location');
        showToast('PDF export requires jsPDF library. Please refresh the page.', 'error');
        return;
    }

    try {
        const doc = new jsPDFConstructor();
        console.log('PDF document created successfully');
        
        // Add title
        doc.setFontSize(20);
        doc.text('Expense Tracker Report', 20, 20);
        
        // Add date
        doc.setFontSize(12);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
        
        // Add summary
        const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
        const totalCount = expenses.length;
        doc.text(`Total Expenses: ${budgetSettings.currency}${totalExpenses.toFixed(2)}`, 20, 40);
        doc.text(`Total Transactions: ${totalCount}`, 20, 50);
        
        // Add table headers
        doc.setFontSize(10);
        const headers = ['Date', 'Category', 'Amount', 'Notes'];
        const startY = 70;
        let currentY = startY;
        
        // Draw table headers
        doc.setFillColor(240, 240, 240);
        doc.rect(20, currentY - 5, 170, 8, 'F');
        doc.setFontSize(10);
        doc.text('Date', 25, currentY);
        doc.text('Category', 50, currentY);
        doc.text('Amount', 100, currentY);
        doc.text('Notes', 130, currentY);
        
        currentY += 10;
        
        // Add expense rows
        expenses.forEach((expense, index) => {
            if (currentY > 270) {
                doc.addPage();
                currentY = 20;
            }
            
            const rowData = [
                formatDate(expense.date),
                expense.category,
                `${expense.currency || '₹'}${parseFloat(expense.amount).toFixed(2)}`,
                expense.notes || '-'
            ];
            
            // Draw row background (alternating colors)
            if (index % 2 === 0) {
                doc.setFillColor(248, 249, 250);
                doc.rect(20, currentY - 5, 170, 8, 'F');
            }
            
            doc.text(rowData[0], 25, currentY);
            doc.text(rowData[1], 50, currentY);
            doc.text(rowData[2], 100, currentY);
            doc.text(rowData[3], 130, currentY);
            
            currentY += 8;
        });
        
        // Save the PDF
        const filename = `expenses_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(filename);
        
        console.log('PDF saved successfully:', filename);
        showToast('PDF exported successfully!', 'success');
    } catch (error) {
        console.error('Error generating PDF:', error);
        showToast('Error generating PDF. Please try again.', 'error');
    }
}

// Import from CSV
function importFromCSV(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
    reader.onload = async function(e) {
        try {
            const csv = e.target.result;
            const lines = csv.split('\n');
            const headers = lines[0].split(',');
            
            const importedExpenses = [];
            for (let i = 1; i < lines.length; i++) {
                if (lines[i].trim()) {
                    const values = lines[i].split(',');
                    const expense = {
                        date: values[0],
                        category: values[1],
                        amount: parseFloat(values[2]),
                        currency: values[3] || '₹',
                        notes: values[4]?.replace(/"/g, '') || ''
                    };
                    importedExpenses.push(expense);
                }
            }

            // Add imported expenses
            for (const expense of importedExpenses) {
                await fetch('/api/expenses', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(expense)
                });
            }

            await loadExpenses();
            await loadExpenseSummary();
            updateDashboard();
            
            showToast(`${importedExpenses.length} expenses imported successfully!`, 'success');
            } catch (error) {
            console.error('Error importing CSV:', error);
            showToast('Error importing CSV file.', 'error');
            }
        };
        reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}

// Delete expense (original behavior with native confirm)
async function deleteExpense(id) {
    if (!window.confirm('Are you sure you want to delete this expense? This action cannot be undone.')) {
        return;
    }
    try {
        const response = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast('Expense deleted successfully!', 'success');
            await loadExpenses();
            await loadExpenseSummary();
            updateDashboard();
        } else {
            throw new Error('Failed to delete expense');
        }
    } catch (error) {
        console.error('Error deleting expense:', error);
        showToast('Error deleting expense.', 'error');
    }
}

// Edit expense
function editExpense(id, event) {
    // Prevent any default button behavior that might cause scrolling
    if (event) {
        event.preventDefault();
    }
    
    const expense = expenses.find(e => e.id === id);
    if (!expense) {
        showToast('Expense not found', 'error');
        return;
    }
    openExpenseModal(expense);
}

// Toggle theme (main toggle button)
function toggleTheme() {
    console.log('🎯 Main toggleTheme() called');
    
    // Get current theme state
    const isCurrentlyDark = document.body.classList.contains('dark-mode');
    const newTheme = isCurrentlyDark ? 'light' : 'dark';
    
    console.log('Current theme:', isCurrentlyDark ? 'dark' : 'light');
    console.log('Switching to:', newTheme);
    
    // Apply the new theme
    applyTheme(newTheme);
    
    // Update profile modal toggles if they exist
    updateProfileModalToggles(newTheme);
    
    // Show toast notification
    showToast(`Theme switched to ${newTheme} mode`, 'info');
}

// Load theme preference on page load (unified system)
function loadThemePreference() {
    console.log('🎨 loadThemePreference() called');
    
    // Check if user has manually set a preference
    const userPreference = localStorage.getItem('theme-preference');
    
    if (userPreference && userPreference !== 'system') {
        // User has manually set a preference, use it
        console.log('✅ Using user preference:', userPreference);
        applyTheme(userPreference);
    } else {
        // No user preference or system preference, detect system theme
        const systemTheme = detectSystemTheme();
        console.log('🔄 Using system theme:', systemTheme);
        applyTheme(systemTheme);
    }
    
    // Setup system theme change listener
    setupSystemThemeListener();
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
}

function getCategoryColor(category) {
        const colors = {
        'Food': 'success',
        'Travel': 'primary',
        'Shopping': 'warning',
        'Bills': 'danger',
        'Entertainment': 'info',
        'Healthcare': 'danger',
        'Education': 'primary',
        'Transportation': 'secondary',
        'Others': 'secondary'
    };
    return colors[category] || 'secondary';
}

function getCategoryIcon(category) {
        const icons = {
        'Food': 'cup-hot',
        'Travel': 'airplane',
        'Shopping': 'bag',
        'Bills': 'receipt',
        'Entertainment': 'film',
        'Healthcare': 'heart-pulse',
        'Education': 'book',
        'Transportation': 'car-front',
        'Others': 'three-dots'
    };
    return icons[category] || 'three-dots';
}

function showToast(message, type = 'info') {
    console.log('showToast called with:', message, type);
    
    const toast = document.getElementById('expense-toast');
    console.log('Toast element found:', !!toast);
    
    if (!toast) {
        console.error('Toast element not found');
        return;
    }
    
    const toastBody = toast.querySelector('.toast-body');
    const toastHeader = toast.querySelector('.toast-header');
    const icon = toastHeader.querySelector('i');
    
    if (!toastBody || !toastHeader || !icon) {
        console.error('Toast sub-elements not found');
        return;
    }
    
    // Update message
    toastBody.textContent = message;
    
    // Update icon and color based on type
    const typeConfig = {
        success: { icon: 'bi-check-circle', color: 'text-success' },
        error: { icon: 'bi-exclamation-circle', color: 'text-danger' },
        warning: { icon: 'bi-exclamation-triangle', color: 'text-warning' },
        info: { icon: 'bi-info-circle', color: 'text-info' }
    };
    
    const config = typeConfig[type] || typeConfig.info;
    icon.className = `${config.icon} me-2`;
    icon.className = icon.className.replace('text-info', config.color);
    
    // Show the toast
    try {
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        console.log('Toast shown successfully');
    } catch (error) {
        console.error('Error showing toast:', error);
    }
}

// Load theme preference when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    loadThemePreference();
});

// System theme detection
function detectSystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
    }
    return 'light'; // Default fallback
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

// Apply theme to the application (unified theme system)
function applyTheme(theme) {
    console.log('🎨 applyTheme() called with:', theme);
    
    if (theme === 'dark') {
        // Apply dark theme
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark-mode');
        document.documentElement.setAttribute('data-theme', 'dark');
        
        // Update main theme toggle icon
        const icon = document.querySelector('#theme-toggle i');
        if (icon) {
            icon.className = 'bi bi-sun me-2';
        }
        
        console.log('✅ Dark theme applied');
    } else {
        // Apply light theme
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark-mode');
        document.documentElement.setAttribute('data-theme', 'light');
        
        // Update main theme toggle icon
        const icon = document.querySelector('#theme-toggle i');
        if (icon) {
            icon.className = 'bi bi-moon-stars me-2';
        }
        
        console.log('✅ Light theme applied');
    }
    
    // Save theme preference
    localStorage.setItem('theme-preference', theme);
    console.log('💾 Theme preference saved:', theme);
    
    // Update profile modal toggles if they exist
    updateProfileModalToggles(theme);
}

// Expose functions globally for HTML onclick attributes
window.openExpenseModal = openExpenseModal;
window.openBudgetModal = openBudgetModal;
window.closeBudgetModal = closeBudgetModal;
window.editExpense = editExpense;
window.deleteExpense = deleteExpense;
window.toggleTheme = toggleTheme;
window.exportToCSV = exportToCSV;
window.importFromCSV = importFromCSV;
window.generatePDFReport = generatePDFReport;
window.openCurrencyModal = openCurrencyModal;
window.performAdvancedSearch = performAdvancedSearch;
window.clearAllFilters = clearAllFilters;
window.toggleAdvancedFilters = toggleAdvancedFilters;
window.convertCurrencyForDisplay = convertCurrencyForDisplay;

// Debug function to check current theme state
window.debugTheme = function() {
    console.log('🎨 === THEME DEBUG INFO ===');
    console.log('Body dark-mode class:', document.body.classList.contains('dark-mode'));
    console.log('HTML dark class:', document.documentElement.classList.contains('dark'));
    console.log('Data-theme attribute:', document.documentElement.getAttribute('data-theme'));
    console.log('LocalStorage theme-preference:', localStorage.getItem('theme-preference'));
    console.log('Profile modal light toggle active:', document.querySelector('.light-toggle')?.classList.contains('active'));
    console.log('Profile modal dark toggle active:', document.querySelector('.dark-toggle')?.classList.contains('active'));
    console.log('Main theme toggle dark-mode class:', document.getElementById('theme-toggle')?.classList.contains('dark-mode'));
    console.log('==========================');
};

// Reset theme to system preference
window.resetToSystemTheme = function() {
    console.log('Resetting to system theme...');
    localStorage.removeItem('theme-preference');
    const systemTheme = detectSystemTheme();
    applyTheme(systemTheme);
    showToast('Theme reset to system preference', 'info');
};
window.testConversion = function(amount, from, to) {
    console.log('Testing conversion:', { amount, from, to, currentCurrency });
    console.log('Current exchange rates:', exchangeRates);
    const result = convertCurrencyForDisplay(amount, from, to);
    console.log('Conversion result:', result);
    return result;
};

// Expose chart functions globally for testing
window.initializeDashboardCharts = initializeDashboardCharts;
window.updateDashboardCharts = updateDashboardCharts;
window.updateCategoryPieChart = updateCategoryPieChart;
window.updateTrendLineChart = updateTrendLineChart;



// Manual chart refresh function
window.refreshCharts = function() {
    console.log('Manually refreshing charts...');
    if (categoryPieChart && trendLineChart) {
        updateDashboardCharts();
        showToast('Charts refreshed successfully!', 'success');
    } else {
        console.log('Charts not initialized, initializing now...');
        initializeDashboardCharts();
        setTimeout(() => {
            updateDashboardCharts();
        }, 200);
    }
};



window.debugCurrency = function() {
    console.log('=== Currency Debug Info ===');
    console.log('Current Currency:', currentCurrency);
    console.log('Exchange Rates:', exchangeRates);
    console.log('Budget Settings:', budgetSettings);
    console.log('Expenses Sample:', expenses.slice(0, 3));
    console.log('==========================');
};

window.closeCurrencyDropdown = function() {
    const currencySelector = document.querySelector('.currency-selector');
    if (currencySelector) {
        const dropdownMenu = currencySelector.querySelector('.dropdown-menu');
        const dropdownToggle = currencySelector.querySelector('.dropdown-toggle');
        
        if (dropdownMenu) {
            dropdownMenu.classList.remove('show');
            dropdownToggle.setAttribute('aria-expanded', 'false');
            
            const dropdownParent = dropdownMenu.closest('.dropdown');
            if (dropdownParent) {
                dropdownParent.classList.remove('show');
            }
            
            // Try Bootstrap method
            try {
                const dropdownInstance = bootstrap.Dropdown.getInstance(dropdownToggle);
                if (dropdownInstance) {
                    dropdownInstance.hide();
                }
            } catch (error) {
                console.log('Bootstrap dropdown close error:', error);
            }
            
            console.log('Currency dropdown manually closed');
        }
    }
};

// Test currency conversion manually
window.testCurrencyConversion = function() {
    console.log('=== TESTING CURRENCY CONVERSION ===');
    
    // Test with mock data
    const testAmount = 100;
    const testFromCurrency = 'USD';
    const testToCurrency = 'EUR';
    
    console.log('Test conversion:', testAmount, testFromCurrency, 'to', testToCurrency);
    
    // Set mock exchange rates if not available
    if (!exchangeRates) {
        exchangeRates = {
            'USD': 1.0,
            'EUR': 0.85,
            'GBP': 0.73,
            'INR': 74.5
        };
        console.log('Set mock exchange rates:', exchangeRates);
    }
    
    const result = convertCurrencyForDisplay(testAmount, testFromCurrency, testToCurrency);
    console.log('Conversion result:', result);
    
    // Test with actual expense data
    if (expenses.length > 0) {
        const firstExpense = expenses[0];
        console.log('Testing with actual expense:', firstExpense);
        
        const convertedAmount = convertCurrencyForDisplay(
            firstExpense.amount, 
            firstExpense.currency, 
            currentCurrency
        );
        console.log('Actual expense conversion:', {
            original: firstExpense.amount,
            originalCurrency: firstExpense.currency,
            converted: convertedAmount,
            targetCurrency: currentCurrency
        });
    }
    
    // Test summary card conversion
    console.log('Testing summary card conversion...');
    updateSummaryCards();
    
    console.log('=== END TEST ===');
};

// Force currency change for testing
window.forceCurrencyChange = function(newCurrency) {
    console.log('=== FORCE CURRENCY CHANGE ===');
    console.log('Changing from:', currentCurrency, 'to:', newCurrency);
    
    // Set exchange rates if not available
    if (!exchangeRates) {
        exchangeRates = {
            'USD': 1.0, 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25,
            'AUD': 1.35, 'CHF': 0.92, 'CNY': 6.45, 'INR': 74.5, 'BRL': 5.2,
            'MXN': 20.0, 'SGD': 1.35, 'HKD': 7.75, 'NZD': 1.4, 'SEK': 8.5,
            'NOK': 8.7, 'DKK': 6.3, 'PLN': 3.8, 'CZK': 21.5, 'HUF': 300.0
        };
        console.log('Set exchange rates:', exchangeRates);
    }
    
    currentCurrency = newCurrency;
    
    // Update UI
    const currencyDisplay = document.getElementById('current-currency');
    if (currencyDisplay) {
        currencyDisplay.textContent = newCurrency;
    }
    
    console.log('Current currency updated to:', currentCurrency);
    
    // Force refresh all data
    console.log('Forcing dashboard update...');
    updateDashboard();
    
    console.log('Forcing expenses list render...');
    renderExpensesList();
    
    console.log('Currency force changed to:', newCurrency);
    console.log('=== END FORCE CURRENCY CHANGE ===');
};

// Simple conversion test
window.simpleConversionTest = function() {
    console.log('=== SIMPLE CONVERSION TEST ===');
    
    // Set test data
    const testAmount = 100;
    const fromCurrency = 'USD';
    const toCurrency = 'EUR';
    
    // Set exchange rates
    const rates = {
        'USD': 1.0,
        'EUR': 0.85,
        'GBP': 0.73,
        'INR': 74.5
    };
    
    console.log('Test data:', { testAmount, fromCurrency, toCurrency, rates });
    
    // Manual conversion
    const usdAmount = testAmount / rates[fromCurrency];
    const convertedAmount = usdAmount * rates[toCurrency];
    const result = Math.round(convertedAmount * 100) / 100;
    
    console.log('Manual conversion:', {
        original: testAmount,
        usdAmount: usdAmount,
        convertedAmount: convertedAmount,
        result: result
    });
    
    // Test with our function
    const functionResult = convertCurrencyForDisplay(testAmount, fromCurrency, toCurrency);
    console.log('Function result:', functionResult);
    
    console.log('=== END SIMPLE CONVERSION TEST ===');
    return result;
};

// Manually convert all expenses to a specific currency
window.convertAllExpenses = function(targetCurrency) {
    console.log('=== CONVERTING ALL EXPENSES ===');
    console.log('Target currency:', targetCurrency);
    console.log('Current expenses:', expenses);
    
    // Set exchange rates if not available
    if (!exchangeRates) {
        exchangeRates = {
            'USD': 1.0, 'EUR': 0.85, 'GBP': 0.73, 'JPY': 110.0, 'CAD': 1.25,
            'AUD': 1.35, 'CHF': 0.92, 'CNY': 6.45, 'INR': 74.5, 'BRL': 5.2,
            'MXN': 20.0, 'SGD': 1.35, 'HKD': 7.75, 'NZD': 1.4, 'SEK': 8.5,
            'NOK': 8.7, 'DKK': 6.3, 'PLN': 3.8, 'CZK': 21.5, 'HUF': 300.0
        };
    }
    
    // Convert each expense
    expenses.forEach((expense, index) => {
        console.log(`Converting expense ${index + 1}:`, expense);
        
        const originalAmount = parseFloat(expense.amount);
        const originalCurrency = expense.currency;
        
        if (originalCurrency !== targetCurrency) {
            const convertedAmount = convertCurrencyForDisplay(originalAmount, originalCurrency, targetCurrency);
            console.log(`Converted: ${originalAmount} ${originalCurrency} -> ${convertedAmount} ${targetCurrency}`);
        } else {
            console.log(`No conversion needed: ${originalAmount} ${originalCurrency}`);
        }
    });
    
    // Update current currency
    currentCurrency = targetCurrency;
    
    // Update UI
    const currencyDisplay = document.getElementById('current-currency');
    if (currencyDisplay) {
        currencyDisplay.textContent = targetCurrency;
    }
    
    // Force re-render
    renderExpensesList();
    updateSummaryCards();
    
    console.log('=== END CONVERTING ALL EXPENSES ===');
};

// Test backend API directly
window.testBackendAPI = async function() {
    console.log('=== TESTING BACKEND API ===');
    
    try {
        // Test currency rates API
        console.log('Testing currency rates API...');
        const ratesResponse = await fetch('/api/currency/rates?base=USD');
        console.log('Rates response status:', ratesResponse.status);
        
        if (ratesResponse.ok) {
            const ratesData = await ratesResponse.json();
            console.log('Rates API response:', ratesData);
        } else {
            console.error('Rates API failed:', ratesResponse.status, ratesResponse.statusText);
        }
        
        // Test currency conversion API
        console.log('Testing currency conversion API...');
        const convertResponse = await fetch('/api/currency/convert?amount=100&from=USD&to=EUR');
        console.log('Convert response status:', convertResponse.status);
        
        if (convertResponse.ok) {
            const convertData = await convertResponse.json();
            console.log('Convert API response:', convertData);
        } else {
            console.error('Convert API failed:', convertResponse.status, convertResponse.statusText);
        }
        
        // Test currency preference API
        console.log('Testing currency preference API...');
        const prefResponse = await fetch('/api/currency/preference');
        console.log('Preference response status:', prefResponse.status);
        
        if (prefResponse.ok) {
            const prefData = await prefResponse.json();
            console.log('Preference API response:', prefData);
        } else {
                console.error('Preference API failed:', prefResponse.status, prefResponse.statusText);
        }
        
    } catch (error) {
        console.error('API test error:', error);
    }
    
    console.log('=== END TESTING BACKEND API ===');
};

// Test currency conversion immediately
window.testCurrencyConversionNow = function() {
    console.log('=== TESTING CURRENCY CONVERSION NOW ===');
    console.log('Current currency:', currentCurrency);
    console.log('Exchange rates:', exchangeRates);
    
    // Test with a simple conversion
    const testAmount = 100;
    const testFromCurrency = 'USD';
    const testToCurrency = 'EUR';
    
    console.log('Testing conversion:', testAmount, testFromCurrency, 'to', testToCurrency);
    
    const result = convertCurrencyForDisplay(testAmount, testFromCurrency, testToCurrency);
    console.log('Conversion result:', result);
    
    // Test with actual expenses
    if (expenses.length > 0) {
        console.log('Testing with actual expenses...');
        expenses.forEach((exp, index) => {
            if (index < 3) { // Only test first 3 expenses
                const converted = convertCurrencyForDisplay(exp.amount, exp.currency, currentCurrency);
                console.log(`Expense ${index + 1}: ${exp.amount} ${exp.currency} -> ${converted} ${currentCurrency}`);
            }
        });
    }
    
    console.log('=== END TEST ===');
};

// Dashboard Charts
let categoryPieChart = null;
let trendLineChart = null;

// Initialize dashboard charts
function initializeDashboardCharts() {
    console.log('Initializing dashboard charts...');
    
    // Check if Chart.js is available
    if (typeof Chart === 'undefined') {
        console.error('Chart.js is not loaded!');
        return;
    }
    
    // Initialize pie chart for expense categories
    const pieCtx = document.getElementById('categoryPieChart');
    if (pieCtx) {
        categoryPieChart = new Chart(pieCtx, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#28a745', // Green
                        '#007bff', // Blue
                        '#ffc107', // Yellow
                        '#dc3545', // Red
                        '#6c757d'  // Gray
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: '#ffffff',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${formatCurrency(value, currentCurrency)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Initialize line chart for spending trends
    const lineCtx = document.getElementById('trendLineChart');
    if (lineCtx) {
        trendLineChart = new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Daily Spending',
                    data: [],
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#007bff',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: '#ffffff',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                return `Spending: ${formatCurrency(context.parsed.y, currentCurrency)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                            callback: function(value) {
                                return formatCurrency(value, currentCurrency);
                            }
                        }
                    }
                }
            }
        });
    }
    
    console.log('Dashboard charts initialized');
}

// Update dashboard charts with current data
function updateDashboardCharts() {
    console.log('Updating dashboard charts...');
    
    if (!categoryPieChart || !trendLineChart) {
        console.log('Charts not initialized, initializing now...');
        initializeDashboardCharts();
        return;
    }
    
    // Update pie chart with category data
    updateCategoryPieChart();
    
    // Update line chart with trend data
    updateTrendLineChart();
    
    console.log('Dashboard charts updated');
}

// Update category pie chart
function updateCategoryPieChart() {
    if (!categoryPieChart) return;
    
    console.log('Updating category pie chart...');
    console.log('Current expenses:', expenses);
    
    // Group expenses by category
    const categoryData = {};
    if (expenses && expenses.length > 0) {
        expenses.forEach(expense => {
            const amount = parseFloat(expense.amount);
            const convertedAmount = expense.currency !== currentCurrency ? 
                convertCurrencyForDisplay(amount, expense.currency, currentCurrency) : 
                amount;
            
            if (categoryData[expense.category]) {
                categoryData[expense.category] += convertedAmount;
            } else {
                categoryData[expense.category] = convertedAmount;
            }
        });
    }
    
    // If no data, create sample data for demonstration
    if (Object.keys(categoryData).length === 0) {
        console.log('No expense data, creating sample data for pie chart...');
        categoryData['Food'] = 150;
        categoryData['Travel'] = 200;
        categoryData['Shopping'] = 100;
        categoryData['Bills'] = 300;
        categoryData['Others'] = 50;
    }
    
    // Prepare chart data
    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    
    console.log('Pie chart data:', { labels, data });
    
    // Update chart
    categoryPieChart.data.labels = labels;
    categoryPieChart.data.datasets[0].data = data;
    categoryPieChart.update();
    
    console.log('Category pie chart updated successfully');
}

// Update trend line chart
function updateTrendLineChart() {
    if (!trendLineChart) return;
    
    console.log('Updating trend line chart...');
    
    // Group expenses by date (last 30 days)
    const dateData = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    if (expenses && expenses.length > 0) {
        expenses.forEach(expense => {
            const expenseDate = new Date(expense.date);
            if (expenseDate >= thirtyDaysAgo) {
                const dateKey = expenseDate.toISOString().split('T')[0];
                const amount = parseFloat(expense.amount);
                const convertedAmount = expense.currency !== currentCurrency ? 
                    convertCurrencyForDisplay(amount, expense.currency, currentCurrency) : 
                    amount;
                
                if (dateData[dateKey]) {
                    dateData[dateKey] += convertedAmount;
                } else {
                    dateData[dateKey] = convertedAmount;
                }
            }
        });
    }
    
    // If no data, create sample data for demonstration
    if (Object.keys(dateData).length === 0) {
        console.log('No expense data, creating sample data for line chart...');
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            // Random spending between 0 and 200
            dateData[dateKey] = Math.floor(Math.random() * 200);
        }
    }
    
    // Sort dates and prepare chart data
    const sortedDates = Object.keys(dateData).sort();
    const labels = sortedDates.map(date => {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    const data = sortedDates.map(date => dateData[date]);
    
    console.log('Line chart data:', { labels, data });
    
    // Update chart
    trendLineChart.data.labels = labels;
    trendLineChart.data.datasets[0].data = data;
    trendLineChart.update();
    
    console.log('Trend line chart updated successfully');
}

// Profile Modal Functions
function openProfileModal() {
    console.log('🎯 openProfileModal() called');
    const profileModal = document.getElementById('profileModal');
    console.log('Profile modal element found:', !!profileModal);
    
    if (profileModal) {
        console.log('✅ Profile modal found, opening...');
        
        // Prevent body scrolling
        preventBodyScroll();
        
        profileModal.style.display = 'flex';
        setTimeout(() => {
            profileModal.classList.add('show');
            console.log('✅ Profile modal should now be visible');
        }, 10);
        
        // Add click outside to close functionality
        profileModal.addEventListener('click', function(e) {
            if (e.target === profileModal) {
                closeProfileModal();
            }
        });
        
        // Load current theme preference
        loadCurrentThemePreference();
    } else {
        console.error('❌ Profile modal element not found!');
        console.log('Available modals:', {
            expenseModal: !!document.getElementById('expenseModal'),
            budgetModal: !!document.getElementById('budgetModal'),
            profileModal: !!document.getElementById('profileModal')
        });
    }
}

function closeProfileModal() {
    console.log('🎯 closeProfileModal() called');
    const profileModal = document.getElementById('profileModal');
    console.log('Profile modal element found:', !!profileModal);
    
    if (profileModal) {
        console.log('✅ Profile modal found, closing...');
        profileModal.classList.remove('show');
        setTimeout(() => {
            profileModal.style.display = 'none';
            // Restore body scrolling
            restoreBodyScroll();
            console.log('✅ Profile modal should now be hidden');
        }, 400);
    } else {
        console.error('❌ Profile modal element not found for closing!');
    }
}

// Update profile modal toggle button states
function updateProfileModalToggles(theme) {
    console.log('🎯 updateProfileModalToggles() called with:', theme);
    
    const lightToggle = document.querySelector('.light-toggle');
    const darkToggle = document.querySelector('.dark-toggle');
    
    if (lightToggle && darkToggle) {
        if (theme === 'light') {
            lightToggle.classList.add('active');
            darkToggle.classList.remove('active');
            console.log('✅ Light toggle activated');
        } else {
            darkToggle.classList.add('active');
            lightToggle.classList.remove('active');
            console.log('✅ Dark toggle activated');
        }
    } else {
        console.log('⚠️ Profile modal toggles not found');
    }
}

function loadCurrentThemePreference() {
    console.log('🎯 loadCurrentThemePreference() called');
    
    // Get current theme from body class (unified system)
    const isDarkMode = document.body.classList.contains('dark-mode');
    const currentTheme = isDarkMode ? 'dark' : 'light';
    
    console.log('Current theme detected:', currentTheme);
    
    // Update the toggle button states
    updateProfileModalToggles(currentTheme);
}

// Profile modal theme toggle function
function toggleTheme(theme) {
    console.log('🎯 Profile modal toggleTheme() called with:', theme);
    
    // Apply the theme using the unified system
    applyTheme(theme);
    
    // Update the toggle button states
    updateProfileModalToggles(theme);
    
    console.log('✅ Profile modal theme toggled to:', theme);
}

function logout() {
    console.log('Logging out...');
    // Redirect to logout route
    window.location.href = '/logout';
}



function handleAvatarUpload(file) {
    console.log('Handling avatar upload:', file.name);
    
    if (!file.type.startsWith('image/')) {
        showToast('Please select an image file.', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('avatar', file);
    
    fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Update profile picture
            const profileAvatar = document.getElementById('profileAvatar');
            const navAvatarImg = document.getElementById('navAvatarImg');
            
            if (profileAvatar) {
                profileAvatar.src = data.avatar_url;
            }
            if (navAvatarImg) {
                navAvatarImg.src = data.avatar_url;
            }
            
            showToast('Profile photo updated successfully!', 'success');
        } else {
            showToast(data.message || 'Failed to update profile photo.', 'error');
        }
    })
    .catch(error => {
        console.error('Error uploading avatar:', error);
        showToast('Error uploading profile photo.', 'error');
    });
}

// Currency Converter Modal Functions
function openCurrencyConverterModal() {
    console.log('🎯 openCurrencyConverterModal() called');
    const modal = document.getElementById('currencyConverterModal');
    
    if (modal) {
        console.log('✅ Currency converter modal found, opening...');
        
        // Prevent body scrolling
        preventBodyScroll();
        
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('show');
            console.log('✅ Currency converter modal should now be visible');
        }, 10);
        
        // Add click outside to close functionality
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeCurrencyConverterModal();
            }
        });
        
        // Initialize conversion
        updateConversionRate();
        performConversion();
    } else {
        console.error('❌ Currency converter modal element not found!');
    }
}

function closeCurrencyConverterModal() {
    console.log('🎯 closeCurrencyConverterModal() called');
    const modal = document.getElementById('currencyConverterModal');
    
    if (modal) {
        console.log('✅ Currency converter modal found, closing...');
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
            // Restore body scrolling
            restoreBodyScroll();
            console.log('✅ Currency converter modal should now be hidden');
        }, 400);
    } else {
        console.error('❌ Currency converter modal element not found for closing!');
    }
}

function updateConversionRate() {
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const conversionRate = document.getElementById('conversionRate');
    const lastUpdated = document.getElementById('lastUpdated');
    
    if (fromCurrency && toCurrency) {
        const from = fromCurrency.value;
        const to = toCurrency.value;
        
        // Mock exchange rates (in real app, fetch from API)
        const rates = {
            'USD': { 'EUR': 0.85, 'GBP': 0.73, 'INR': 83.0, 'JPY': 150.0 },
            'EUR': { 'USD': 1.18, 'GBP': 0.86, 'INR': 97.5, 'JPY': 176.0 },
            'GBP': { 'USD': 1.37, 'EUR': 1.16, 'INR': 113.0, 'JPY': 205.0 },
            'INR': { 'USD': 0.012, 'EUR': 0.010, 'GBP': 0.0089, 'JPY': 1.81 },
            'JPY': { 'USD': 0.0067, 'EUR': 0.0057, 'GBP': 0.0049, 'INR': 0.55 }
        };
        
        const rate = rates[from]?.[to] || 1.0;
        
        if (conversionRate) {
            conversionRate.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
        }
        
        if (lastUpdated) {
            lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
        }
    }
}

function performConversion() {
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const fromAmount = document.getElementById('fromAmount');
    const toAmount = document.getElementById('toAmount');
    
    if (fromCurrency && toCurrency && fromAmount && toAmount) {
        const from = fromCurrency.value;
        const to = toCurrency.value;
        const amount = parseFloat(fromAmount.value) || 0;
        
        // Mock exchange rates (in real app, fetch from API)
        const rates = {
            'USD': { 'EUR': 0.85, 'GBP': 0.73, 'INR': 83.0, 'JPY': 150.0 },
            'EUR': { 'USD': 1.18, 'GBP': 0.86, 'INR': 97.5, 'JPY': 176.0 },
            'GBP': { 'USD': 1.37, 'EUR': 1.16, 'INR': 113.0, 'JPY': 205.0 },
            'INR': { 'USD': 0.012, 'EUR': 0.010, 'GBP': 0.0089, 'JPY': 1.81 },
            'JPY': { 'USD': 0.0067, 'EUR': 0.0057, 'GBP': 0.0049, 'INR': 0.55 }
        };
        
        const rate = rates[from]?.[to] || 1.0;
        const convertedAmount = amount * rate;
        
        toAmount.value = convertedAmount.toFixed(2);
    }
}

function swapCurrencies() {
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const fromAmount = document.getElementById('fromAmount');
    const toAmount = document.getElementById('toAmount');
    
    if (fromCurrency && toCurrency && fromAmount && toAmount) {
        const tempCurrency = fromCurrency.value;
        const tempAmount = fromAmount.value;
        
        fromCurrency.value = toCurrency.value;
        toCurrency.value = tempCurrency;
        fromAmount.value = toAmount.value || tempAmount;
        
        updateConversionRate();
        performConversion();
    }
}

function saveCurrencyConversion() {
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const fromAmount = document.getElementById('fromAmount');
    const toAmount = document.getElementById('toAmount');
    
    if (fromCurrency && toCurrency && fromAmount && toAmount) {
        const conversion = {
            from: fromCurrency.value,
            to: toCurrency.value,
            amount: parseFloat(fromAmount.value) || 0,
            converted: parseFloat(toAmount.value) || 0,
            timestamp: new Date().toISOString()
        };
        
        console.log('Currency conversion saved:', conversion);
        showToast('Currency conversion saved successfully!', 'success');
        
        // Close modal
        closeCurrencyConverterModal();
    }
}

// Add event listeners for currency converter modal
document.addEventListener('DOMContentLoaded', function() {
    // Add change event listeners for currency conversion
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const fromAmount = document.getElementById('fromAmount');
    
    if (fromCurrency) {
        fromCurrency.addEventListener('change', function() {
            updateConversionRate();
            performConversion();
        });
    }
    
    if (toCurrency) {
        toCurrency.addEventListener('change', function() {
            updateConversionRate();
            performConversion();
        });
    }
    
    if (fromAmount) {
        fromAmount.addEventListener('input', function() {
            performConversion();
        });
    }
});

// Expose functions globally
window.openCurrencyConverterModal = openCurrencyConverterModal;
window.closeCurrencyConverterModal = closeCurrencyConverterModal;
window.updateConversionRate = updateConversionRate;
window.performConversion = performConversion;
window.swapCurrencies = swapCurrencies;
window.saveCurrencyConversion = saveCurrencyConversion;
window.openProfileModal = openProfileModal;
window.closeProfileModal = closeProfileModal;
