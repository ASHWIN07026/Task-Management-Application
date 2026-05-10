const state = {
  token: localStorage.getItem("task_manager_token") || "",
  user: JSON.parse(localStorage.getItem("task_manager_user") || "null"),
  tasks: [],
  mode: "login",
  stream: null
};

const els = {
  authView: document.querySelector("#authView"),
  appView: document.querySelector("#appView"),
  authForm: document.querySelector("#authForm"),
  authSubmit: document.querySelector("#authSubmit"),
  authError: document.querySelector("#authError"),
  nameInput: document.querySelector("#nameInput"),
  emailInput: document.querySelector("#emailInput"),
  passwordInput: document.querySelector("#passwordInput"),
  registerOnly: document.querySelectorAll(".register-only"),
  tabs: document.querySelectorAll(".tab"),
  welcomeTitle: document.querySelector("#welcomeTitle"),
  logoutBtn: document.querySelector("#logoutBtn"),
  totalCount: document.querySelector("#totalCount"),
  progressCount: document.querySelector("#progressCount"),
  doneCount: document.querySelector("#doneCount"),
  highCount: document.querySelector("#highCount"),
  taskForm: document.querySelector("#taskForm"),
  formTitle: document.querySelector("#formTitle"),
  editingId: document.querySelector("#editingId"),
  taskTitle: document.querySelector("#taskTitle"),
  taskDescription: document.querySelector("#taskDescription"),
  taskStatus: document.querySelector("#taskStatus"),
  taskPriority: document.querySelector("#taskPriority"),
  taskDueDate: document.querySelector("#taskDueDate"),
  taskError: document.querySelector("#taskError"),
  saveTaskBtn: document.querySelector("#saveTaskBtn"),
  cancelEditBtn: document.querySelector("#cancelEditBtn"),
  searchInput: document.querySelector("#searchInput"),
  filterStatus: document.querySelector("#filterStatus"),
  taskList: document.querySelector("#taskList"),
  emptyState: document.querySelector("#emptyState")
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(state.token ? { authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Request failed");
  return payload;
}

function setMode(mode) {
  state.mode = mode;
  els.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
  els.registerOnly.forEach((item) => item.classList.toggle("hidden", mode !== "register"));
  els.authSubmit.textContent = mode === "register" ? "Create account" : "Log in";
  els.passwordInput.autocomplete = mode === "register" ? "new-password" : "current-password";
  els.authError.textContent = "";
}

function showApp() {
  els.authView.classList.add("hidden");
  els.appView.classList.remove("hidden");
  els.welcomeTitle.textContent = state.user ? `${state.user.name}'s tasks` : "Tasks";
}

function showAuth() {
  els.appView.classList.add("hidden");
  els.authView.classList.remove("hidden");
  if (state.stream) state.stream.close();
}

async function loadTasks() {
  const { tasks } = await api("/api/tasks");
  state.tasks = tasks;
  render();
}

function connectStream() {
  if (!state.token || state.stream) return;
  const stream = new EventSource(`/api/tasks/stream?token=${encodeURIComponent(state.token)}`);
  state.stream = stream;
  stream.addEventListener("tasksChanged", () => loadTasks().catch(console.error));
  stream.onerror = () => {
    stream.close();
    state.stream = null;
    setTimeout(connectStream, 2000);
  };
}

function counts() {
  return {
    total: state.tasks.length,
    progress: state.tasks.filter((task) => task.status === "in-progress").length,
    done: state.tasks.filter((task) => task.status === "done").length,
    high: state.tasks.filter((task) => task.priority === "high").length
  };
}

function statusLabel(status) {
  return { todo: "To do", "in-progress": "In progress", done: "Done" }[status] || status;
}

function visibleTasks() {
  const query = els.searchInput.value.trim().toLowerCase();
  const status = els.filterStatus.value;
  return state.tasks.filter((task) => {
    const matchesStatus = status === "all" || task.status === status;
    const haystack = `${task.title} ${task.description}`.toLowerCase();
    return matchesStatus && (!query || haystack.includes(query));
  });
}

function render() {
  const summary = counts();
  els.totalCount.textContent = summary.total;
  els.progressCount.textContent = summary.progress;
  els.doneCount.textContent = summary.done;
  els.highCount.textContent = summary.high;

  const tasks = visibleTasks();
  els.emptyState.classList.toggle("hidden", tasks.length > 0);
  els.taskList.innerHTML = tasks
    .map((task) => {
      const due = task.dueDate ? `<span class="pill">Due ${escapeHtml(task.dueDate)}</span>` : "";
      const description = task.description ? `<p>${escapeHtml(task.description)}</p>` : "";
      return `
        <article class="task-card ${task.priority}" data-id="${task.id}">
          <div class="task-head">
            <h3>${escapeHtml(task.title)}</h3>
            <div class="task-actions">
              <button class="icon-btn" title="Edit task" data-action="edit">✎</button>
              <button class="icon-btn" title="Delete task" data-action="delete">×</button>
            </div>
          </div>
          ${description}
          <div class="meta">
            <span class="pill ${task.status}">${statusLabel(task.status)}</span>
            <span class="pill ${task.priority}">${task.priority} priority</span>
            ${due}
          </div>
        </article>
      `;
    })
    .join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
  });
}

