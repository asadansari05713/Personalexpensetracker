// Analytics page scripts
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const expenses = await fetchExpenses();
        const byCategory = aggregateByCategory(expenses);
        const byWeek = aggregateByPeriod(expenses, 'week');
        const byMonth = aggregateByPeriod(expenses, 'month');
        const trend = aggregateTrend(expenses);
        const prediction = predictSpending(trend);

        renderCategoryPie(byCategory);
        renderPeriodBar(byWeek, byMonth);
        renderTrendLine(trend);
        renderPredictionLine(prediction);
    } catch (e) {
        console.error('Analytics init error:', e);
    }
});

async function fetchExpenses() {
    const res = await fetch('/api/expenses');
    if (!res.ok) return [];
    return await res.json();
}

function aggregateByCategory(expenses) {
    const map = new Map();
    for (const e of expenses) {
        map.set(e.category, (map.get(e.category) || 0) + Number(e.amount || 0));
    }
    return [...map.entries()].map(([k, v]) => ({ label: k, value: v }));
}

function weekKey(date) {
    const d = new Date(date);
    const first = new Date(d.getFullYear(), 0, 1);
    const diff = Math.floor((d - first) / (24 * 60 * 60 * 1000));
    const week = Math.floor((diff + first.getDay()) / 7);
    return `${d.getFullYear()}-W${week}`;
}

function monthKey(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function aggregateByPeriod(expenses, granularity) {
    const map = new Map();
    for (const e of expenses) {
        const key = granularity === 'week' ? weekKey(e.date) : monthKey(e.date);
        map.set(key, (map.get(key) || 0) + Number(e.amount || 0));
    }
    const entries = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    return { labels: entries.map(e => e[0]), values: entries.map(e => e[1]) };
}

function aggregateTrend(expenses) {
    const byDate = new Map();
    for (const e of expenses) {
        byDate.set(e.date, (byDate.get(e.date) || 0) + Number(e.amount || 0));
    }
    const entries = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    return { labels: entries.map(e => e[0]), values: entries.map(e => e[1]) };
}

function predictSpending(trend) {
    const values = trend.values;
    if (values.length < 2) return { labels: trend.labels, values };
    // Simple moving average prediction for next 7 days
    const window = Math.min(7, values.length);
    const avg = values.slice(-window).reduce((a, b) => a + b, 0) / window;
    const nextLabels = [...trend.labels];
    const lastDate = new Date(trend.labels[trend.labels.length - 1]);
    for (let i = 1; i <= 7; i++) {
        const d = new Date(lastDate);
        d.setDate(d.getDate() + i);
        nextLabels.push(d.toISOString().slice(0, 10));
    }
    const nextValues = [...values, ...Array(7).fill(avg)];
    return { labels: nextLabels, values: nextValues };
}

function renderCategoryPie(data) {
    const ctx = document.getElementById('categoryPie');
    if (!ctx || !window.Chart) return;
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: data.map(d => d.label),
            datasets: [{ data: data.map(d => d.value) }]
        }
    });
}

function renderPeriodBar(weekly, monthly) {
    const ctx = document.getElementById('periodBar');
    if (!ctx || !window.Chart) return;
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: weekly.labels,
            datasets: [
                { label: 'Weekly', data: weekly.values, backgroundColor: 'rgba(99,102,241,0.5)' },
                { label: 'Monthly', data: monthly.values, backgroundColor: 'rgba(16,185,129,0.5)' }
            ]
        },
        options: { responsive: true, scales: { x: { stacked: false }, y: { beginAtZero: true } } }
    });
}

function renderTrendLine(trend) {
    const ctx = document.getElementById('trendLine');
    if (!ctx || !window.Chart) return;
    new Chart(ctx, {
        type: 'line',
        data: { labels: trend.labels, datasets: [{ label: 'Daily Spend', data: trend.values, borderColor: '#6366f1' }] },
        options: { responsive: true }
    });
}

function renderPredictionLine(pred) {
    const ctx = document.getElementById('predictionLine');
    if (!ctx || !window.Chart) return;
    new Chart(ctx, {
        type: 'line',
        data: { labels: pred.labels, datasets: [{ label: 'Predicted', data: pred.values, borderDash: [6, 6], borderColor: '#10b981' }] },
        options: { responsive: true }
    });
}


