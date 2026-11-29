// Small ISO map - avoids a 3rd API call just to get 'CA' from 'Canada'.
// Add rows as you need them. Fallback: null -> getCountry() still returns capital.
const MAP = {
  canada: "CA", germany: "DE", "united kingdom": "GB",
  "united states": "US", australia: "AU", france: "FR",
  nigeria: "NG", netherlands: "NL", ireland: "IE"
};
export function getCountryCode(name) {
  return MAP[name.trim().toLowerCase()] || null;
}