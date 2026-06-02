const state = {
  lists: [],
  activeListId: null,
  tasks: [],
  allTasks: [],
  reminders: [],
  ideas: [],
  config: {
    theme: "teal",
    font: "system",
    language: "en",
    news: "",
    weatherPlace: "",
    weatherSummary: "",
    ideaIndex: 0,
    taskSearch: "",
    taskFilter: "open",
  },
};

const elements = {
  settingsToggle: document.querySelector("#settingsToggle"),
  settingsPanel: document.querySelector("#settingsPanel"),
  themeSelect: document.querySelector("#themeSelect"),
  fontSelect: document.querySelector("#fontSelect"),
  languageSelect: document.querySelector("#languageSelect"),
  healthStatus: document.querySelector("#healthStatus"),
  todayTitle: document.querySelector("#todayTitle"),
  todayIdea: document.querySelector("#todayIdea"),
  newIdeaButton: document.querySelector("#newIdeaButton"),
  chartList: document.querySelector("#chartList"),
  reminderForm: document.querySelector("#reminderForm"),
  reminderTitle: document.querySelector("#reminderTitle"),
  reminderAt: document.querySelector("#reminderAt"),
  notificationButton: document.querySelector("#notificationButton"),
  reminderList: document.querySelector("#reminderList"),
  newsText: document.querySelector("#newsText"),
  weatherPlace: document.querySelector("#weatherPlace"),
  weatherSummary: document.querySelector("#weatherSummary"),
  weatherPreview: document.querySelector("#weatherPreview"),
  taskSearch: document.querySelector("#taskSearch"),
  taskFilter: document.querySelector("#taskFilter"),
  taskerList: document.querySelector("#taskerList"),
  listForm: document.querySelector("#listForm"),
  listName: document.querySelector("#listName"),
  listNav: document.querySelector("#listNav"),
  activeListName: document.querySelector("#activeListName"),
  taskCounter: document.querySelector("#taskCounter"),
  renameListButton: document.querySelector("#renameListButton"),
  deleteListButton: document.querySelector("#deleteListButton"),
  taskForm: document.querySelector("#taskForm"),
  taskTitle: document.querySelector("#taskTitle"),
  taskNotes: document.querySelector("#taskNotes"),
  taskPriority: document.querySelector("#taskPriority"),
  taskDueDate: document.querySelector("#taskDueDate"),
  taskRecurrence: document.querySelector("#taskRecurrence"),
  message: document.querySelector("#message"),
  taskList: document.querySelector("#taskList"),
};

const fallbackIdeas = [
  "Pick one chore that takes under five minutes and clear it now.",
  "Make one list for the room that currently steals the most attention.",
  "Move one overdue task to a realistic day instead of letting it glare at you.",
  "Create a tiny reset ritual: surfaces, trash, water, lights.",
  "Choose one household task to automate, delegate, or delete.",
];

const translations = {
  en: {
    dashboardTitle: "Daily hub",
    settings: "Settings",
    online: "Online",
    offline: "Offline",
    open: "open",
    weatherEmpty: "Weather is configured locally for now.",
  },
  sk: {
    dashboardTitle: "Denný prehľad",
    settings: "Nastavenia",
    online: "Online",
    offline: "Offline",
    open: "otvorené",
    weatherEmpty: "Počasie je zatiaľ nastavené lokálne.",
  },
  de: {
    dashboardTitle: "Tageszentrale",
    settings: "Einstellungen",
    online: "Online",
    offline: "Offline",
    open: "offen",
    weatherEmpty: "Wetter wird vorerst lokal konfiguriert.",
  },
};

function t(key) {
  return translations[state.config.language]?.[key] ?? translations.en[key] ?? key;
}

function setMessage(message) {
  elements.message.textContent = message;
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.error ?? `Request failed with ${response.status}`);
  }

  return body;
}

async function checkHealth() {
  try {
    await request("/health");
    elements.healthStatus.textContent = t("online");
    elements.healthStatus.classList.add("ok");
    elements.healthStatus.classList.remove("bad");
  } catch {
    elements.healthStatus.textContent = t("offline");
    elements.healthStatus.classList.add("bad");
    elements.healthStatus.classList.remove("ok");
  }
}

function activeList() {
  return state.lists.find((list) => list.id === state.activeListId) ?? null;
}

