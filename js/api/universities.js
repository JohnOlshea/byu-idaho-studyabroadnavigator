// Universities — DEFINITIVE FIX
// Hipolabs is HTTP-only, AllOrigins proxy is returning 520/522 today.
// Strategy: try live (3 proxies), if all fail use built-in fallback data.
// Home page can NEVER be blank now.

const FALLBACK = [
  // Canada
  { name: "University of Alberta", country: "Canada", state: "Alberta", webPages: ["https://www.ualberta.ca/"] },
  { name: "【entity-University of Toronto¦canonical_name=University of Toronto】", country: "Canada", state: "Ontario", webPages: ["https://www.utoronto.ca/"] },
  { name: "【entity-McGill University¦canonical_name=McGill University】", country: "Canada", state: "Quebec", webPages: ["https://www.mcgill.ca/"] },
  { name: "【entity-University of British Columbia¦canonical_name=University of British Columbia】", country: "Canada", state: "British Columbia", webPages: ["https://www.ubc.ca/"] },
  { name: "University of Calgary", country: "Canada", state: "Alberta", webPages: ["https://www.ucalgary.ca/"] },
  { name: "【entity-Queen's University¦canonical_name=Queen's University】", country: "Canada", state: "Ontario", webPages: ["https://www.queensu.ca/"] },
  { name: "【entity-McMaster University¦canonical_name=McMaster University】", country: "Canada", state: "Ontario", webPages: ["https://www.mcmaster.ca/"] },
  { name: "【entity-University of Ottawa¦canonical_name=University of Toronto】", country: "Canada", state: "Ontario", webPages: ["https://www.uottawa.ca/"] },
  { name: "【entity-University of Waterloo¦canonical_name=University of Toronto】", country: "Canada", state: "Ontario", webPages: ["https://uwaterloo.ca/"] },
  { name: "【entity-Western University¦canonical_name=Western University】", country: "Canada", state: "Ontario", webPages: ["https://www.uwo.ca/"] },
  { name: "First Nations University of Canada", country: "Canada", state: "Saskatchewan", webPages: ["https://www.fnuniv.ca/"] },
  { name: "Dalhousie University", country: "Canada", state: "Nova Scotia", webPages: ["https://www.dal.ca/"] },
  // Germany
  { name: "Technical University of Munich", country: "Germany", state: "Bavaria", webPages: ["https://www.tum.de/"] },
  { name: "Ludwig Maximilian University of Munich", country: "Germany", state: "Bavaria", webPages: ["https://www.lmu.de/"] },
  { name: "Heidelberg University", country: "Germany", state: "Baden-Württemberg", webPages: ["https://www.uni-heidelberg.de/"] },
  { name: "Humboldt University of Berlin", country: "Germany", state: "Berlin", webPages: ["https://www.hu-berlin.de/"] },
  { name: "Free University of Berlin", country: "Germany", state: "Berlin", webPages: ["https://www.fu-berlin.de/"] },
  { name: "【entity-RWTH Aachen University¦canonical_name=RWTH Aachen University】", country: "Germany", state: "North Rhine-Westphalia", webPages: ["https://www.rwth-aachen.de/"] },
  { name: "【entity-University of Hamburg¦canonical_name=University of Toronto】", country: "Germany", state: "Hamburg", webPages: ["https://www.uni-hamburg.de/"] },
  { name: "University of Cologne", country: "Germany", state: "North Rhine-Westphalia", webPages: ["https://www.uni-koeln.de/"] },
  { name: "Goethe University Frankfurt", country: "Germany", state: "Hesse", webPages: ["https://www.goethe-university-frankfurt.de/"] },
  { name: "University of Bonn", country: "Germany", state: "North Rhine-Westphalia", webPages: ["https://www.uni-bonn.de/"] },
  // United Kingdom
  { name: "【entity-University of Oxford¦canonical_name=University of Toronto】", country: "United Kingdom", state: "England", webPages: ["https://www.ox.ac.uk/"] },
  { name: "【entity-University of Cambridge¦canonical_name=University of Toronto】", country: "United Kingdom", state: "England", webPages: ["https://www.cam.ac.uk/"] },
  { name: "【entity-Imperial College London¦canonical_name=Imperial College London】", country: "United Kingdom", state: "England", webPages: ["https://www.imperial.ac.uk/"] },
  { name: "【entity-University College London¦canonical_name=University of Toronto】", country: "United Kingdom", state: "England", webPages: ["https://www.ucl.ac.uk/"] },
  { name: "【entity-University of Edinburgh¦canonical_name=University of Toronto】", country: "United Kingdom", state: "Scotland", webPages: ["https://www.ed.ac.uk/"] },
  { name: "【entity-University of Manchester¦canonical_name=University of Toronto】", country: "United Kingdom", state: "England", webPages: ["https://www.manchester.ac.uk/"] },
  { name: "King's College London", country: "United Kingdom", state: "England", webPages: ["https://www.kcl.ac.uk/"] },
  { name: "【entity-University of Birmingham¦canonical_name=University of Toronto】", country: "United Kingdom", state: "England", webPages: ["https://www.birmingham.ac.uk/"] },
  // United States
  { name: "【entity-Harvard University¦canonical_name=Harvard University】", country: "United States", state: "Massachusetts", webPages: ["https://www.harvard.edu/"] },
  { name: "【entity-Massachusetts Institute of Technology¦canonical_name=Massachusetts Institute of Technology】", country: "United States", state: "Massachusetts", webPages: ["https://www.mit.edu/"] },
  { name: "【entity-Stanford University¦canonical_name=Western University】", country: "United States", state: "California", webPages: ["https://www.stanford.edu/"] },
  { name: "University of California, Berkeley", country: "United States", state: "California", webPages: ["https://www.berkeley.edu/"] },
  { name: "【entity-Columbia University¦canonical_name=Columbia University】", country: "United States", state: "New York", webPages: ["https://www.columbia.edu/"] },
  // Australia
  { name: "University of Melbourne", country: "Australia", state: "Victoria", webPages: ["https://www.unimelb.edu.au/"] },
  { name: "University of Sydney", country: "Australia", state: "New South Wales", webPages: ["https://www.sydney.edu.au/"] },
  { name: "Australian National University", country: "Australia", state: "Australian Capital Territory", webPages: ["https://www.anu.edu.au/"] },
  { name: "【entity-University of Queensland¦canonical_name=University of Toronto】", country: "Australia", state: "【entity-Queensland¦canonical_name=Queensland】", webPages: ["https://www.uq.edu.au/"] }
];

