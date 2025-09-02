// Transactions Page JavaScript

// Global variables
let allTransactions = [];
let filteredTransactions = [];
let currentPage = 1;
let itemsPerPage = 15;
let currentCurrency = 'INR';
let searchQuery = '';
let categoryFilter = '';
let currencyFilter = '';
let dateFromFilter = '';
let dateToFilter = '';
let amountMinFilter = '';
let amountMaxFilter = '';

// Initialize the transactions page
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing transactions page...');
    
    // Check if we're on the transactions page
    if (document.getElementById('transactions-list')) {
        console.log('✅ On transactions page');
        initializeTransactionsPage();
    } else {
        console.log('⚠️ Not on transactions page');
    }
});

async function initializeTransactionsPage() {
    try {
        console.log('🔄 Initializing transactions page...');
        
        // Load currency preference
        await loadCurrencyPreference();
        
        // Load all transactions
        await loadAllTransactions();
        
        // Setup event listeners
        setupTransactionsEventListeners();
        
        // Render initial view
        renderTransactionsTable();
        updatePagination();
        updateTransactionsSummary();
        
        console.log('✅ Transactions page initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing transactions page:', error);
        showToast('Error loading transactions. Please refresh the page.', 'error');
    }
}

// Load currency preference
async function loadCurrencyPreference() {
    try {
        const savedCurrency = localStorage.getItem('preferredCurrency');
        if (savedCurrency) {
            currentCurrency = savedCurrency;
            console.log('✅ Currency preference loaded:', currentCurrency);
        } else {
            // Default to INR
            currentCurrency = 'INR';
            console.log('⚠️ No saved currency preference, using default:', currentCurrency);
        }
    } catch (error) {
        console.error('❌ Error loading currency preference:', error);
        currentCurrency = 'INR';
    }
}

// Load all transactions from API
async function loadAllTransactions() {
    try {
        console.log('🔄 Loading all transactions...');
        const response = await fetch('/api/expenses');
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Transactions loaded:', data.length);
            
            if (Array.isArray(data)) {
                allTransactions = data;
                filteredTransactions = [...data];
            } else {
                console.error('❌ API returned non-array data:', typeof data);
                allTransactions = [];
                filteredTransactions = [];
            }
        } else {
            console.error('❌ API response not ok:', response.status);
            allTransactions = [];
            filteredTransactions = [];
        }
    } catch (error) {
        console.error('❌ Error loading transactions:', error);
        allTransactions = [];
        filteredTransactions = [];
    }
}

// Setup event listeners for transactions page
function setupTransactionsEventListeners() {
    console.log('🔄 Setting up transactions event listeners...');
    
    // Search functionality
    const searchInput = document.getElementById('transactions-search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    // Filter functionality
    const categoryFilter = document.getElementById('transactions-category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', handleFilters);
    }
    
    const currencyFilter = document.getElementById('transactions-currency-filter');
    if (currencyFilter) {
        currencyFilter.addEventListener('change', handleFilters);
    }
    
    // Advanced filters
    const dateFromFilter = document.getElementById('transactions-date-from');
    if (dateFromFilter) {
        dateFromFilter.addEventListener('change', handleFilters);
    }
    
    const dateToFilter = document.getElementById('transactions-date-to');
    if (dateToFilter) {
        dateToFilter.addEventListener('change', handleFilters);
    }
    
    const amountMinFilter = document.getElementById('transactions-amount-min');
    if (amountMinFilter) {
        amountMinFilter.addEventListener('input', debounce(handleFilters, 300));
    }
    
    const amountMaxFilter = document.getElementById('transactions-amount-max');
    if (amountMaxFilter) {
        amountMaxFilter.addEventListener('input', debounce(handleFilters, 300));
    }
    
    // Advanced filters toggle
    const advancedFiltersToggle = document.getElementById('advanced-transactions-filters-toggle');
    if (advancedFiltersToggle) {
        advancedFiltersToggle.addEventListener('click', toggleAdvancedFilters);
    }
    
    // Clear filters
    const clearFiltersBtn = document.getElementById('clear-transactions-filters-btn');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
    
    // Export buttons
    const exportCsvBtn = document.getElementById('export-csv');
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', () => exportTransactions('csv'));
    }
    
    const exportPdfBtn = document.getElementById('export-pdf');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', () => exportTransactions('pdf'));
    }
    
    const exportExcelBtn = document.getElementById('export-excel');
    if (exportExcelBtn) {
        exportExcelBtn.addEventListener('click', () => exportTransactions('excel'));
    }
    
    const exportGoogleSheetsBtn = document.getElementById('export-google-sheets');
    if (exportGoogleSheetsBtn) {
        exportGoogleSheetsBtn.addEventListener('click', () => exportTransactions('google-sheets'));
    }
    
    // Pagination
    const prevPageBtn = document.getElementById('prev-page-btn');
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', goToPreviousPage);
    }
    
    const nextPageBtn = document.getElementById('next-page-btn');
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', goToNextPage);
    }
    
    console.log('✅ Transactions event listeners setup complete');
}

