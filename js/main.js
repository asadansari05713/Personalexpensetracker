class ExpenseTracker {
    constructor() {
        try {
            this.expenses = JSON.parse(localStorage.getItem('expenses')) || [];
            this.monthlyBudget = parseFloat(localStorage.getItem('monthlyBudget')) || 1000;
            this.setupEventListeners();
            this.initializeTheme();
            this.updateDashboard();
        } catch (error) {
            console.error('Error initializing ExpenseTracker:', error);
            this.expenses = [];
            this.monthlyBudget = 1000;
        }
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('expense-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Export/Import buttons
        document.getElementById('export-csv').addEventListener('click', () => this.exportToCSV());
        document.getElementById('import-csv').addEventListener('click', () => document.getElementById('csv-file-input').click());
        document.getElementById('csv-file-input').addEventListener('change', (e) => this.importFromCSV(e));
        document.getElementById('generate-pdf').addEventListener('click', () => this.generatePDFReport());
    }

    addExpense() {
        try {
            const date = document.getElementById('expense-date').value;
            const amount = parseFloat(document.getElementById('expense-amount').value);
            const category = document.getElementById('expense-category').value;
            const notes = document.getElementById('expense-notes').value || '';
            const currency = document.getElementById('currency-select').value;

            if (!date || isNaN(amount) || !category) {
                alert('Please fill in all required fields (Date, Amount, and Category)');
                return;
            }

            const expense = {
                id: Date.now(),
                date,
                amount,
                category,
                notes,
                currency
            };

            this.expenses.push(expense);
            this.saveExpenses();
            this.updateDashboard();
            this.resetForm();
            
            // Show success message
            alert('Expense added successfully!');
    }

    saveExpenses() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    updateDashboard() {
        this.updateExpensesList();
        this.updateSummaryCards();
        chartManager.updateCharts(this.expenses);
    }

    updateExpensesList() {
        try {
            const tbody = document.getElementById('expenses-list');
            tbody.innerHTML = '';

            this.expenses.sort((a, b) => new Date(b.date) - new Date(a.date))
                .forEach(expense => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${new Date(expense.date).toLocaleDateString()}</td>
                        <td><span class="category-text">${expense.category}</span></td>
                        <td>${expense.currency}${expense.amount.toFixed(2)}</td>
                        <td>${expense.notes || ''}</td>
                        <td>
                            <button class="btn btn-sm btn-danger" onclick="expenseTracker.deleteExpense(${expense.id})">
                                Delete
                            </button>
                        </td>
                    `;
                    tbody.appendChild(row);
                });
        } catch (error) {
            console.error('Error updating expenses list:', error);
        }
    }

    updateSummaryCards() {
        // Total Expenses
        const total = this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        document.getElementById('total-expenses').textContent = 
            `${this.expenses[0]?.currency || '$'}${total.toFixed(2)}`;

        // Budget Progress
        const budgetPercentage = (total / this.monthlyBudget) * 100;
        const progressBar = document.getElementById('budget-progress');
        progressBar.style.width = `${Math.min(budgetPercentage, 100)}%`;
        progressBar.className = `progress-bar ${
            budgetPercentage >= 80 ? 'bg-danger' : 
            budgetPercentage >= 60 ? 'bg-warning' : 
            'bg-success'
        }`;

        // Highest Spending Category
        const categoryTotals = this.expenses.reduce((acc, exp) => {
            acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            return acc;
        }, {});

        const highestCategory = Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a)[0];

        document.getElementById('highest-category').textContent = 
            highestCategory ? `${highestCategory[0]}: ${this.expenses[0]?.currency || '$'}${highestCategory[1].toFixed(2)}` : '-';
    }

    deleteExpense(id) {
        this.expenses = this.expenses.filter(exp => exp.id !== id);
        this.saveExpenses();
        this.updateDashboard();
    }

    resetForm() {
        document.getElementById('expense-form').reset();
        document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
    }

    exportToCSV() {
        const headers = ['Date', 'Amount', 'Currency', 'Category', 'Notes'];
        const csvContent = [
            headers.join(','),
            ...this.expenses.map(exp => [
                exp.date,
                exp.amount,
                exp.currency,
                exp.category,
                `"${exp.notes.replace(/"/g, '""')}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    }

    importFromCSV(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target.result;
                const rows = text.split('\n').map(row => row.split(','));
                rows.shift(); // Remove header row

                const newExpenses = rows
                    .filter(row => row.length >= 5)
                    .map(([date, amount, currency, category, ...notesArr]) => ({
                        id: Date.now() + Math.random(),
                        date,
                        amount: parseFloat(amount),
                        currency,
                        category,
                        notes: notesArr.join(',').replace(/^"|"$/g, '').replace(/""/g, '"')
                    }));

                this.expenses = [...this.expenses, ...newExpenses];
                this.saveExpenses();
                this.updateDashboard();
            };
            reader.readAsText(file);
        }
    }

    generatePDFReport() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Title
        doc.setFontSize(20);
        doc.text('Expense Report', 20, 20);

        // Summary
        doc.setFontSize(12);
        const total = this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        doc.text(`Total Expenses: ${this.expenses[0]?.currency || '$'}${total.toFixed(2)}`, 20, 40);
        doc.text(`Monthly Budget: ${this.expenses[0]?.currency || '$'}${this.monthlyBudget.toFixed(2)}`, 20, 50);

        // Expenses Table
        doc.setFontSize(10);
        let y = 70;
        doc.text('Date', 20, y);
        doc.text('Category', 60, y);
        doc.text('Amount', 100, y);
        doc.text('Notes', 140, y);

        y += 10;
        this.expenses.forEach(exp => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(new Date(exp.date).toLocaleDateString(), 20, y);
            doc.text(exp.category, 60, y);
            doc.text(`${exp.currency}${exp.amount.toFixed(2)}`, 100, y);
            doc.text(exp.notes.substring(0, 30), 140, y);
            y += 10;
        });

        doc.save(`expense_report_${new Date().toISOString().split('T')[0]}.pdf`);
    }

    initializeTheme() {
        const isDarkMode = localStorage.getItem('darkMode') === 'true';
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
        }
    }

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
    }
}

// Initialize the expense tracker
const expenseTracker = new ExpenseTracker();

// Set today's date as default in the form
document.getElementById('expense-date').value = new Date().toISOString().split('T')[0];