function renderLists() {
  elements.listNav.replaceChildren();

  if (state.lists.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Create your first chore list.";
    elements.listNav.append(empty);
    return;
  }

  for (const list of state.lists) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `list-button${list.id === state.activeListId ? " active" : ""}`;
    button.innerHTML = `<span>${escapeHtml(list.name)}</span><span>${list._count?.tasks ?? 0}</span>`;
    button.addEventListener("click", async () => {
      state.activeListId = list.id;
      await loadTasks();
      render();
    });
    elements.listNav.append(button);
  }
}

function renderTasks() {
  const list = activeList();
  elements.activeListName.textContent = list?.name ?? "No list selected";

  const openCount = state.tasks.filter((task) => !task.completedAt).length;
  elements.taskCounter.textContent = `${openCount} ${t("open")}`;
  elements.renameListButton.hidden = !list;
  elements.deleteListButton.hidden = !list;
  elements.taskForm.hidden = !list;
  elements.taskList.replaceChildren();

  if (!list) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Select or create a list to start adding tasks.";
    elements.taskList.append(empty);
    return;
  }

  if (state.tasks.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No tasks yet.";
    elements.taskList.append(empty);
    return;
  }

  for (const task of state.tasks) {
    const item = document.createElement("article");
    item.className = `task-item${task.completedAt ? " done" : ""}`;

    const due = task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date";
    const notes = task.notes ? ` - ${escapeHtml(task.notes)}` : "";
    const repeat = task.recurrence && task.recurrence !== "NONE" ? ` - repeats ${task.recurrence.toLowerCase()}` : "";

    item.innerHTML = `
      <div>
        <div class="task-title${task.completedAt ? " done" : ""}">${escapeHtml(task.title)}</div>
        <div class="task-meta">${task.priority.toLowerCase()} - ${due}${repeat}${notes}</div>
      </div>
    `;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "secondary";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", async () => {
      await editTask(task);
    });
    actions.append(editButton);

    if (!task.completedAt && task.dueDate && task.recurrence && task.recurrence !== "NONE") {
      const skipButton = document.createElement("button");
      skipButton.type = "button";
      skipButton.className = "secondary";
      skipButton.textContent = "Skip";
      skipButton.addEventListener("click", async () => {
        await skipTask(task.id);
      });
      actions.append(skipButton);
    }

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "secondary";
    toggleButton.textContent = task.completedAt ? "Reopen" : "Done";
    toggleButton.addEventListener("click", async () => {
      if (task.completedAt) {
        await reopenTask(task.id);
      } else {
        await completeTask(task.id);
      }
    });
    actions.append(toggleButton);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", async () => {
      await deleteTask(task.id);
    });
    actions.append(deleteButton);

    item.append(actions);

    elements.taskList.append(item);
  }
}

function render() {
  applyConfig();
  renderDashboard();
  renderLists();
  renderTasks();
}

async function loadLists() {
  state.lists = await request("/lists");

  if (!state.activeListId && state.lists.length > 0) {
    state.activeListId = state.lists[0].id;
  }
}

async function loadTasks() {
  if (!state.activeListId) {
    state.tasks = [];
    return;
  }

  state.tasks = await request(`/lists/${state.activeListId}/tasks`);
}

async function loadAllTasks() {
  const groups = await Promise.all(
    state.lists.map(async (list) => {
      try {
        const tasks = await request(`/lists/${list.id}/tasks`);
        return tasks.map((task) => ({
          ...task,
          listName: list.name,
        }));
      } catch {
        return [];
      }
    }),
  );
  state.allTasks = groups.flat();
}

async function refresh() {
  await loadHubState();
  await loadLists();
  await loadAllTasks();
  await loadTasks();
  render();
}

async function loadHubState() {
  try {
    const [config, reminders, ideas] = await Promise.all([request("/config"), request("/reminders"), request("/ideas")]);
    state.config = {
      ...state.config,
      ...(config.dashboard ?? {}),
    };
    state.reminders = reminders;
    state.ideas = ideas;
  } catch {
    state.config = {
      ...state.config,
      ...JSON.parse(localStorage.getItem("homeChoreConfigFallback") ?? "{}"),
    };
    state.reminders = JSON.parse(localStorage.getItem("homeChoreRemindersFallback") ?? "[]");
    state.ideas = [];
  }
}

async function saveConfig() {
  localStorage.setItem("homeChoreConfigFallback", JSON.stringify(state.config));
  await request("/config/dashboard", {
    method: "PUT",
    body: JSON.stringify({ value: state.config }),
  });
}