function resetTaskForm() {
  els.editingId.value = "";
  els.formTitle.textContent = "Create task";
  els.saveTaskBtn.textContent = "Save task";
  els.cancelEditBtn.classList.add("hidden");
  els.taskForm.reset();
  els.taskPriority.value = "medium";
  els.taskStatus.value = "todo";
  els.taskError.textContent = "";
}

function editTask(task) {
  els.editingId.value = task.id;
  els.formTitle.textContent = "Update task";
  els.saveTaskBtn.textContent = "Update task";
  els.cancelEditBtn.classList.remove("hidden");
  els.taskTitle.value = task.title;
  els.taskDescription.value = task.description;
  els.taskStatus.value = task.status;
  els.taskPriority.value = task.priority;
  els.taskDueDate.value = task.dueDate;
  els.taskTitle.focus();
}

els.tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

els.authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  els.authError.textContent = "";
  const path = state.mode === "register" ? "/api/auth/register" : "/api/auth/login";
  const body = {
    name: els.nameInput.value,
    email: els.emailInput.value,
    password: els.passwordInput.value
  };
  try {
    const { token, user } = await api(path, { method: "POST", body: JSON.stringify(body) });
    state.token = token;
    state.user = user;
    localStorage.setItem("task_manager_token", token);
    localStorage.setItem("task_manager_user", JSON.stringify(user));
    showApp();
    await loadTasks();
    connectStream();
  } catch (error) {
    els.authError.textContent = error.message;
  }
});

els.logoutBtn.addEventListener("click", () => {
  state.token = "";
  state.user = null;
  state.tasks = [];
  localStorage.removeItem("task_manager_token");
  localStorage.removeItem("task_manager_user");
  showAuth();
});

els.taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  els.taskError.textContent = "";
  const task = {
    title: els.taskTitle.value,
    description: els.taskDescription.value,
    status: els.taskStatus.value,
    priority: els.taskPriority.value,
    dueDate: els.taskDueDate.value
  };
  const id = els.editingId.value;
  try {
    if (id) {
      await api(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(task) });
    } else {
      await api("/api/tasks", { method: "POST", body: JSON.stringify(task) });
    }
    resetTaskForm();
    await loadTasks();
  } catch (error) {
    els.taskError.textContent = error.message;
  }
});

els.cancelEditBtn.addEventListener("click", resetTaskForm);
els.searchInput.addEventListener("input", render);
els.filterStatus.addEventListener("change", render);

els.taskList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  const card = event.target.closest(".task-card");
  if (!button || !card) return;
  const task = state.tasks.find((item) => item.id === card.dataset.id);
  if (!task) return;
  if (button.dataset.action === "edit") {
    editTask(task);
  }
  if (button.dataset.action === "delete") {
    await api(`/api/tasks/${task.id}`, { method: "DELETE" });
    await loadTasks();
  }
});

async function boot() {
  setMode("login");
  if (!state.token) return showAuth();
  try {
    const { user } = await api("/api/me");
    state.user = user;
    showApp();
    await loadTasks();
    connectStream();
  } catch {
    localStorage.clear();
    state.token = "";
    state.user = null;
    showAuth();
  }
}

boot();