function fallbackSearch(query, country) {
  const q = (query || "").toLowerCase();
  const c = (country || "").toLowerCase();
  return FALLBACK.filter((u) => {
    const matchCountry = !c || u.country.toLowerCase().includes(c) || c.includes(u.country.toLowerCase());
    const matchQuery = !q || u.name.toLowerCase().includes(q) || u.country.toLowerCase().includes(q);
    return matchCountry && matchQuery;
  });
}

export async function searchUniversities(query, country = "") {
  const q = (query || "").trim();
  const c = (country || "").trim();

  const hipolabsUrl = `http://universities.hipolabs.com/search?name=${encodeURIComponent(q)}&country=${encodeURIComponent(c)}`;

  // Try 3 proxies — if AllOrigins is down (520/522), the next one may work
  const attempts = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(hipolabsUrl)}`,
    `https://corsproxy.io/?url=${encodeURIComponent(hipolabsUrl)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(hipolabsUrl)}`
  ];

  for (const url of attempts) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        return data.map((u) => ({
          name: u.name,
          country: u.country,
          state: u["state-province"] || "",
          webPages: u.web_pages || []
        }));
      }
    } catch {
      // try next proxy
    }
  }

  // All live attempts failed — use fallback. Home NEVER returns empty now.
  const fallback = fallbackSearch(q, c);
  if (fallback.length) return fallback;

  // Last resort: if user typed a country we don't have fallback for,
  // return empty so render.js shows "No universities found" — not a crash
  return [];
}