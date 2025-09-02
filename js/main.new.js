// Expense Tracker Application
function ExpenseTracker() {
    this.expenses = [];
    this.monthlyBudget = 1000;

    try {
        var savedExpenses = localStorage.getItem('expenses');
        var savedBudget = localStorage.getItem('monthlyBudget');
        
        if (savedExpenses) {
            this.expenses = JSON.parse(savedExpenses);
        }
        if (savedBudget) {
            this.monthlyBudget = parseFloat(savedBudget);
        }
    } catch (error) {
        console.error('Error loading saved data:', error);
    }

    this.setupEventListeners();
    this.initializeTheme();
    this.updateDashboard();
}

ExpenseTracker.prototype.setupEventListeners = function() {
    var self = this;
    
    // Form submission
    document.getElementById('expense-form').addEventListener('submit', function(e) {
        e.preventDefault();
        self.addExpense();
    });

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', function() {
        self.toggleTheme();
    });

    // Export/Import buttons
    document.getElementById('export-csv').addEventListener('click', function() {
        self.exportToCSV();
    });
    document.getElementById('import-csv').addEventListener('click', function() {
        document.getElementById('csv-file-input').click();
    });
    document.getElementById('csv-file-input').addEventListener('change', function(e) {
        self.importFromCSV(e);
    });
    document.getElementById('generate-pdf').addEventListener('click', function() {
        self.generatePDFReport();
    });
};

ExpenseTracker.prototype.addExpense = function() {
    try {
        var date = document.getElementById('expense-date').value;
        var amount = parseFloat(document.getElementById('expense-amount').value);
        var category = document.getElementById('expense-category').value;
        var notes = document.getElementById('expense-notes').value || '';
        var currency = document.getElementById('currency-select').value;

        if (!date || isNaN(amount) || !category) {
            alert('Please fill in all required fields (Date, Amount, and Category)');
            return;
        }

        var expense = {
            id: Date.now(),
            date: date,
            amount: amount,
            category: category,
            notes: notes,
            currency: currency
        };

        this.expenses.push(expense);
        this.saveExpenses();
        this.updateDashboard();
        this.resetForm();
        
        alert('Expense added successfully!');
    } catch (error) {
        console.error('Error adding expense:', error);
        alert('Failed to add expense. Please try again.');
    }
};

ExpenseTracker.prototype.saveExpenses = function() {
    try {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    } catch (error) {
        console.error('Error saving expenses:', error);
        alert('Failed to save expenses. Please check browser storage settings.');
    }
};

