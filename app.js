const STORAGE_KEY = 'habitTracker';

const state = {
  habits: [],
  currentWeekStart: getMonday(new Date()),
  editingHabitId: null
};

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function isSameDay(d1, d2) {
  return formatDate(d1) === formatDate(d2);
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      state.habits = data.habits || [];
    }
  } catch (e) {
    console.warn('Failed to load state:', e);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits: state.habits }));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function calculateStreak(habit) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;
  let checkDate = new Date(today);

  if (!habit.completed[formatDate(today)]) {
    checkDate = addDays(today, -1);
  }

  while (true) {
    const dateStr = formatDate(checkDate);
    if (habit.completed[dateStr]) {
      streak++;
      checkDate = addDays(checkDate, -1);
    } else {
      break;
    }
  }

  return streak;
}

function addHabit(name) {
  const habit = {
    id: generateId(),
    name: name.trim(),
    createdAt: formatDate(new Date()),
    completed: {}
  };
  state.habits.push(habit);
  saveState();
  render();
}

function deleteHabit(id) {
  state.habits = state.habits.filter(h => h.id !== id);
  saveState();
  render();
}

function renameHabit(id, newName) {
  const habit = state.habits.find(h => h.id === id);
  if (habit) {
    habit.name = newName.trim();
    saveState();
    render();
  }
}

function toggleDay(habitId, dateStr) {
  const habit = state.habits.find(h => h.id === habitId);
  if (habit) {
    habit.completed[dateStr] = !habit.completed[dateStr];
    saveState();
    render();
  }
}

function navigateWeek(delta) {
  state.currentWeekStart = addDays(state.currentWeekStart, delta * 7);
  render();
}

function goToToday() {
  state.currentWeekStart = getMonday(new Date());
  render();
}

function openEditModal(habitId) {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return;

  state.editingHabitId = habitId;
  const input = document.getElementById('editHabitInput');
  input.value = habit.name;
  document.getElementById('editModal').classList.add('visible');
  input.focus();
  input.select();
}

function closeEditModal() {
  state.editingHabitId = null;
  document.getElementById('editModal').classList.remove('visible');
  document.getElementById('editHabitInput').value = '';
}

function saveEdit() {
  const input = document.getElementById('editHabitInput');
  const newName = input.value.trim();
  if (newName && state.editingHabitId) {
    renameHabit(state.editingHabitId, newName);
  }
  closeEditModal();
}

function getDayInfo(weekStart, dayOffset) {
  const date = addDays(weekStart, dayOffset);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return {
    date,
    dateStr: formatDate(date),
    dayName: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    dayNum: date.getDate(),
    isToday: isSameDay(date, today),
    isFuture: date > today
  };
}

function renderWeekLabel() {
  const weekStart = state.currentWeekStart;
  const weekEnd = addDays(weekStart, 6);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isCurrentWeek = isSameDay(weekStart, getMonday(today));

  let label;
  if (isSameDay(weekStart, getMonday(today))) {
    label = 'This Week';
  } else if (weekStart > getMonday(today)) {
    label = `Future`;
  } else {
    const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
    if (startMonth === endMonth) {
      label = `${startMonth} ${weekStart.getDate()} - ${weekEnd.getDate()}`;
    } else {
      label = `${startMonth} ${weekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}`;
    }
  }

  const year = weekStart.getFullYear();
  const labelEl = document.getElementById('currentWeekLabel');
  labelEl.textContent = weekStart.getFullYear() !== today.getFullYear()
    ? `${label}, ${year}`
    : label;
}

function renderGrid() {
  const grid = document.getElementById('habitGrid');
  const emptyState = document.getElementById('emptyState');

  if (state.habits.length === 0) {
    grid.classList.remove('visible');
    emptyState.classList.add('visible');
    return;
  }

  grid.classList.add('visible');
  emptyState.classList.remove('visible');

  let html = '';

  html += '<div class="day-headers">';
  html += '<div class="day-header"></div>';
  for (let i = 0; i < 7; i++) {
    const day = getDayInfo(state.currentWeekStart, i);
    html += `<div class="day-header${day.isToday ? ' today' : ''}">
      <span>${day.dayName}</span>
      <span class="date">${day.dayNum}</span>
    </div>`;
  }
  html += '</div>';

  for (const habit of state.habits) {
    const streak = calculateStreak(habit);
    html += '<div class="habit-row">';
    html += `<div class="habit-info">
      <span class="habit-name" title="${habit.name}">${habit.name}</span>
      <span class="streak-badge${streak === 0 ? ' zero' : ''}" title="Current streak: ${streak} day${streak !== 1 ? 's' : ''}">${streak}🔥</span>
      <div class="habit-actions">
        <button class="action-btn" onclick="openEditModal('${habit.id}')" aria-label="Edit habit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="action-btn" onclick="deleteHabit('${habit.id}')" aria-label="Delete habit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>`;

    for (let i = 0; i < 7; i++) {
      const day = getDayInfo(state.currentWeekStart, i);
      const isChecked = habit.completed[day.dateStr];
      const cellClass = day.isFuture ? 'future' : (day.date < new Date(new Date().setHours(0,0,0,0)) ? 'past' : '');

      html += `<div class="day-cell">
        <button class="check-btn${isChecked ? ' checked' : ''}${cellClass ? ' ' + cellClass : ''}"
          onclick="${day.isFuture ? '' : `toggleDay('${habit.id}', '${day.dateStr}')`}"
          aria-label="${habit.name} - ${day.dayName} ${day.dayNum}${isChecked ? ' (completed)' : ''}"
          ${day.isFuture ? 'disabled' : ''}>
        </button>
      </div>`;
    }

    html += '</div>';
  }

  grid.innerHTML = html;
}

function render() {
  renderWeekLabel();
  renderGrid();
}

function setupEventListeners() {
  document.getElementById('prevWeek').addEventListener('click', () => navigateWeek(-1));
  document.getElementById('nextWeek').addEventListener('click', () => navigateWeek(1));
  document.getElementById('todayBtn').addEventListener('click', goToToday);

  document.getElementById('addHabitBtn').addEventListener('click', () => {
    const input = document.getElementById('newHabitInput');
    const name = input.value.trim();
    if (name) {
      addHabit(name);
      input.value = '';
      input.focus();
    }
  });

  document.getElementById('newHabitInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const name = e.target.value.trim();
      if (name) {
        addHabit(name);
        e.target.value = '';
      }
    }
  });

  document.getElementById('cancelEdit').addEventListener('click', closeEditModal);
  document.getElementById('saveEdit').addEventListener('click', saveEdit);

  document.getElementById('editHabitInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') closeEditModal();
  });

  document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target.id === 'editModal') closeEditModal();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setupEventListeners();
  render();
});