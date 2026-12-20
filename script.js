const STORAGE_KEY = "txon_03_tasks";
const HISTORY_KEY = "txon_03_history";

const state = {
  tasks: loadData(STORAGE_KEY),
  history: loadData(HISTORY_KEY),
  filter: "all",
  search: "",
  editingId: null,
};

const els = {
  form: document.getElementById("task-form"),
  input: document.getElementById("task-input"),
  priority: document.getElementById("priority-select"),
  error: document.getElementById("form-error"),
  list: document.getElementById("task-list"),
  empty: document.getElementById("empty-state"),
  historyPanel: document.getElementById("history-panel"),
  historyList: document.getElementById("history-list"),
  historyEmpty: document.getElementById("history-empty"),
  clearHistory: document.getElementById("clear-history"),
  search: document.getElementById("search-input"),
  clearCompleted: document.getElementById("clear-completed"),
  filterBtns: document.querySelectorAll(".filter-btn"),
  totalCount: document.getElementById("total-count"),
  activeCount: document.getElementById("active-count"),
  completedCount: document.getElementById("completed-count"),
  tabAll: document.getElementById("tab-all"),
  tabActive: document.getElementById("tab-active"),
  tabCompleted: document.getElementById("tab-completed"),
  tabHistory: document.getElementById("tab-history"),
};

function loadData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function logHistory(action, title, priority = "medium") {
  state.history.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    action,
    title,
    priority,
    timestamp: new Date().toISOString(),
  });
  saveData(HISTORY_KEY, state.history);
}

function addTask(title, priority) {
  const clean = title.trim();
  if (!clean) {
    els.error.textContent = "Please enter a task before adding.";
    els.input.focus();
    return;
  }
  els.error.textContent = "";

  state.tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title: clean,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  });

  saveData(STORAGE_KEY, state.tasks);
  logHistory("Added", clean, priority);
  els.input.value = "";
  render();
}

function completeTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task || task.completed || state.editingId === id) return;

  task.completed = true;
  task.completedAt = new Date().toISOString();
  saveData(STORAGE_KEY, state.tasks);
  logHistory("Completed", task.title, task.priority);
  render();
}

function deleteTask(id, itemEl) {
  const task = state.tasks.find((t) => t.id === id);
  const commitDelete = () => {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    if (state.editingId === id) state.editingId = null;
    saveData(STORAGE_KEY, state.tasks);
    if (task) logHistory("Deleted", task.title, task.priority);
    render();
  };

  if (itemEl) {
    itemEl.classList.add("removing");
    setTimeout(commitDelete, 180);
  } else {
    commitDelete();
  }
}

function saveEdit(id, newTitle) {
  const clean = newTitle.trim();
  if (!clean) {
    els.error.textContent = "Task title cannot be empty.";
    return;
  }
  els.error.textContent = "";
  const task = state.tasks.find((t) => t.id === id);
  if (task && !task.completed) {
    task.title = clean;
    saveData(STORAGE_KEY, state.tasks);
    logHistory("Edited", clean, task.priority);
  }
  state.editingId = null;
  render();
}

function getVisibleTasks() {
  const query = state.search.trim().toLowerCase();
  return state.tasks.filter((task) => {
    const matchesFilter =
      state.filter === "all" ||
      (state.filter === "active" && !task.completed) ||
      (state.filter === "completed" && task.completed);
    const matchesSearch = !query || task.title.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });
}

function getVisibleHistory() {
  const query = state.search.trim().toLowerCase();
  if (!query) return state.history;
  return state.history.filter(
    (entry) =>
      entry.title.toLowerCase().includes(query) ||
      entry.action.toLowerCase().includes(query)
  );
}

