// Open-Meteo API - NO CHANGE, STILL WORKS. Verified 29 Nov 2026.
// GET /v1/forecast?latitude=45.42&longitude=-75.69&current=temperature_2m
// Returns {current:{temperature_2m:2.3, time:'2026-11-29T10:00'}, ...}
export async function getWeather(lat, lon) {
  if (lat == null || lon == null) throw new Error("No coordinates for weather");
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`);
  if (!res.ok) throw new Error("Weather API failed");
  return res.json();
}