// Debounce function for search and filters
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle search functionality
function handleSearch() {
    const searchInput = document.getElementById('transactions-search');
    if (searchInput) {
        searchQuery = searchInput.value.trim().toLowerCase();
        console.log('🔍 Search query:', searchQuery);
        applyFilters();
    }
}

// Handle all filters
function handleFilters() {
    console.log('🔍 Applying filters...');
    
    // Get filter values
    const categoryFilterEl = document.getElementById('transactions-category-filter');
    const currencyFilterEl = document.getElementById('transactions-currency-filter');
    const dateFromFilterEl = document.getElementById('transactions-date-from');
    const dateToFilterEl = document.getElementById('transactions-date-to');
    const amountMinFilterEl = document.getElementById('transactions-amount-min');
    const amountMaxFilterEl = document.getElementById('transactions-amount-max');
    
    categoryFilter = categoryFilterEl ? categoryFilterEl.value : '';
    currencyFilter = currencyFilterEl ? currencyFilterEl.value : '';
    dateFromFilter = dateFromFilterEl ? dateFromFilterEl.value : '';
    dateToFilter = dateToFilterEl ? dateToFilterEl.value : '';
    amountMinFilter = amountMinFilterEl ? amountMinFilterEl.value : '';
    amountMaxFilter = amountMaxFilterEl ? amountMaxFilterEl.value : '';
    
    console.log('🔍 Filter values:', {
        categoryFilter,
        currencyFilter,
        dateFromFilter,
        dateToFilter,
        amountMinFilter,
        amountMaxFilter
    });
    
    applyFilters();
}

// Apply all filters to transactions
function applyFilters() {
    console.log('🔍 Applying filters to transactions...');
    
    filteredTransactions = allTransactions.filter(transaction => {
        // Search filter
        if (searchQuery) {
            const searchText = `${transaction.category} ${transaction.notes || ''} ${transaction.amount}`.toLowerCase();
            if (!searchText.includes(searchQuery)) {
                return false;
            }
        }
        
        // Category filter
        if (categoryFilter && transaction.category !== categoryFilter) {
            return false;
        }
        
        // Currency filter
        if (currencyFilter && transaction.currency !== currencyFilter) {
            return false;
        }
        
        // Date range filter
        if (dateFromFilter && transaction.date < dateFromFilter) {
            return false;
        }
        if (dateToFilter && transaction.date > dateToFilter) {
            return false;
        }
        
        // Amount range filter
        if (amountMinFilter && parseFloat(transaction.amount) < parseFloat(amountMinFilter)) {
            return false;
        }
        if (amountMaxFilter && parseFloat(transaction.amount) > parseFloat(amountMaxFilter)) {
            return false;
        }
        
        return true;
    });
    
    console.log('✅ Filtered transactions:', filteredTransactions.length);
    
    // Reset to first page and update display
    currentPage = 1;
    renderTransactionsTable();
    updatePagination();
    updateTransactionsSummary();
}