function updateCounters() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((t) => t.completed).length;
  const active = total - completed;

  els.totalCount.textContent = total;
  els.activeCount.textContent = active;
  els.completedCount.textContent = completed;
  els.tabAll.textContent = total;
  els.tabActive.textContent = active;
  els.tabCompleted.textContent = completed;
  els.tabHistory.textContent = state.history.length;
  els.clearCompleted.disabled = completed === 0;
  els.clearHistory.disabled = state.history.length === 0;
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `task-item${task.completed ? " completed" : ""}`;
  li.dataset.id = task.id;

  const left = document.createElement("div");
  left.className = "task-left";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.disabled = task.completed;
  checkbox.setAttribute(
    "aria-label",
    task.completed
      ? `"${task.title}" is completed and locked`
      : `Mark "${task.title}" as completed`
  );
  if (!task.completed) {
    checkbox.addEventListener("change", () => completeTask(task.id));
  }

  const body = document.createElement("div");
  body.className = "task-body";

  const isEditing = !task.completed && state.editingId === task.id;
  let editInput = null;

  if (isEditing) {
    editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.title;
    editInput.maxLength = 140;
    editInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") saveEdit(task.id, editInput.value);
      if (e.key === "Escape") {
        state.editingId = null;
        els.error.textContent = "";
        render();
      }
    });
    body.appendChild(editInput);
    setTimeout(() => editInput.focus(), 0);
  } else {
    const titleEl = document.createElement("span");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;
    if (!task.completed) {
      titleEl.addEventListener("click", () => completeTask(task.id));
    }
    body.appendChild(titleEl);
  }

  const meta = document.createElement("div");
  meta.className = "task-meta";

  const badge = document.createElement("span");
  badge.className = `badge badge-${task.priority}`;
  badge.textContent = task.priority;

  const time = document.createElement("span");
  time.textContent = formatTime(task.createdAt);

  meta.append(badge, time);

  if (task.completed && task.completedAt) {
    const doneLabel = document.createElement("span");
    doneLabel.className = "done-label";
    doneLabel.textContent = `Done: ${formatTime(task.completedAt)}`;
    meta.appendChild(doneLabel);
  }

  body.appendChild(meta);
  left.append(checkbox, body);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  if (isEditing) {
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-icon btn-save";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", () => saveEdit(task.id, editInput.value));

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn-icon";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => {
      state.editingId = null;
      els.error.textContent = "";
      render();
    });
    actions.append(saveBtn, cancelBtn);
  } else {
    if (!task.completed) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-icon";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        state.editingId = task.id;
        render();
      });
      actions.appendChild(editBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-icon btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id, li));
    actions.appendChild(deleteBtn);
  }

  li.append(left, actions);
  return li;
}

function createHistoryElement(entry) {
  const li = document.createElement("li");
  li.className = "history-item";

  const left = document.createElement("div");
  left.className = "history-left";

  const badge = document.createElement("span");
  badge.className = `badge badge-${entry.action.toLowerCase()}`;
  badge.textContent = entry.action;

  const title = document.createElement("span");
  title.className = "history-title";
  title.textContent = entry.title;

  left.append(badge);

  if (entry.priority) {
    const priorityBadge = document.createElement("span");
    priorityBadge.className = `badge badge-${entry.priority}`;
    priorityBadge.textContent = entry.priority;
    left.append(priorityBadge);
  }

  left.append(title);

  const time = document.createElement("span");
  time.className = "history-time";
  time.textContent = formatTime(entry.timestamp);

  li.append(left, time);
  return li;
}

function render() {
  updateCounters();
  const isHistory = state.filter === "history";

  els.list.hidden = isHistory;
  els.historyPanel.hidden = !isHistory;
  els.search.placeholder = isHistory ? "Search history..." : "Search tasks...";

  if (isHistory) {
    els.empty.hidden = true;
    const visibleHistory = getVisibleHistory();
    els.historyList.replaceChildren(...visibleHistory.map(createHistoryElement));
    els.historyEmpty.hidden = visibleHistory.length > 0;
  } else {
    const visibleTasks = getVisibleTasks();
    els.list.replaceChildren(...visibleTasks.map(createTaskElement));
    els.empty.hidden = visibleTasks.length > 0;
  }
}

// Event Listeners
els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(els.input.value, els.priority.value);
});

els.input.addEventListener("input", () => {
  if (els.error.textContent) els.error.textContent = "";
});

els.filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.filter = btn.dataset.filter;
    els.filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    render();
  });
});

els.search.addEventListener("input", (e) => {
  state.search = e.target.value;
  render();
});

els.clearCompleted.addEventListener("click", () => {
  const completedTasks = state.tasks.filter((t) => t.completed);
  if (!completedTasks.length) return;
  state.tasks = state.tasks.filter((t) => !t.completed);
  saveData(STORAGE_KEY, state.tasks);
  completedTasks.forEach((t) => logHistory("Deleted", t.title, t.priority));
  render();
});

els.clearHistory.addEventListener("click", () => {
  state.history = [];
  saveData(HISTORY_KEY, state.history);
  render();
});

render();
