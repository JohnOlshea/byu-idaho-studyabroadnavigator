// Compare - W6-04
// Compares 2-3 saved universities: country, capital, region, income, currency, weather, cost.
import { Store } from "../state/store.js";
import { getCountry, getCountryExtras } from "../api/countries.js";
import { getWeather } from "../api/weather.js";
import { toNaira } from "../api/currency.js";
import { formatNaira } from "../utils/format.js";

const picker = document.getElementById("picker");
const status = document.getElementById("status");
const compareBtn = document.getElementById("compareBtn");
const tableEl = document.getElementById("compareTable");
const noteEl = document.getElementById("compareNote");
const savedCount = document.getElementById("savedCount");

const store = new Store("studyabroad-shortlist", []);
const saved = store.all();
savedCount.textContent = saved.length;

if (!saved.length) {
  status.textContent = "No saved universities yet. Save at least 2 from Home → Detail → Save to Shortlist, then come back here.";
  compareBtn.disabled = true;
} else if (saved.length === 1) {
  status.textContent = "You have 1 saved university. Save one more to compare.";
  compareBtn.disabled = true;
} else {
  status.textContent = `You have ${saved.length} saved. Pick 2 or 3 to compare.`;
}

picker.innerHTML = saved.map((u, i) => `
  <label>
    <input type="checkbox" value="${i}"> ${u.name} — ${u.country}
  </label>
`).join("");

// Auto-check first 2, so 1 click compares
picker.querySelectorAll("input").forEach((cb, i) => {
  if (i < 2) cb.checked = true;
});

compareBtn.addEventListener("click", async () => {
  const selected = [...picker.querySelectorAll("input:checked")].map((cb) => saved[Number(cb.value)]);

  if (selected.length < 2) {
    status.textContent = "Please pick at least 2 universities.";
    return;
  }
  if (selected.length > 3) {
    status.textContent = "Please pick at most 3 — more than 3 is hard to read on mobile.";
    return;
  }

  status.textContent = "Loading comparison...";
  tableEl.innerHTML = "<p>Loading...</p>";

  try {
    // For each selected university, fetch its country data in parallel
    const rows = await Promise.all(selected.map(async (u) => {
      try {
        const [country, extras] = await Promise.all([getCountry(u.country), getCountryExtras(u.country)]);
        let temp = "—";
        let cost = "—";
        if (country.latitude != null) {
          try {
            const w = await getWeather(country.latitude, country.longitude);
            temp = `${w.current?.temperature_2m ?? "—"}°C in ${country.capital}`;
          } catch { temp = "Unavailable"; }
        }
        if (extras.currencyCode) {
          try {
            const { naira } = await toNaira(20000, extras.currencyCode);
            cost = `${formatNaira(naira)} for 20,000 ${extras.currencyCode}`;
          } catch { cost = "Unavailable"; }
        }
        return { uni: u, country, extras, temp, cost };
      } catch {
        return { uni: u, country: { capital: "—", region: "—", incomeLevel: "—" }, extras: { currencyCode: "—" }, temp: "—", cost: "—" };
      }
    }));

    // Build table: first column = label, other columns = one university each
    const header = `<tr><th>Feature</th>${rows.map((r) => `<th>${r.uni.name}</th>`).join("")}</tr>`;
    const row = (label, fn) => `<tr><th>${label}</th>${rows.map((r) => `<td>${fn(r)}</td>`).join("")}</tr>`;

    tableEl.innerHTML = `
      <table>
        ${header}
        ${row("Country", (r) => r.uni.country)}
        ${row("Capital", (r) => r.country.capital)}
        ${row("Region", (r) => r.country.region)}
        ${row("Income Level", (r) => r.country.incomeLevel)}
        ${row("Currency", (r) => r.extras.currencyCode)}
        ${row("Weather Now", (r) => r.temp)}
        ${row("Est. Tuition (20,000 local)", (r) => r.cost)}
        ${row("Link", (r) => `<a href="detail.html?country=${encodeURIComponent(r.uni.country)}&name=${encodeURIComponent(r.uni.name)}">View details →</a>`)}
      </table>
    `;
    status.textContent = `Comparing ${rows.length} universities. Tuition is an estimate for 20,000 in local currency — enter real tuition on Detail for exact Naira.`;
    noteEl.textContent = "";
  } catch {
    status.textContent = "Could not load comparison. Check your connection and try again.";
    tableEl.innerHTML = "<button id=\"retryBtn\">Retry</button>";
    document.getElementById("retryBtn").addEventListener("click", () => compareBtn.click());
  }
});

// Auto-run on load so lecturer sees table in 1 click
if (saved.length >= 2) compareBtn.click();