// Toggle advanced filters
function toggleAdvancedFilters() {
    const advancedFilters = document.getElementById('advanced-transactions-filters');
    if (advancedFilters) {
        const isVisible = advancedFilters.classList.contains('show');
        
        if (isVisible) {
            advancedFilters.classList.remove('show');
        } else {
            advancedFilters.classList.add('show');
        }
        
        const toggleBtn = document.getElementById('advanced-transactions-filters-toggle');
        if (toggleBtn) {
            const icon = toggleBtn.querySelector('i');
            if (icon) {
                icon.className = isVisible ? 'bi bi-funnel' : 'bi bi-funnel-fill';
            }
        }
    }
}

// Clear all filters
function clearAllFilters() {
    console.log('🧹 Clearing all filters...');
    
    // Clear search
    const searchInput = document.getElementById('transactions-search');
    if (searchInput) {
        searchInput.value = '';
        searchQuery = '';
    }
    
    // Clear category filter
    const categoryFilterEl = document.getElementById('transactions-category-filter');
    if (categoryFilterEl) {
        categoryFilterEl.value = '';
        categoryFilter = '';
    }
    
    // Clear currency filter
    const currencyFilterEl = document.getElementById('transactions-currency-filter');
    if (currencyFilterEl) {
        currencyFilterEl.value = '';
        currencyFilter = '';
    }
    
    // Clear date filters
    const dateFromFilterEl = document.getElementById('transactions-date-from');
    if (dateFromFilterEl) {
        dateFromFilterEl.value = '';
        dateFromFilter = '';
    }
    
    const dateToFilterEl = document.getElementById('transactions-date-to');
    if (dateToFilterEl) {
        dateToFilterEl.value = '';
        dateToFilter = '';
    }
    
    // Clear amount filters
    const amountMinFilterEl = document.getElementById('transactions-amount-min');
    if (amountMinFilterEl) {
        amountMinFilterEl.value = '';
        amountMinFilter = '';
    }
    
    const amountMaxFilterEl = document.getElementById('transactions-amount-max');
    if (amountMaxFilterEl) {
        amountMaxFilterEl.value = '';
        amountMaxFilter = '';
    }
    
    // Hide advanced filters
    const advancedFilters = document.getElementById('advanced-transactions-filters');
    if (advancedFilters) {
        advancedFilters.classList.remove('show');
    }
    
    // Reset toggle button icon
    const toggleBtn = document.getElementById('advanced-transactions-filters-toggle');
    if (toggleBtn) {
        const icon = toggleBtn.querySelector('i');
        if (icon) {
            icon.className = 'bi bi-funnel';
        }
    }
    
    // Reset filtered transactions
    filteredTransactions = [...allTransactions];
    currentPage = 1;
    
    renderTransactionsTable();
    updatePagination();
    
    showToast('All filters cleared', 'success');
}

