// Hipolabs Universities API - W5-01 + W7-05 fix
// Hipolabs only serves HTTP, which HTTPS pages block (Mixed Content).
// So we fetch it through an HTTPS proxy (AllOrigins) that returns the same JSON.
// Proxy URL itself is HTTPS, so the browser allows it.

export async function searchUniversities(query, country = "") {
  const q = (query || "").trim();
  const c = (country || "").trim();

  // Build the original Hipolabs URL (HTTP)
  const hipolabsUrl = `http://universities.hipolabs.com/search?name=${encodeURIComponent(q)}&country=${encodeURIComponent(c)}`;

  // Wrap it in HTTPS proxy
  const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(hipolabsUrl)}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Hipolabs failed: ${res.status}`);
  const data = await res.json();

  // Normalise to what render.js expects
  return data.map((u) => ({
    name: u.name,
    country: u.country,
    state: u["state-province"] || "",
    webPages: u.web_pages || []
  }));
}