function applyConfig() {
  document.documentElement.dataset.theme = state.config.theme;
  document.documentElement.dataset.font = state.config.font;
  elements.settingsToggle.textContent = t("settings");
  elements.todayTitle.textContent = t("dashboardTitle");
  elements.themeSelect.value = state.config.theme;
  elements.fontSelect.value = state.config.font;
  elements.languageSelect.value = state.config.language;
  elements.newsText.value = state.config.news;
  elements.weatherPlace.value = state.config.weatherPlace;
  elements.weatherSummary.value = state.config.weatherSummary;
  elements.taskSearch.value = state.config.taskSearch;
  elements.taskFilter.value = state.config.taskFilter;
  elements.notificationButton.textContent =
    "Notification" in window && Notification.permission === "granted" ? "Notifications enabled" : "Enable notifications";
  elements.weatherPreview.textContent =
    state.config.weatherPlace || state.config.weatherSummary
      ? `${state.config.weatherPlace || "Home"}: ${state.config.weatherSummary || "No summary"}`
      : t("weatherEmpty");
}

function renderDashboard() {
  const total = state.allTasks.length;
  const completed = state.allTasks.filter((task) => task.completedAt).length;
  const open = total - completed;
  const high = state.allTasks.filter((task) => task.priority === "HIGH" && !task.completedAt).length;
  const recurring = state.allTasks.filter((task) => task.recurrence && task.recurrence !== "NONE" && !task.completedAt).length;
  const dueSoon = state.allTasks.filter((task) => {
    if (!task.dueDate || task.completedAt) {
      return false;
    }
    const diff = new Date(task.dueDate).getTime() - Date.now();
    return diff >= 0 && diff <= 1000 * 60 * 60 * 24 * 3;
  }).length;

  const chartRows = [
    ["Open tasks", open, Math.max(total, 1)],
    ["Completed", completed, Math.max(total, 1)],
    ["High priority", high, Math.max(open, 1)],
    ["Recurring", recurring, Math.max(open, 1)],
    ["Due in 3 days", dueSoon, Math.max(open, 1)],
  ];

  elements.chartList.replaceChildren(
    ...chartRows.map(([label, value, max]) => {
      const row = document.createElement("div");
      row.className = "chart-row";
      const percent = Math.round((Number(value) / Number(max)) * 100);
      row.innerHTML = `
        <div class="chart-label"><span>${label}</span><span>${value}</span></div>
        <div class="bar"><span style="--value: ${Math.min(percent, 100)}%"></span></div>
      `;
      return row;
    }),
  );

  const ideaPool = state.ideas.length > 0 ? state.ideas.map((idea) => idea.text) : fallbackIdeas;
  elements.todayIdea.textContent = ideaPool[state.config.ideaIndex % ideaPool.length];
  renderReminders();
  renderTasker();
}

function renderTasker() {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const search = state.config.taskSearch.trim().toLowerCase();

  const filtered = state.allTasks
    .filter((task) => {
      if (search && !`${task.title} ${task.notes ?? ""} ${task.listName ?? ""}`.toLowerCase().includes(search)) {
        return false;
      }

      if (state.config.taskFilter === "all") {
        return true;
      }

      if (state.config.taskFilter === "done") {
        return Boolean(task.completedAt);
      }

      if (state.config.taskFilter === "high") {
        return task.priority === "HIGH" && !task.completedAt;
      }

      if (state.config.taskFilter === "today") {
        return !task.completedAt && task.dueDate && task.dueDate.slice(0, 10) === today;
      }

      if (state.config.taskFilter === "overdue") {
        return !task.completedAt && task.dueDate && new Date(task.dueDate) < now;
      }

      return !task.completedAt;
    })
    .slice(0, 8);

  elements.taskerList.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No matching tasks.";
    elements.taskerList.append(empty);
    return;
  }

  for (const task of filtered) {
    const item = document.createElement("div");
    item.className = "compact-item";
    const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due";
    const repeat = task.recurrence && task.recurrence !== "NONE" ? ` - repeats ${task.recurrence.toLowerCase()}` : "";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(task.title)}</strong>
        <div class="task-meta">${escapeHtml(task.listName ?? "List")} - ${task.priority.toLowerCase()} - ${due}${repeat}</div>
      </div>
    `;
    const jump = document.createElement("button");
    jump.type = "button";
    jump.className = "secondary subtle tasker-jump";
    jump.textContent = "Open";
    jump.addEventListener("click", async () => {
      state.activeListId = task.listId;
      await loadTasks();
      render();
      document.querySelector(".tasks-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    item.append(jump);
    elements.taskerList.append(item);
  }
}

function renderReminders() {
  const sorted = [...state.reminders].sort((a, b) => new Date(a.remindAt ?? a.at).getTime() - new Date(b.remindAt ?? b.at).getTime());
  elements.reminderList.replaceChildren();

  if (sorted.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No reminders set.";
    elements.reminderList.append(empty);
    return;
  }

  for (const reminder of sorted) {
    const item = document.createElement("div");
    item.className = "compact-item";
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(reminder.title)}</strong>
        <div class="task-meta">${new Date(reminder.remindAt ?? reminder.at).toLocaleString()}${reminder.firedAt ? " - fired" : ""}</div>
      </div>
    `;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger subtle";
    remove.textContent = "Clear";
    remove.addEventListener("click", async () => {
      await request(`/reminders/${reminder.id}`, { method: "DELETE" });
      state.reminders = state.reminders.filter((item) => item.id !== reminder.id);
      renderReminders();
    });
    item.append(remove);
    elements.reminderList.append(item);
  }
}