// Render transactions table
function renderTransactionsTable() {
    console.log('🔄 Rendering transactions table...');
    
    const tbody = document.getElementById('transactions-list');
    if (!tbody) {
        console.error('❌ Transactions list tbody not found!');
        return;
    }
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentPageTransactions = filteredTransactions.slice(startIndex, endIndex);
    
    console.log('📄 Rendering page', currentPage, 'with', currentPageTransactions.length, 'transactions');
    
    if (currentPageTransactions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-4">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                    ${filteredTransactions.length === 0 ? 'No transactions found' : 'No transactions on this page'}
                </td>
            </tr>
        `;
        return;
    }
    
    // Use transactions in original order (no sorting by amount)
    const transactionsToShow = [...currentPageTransactions];
    
    tbody.innerHTML = transactionsToShow.map(transaction => {
        // Convert amount to user's preferred currency if different
        let displayAmount;
        if (transaction.currency !== currentCurrency) {
            console.log('Converting transaction amount:', {
                original: transaction.amount,
                fromCurrency: transaction.currency,
                toCurrency: currentCurrency
            });
            displayAmount = convertCurrencyForDisplay(transaction.amount, transaction.currency, currentCurrency);
            console.log('Converted amount:', displayAmount);
        } else {
            displayAmount = transaction.amount;
            console.log('No conversion needed, using original amount:', displayAmount);
        }
        
        const displayCurrency = currentCurrency;
        
        // Show conversion info if currency is different
        const showConversion = transaction.currency !== currentCurrency;
        const conversionInfo = showConversion ? 
            `<br><small class="text-muted">Original: ${transaction.currency}${parseFloat(transaction.amount).toFixed(2)}</small>` : '';
        
        return `
            <tr>
                <td>
                    <span class="badge bg-secondary me-2">${formatDate(transaction.date)}</span>
                </td>
                <td>
                    <span class="badge bg-info me-2">${transaction.time || '-'}</span>
                </td>
                <td>
                    <div class="category-cell">
                        <span class="badge bg-${getCategoryColor(transaction.category)} category-badge">
                            <i class="bi bi-${getCategoryIcon(transaction.category)}"></i>
                        </span>
                        <span class="category-text">${transaction.category}</span>
                    </div>
                </td>
                <td>
                    <span class="fw-bold">${formatCurrency(displayAmount, displayCurrency)}</span>
                    ${conversionInfo}
                </td>
                <td>${transaction.notes || '-'}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="editTransaction(${transaction.id}, event)">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-outline-danger" onclick="deleteTransaction(${transaction.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    console.log('✅ Transactions table rendered successfully');
}

// Update summary bar (count and total amount)
function updateTransactionsSummary() {
    try {
        const countEl = document.getElementById('transactions-total-count');
        const amountEl = document.getElementById('transactions-total-amount');
        if (!countEl || !amountEl) return;

        const totalCount = filteredTransactions.length;
        const totalAmount = filteredTransactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

        countEl.textContent = totalCount.toString();
        amountEl.textContent = formatCurrency(totalAmount, currentCurrency);
    } catch (e) {
        console.error('Error updating transactions summary:', e);
    }
}

// Update pagination controls
function updatePagination() {
    console.log('🔄 Updating pagination...');
    
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, filteredTransactions.length);
    
    // Update pagination info
    const paginationInfo = document.getElementById('transactions-pagination-info');
    if (paginationInfo) {
        paginationInfo.textContent = `Showing ${startItem} to ${endItem} of ${filteredTransactions.length} transactions`;
    }
    
    // Update pagination buttons
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    
    if (prevPageBtn) {
        prevPageBtn.disabled = currentPage <= 1;
    }
    
    if (nextPageBtn) {
        nextPageBtn.disabled = currentPage >= totalPages;
    }
    
    // Generate page numbers
    const paginationPages = document.getElementById('pagination-pages');
    if (paginationPages) {
        paginationPages.innerHTML = '';
        
        if (totalPages <= 1) {
            return;
        }
        
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            const pageNumber = document.createElement('div');
            pageNumber.className = `page-number ${i === currentPage ? 'active' : ''}`;
            pageNumber.textContent = i;
            pageNumber.addEventListener('click', () => goToPage(i));
            paginationPages.appendChild(pageNumber);
        }
    }
    
    console.log('✅ Pagination updated - Page', currentPage, 'of', totalPages);
}

// Pagination navigation functions
function goToPage(page) {
    if (page >= 1 && page <= Math.ceil(filteredTransactions.length / itemsPerPage)) {
        currentPage = page;
        renderTransactionsTable();
        updatePagination();
    }
}

function goToPreviousPage() {
    if (currentPage > 1) {
        goToPage(currentPage - 1);
    }
}

function goToNextPage() {
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    if (currentPage < totalPages) {
        goToPage(currentPage + 1);
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCurrency(amount, currency) {
    const currencySymbols = {
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'JPY': '¥',
        'INR': '₹'
    };
    
    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${parseFloat(amount).toFixed(2)}`;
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

// Currency conversion function (simplified - just returns original amount for now)
function convertCurrencyForDisplay(amount, fromCurrency, toCurrency) {
    // For now, just return the original amount
    // In a real implementation, you would use exchange rates
    return amount;
}

// Toast notification function
function showToast(message, type = 'info') {
    // Check if toast container exists
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
        <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header">
                <i class="bi bi-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'} me-2"></i>
                <strong class="me-auto">${type.charAt(0).toUpperCase() + type.slice(1)}</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// Export transactions functionality
async function exportTransactions(format) {
    try {
        console.log('📤 Exporting transactions in', format, 'format...');
        
        if (filteredTransactions.length === 0) {
            showToast('No transactions to export', 'warning');
            return;
        }
        
        let exportData;
        let filename;
        let mimeType;
        
        switch (format) {
            case 'csv':
                exportData = generateCSV();
                filename = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
                mimeType = 'text/csv';
                break;
                
            case 'pdf':
                await generatePDF();
                return;
                
            case 'excel':
                exportData = generateExcel();
                filename = `transactions_${new Date().toISOString().split('T')[0]}.xlsx`;
                mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                break;
                
            case 'google-sheets':
                await exportToGoogleSheets();
                return;
                
            default:
                showToast('Unsupported export format', 'error');
                return;
        }
        
        // Download the file
        const blob = new Blob([exportData], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showToast(`Transactions exported as ${format.toUpperCase()} successfully`, 'success');
        
    } catch (error) {
        console.error('❌ Error exporting transactions:', error);
        showToast('Error exporting transactions', 'error');
    }
}

// Generate CSV data
function generateCSV() {
    const headers = ['Date', 'Category', 'Amount', 'Currency', 'Notes'];
    const csvContent = [
        headers.join(','),
        ...filteredTransactions.map(transaction => [
            transaction.date,
            transaction.category,
            transaction.amount,
            transaction.currency,
            transaction.notes || ''
        ].join(','))
    ].join('\n');
    
    return csvContent;
}

// Generate Excel data (simplified - just CSV with .xlsx extension)
function generateExcel() {
    // For simplicity, we'll generate CSV format
    // In a real implementation, you'd use a library like SheetJS
    return generateCSV();
}

// Generate PDF
async function generatePDF() {
    try {
        // Detect jsPDF from multiple possible globals (UMD/legacy)
        const jsPDFLib = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || (typeof jsPDF !== 'undefined' ? jsPDF : null);
        if (!jsPDFLib) {
            showToast('PDF export requires jsPDF library. Please refresh the page.', 'error');
            return;
        }
        
        const doc = new jsPDFLib();
        
        // Add title
        doc.setFontSize(18);
        doc.text('Transactions Report', 20, 20);
        
        // Add date
        doc.setFontSize(12);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
        
        // Add table headers
        const headers = ['Date', 'Category', 'Amount', 'Notes'];
        let y = 50;
        
        doc.setFontSize(10);
        headers.forEach((header, index) => {
            doc.text(header, 20 + (index * 45), y);
        });
        
        y += 10;
        
        // Add transaction data
        filteredTransactions.forEach((transaction, index) => {
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
            
            doc.text(formatDate(transaction.date), 20, y);
            doc.text(transaction.category, 65, y);
            doc.text(`${transaction.currency}${transaction.amount}`, 110, y);
            doc.text(transaction.notes || '-', 155, y);
            
            y += 7;
        });
        
        // Save the PDF
        doc.save(`transactions_${new Date().toISOString().split('T')[0]}.pdf`);
        showToast('PDF exported successfully', 'success');
        
    } catch (error) {
        console.error('❌ Error generating PDF:', error);
        showToast('Error generating PDF', 'error');
    }
}

// Export to Google Sheets
async function exportToGoogleSheets() {
    try {
        // This would require Google Sheets API integration
        // For now, we'll show a message
        showToast('Google Sheets export requires API integration. CSV export available instead.', 'info');
        
        // Fallback to CSV
        exportTransactions('csv');
        
    } catch (error) {
        console.error('❌ Error exporting to Google Sheets:', error);
        showToast('Error exporting to Google Sheets', 'error');
    }
}

// Edit transaction - Updated to use same modal as Dashboard
function editTransaction(transactionId, event) {
    event.preventDefault();
    console.log('✏️ Editing transaction:', transactionId);
    
    const transaction = allTransactions.find(t => t.id === transactionId);
    if (!transaction) {
        showToast('Transaction not found', 'error');
        return;
    }
    
    // Use the same modal system as Dashboard
    openExpenseModal(transaction);
}

// Delete transaction
async function deleteTransaction(transactionId) {
    console.log('🗑️ Deleting transaction:', transactionId);
    
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/expenses/${transactionId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            // Remove from local arrays
            allTransactions = allTransactions.filter(t => t.id !== transactionId);
            filteredTransactions = filteredTransactions.filter(t => t.id !== transactionId);
            
            // Re-render table
            renderTransactionsTable();
            updatePagination();
            updateTransactionsSummary();
            
            showToast('Transaction deleted successfully', 'success');
        } else {
            throw new Error('Failed to delete transaction');
        }
    } catch (error) {
        console.error('❌ Error deleting transaction:', error);
        showToast('Error deleting transaction', 'error');
    }
}

// Modal opening functions - Same as Dashboard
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
            console.log('✅ Expense modal should now be hidden');
        }, 400);
    } else {
        console.error('❌ Expense modal element not found');
    }
}

// Attach form listener for expense modal
function attachExpenseFormListener() {
    const expenseForm = document.getElementById('expense-form');
    if (!expenseForm) {
        console.error('Expense form not found');
        return;
    }
    
    // Remove existing listeners to prevent duplicates
    const newForm = expenseForm.cloneNode(true);
    expenseForm.parentNode.replaceChild(newForm, expenseForm);
    
    newForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('🎯 Expense form submitted');
        
        const formData = new FormData(newForm);
        const expenseId = newForm.getAttribute('data-expense-id');
        
        const expenseData = {
            date: formData.get('expense-date'),
            amount: parseFloat(formData.get('expense-amount')),
            category: formData.get('expense-category'),
            notes: formData.get('expense-notes') || ''
        };
        
        console.log('📝 Form data:', expenseData);
        console.log('🆔 Expense ID:', expenseId);
        
        try {
            const url = expenseId ? `/api/expenses/${expenseId}` : '/api/expenses';
            const method = expenseId ? 'PUT' : 'POST';
            
            console.log('🌐 Making request to:', url, 'with method:', method);
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(expenseData)
            });
            
            console.log('📡 Response status:', response.status);
            
            if (response.ok) {
                const result = await response.json();
                console.log('✅ Success response:', result);
                
                // Close modal
                closeExpenseModal();
                
                // Reload transactions
                await loadAllTransactions();
                applyFilters();
                
                showToast(expenseId ? 'Transaction updated successfully' : 'Expense added successfully', 'success');
            } else {
                const errorData = await response.json();
                console.error('❌ Error response:', errorData);
                throw new Error(errorData.message || 'Failed to save expense');
            }
        } catch (error) {
            console.error('❌ Error saving expense:', error);
            showToast(error.message || 'Error saving expense', 'error');
        }
    });
    
    console.log('✅ Expense form listener attached');
}

// Handle edit transaction form submission - Remove old Bootstrap modal handling
// The new modal system handles this automatically through attachExpenseFormListener

// Make functions globally available
window.editTransaction = editTransaction;
window.openExpenseModal = openExpenseModal;
window.closeExpenseModal = closeExpenseModal;
window.attachExpenseFormListener = attachExpenseFormListener;
