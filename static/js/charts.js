class ChartManager {
    constructor() {
        this.categoryChart = null;
        this.trendChart = null;
        this.initializeCharts();
    }

    initializeCharts() {
        // Category Distribution Chart
        const categoryCtx = document.getElementById('category-chart');
        if (categoryCtx) {
            this.categoryChart = new Chart(categoryCtx, {
                type: 'doughnut',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [
                            '#10b981', // Green
                            '#3b82f6', // Blue
                            '#f59e0b', // Yellow
                            '#ef4444', // Red
                            '#8b5cf6', // Purple
                            '#06b6d4', // Cyan
                            '#f97316', // Orange
                            '#ec4899'  // Pink
                        ],
                        borderColor: '#ffffff',
                        borderWidth: 2,
                        hoverBorderWidth: 3,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                padding: 20,
                                usePointStyle: true,
                                pointStyle: 'circle',
                                font: {
                                    size: 12,
                                    weight: '500'
                                },
                                color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary')
                            }
                        },
                        tooltip: {
                            backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card'),
                            titleColor: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                            bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary'),
                            borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border-color'),
                            borderWidth: 1,
                            cornerRadius: 8,
                            displayColors: true,
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.parsed;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = ((value / total) * 100).toFixed(1);
                                    return `${label}: ${value.toFixed(2)} (${percentage}%)`;
                                }
                            }
                        }
                    },
                    animation: {
                        animateRotate: true,
                        animateScale: true,
                        duration: 1000,
                        easing: 'easeOutQuart'
                    },
                    cutout: '60%'
                }
            });
        }

        // Spending Trend Chart
        const trendCtx = document.getElementById('trend-chart');
        if (trendCtx) {
            this.trendChart = new Chart(trendCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Daily Spending',
                        data: [],
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#6366f1',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8,
                        pointHoverBorderWidth: 3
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
                            backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card'),
                            titleColor: getComputedStyle(document.documentElement).getPropertyValue('--text-primary'),
                            bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary'),
                            borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border-color'),
                            borderWidth: 1,
                            cornerRadius: 8,
                            displayColors: false,
                            callbacks: {
                                title: function(context) {
                                    return `Date: ${context[0].label}`;
                                },
                                label: function(context) {
                                    return `Amount: $${context.parsed.y.toFixed(2)}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                color: getComputedStyle(document.documentElement).getPropertyValue('--border-light'),
                                borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                            },
                            ticks: {
                                color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary'),
                                font: {
                                    size: 11
                                },
                                maxRotation: 45
                            }
                        },
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: getComputedStyle(document.documentElement).getPropertyValue('--border-light'),
                                borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                            },
                            ticks: {
                                color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary'),
                                font: {
                                    size: 11
                                },
                                callback: function(value) {
                                    return '$' + value.toFixed(0);
                                }
                            }
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeOutQuart'
                    }
                }
            });
        }
    }

    updateCharts(expenses, trendPeriod = 30) {
        this.updateCategoryChart(expenses);
        this.updateTrendChart(expenses, trendPeriod);
    }

    updateCategoryChart(expenses) {
        if (!this.categoryChart) return;

        // Calculate totals by category
        const categoryTotals = expenses.reduce((acc, exp) => {
            acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            return acc;
        }, {});

        // Sort categories by amount (descending)
        const sortedCategories = Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a);

        // Update chart data
        this.categoryChart.data.labels = sortedCategories.map(([category]) => category);
        this.categoryChart.data.datasets[0].data = sortedCategories.map(([,amount]) => amount);
        
        // Update colors based on theme
        this.updateChartColors();
        
        this.categoryChart.update('active');
    }

    updateTrendChart(expenses, trendPeriod = 30) {
        if (!this.trendChart) return;

        // Get current date and calculate start date based on trend period
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - trendPeriod);

        // Filter expenses within the trend period
        const periodExpenses = expenses.filter(exp => {
            const expDate = new Date(exp.date);
            return expDate >= startDate && expDate <= endDate;
        });

        // Group expenses by date
        const dailyTotals = {};
        for (let i = 0; i < trendPeriod; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            dailyTotals[dateStr] = 0;
        }

        // Add expense amounts to daily totals
        periodExpenses.forEach(exp => {
            if (dailyTotals[exp.date] !== undefined) {
                dailyTotals[exp.date] += exp.amount;
            }
        });

        // Sort dates and prepare chart data
        const sortedDates = Object.keys(dailyTotals).sort();
        const chartLabels = sortedDates.map(date => {
            const d = new Date(date);
            return d.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            });
        });
        const chartData = sortedDates.map(date => dailyTotals[date]);

        // Update chart data
        this.trendChart.data.labels = chartLabels;
        this.trendChart.data.datasets[0].data = chartData;
        
        // Update colors based on theme
        this.updateChartColors();
        
        this.trendChart.update('active');
    }

    updateChartColors() {
        const isDarkMode = document.body.classList.contains('dark-mode');
        
        if (this.categoryChart) {
            this.categoryChart.options.plugins.legend.labels.color = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
            this.categoryChart.options.plugins.tooltip.backgroundColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--bg-card');
            this.categoryChart.options.plugins.tooltip.titleColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
            this.categoryChart.options.plugins.tooltip.bodyColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
            this.categoryChart.options.plugins.tooltip.borderColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--border-color');
        }

        if (this.trendChart) {
            this.trendChart.options.scales.x.grid.color = 
                getComputedStyle(document.documentElement).getPropertyValue('--border-light');
            this.trendChart.options.scales.x.ticks.color = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
            this.trendChart.options.scales.y.grid.color = 
                getComputedStyle(document.documentElement).getPropertyValue('--border-light');
            this.trendChart.options.scales.y.ticks.color = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
            this.trendChart.options.plugins.tooltip.backgroundColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--bg-card');
            this.trendChart.options.plugins.tooltip.titleColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
            this.trendChart.options.plugins.tooltip.bodyColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
            this.trendChart.options.plugins.tooltip.borderColor = 
                getComputedStyle(document.documentElement).getPropertyValue('--border-color');
        }
    }

    // Method to destroy charts (useful for cleanup)
    destroyCharts() {
        if (this.categoryChart) {
            this.categoryChart.destroy();
            this.categoryChart = null;
        }
        if (this.trendChart) {
            this.trendChart.destroy();
            this.trendChart = null;
        }
    }

    // Method to resize charts (useful for responsive design)
    resizeCharts() {
        if (this.categoryChart) {
            this.categoryChart.resize();
        }
        if (this.trendChart) {
            this.trendChart.resize();
        }
    }
}

// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chartManager = new ChartManager();
    
    // Listen for theme changes to update chart colors
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                if (window.chartManager) {
                    window.chartManager.updateChartColors();
                }
            }
        });
    });
    
    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
    });
});
