// Simple goals management using localStorage
const STORAGE_KEY = 'expense_tracker_goals_v1';

document.addEventListener('DOMContentLoaded', () => {
    renderGoals();
    document.getElementById('create-goal-btn')?.addEventListener('click', onCreateGoal);
});

function loadGoals() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
}

function saveGoals(goals) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

function onCreateGoal() {
    const name = prompt('Goal name');
    if (!name) return;
    const target = Number(prompt('Target amount')) || 0;
    const saved = Number(prompt('Saved so far')) || 0;
    const goals = loadGoals();
    goals.push({ id: Date.now(), name, target, saved });
    saveGoals(goals);
    renderGoals();
}

function renderGoals() {
    const container = document.getElementById('goals-container');
    if (!container) return;
    const goals = loadGoals();
    if (goals.length === 0) {
        container.innerHTML = '<div class="col-12 text-muted">No goals yet. Click "Create Goal" to add one.</div>';
        return;
    }
    container.innerHTML = goals.map(g => goalCardHtml(g)).join('');
    // Attach update handlers
    goals.forEach(g => {
        document.getElementById(`add-${g.id}`)?.addEventListener('click', () => addProgress(g.id));
        document.getElementById(`del-${g.id}`)?.addEventListener('click', () => deleteGoal(g.id));
    });
}

function goalCardHtml(goal) {
    const pct = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
    return `
    <div class="col-md-6 col-lg-4">
      <div class="card h-100">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h6 class="mb-1">${escapeHtml(goal.name)}</h6>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-primary" id="add-${goal.id}"><i class="bi bi-plus"></i></button>
              <button class="btn btn-outline-danger" id="del-${goal.id}"><i class="bi bi-trash"></i></button>
            </div>
          </div>
          <div class="small text-muted mb-2">Target: ${format(goal.target)} • Saved: ${format(goal.saved)}</div>
          <div class="progress" style="height: 8px;">
            <div class="progress-bar" role="progressbar" style="width: ${pct}%" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
          </div>
          <div class="mt-2 fw-semibold">${pct}%</div>
        </div>
      </div>
    </div>`;
}

function addProgress(id) {
    const amount = Number(prompt('Add amount')) || 0;
    const goals = loadGoals();
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    goal.saved = Math.max(0, goal.saved + amount);
    saveGoals(goals);
    renderGoals();
}

function deleteGoal(id) {
    if (!confirm('Delete this goal?')) return;
    saveGoals(loadGoals().filter(g => g.id !== id));
    renderGoals();
}

function format(n) {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' }).format(n || 0);
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"]+/g, s => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[s]));
}


