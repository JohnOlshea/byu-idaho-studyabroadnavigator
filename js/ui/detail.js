// Detail — country info + weather + cost in Naira + save to shortlist
// Reads ?country=...&name=... from the URL.
// W7-05: REST Countries v3 is deprecated (returns version_deprecated error),
// so Detail now uses CountriesNow + 【entity-World Bank¦canonical_name=World Bank】 via js/api/countries.js.
import { Store } from "../state/store.js";
import { getCountry, getCountryExtras } from "../api/countries.js";

const status = document.getElementById("status");
const detailEl = document.getElementById("detail");
const weatherEl = document.getElementById("weather");
const costForm = document.getElementById("costForm");
const tuitionInput = document.getElementById("tuitionInput");
const costResult = document.getElementById("costResult");
const costNote = document.getElementById("costNote");
const saveBtn = document.getElementById("saveBtn");

const params = new URLSearchParams(window.location.search);
const countryName = params.get("country") || "";
const uniName = params.get("name") || "";

const store = new Store("studyabroad-shortlist", []);
const savedCount = document.getElementById("savedCount");
if (savedCount) savedCount.textContent = store.all().length;

let currencyCode = "USD";
let currencySymbol = "$";

function updateSaveButton() {
  const alreadySaved = store.all().some(
    (item) => item.name === uniName && item.country === countryName
  );
  saveBtn.textContent = alreadySaved ? "Saved ✓" : "Save to Shortlist";
  saveBtn.disabled = alreadySaved;
}

async function loadCountry() {
  if (!countryName) {
    status.textContent = "No university selected. Go back to Home and pick one.";
    return;
  }

  status.textContent = `Loading details for ${uniName || countryName}...`;

  try {
    // CountriesNow (capital) + World Bank (region, income, coords) via proxy
    // CountriesNow (currency, flag) via proxy
    const [country, extras] = await Promise.all([
      getCountry(countryName),
      getCountryExtras(countryName)
    ]);

    currencyCode = extras.currencyCode || "USD";
    currencySymbol = extras.currencyCode || currencyCode;

    detailEl.innerHTML = `
      <article class="card">
        ${extras.flag ? `<img src="${extras.flag}" alt="Flag of ${countryName}" width="320" height="200">` : ""}
        <h1>${uniName || countryName}</h1>
        <p><strong>Country:</strong> ${country.name || countryName}</p>
        <p><strong>Capital:</strong> ${country.capital || "—"}</p>
        <p><strong>Region:</strong> ${country.region || "—"}</p>
        <p><strong>Income Level:</strong> ${country.incomeLevel || "—"}</p>
        <p><strong>Currency:</strong> ${currencyCode}</p>
      </article>
    `;

    status.textContent = "";
    updateSaveButton();
    // Use lat/lon from World Bank directly — no geocoding call needed
    loadWeather(country.capital, countryName, country.latitude, country.longitude);
  } catch {
    status.textContent = "Could not load country details. Check your connection and try again.";
    detailEl.innerHTML = `
      <article class="card">
        <h1>${uniName || countryName}</h1>
        <p>Country details are unavailable right now.</p>
      </article>
    `;
  }
}

async function loadWeather(capital, country, lat, lon) {
  if (lat == null || lon == null) {
    weatherEl.textContent = "Weather unavailable for this capital.";
    return;
  }

  weatherEl.textContent = `Loading weather for ${capital}...`;

  try {
    // Direct — Open-Meteo sends CORS headers, no proxy needed
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
    );
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    weatherEl.innerHTML = `
      <p><strong>${capital}, ${country}</strong></p>
      <p>Temperature: ${Math.round(current.temperature_2m)}°C (feels like ${Math.round(current.apparent_temperature)}°C)</p>
      <p>Humidity: ${current.relative_humidity_2m}%</p>
      <p>Wind: ${current.wind_speed_10m} km/h</p>
    `;
  } catch {
    weatherEl.textContent = "Weather unavailable right now. Try again later.";
  }
}

costForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const tuition = Number(tuitionInput.value);
  if (!tuition || tuition < 0) {
    costResult.textContent = "Enter a valid tuition amount.";
    return;
  }

  costResult.textContent = "Converting...";
  costNote.textContent = "";

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${currencyCode}`);
    const data = await res.json();
    const rate = data.rates?.NGN;
    if (!rate) throw new Error("Rate not found");

    const inNaira = tuition * rate;
    costResult.textContent = `${currencySymbol}${tuition.toLocaleString("en-NG")} ≈ ₦${inNaira.toLocaleString("en-NG")}`;
    costNote.textContent = `1 ${currencyCode} ≈ ₦${rate.toLocaleString("en-NG")} (live rate). Estimate only — check the university website for the real fee.`;
  } catch {
    costResult.textContent = "Could not convert right now. Check your connection.";
    costNote.textContent = "";
  }
});

saveBtn.addEventListener("click", () => {
  if (!uniName || !countryName) return;

  const alreadySaved = store.all().some(
    (item) => item.name === uniName && item.country === countryName
  );
  if (alreadySaved) return;

  store.items.push({
    name: uniName,
    country: countryName,
    savedAt: new Date().toISOString(),
  });
  store.save();

  if (savedCount) savedCount.textContent = store.all().length;

  updateSaveButton();
  status.textContent = `${uniName} saved to your shortlist.`;
});

loadCountry();