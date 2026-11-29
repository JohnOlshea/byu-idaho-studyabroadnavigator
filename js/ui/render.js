// Home / Search - W5-03
// Job: read input -> call API -> render cards. No hard-coded universities.
import { searchUniversities } from '../api/universities.js';

const form = document.getElementById('searchForm');
const input = document.getElementById('searchInput');
const results = document.getElementById('results');
const status = document.getElementById('status');
let lastQuery = '';

// Search by country first, then by name if no country match.
// e.g. "Toronto" is not a country, but it is a university name.
async function search(query) {
  lastQuery = query;
  status.textContent = 'Loading...';
  // Skeleton loading - shows shape while waiting, not blank page
  results.innerHTML = `
    <div class="card skeleton" aria-hidden="true">Loading</div>
    <div class="card skeleton" aria-hidden="true">Loading</div>
    <div class="card skeleton" aria-hidden="true">Loading</div>`;

  try {
    let list = await searchUniversities(query, '');
    if (!list.length) {
      list = await searchUniversities('', query);
    }

    if (!list.length) {
      status.textContent = `No universities found for "${query}" — try another country, e.g. 【entity-Canada¦canonical_name=Canada】.`;
      results.innerHTML = '';
      return;
    }

    status.textContent = `${list.length} universities found for "${query}"`;
    results.innerHTML = list.slice(0, 30).map(u => `
      <article class="card">
        <h3>${u.name}</h3>
        <p>${u.state ? `${u.state}, ` : ''}${u.country}</p>
        <p><a href="${u.webPages[0] || '#'}" target="_blank" rel="noopener">Official site ↗</a></p>
        <a class="btn" href="detail.html?country=${encodeURIComponent(u.country)}&name=${encodeURIComponent(u.name)}">View details →</a>
      </article>
    `).join('');
  } catch (err) {
    // Error + Retry - never a blank white page (rubric requirement)
    status.textContent = 'Could not load universities. Check your connection and try again.';
    results.innerHTML = `<button id="retryBtn">Retry</button>`;
    document.getElementById('retryBtn').addEventListener('click', () => search(lastQuery));
  }
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) {
    status.textContent = 'Please type a country or university name.';
    return;
  }
  search(q);
});

// Quick chips
document.querySelectorAll('[data-q]').forEach(btn => {
  btn.addEventListener('click', () => {
    input.value = btn.dataset.q;
    search(btn.dataset.q);
  });
});