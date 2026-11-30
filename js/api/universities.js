// Universities API (Hipolabs) - W5-01
// Hipolabs only serves over http and requires a ?name= query.
export async function searchUniversities(country = "", name = "") {
  const query = name.trim() || "a";
  const params = new URLSearchParams({ name: query });
  if (country) params.set("country", country);

  const res = await fetch(`https://universities.hipolabs.com/search?${params}`);
  if (!res.ok) throw new Error("Universities API failed");

  const data = await res.json();

  // Filter by country in JS for reliable results
  const filtered = country
    ? data.filter(u => u.country.toLowerCase() === country.toLowerCase())
    : data;

  return filtered.map(u => ({
    name: u.name,
    country: u.country,
    alphaCode: u.alpha_two_code || "",
    domains: u.domains || [],
    webPages: u["web_pages"] || [],
    state: u["state-province"] || ""
  }));
}