ExpenseTracker.prototype.updateDashboard = function() {
    try {
        this.updateExpensesList();
        this.updateSummaryCards();
        if (window.chartManager) {
            chartManager.updateCharts(this.expenses);
        }
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
};

ExpenseTracker.prototype.updateExpensesList = function() {
    try {
        var tbody = document.getElementById('expenses-list');
        if (!tbody) {
            console.error('Expenses list table body not found');
            return;
        }
        tbody.innerHTML = '';

        this.expenses.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        }).forEach(function(expense) {
            var row = document.createElement('tr');
            row.innerHTML = 
                '<td>' + new Date(expense.date).toLocaleDateString() + '</td>' +
                '<td><span class="category-text">' + expense.category + '</span></td>' +
                '<td>' + expense.currency + expense.amount.toFixed(2) + '</td>' +
                '<td>' + (expense.notes || '') + '</td>' +
                '<td><button class="btn btn-sm btn-danger" onclick="expenseTracker.deleteExpense(' + expense.id + ')">Delete</button></td>';
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error updating expenses list:', error);
    }
};

ExpenseTracker.prototype.updateSummaryCards = function() {
    try {
        // Total Expenses
        var total = this.expenses.reduce(function(sum, exp) {
            return sum + exp.amount;
        }, 0);
        var currencySymbol = this.expenses.length > 0 ? this.expenses[0].currency : '$';
        
        var totalExpElement = document.getElementById('total-expenses');
        if (totalExpElement) {
            totalExpElement.textContent = currencySymbol + total.toFixed(2);
        }

        // Budget Progress
        var budgetPercentage = (total / this.monthlyBudget) * 100;
        var progressBar = document.getElementById('budget-progress');
        if (progressBar) {
            progressBar.style.width = Math.min(budgetPercentage, 100) + '%';
            progressBar.className = 'progress-bar ' + 
                (budgetPercentage >= 80 ? 'bg-danger' : 
                 budgetPercentage >= 60 ? 'bg-warning' : 
                 'bg-success');
        }

        // Highest Spending Category
        var categoryTotals = {};
        this.expenses.forEach(function(exp) {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        });

        var highestCategory = Object.entries(categoryTotals).sort(function(a, b) {
            return b[1] - a[1];
        })[0];

        var highestCatElement = document.getElementById('highest-category');
        if (highestCatElement) {
            highestCatElement.textContent = highestCategory ? 
                highestCategory[0] + ': ' + currencySymbol + highestCategory[1].toFixed(2) : '-';
        }
    } catch (error) {
        console.error('Error updating summary cards:', error);
    }
};

ExpenseTracker.prototype.deleteExpense = function(id) {
    try {
        this.expenses = this.expenses.filter(function(exp) {
            return exp.id !== id;
        });
        this.saveExpenses();
        this.updateDashboard();
    } catch (error) {
        console.error('Error deleting expense:', error);
    }
};

ExpenseTracker.prototype.resetForm = function() {
    try {
        var form = document.getElementById('expense-form');
        var dateInput = document.getElementById('expense-date');
        if (form) form.reset();
        if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
    } catch (error) {
        console.error('Error resetting form:', error);
    }
};

ExpenseTracker.prototype.exportToCSV = function() {
    try {
        var headers = ['Date', 'Amount', 'Currency', 'Category', 'Notes'];
        var csvContent = [
            headers.join(','),
            ...this.expenses.map(function(exp) {
                return [
                    exp.date,
                    exp.amount,
                    exp.currency,
                    exp.category,
                    '"' + (exp.notes || '').replace(/"/g, '""') + '"'
                ].join(',');
            })
        ].join('\n');

        var blob = new Blob([csvContent], { type: 'text/csv' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'expenses_' + new Date().toISOString().split('T')[0] + '.csv';
        a.click();
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error exporting to CSV:', error);
        alert('Failed to export CSV. Please try again.');
    }
};

ExpenseTracker.prototype.importFromCSV = function(event) {
    var self = this;
    var file = event.target.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = function(e) {
            try {
                var text = e.target.result;
                var rows = text.split('\n').map(function(row) {
                    return row.split(',');
                });
                rows.shift(); // Remove header row

                var newExpenses = rows
                    .filter(function(row) {
                        return row.length >= 5;
                    })
                    .map(function(row) {
                        var notesArr = row.slice(4);
                        return {
                            id: Date.now() + Math.random(),
                            date: row[0],
                            amount: parseFloat(row[1]),
                            currency: row[2],
                            category: row[3],
                            notes: notesArr.join(',').replace(/^"|"$/g, '').replace(/""/g, '"')
                        };
                    });

                self.expenses = self.expenses.concat(newExpenses);
                self.saveExpenses();
                self.updateDashboard();
                alert('CSV imported successfully!');
            } catch (error) {
                console.error('Error importing CSV:', error);
                alert('Error importing CSV file. Please check the file format.');
            }
        };
        reader.readAsText(file);
    }
};

ExpenseTracker.prototype.generatePDFReport = function() {
    try {
        var { jsPDF } = window.jspdf;
        var doc = new jsPDF();

        // Title
        doc.setFontSize(20);
        doc.text('Expense Report', 20, 20);

        // Summary
        doc.setFontSize(12);
        var total = this.expenses.reduce(function(sum, exp) {
            return sum + exp.amount;
        }, 0);
        var currencySymbol = this.expenses.length > 0 ? this.expenses[0].currency : '$';
        doc.text('Total Expenses: ' + currencySymbol + total.toFixed(2), 20, 40);
        doc.text('Monthly Budget: ' + currencySymbol + this.monthlyBudget.toFixed(2), 20, 50);

        // Expenses Table
        doc.setFontSize(10);
        var y = 70;
        doc.text('Date', 20, y);
        doc.text('Category', 60, y);
        doc.text('Amount', 100, y);
        doc.text('Notes', 140, y);

        y += 10;
        this.expenses.forEach(function(exp) {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(new Date(exp.date).toLocaleDateString(), 20, y);
            doc.text(exp.category, 60, y);
            doc.text(exp.currency + exp.amount.toFixed(2), 100, y);
            doc.text((exp.notes || '').substring(0, 30), 140, y);
            y += 10;
        });

        doc.save('expense_report_' + new Date().toISOString().split('T')[0] + '.pdf');
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF report. Please try again.');
    }
};

ExpenseTracker.prototype.initializeTheme = function() {
    try {
        var isDarkMode = localStorage.getItem('darkMode') === 'true';
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
        }
    } catch (error) {
        console.error('Error initializing theme:', error);
    }
};

ExpenseTracker.prototype.toggleTheme = function() {
    try {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
    } catch (error) {
        console.error('Error toggling theme:', error);
    }
};

// Initialize the expense tracker
var expenseTracker = new ExpenseTracker();

// Set today's date as default in the form
try {
    var dateInput = document.getElementById('expense-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }
} catch (error) {
    console.error('Error setting default date:', error);
}
