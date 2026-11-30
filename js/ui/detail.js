// Detail — country info + weather + cost in Naira + save to shortlist
// Reads ?country=...&name=... from the URL.
import { Store } from "../state/store.js";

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

// --- Saved badge: show the real count when the page loads ---
const savedCount = document.getElementById("savedCount");
if (savedCount) savedCount.textContent = store.all().length;

let currencyCode = "USD";
let currencySymbol = "$";
let currentCountry = null;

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
    // W7-05 CORS fix: REST Countries has no Access-Control-Allow-Origin header
    // for GitHub Pages origin, so direct fetch is blocked. Route through
    // AllOrigins HTTPS proxy — same REST Countries JSON, just with CORS headers.
    const restUrl = `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`;

    // Try in order: 1) AllOrigins  2) corsproxy.io  3) direct
    // Different proxies work for different APIs — one of them will get through.
    const attempts = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(restUrl)}`,
      `https://corsproxy.io/?url=${encodeURIComponent(restUrl)}`,
      restUrl
    ];

    let data = null;
    for (const url of attempts) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const json = await res.json();
        if (Array.isArray(json) && json[0]) { data = json; break; }
      } catch {
        // try next proxy
      }
    }
    if (!data) throw new Error("Country not found");


    currentCountry = data[0];

    const capital = currentCountry.capital?.[0] || "—";
    const region = currentCountry.region || "—";
    const population = currentCountry.population
      ? currentCountry.population.toLocaleString("en-NG")
      : "—";

    const currencies = currentCountry.currencies || {};
    const firstCurrencyKey = Object.keys(currencies)[0];
    if (firstCurrencyKey) {
      currencyCode = firstCurrencyKey;
      currencySymbol = currencies[firstCurrencyKey].symbol || firstCurrencyKey;
    }

    const languages = currentCountry.languages
      ? Object.values(currentCountry.languages).join(", ")
      : "—";

    const flag = currentCountry.flags?.png || "";
    const flagAlt = currentCountry.flags?.alt || `Flag of ${countryName}`;

    detailEl.innerHTML = `
      <article class="card">
        ${flag ? `<img src="${flag}" alt="${flagAlt}" width="320" height="200">` : ""}
        <h1>${uniName || countryName}</h1>
        <p><strong>Country:</strong> ${countryName}</p>
        <p><strong>Capital:</strong> ${capital}</p>
        <p><strong>Region:</strong> ${region}</p>
        <p><strong>Population:</strong> ${population}</p>
        <p><strong>Currency:</strong> ${currencyCode} (${currencySymbol})</p>
        <p><strong>Languages:</strong> ${languages}</p>
      </article>
    `;

    status.textContent = "";
    updateSaveButton();
    loadWeather(capital, countryName);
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

async function loadWeather(capital, country) {
  if (!capital || capital === "—") {
    weatherEl.textContent = "Weather unavailable for this capital.";
    return;
  }

  weatherEl.textContent = `Loading weather for ${capital}...`;

  try {
    // 1. Geocode the capital to lat/lon
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(capital)}&count=1&language=en&format=json`
    );
    const geoData = await geoRes.json();
    const place = geoData.results?.[0];
    if (!place) throw new Error("Place not found");

    // 2. Fetch current weather
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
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

  // --- Saved badge: update it immediately after saving ---
  if (savedCount) savedCount.textContent = store.all().length;

  updateSaveButton();
  status.textContent = `${uniName} saved to your shortlist.`;
});

loadCountry();