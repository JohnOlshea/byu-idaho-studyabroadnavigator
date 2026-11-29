// Detail page - W5-04
// Joins: universities (from URL) + country + currency + weather
import { getCountry, getCountryExtras } from '../api/countries.js';
import { getWeather } from '../api/weather.js';
import { toNaira } from '../api/currency.js';
import { formatNaira } from '../utils/format.js';
import { Store } from '../state/store.js';

const detail = document.getElementById('detail');
const status = document.getElementById('status');
const weatherEl = document.getElementById('weather');
const costResult = document.getElementById('costResult');
const costNote = document.getElementById('costNote');
const saveBtn = document.getElementById('saveBtn');

const params = new URLSearchParams(location.search);
const countryName = params.get('country') || '';
const uniName = params.get('name') || '';

let currentCountry = null;

async function load() {
  if (!countryName || !uniName) {
    status.textContent = 'No university selected. Go back and pick one.';
    return;
  }

  status.textContent = 'Loading...';
  detail.innerHTML = '<div class="card skeleton">Loading</div>';

  try {
    // All 3 in parallel - faster than one-by-one
    const [country, extras] = await Promise.all([
      getCountry(countryName),
      getCountryExtras(countryName)
    ]);
    currentCountry = { ...country, ...extras };

    detail.innerHTML = `
      <article class="card">
        ${extras.flag ? `<img src="${extras.flag}" alt="Flag of ${country.name}" width="80">` : ''}
        <h1>${uniName}</h1>
        <p>${country.capital ? `Capital: ${country.capital} • ` : ''}${country.name}</p>
        <p>Region: ${country.region || '—'} • Income: ${country.incomeLevel || '—'}</p>
        <p>Currency: ${extras.currency || extras.currencyCode || '—'} (${extras.currencyCode || '—'})</p>
        <p><a href="index.html">← Back to search</a></p>
      </article>
    `;
    status.textContent = '';

    // Weather - only if we have coordinates
    if (country.latitude != null && country.longitude != null) {
      try {
        const w = await getWeather(country.latitude, country.longitude);
        const temp = w.current?.temperature_2m;
        weatherEl.innerHTML = `
          <p>Right now in ${country.capital}: <strong>${temp}°C</strong></p>
          <p>Today: ${w.daily?.temperature_2m_min?.[0]}°C to ${w.daily?.temperature_2m_max?.[0]}°C</p>
          <p>${temp != null && temp < 10 ? 'Pack warm clothes — it is cold.' : temp < 22 ? 'Pack a jacket.' : 'Light clothes are fine.'}</p>
        `;
      } catch {
        weatherEl.textContent = 'Weather unavailable right now.';
      }
    } else {
      weatherEl.textContent = 'Weather unavailable for this country.';
    }

    // Default cost: 20,000 in local currency -> Naira
    await convertCost(20000);

  } catch (err) {
    status.textContent = 'Could not load details. Check your connection and try again.';
    detail.innerHTML = `<button id="retryBtn">Retry</button>`;
    document.getElementById('retryBtn').addEventListener('click', load);
  }
}

async function convertCost(amount) {
  if (!currentCountry?.currencyCode) {
    costResult.textContent = 'Currency not available for this country.';
    return;
  }
  try {
    const { naira, rate, rateDate } = await toNaira(amount, currentCountry.currencyCode);
    costResult.textContent = `${amount.toLocaleString()} ${currentCountry.currencyCode} ≈ ${formatNaira(naira)}`;
    costNote.textContent = `Rate: 1 ${currentCountry.currencyCode} = ${rate.toLocaleString()} NGN • Rate date: ${rateDate} • Tuition only, not living costs.`;
  } catch {
    costResult.textContent = 'Currency conversion unavailable right now.';
  }
}

document.getElementById('costForm').addEventListener('submit', e => {
  e.preventDefault();
  const amount = Number(document.getElementById('tuitionInput').value);
  if (!amount || amount < 0) {
    costResult.textContent = 'Please enter a valid tuition amount.';
    return;
  }
  convertCost(amount);
});

saveBtn.addEventListener('click', () => {
  const store = new Store('studyabroad-shortlist', []);
  const exists = store.all().some(u => u.name === uniName && u.country === countryName);
  if (exists) {
    saveBtn.textContent = 'Already Saved ✓';
    return;
  }
  store.add({ name: uniName, country: countryName, savedAt: new Date().toISOString() });
  saveBtn.textContent = 'Saved ✓';
});

load();