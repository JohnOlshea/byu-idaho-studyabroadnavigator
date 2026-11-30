// Planner - W6-06
// Default checklist + custom tasks, progress bar, persisted in localStorage.
import { Store } from "../state/store.js";

const listEl = document.getElementById("checklist");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const plannerStatus = document.getElementById("plannerStatus");
const savedCountEl = document.getElementById("savedCount");

const savedStore = new Store("studyabroad-shortlist", []);
if (savedCountEl) savedCountEl.textContent = savedStore.all().length;

const DEFAULT_TASKS = [
  { title: "Choose 3 target universities", detail: "Use Compare to pick your top 3.", done: false },
  { title: "Check admission requirements", detail: "WAEC / NECO, transcripts, English test.", done: false },
  { title: "Prepare passport", detail: "Must be valid for at least 6 months after arrival.", done: false },
  { title: "Write personal statement / SOP", detail: "Why this course, why this university, why this country.", done: false },
  { title: "Request recommendation letters", detail: "Ask teachers early — they need 2-3 weeks.", done: false },
  { title: "Apply to universities", detail: "Track deadlines in your calendar.", done: false },
  { title: "Apply for student visa", detail: "After admission. Check embassy wait times.", done: false },
  { title: "Plan budget in Naira", detail: "Use the cost calculator on Detail: tuition + living + flights.", done: false },
  { title: "Book flights", detail: "Compare prices, check baggage allowance.", done: false },
  { title: "Arrange housing", detail: "University hostel or private — confirm before you fly.", done: false }
];

// First run: if no saved planner, seed with defaults. After that, never overwrite user's edits.
const store = new Store("studyabroad-planner", null);
if (!store.all() || !Array.isArray(store.all()) || !store.all().length) {
  store.items = DEFAULT_TASKS.map((t, i) => ({ id: Date.now() + i, ...t }));
  store.save();
}

function render() {
  const tasks = store.all();
  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  progressBar.style.width = `${pct}%`;
  progressText.textContent = `${doneCount} of ${tasks.length} done — ${pct}%`;

  if (!tasks.length) {
    listEl.innerHTML = "<li>No tasks. Add one below or reset to defaults.</li>";
    return;
  }

  listEl.innerHTML = tasks.map((t) => `
    <li class="task ${t.done ? "done" : ""}">
      <input type="checkbox" data-id="${t.id}" ${t.done ? "checked" : ""} aria-label="Mark ${t.title} as done">
      <span><strong>${t.title}</strong><small>${t.detail || ""}</small></span>
      <button type="button" data-del="${t.id}">Delete</button>
    </li>
  `).join("");

  listEl.querySelectorAll("input[type=checkbox]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const task = store.all().find((t) => String(t.id) === cb.dataset.id);
      if (task) { task.done = cb.checked; store.save(); render(); }
    });
  });

  listEl.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.items = store.all().filter((t) => String(t.id) !== btn.dataset.del);
      store.save();
      plannerStatus.textContent = "Task deleted.";
      render();
    });
  });
}

document.getElementById("addTaskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("newTask");
  const title = input.value.trim();
  if (!title) { plannerStatus.textContent = "Please type a task first."; return; }
  store.add({ id: Date.now(), title, detail: "Custom task", done: false });
  input.value = "";
  plannerStatus.textContent = `"${title}" added.`;
  render();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset planner to the default 10 tasks? Your custom tasks will be lost.")) return;
  store.items = DEFAULT_TASKS.map((t, i) => ({ id: Date.now() + i, ...t }));
  store.save();
  plannerStatus.textContent = "Planner reset to defaults.";
  render();
});

render();