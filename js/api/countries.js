// Country data - CountriesNow (capital, currency, flag) + World Bank (region, income, coords)
// Replaces REST Countries: v3/v4 deprecated, v5 requires API key.
import { getCountryCode } from "./countryCodes.js";

// W7-05 CORS fix: route ALL external fetches through AllOrigins HTTPS proxy.
// CountriesNow / World Bank don't reliably send CORS headers for GitHub Pages origin,
// so the browser blocks direct calls. Proxy returns the same JSON with CORS headers.
async function fetchJSON(url) {
  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
  const res = await fetch(proxyUrl);
  if (!res.ok) throw new Error(`Failed: ${url}`);
  return res.json();
}

export async function getCountry(name) {
  const code = getCountryCode(name);

  const [now, wb] = await Promise.allSettled([
    fetchJSON("https://countriesnow.space/api/v0.1/countries/capital"),
    code ? fetchJSON(`https://api.worldbank.org/v2/country/${code}?format=json&per_page=1`) : Promise.resolve(null)
  ]);

  const capitalRow = now.status === "fulfilled"
    ? now.value.data.find(c => c.name.toLowerCase() === name.toLowerCase())
    : null;

  const wbCountry = wb.status === "fulfilled" && wb.value?.[1]?.[0]
    ? wb.value[1][0]
    : null;

  if (!capitalRow && !wbCountry) throw new Error("Country not found");

  return {
    name: wbCountry?.name || capitalRow?.name || name,
    capital: wbCountry?.capitalCity || capitalRow?.capital || "",
    region: wbCountry?.region?.value || "",
    incomeLevel: wbCountry?.incomeLevel?.value || "",
    latitude: wbCountry?.latitude ? Number(wbCountry.latitude) : null,
    longitude: wbCountry?.longitude ? Number(wbCountry.longitude) : null
  };
}

// Currency + flag. Call only on Detail page, not on every search.
export async function getCountryExtras(name) {
  const [curr, flag] = await Promise.allSettled([
    fetchJSON("https://countriesnow.space/api/v0.1/countries/currency"),
    fetchJSON("https://countriesnow.space/api/v0.1/countries/flag/images")
  ]);
  const c = curr.status === "fulfilled"
    ? curr.value.data.find(x => x.name.toLowerCase() === name.toLowerCase())
    : null;
  const f = flag.status === "fulfilled"
    ? flag.value.data.find(x => x.name.toLowerCase() === name.toLowerCase())
    : null;

  return {
    currency: c?.currency || "",
    currencyCode: c?.currency || "", // CountriesNow returns the code here, e.g. "CAD"
    flag: f?.flag || ""
  };
}