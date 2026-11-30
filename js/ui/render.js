// Home / Search - W5-03 + W6-05 Filter, Sort, Recent
import { searchUniversities } from "../api/universities.js";
import { Store } from "../state/store.js";

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const results = document.getElementById("results");
const status = document.getElementById("status");
const sortSelect = document.getElementById("sortSelect");
const filterInput = document.getElementById("filterInput");
const clearFilterBtn = document.getElementById("clearFilterBtn");
const recentEl = document.getElementById("recentSearches");
const clearRecentBtn = document.getElementById("clearRecentBtn");
const savedCountEl = document.getElementById("savedCount");

let lastQuery = "";
let currentList = [];

const recentStore = new Store("studyabroad-recent", []);
const savedStore = new Store("studyabroad-shortlist", []);
if (savedCountEl) savedCountEl.textContent = savedStore.all().length;

function renderRecent() {
  const recents = recentStore.all();
  if (!recents.length) {
    recentEl.innerHTML = "<span>No recent searches yet.</span>";
    return;
  }
  recentEl.innerHTML = recents.map((q) => `<button type="button" class="chip recent-chip" data-q="${q}">${q}</button>`).join(" ");
  recentEl.querySelectorAll(".recent-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      input.value = btn.dataset.q;
      search(btn.dataset.q);
    });
  });
}

function saveRecent(query) {
  // Newest first, no duplicates, max 5
  recentStore.items = [query, ...recentStore.all().filter((q) => q.toLowerCase() !== query.toLowerCase())].slice(0, 5);
  recentStore.save();
  renderRecent();
}

function getVisibleList() {
  let list = [...currentList];
  const f = filterInput.value.trim().toLowerCase();
  if (f) {
    list = list.filter((u) => u.name.toLowerCase().includes(f) || (u.state || "").toLowerCase().includes(f) || u.country.toLowerCase().includes(f));
  }
  if (sortSelect.value === "az") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sortSelect.value === "za") list.sort((a, b) => b.name.localeCompare(a.name));
  if (sortSelect.value === "state") list.sort((a, b) => (a.state || "").localeCompare(b.state || ""));
  return list;
}

function renderCards() {
  const list = getVisibleList();
  if (!currentList.length) return;
  if (!list.length) {
    status.textContent = `No matches for filter "${filterInput.value}" in ${currentList.length} results.`;
    results.innerHTML = "";
    return;
  }
  status.textContent = `${list.length} of ${currentList.length} universities shown for "${lastQuery}"`;
  results.innerHTML = list.slice(0, 30).map((u) => `
    <article class="card">
      <h3>${u.name}</h3>
      <p>${u.state ? `${u.state}, ` : ""}${u.country}</p>
      <p><a href="${u.webPages[0] || "#"}" target="_blank" rel="noopener">Official site ↗</a></p>
      <a class="btn" href="detail.html?country=${encodeURIComponent(u.country)}&name=${encodeURIComponent(u.name)}">View details →</a>
    </article>
  `).join("");
}

async function search(query) {
  lastQuery = query;
  filterInput.value = "";
  status.textContent = "Loading...";
  results.innerHTML = "<div class=\"card skeleton\" aria-hidden=\"true\">Loading</div><div class=\"card skeleton\" aria-hidden=\"true\">Loading</div><div class=\"card skeleton\" aria-hidden=\"true\">Loading</div>";
  try {
    let list = await searchUniversities(query, "");
    if (!list.length) list = await searchUniversities("", query);
    if (!list.length) {
      currentList = [];
      status.textContent = `No universities found for "${query}" — try another country, e.g. Canada.`;
      results.innerHTML = "";
      return;
    }
    currentList = list;
    saveRecent(query);
    renderCards();
  } catch {
    status.textContent = "Could not load universities. Check your connection and try again.";
    results.innerHTML = "<button id=\"retryBtn\">Retry</button>";
    document.getElementById("retryBtn").addEventListener("click", () => search(lastQuery));
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) { status.textContent = "Please type a country or university name."; return; }
  search(q);
});

document.querySelectorAll("[data-q]").forEach((btn) => {
  btn.addEventListener("click", () => { input.value = btn.dataset.q; search(btn.dataset.q); });
});

sortSelect.addEventListener("change", renderCards);
filterInput.addEventListener("input", renderCards);
clearFilterBtn.addEventListener("click", () => { filterInput.value = ""; renderCards(); });
clearRecentBtn.addEventListener("click", () => { recentStore.items = []; recentStore.save(); renderRecent(); });

renderRecent();