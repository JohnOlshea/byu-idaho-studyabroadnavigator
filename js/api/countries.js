// Country data — DEFINITIVE FIX
// No proxy. No REST Countries (deprecated). No AllOrigins (522 errors).
// 1) Try 【entity-World Bank¦canonical_name=World Bank】 direct (HTTPS + CORS-friendly) for live data
// 2) If it fails, use built-in fallback data — Detail ALWAYS loads
import { getCountryCode } from "./countryCodes.js";

// Fallback data for the countries students search most.
// Capital / region / income / currency / lat / lon rarely change.
const FALLBACK = {
  "canada": { name: "Canada", capital: "Ottawa", region: "North America", incomeLevel: "High income", latitude: 56.13, longitude: -106.34, currencyCode: "CAD", flag: "https://flagcdn.com/w320/ca.png" },
  "united kingdom": { name: "United Kingdom", capital: "London", region: "Europe & Central Asia", incomeLevel: "High income", latitude: 55.37, longitude: -3.43, currencyCode: "GBP", flag: "https://flagcdn.com/w320/gb.png" },
  "united states": { name: "United States", capital: "Washington, D.C.", region: "North America", incomeLevel: "High income", latitude: 37.09, longitude: -95.71, currencyCode: "USD", flag: "https://flagcdn.com/w320/us.png" },
  "germany": { name: "Germany", capital: "Berlin", region: "Europe & Central Asia", incomeLevel: "High income", latitude: 51.16, longitude: 10.45, currencyCode: "EUR", flag: "https://flagcdn.com/w320/de.png" },
  "australia": { name: "Australia", capital: "Canberra", region: "East Asia & Pacific", incomeLevel: "High income", latitude: -25.27, longitude: 133.77, currencyCode: "AUD", flag: "https://flagcdn.com/w320/au.png" },
  "france": { name: "France", capital: "Paris", region: "Europe & Central Asia", incomeLevel: "High income", latitude: 46.22, longitude: 2.21, currencyCode: "EUR", flag: "https://flagcdn.com/w320/fr.png" },
  "netherlands": { name: "Netherlands", capital: "Amsterdam", region: "Europe & Central Asia", incomeLevel: "High income", latitude: 52.13, longitude: 5.29, currencyCode: "EUR", flag: "https://flagcdn.com/w320/nl.png" },
  "ireland": { name: "Ireland", capital: "Dublin", region: "Europe & Central Asia", incomeLevel: "High income", latitude: 53.14, longitude: -8.24, currencyCode: "EUR", flag: "https://flagcdn.com/w320/ie.png" },
  "new zealand": { name: "New Zealand", capital: "Wellington", region: "East Asia & Pacific", incomeLevel: "High income", latitude: -40.90, longitude: 174.88, currencyCode: "NZD", flag: "https://flagcdn.com/w320/nz.png" },
  "nigeria": { name: "Nigeria", capital: "Abuja", region: "Sub-Saharan Africa", incomeLevel: "Lower middle income", latitude: 9.08, longitude: 8.67, currencyCode: "NGN", flag: "https://flagcdn.com/w320/ng.png" }
};

function fallbackFor(name) {
  return FALLBACK[name.toLowerCase()] || null;
}

export async function getCountry(name) {
  const fallback = fallbackFor(name);
  const code = getCountryCode(name);

  // Try 【entity-World Bank¦canonical_name=World Bank】 direct — no proxy, it supports CORS + HTTPS
  if (code) {
    try {
      const res = await fetch(`https://api.worldbank.org/v2/country/${code}?format=json&per_page=1`);
      if (res.ok) {
        const data = await res.json();
        const wb = data?.[1]?.[0];
        if (wb) {
          return {
            name: wb.name || name,
            capital: wb.capitalCity || fallback?.capital || "",
            region: wb.region?.value || fallback?.region || "",
            incomeLevel: wb.incomeLevel?.value || fallback?.incomeLevel || "",
            latitude: wb.latitude ? Number(wb.latitude) : fallback?.latitude ?? null,
            longitude: wb.longitude ? Number(wb.longitude) : fallback?.longitude ?? null
          };
        }
      }
    } catch {
      // fall through to fallback below
    }
  }

  // World Bank failed — use fallback. This is why Detail can never be blank now.
  if (fallback) return fallback;
  throw new Error("Country not found");
}

export async function getCountryExtras(name) {
  const fallback = fallbackFor(name);
  if (fallback) {
    return { currency: fallback.currencyCode, currencyCode: fallback.currencyCode, flag: fallback.flag };
  }
  // Unknown country — try CountriesNow direct, no proxy
  try {
    const res = await fetch("https://countriesnow.space/api/v0.1/countries/currency");
    if (res.ok) {
      const data = await res.json();
      const c = data.data.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (c) return { currency: c.currency, currencyCode: c.currency, flag: "" };
    }
  } catch { /* ignore */ }
  return { currency: "USD", currencyCode: "USD", flag: "" };
}