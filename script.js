const form = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const subjectInput = document.querySelector("#subject-input");
const dueDateInput = document.querySelector("#due-date");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const taskCount = document.querySelector("#task-count");

let tasks = JSON.parse(localStorage.getItem("studentTasks") || "[]");

function saveTasks() {
  localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

function formatDate(dateString) {
  if (!dateString) return "";

  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function renderTasks() {
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;

  const remaining = tasks.filter(task => !task.completed).length;
  taskCount.textContent =
    `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;

  tasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Complete ${task.text}`);

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const meta = document.createElement("small");
    meta.className = "task-meta";

    const info = [];
    if (task.subject) info.push(`📚 ${task.subject}`);
    if (task.dueDate) info.push(`🗓️ Due ${formatDate(task.dueDate)}`);

    meta.textContent = info.join(" · ");
    meta.hidden = info.length === 0;

    details.append(text, meta);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter(savedTask => savedTask.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, details, deleteButton);
    taskList.append(item);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = taskInput.value.trim();
  const subject = subjectInput.value.trim();
  const dueDate = dueDateInput.value;

  if (!text) return;

  tasks.unshift({
    id: Date.now().toString(),
    text,
    subject,
    dueDate,
    completed: false
  });

  saveTasks();
  renderTasks();
  form.reset();
  taskInput.focus();
});

renderTasks();