async function checkReminders() {
  const now = Date.now();
  const due = state.reminders.filter(
    (reminder) => !reminder.firedAt && !reminder.fired && new Date(reminder.remindAt ?? reminder.at).getTime() <= now,
  );
  if (due.length === 0) {
    return;
  }

  for (const reminder of due) {
    try {
      const updated = await request(`/reminders/${reminder.id}/fire`, { method: "PATCH" });
      Object.assign(reminder, updated);
    } catch {
      reminder.fired = true;
    }
    notifyReminder(reminder.title);
  }
  renderReminders();
}

function beep() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    return;
  }

  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = 880;
  gain.gain.value = 0.05;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.25);
}

function notifyReminder(title) {
  beep();
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Home Chore Board", {
      body: title,
    });
    return;
  }

  alert(`Reminder: ${title}`);
}

async function enableNotifications() {
  if (!("Notification" in window)) {
    setMessage("This browser does not support notifications.");
    return;
  }

  const permission = await Notification.requestPermission();
  setMessage(permission === "granted" ? "Notifications enabled." : "Notifications not enabled.");
  applyConfig();
}

async function createList(event) {
  event.preventDefault();
  const name = elements.listName.value.trim();

  if (!name) {
    return;
  }

  try {
    const list = await request("/lists", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    state.activeListId = list.id;
    elements.listName.value = "";
    setMessage(`Created ${list.name}.`);
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function createTask(event) {
  event.preventDefault();

  if (!state.activeListId) {
    return;
  }

  const payload = {
    title: elements.taskTitle.value.trim(),
    notes: elements.taskNotes.value.trim() || undefined,
    priority: elements.taskPriority.value,
    dueDate: elements.taskDueDate.value || undefined,
    recurrence: elements.taskRecurrence.value,
  };

  if (!payload.title) {
    return;
  }

  try {
    await request(`/lists/${state.activeListId}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    elements.taskTitle.value = "";
    elements.taskNotes.value = "";
    elements.taskDueDate.value = "";
    elements.taskRecurrence.value = "none";
    setMessage("Task added.");
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function completeTask(taskId) {
  try {
    const task = await request(`/tasks/${taskId}/complete`, { method: "PATCH" });
    if (task.nextTask) {
      const due = task.nextTask.dueDate ? new Date(task.nextTask.dueDate).toLocaleDateString() : "next cycle";
      setMessage(`Task completed. Next ${task.recurrence.toLowerCase()} task created for ${due}.`);
    } else {
      setMessage("Task completed.");
    }
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function skipTask(taskId) {
  try {
    const task = await request(`/tasks/${taskId}/skip-next`, { method: "PATCH" });
    const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "next cycle";
    setMessage(`Task skipped to ${due}.`);
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function renameActiveList() {
  const list = activeList();
  if (!list) {
    return;
  }

  const name = prompt("List name", list.name)?.trim();
  if (!name || name === list.name) {
    return;
  }

  try {
    await request(`/lists/${list.id}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    });
    setMessage("List renamed.");
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function editTask(task) {
  const title = prompt("Task title", task.title)?.trim();
  if (!title) {
    return;
  }

  const notes = prompt("Notes", task.notes ?? "") ?? task.notes ?? "";
  const priority = prompt("Priority: low, normal, or high", task.priority.toLowerCase())?.trim().toLowerCase();
  if (!["low", "normal", "high"].includes(priority)) {
    setMessage("Priority must be low, normal, or high.");
    return;
  }

  const existingDueDate = task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "";
  const dueDate = prompt("Due date as YYYY-MM-DD, or blank", existingDueDate);
  if (dueDate === null) {
    return;
  }

  const recurrence = prompt(
    "Repeat: none, daily, weekly, or monthly",
    (task.recurrence ?? "NONE").toLowerCase(),
  )
    ?.trim()
    .toLowerCase();
  if (!["none", "daily", "weekly", "monthly"].includes(recurrence)) {
    setMessage("Repeat must be none, daily, weekly, or monthly.");
    return;
  }

  try {
    await request(`/tasks/${task.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title,
        notes: notes.trim(),
        priority,
        dueDate: dueDate.trim(),
        recurrence,
      }),
    });
    setMessage("Task updated.");
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function reopenTask(taskId) {
  try {
    await request(`/tasks/${taskId}/reopen`, { method: "PATCH" });
    setMessage("Task reopened.");
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function deleteTask(taskId) {
  if (!confirm("Delete this task?")) {
    return;
  }

  try {
    await request(`/tasks/${taskId}`, { method: "DELETE" });
    setMessage("Task deleted.");
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function deleteActiveList() {
  const list = activeList();
  if (!list || !confirm(`Delete "${list.name}" and all its tasks?`)) {
    return;
  }

  try {
    await request(`/lists/${list.id}`, { method: "DELETE" });
    state.activeListId = null;
    state.tasks = [];
    setMessage("List deleted.");
    await refresh();
  } catch (error) {
    setMessage(error.message);
  }
}

async function createReminder(event) {
  event.preventDefault();
  const title = elements.reminderTitle.value.trim();
  const remindAt = elements.reminderAt.value;
  if (!title || !remindAt) {
    return;
  }

  try {
    const reminder = await request("/reminders", {
      method: "POST",
      body: JSON.stringify({ title, remindAt }),
    });
    state.reminders.push(reminder);
    elements.reminderTitle.value = "";
    elements.reminderAt.value = "";
    renderReminders();
  } catch (error) {
    setMessage(error.message);
  }
}

async function updateConfig(patch) {
  state.config = {
    ...state.config,
    ...patch,
  };
  render();
  checkHealth();
  try {
    await saveConfig();
  } catch (error) {
    setMessage(`Saved locally only: ${error.message}`);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return replacements[character];
  });
}

elements.listForm.addEventListener("submit", createList);
elements.taskForm.addEventListener("submit", createTask);
elements.renameListButton.addEventListener("click", renameActiveList);
elements.deleteListButton.addEventListener("click", deleteActiveList);
elements.settingsToggle.addEventListener("click", () => {
  elements.settingsPanel.hidden = !elements.settingsPanel.hidden;
});
elements.themeSelect.addEventListener("change", () => updateConfig({ theme: elements.themeSelect.value }));
elements.fontSelect.addEventListener("change", () => updateConfig({ font: elements.fontSelect.value }));
elements.languageSelect.addEventListener("change", () => updateConfig({ language: elements.languageSelect.value }));
elements.newsText.addEventListener("input", () => updateConfig({ news: elements.newsText.value }));
elements.weatherPlace.addEventListener("input", () => updateConfig({ weatherPlace: elements.weatherPlace.value }));
elements.weatherSummary.addEventListener("input", () => updateConfig({ weatherSummary: elements.weatherSummary.value }));
elements.newIdeaButton.addEventListener("click", () => updateConfig({ ideaIndex: state.config.ideaIndex + 1 }));
elements.reminderForm.addEventListener("submit", createReminder);
elements.notificationButton.addEventListener("click", enableNotifications);
elements.taskSearch.addEventListener("input", () => updateConfig({ taskSearch: elements.taskSearch.value }));
elements.taskFilter.addEventListener("change", () => updateConfig({ taskFilter: elements.taskFilter.value }));

await checkHealth();
await refresh();
setInterval(() => {
  void checkReminders();
}, 15_000);
