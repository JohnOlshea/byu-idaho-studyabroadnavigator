// Home / Search rendering - W5-03. Dynamic markup only, no hardcoded cards.
import {searchUniversities} from '../api/universities.js';
const results=document.getElementById('results'), status=document.getElementById('status');
document.getElementById('searchForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const q=document.getElementById('searchInput').value.trim();
  status.textContent='Loading...'; results.innerHTML='<div class="card skeleton">Loading</div>';
  try{
    const list=await searchUniversities(q, q);
    if(!list.length){status.textContent='No universities found — try another country.'; results.innerHTML=''; return;}
    status.textContent=`${list.length} universities found`;
    results.innerHTML=list.slice(0,30).map(u=>`<article class="card"><h3>${u.name}</h3><p>${u.country}</p><a href="detail.html?country=${encodeURIComponent(u.country)}&name=${encodeURIComponent(u.name)}">View</a></article>`).join('');
  }catch(err){status.textContent='Could not load universities. Check connection and try again.'; results.innerHTML='<button onclick="location.reload()">Retry</button>';}
});
