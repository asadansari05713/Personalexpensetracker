class ChartManager {
    constructor() {
        this.categoryChart = null;
        this.trendChart = null;
        this.initializeCharts();
    }

    initializeCharts() {
        // Category Distribution Chart
        const categoryCtx = document.getElementById('category-chart').getContext('2d');
        this.categoryChart = new Chart(categoryCtx, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#FF6384',
                        '#36A2EB',
                        '#FFCE56',
                        '#4BC0C0',
                        '#9966FF'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });

        // Spending Trend Chart
        const trendCtx = document.getElementById('trend-chart').getContext('2d');
        this.trendChart = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Daily Spending',
                    data: [],
                    borderColor: '#36A2EB',
                    tension: 0.1,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateCharts(expenses) {
        this.updateCategoryChart(expenses);
        this.updateTrendChart(expenses);
    }

    updateCategoryChart(expenses) {
        // Calculate totals by category
        const categoryTotals = expenses.reduce((acc, exp) => {
            acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            return acc;
        }, {});

        // Update chart data
        this.categoryChart.data.labels = Object.keys(categoryTotals);
        this.categoryChart.data.datasets[0].data = Object.values(categoryTotals);
        this.categoryChart.update();
    }

    updateTrendChart(expenses) {
        // Group expenses by date
        const dailyTotals = expenses.reduce((acc, exp) => {
            const date = exp.date;
            acc[date] = (acc[date] || 0) + exp.amount;
            return acc;
        }, {});

        // Sort dates
        const sortedDates = Object.keys(dailyTotals).sort();

        // Update chart data
        this.trendChart.data.labels = sortedDates.map(date => 
            new Date(date).toLocaleDateString()
        );
        this.trendChart.data.datasets[0].data = sortedDates.map(date => 
            dailyTotals[date]
        );
        this.trendChart.update();
    }
}

// Initialize charts
const chartManager = new ChartManager();
