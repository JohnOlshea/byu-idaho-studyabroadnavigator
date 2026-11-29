// Frankfurter API - FIXED for v2
// Frankfurter v2: GET /v2/rates?base=USD&quotes=NGN returns an array.
// NEW v2: GET /v2/rates?base=USD&quotes=NGN
// Returns ARRAY: [{date, base:'USD', quote:'NGN', rate: 1498.5}]
// NOT {rates:{NGN: ...}} like v1.
export async function toNaira(amount, fromCurrency) {
  const base = (fromCurrency || 'USD').toUpperCase();
  if (base === 'NGN') return { naira: amount, rate: 1, rateDate: new Date().toISOString().slice(0,10) };
  const res = await fetch(`https://api.frankfurter.dev/v2/rates?base=${base}&quotes=NGN`);
  if (!res.ok) throw new Error('Currency API failed');
  const data = await res.json();
  const row = Array.isArray(data) ? data.find(r => r.quote === 'NGN') : null;
  if (!row) throw new Error('NGN rate not found');
  return { naira: amount * row.rate, rate: row.rate, rateDate: row.date };
}
// Example: toNaira(1000,'USD') -> {naira: ~1,498,500, rate: 1498.5, rateDate:'2026-11-29'}
