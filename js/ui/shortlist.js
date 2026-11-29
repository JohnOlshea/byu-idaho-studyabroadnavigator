// Shortlist - W6-03 + W6-07 Copy Summary
// Reads from localStorage via Store, renders cards, remove, copy.
import { Store } from "../state/store.js";

const listEl = document.getElementById("shortlist");
const status = document.getElementById("status");
const savedCount = document.getElementById("savedCount");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const copyStatus = document.getElementById("copyStatus");

const store = new Store("studyabroad-shortlist", []);

function render() {
  const items = store.all();
  savedCount.textContent = items.length;

  if (!items.length) {
    status.textContent = "No universities saved yet. Go to Home, search Canada, open a university, and click Save to Shortlist.";
    listEl.innerHTML = "";
    copyBtn.disabled = true;
    clearBtn.disabled = true;
    return;
  }

  status.textContent = `${items.length} saved ${items.length === 1 ? "university" : "universities"}`;
  copyBtn.disabled = false;
  clearBtn.disabled = false;

  listEl.innerHTML = items.map((u, i) => `
    <article class="card">
      <h3>${u.name}</h3>
      <p>${u.country}</p>
      <p>Saved: ${new Date(u.savedAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</p>
      <a class="btn" href="detail.html?country=${encodeURIComponent(u.country)}&name=${encodeURIComponent(u.name)}">View details →</a>
      <button class="remove-btn" data-index="${i}" style="background:#fff;color:#B00020;border:1px solid #F0C0C0;margin-top:.5rem;">Remove</button>
    </article>
  `).join("");

  // Remove buttons - re-bind after every render
  listEl.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.index);
      const removed = store.all()[index];
      store.items.splice(index, 1);
      store.save();
      copyStatus.textContent = `${removed.name} removed.`;
      render();
    });
  });
}

// Copy Summary - W6-07, done early because Shortlist needs it
copyBtn.addEventListener("click", async () => {
  const items = store.all();
  if (!items.length) return;

  const text = [
    "My StudyAbroad Shortlist",
    "-------------------------",
    ...items.map((u, i) => `${i + 1}. ${u.name} — ${u.country}`),
    "",
    "Generated from StudyAbroad Navigator. Check official university websites for fees."
  ].join("\n");

  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Summary copied! Paste it into WhatsApp, Word, or email.";
  } catch {
    // Fallback if clipboard is blocked (e.g. not HTTPS)
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    copyStatus.textContent = "Summary copied! Paste it into WhatsApp, Word, or email.";
  }
});

clearBtn.addEventListener("click", () => {
  if (!confirm("Clear all saved universities?")) return;
  store.items = [];
  store.save();
  copyStatus.textContent = "Shortlist cleared.";
  render();
});

render();