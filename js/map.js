import {starterRestaurants} from './data.js';
import {getSaved,allPlaces} from './storage.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mapsUrl=p=>/^https?:\/\//i.test(p.address||'')?p.address:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+' '+(p.address||''))}`;
const all=allPlaces(starterRestaurants),saved=getSaved();
const places=all.filter(p=>saved.includes(p.id));
const count=document.querySelector('#map-place-count'),list=document.querySelector('#map-place-list');
if(count)count.textContent=`${places.length} saved ${places.length===1?'place':'places'}`;
if(list)list.innerHTML=places.length?places.map(p=>`<div class="map-place-item"><strong>${esc(p.emoji||'📍')} ${esc(p.name)}</strong><div class="muted small">${esc(p.area||'Gauteng')}</div><a target="_blank" rel="noopener" href="${esc(mapsUrl(p))}">Open directions ↗</a></div>`).join(''):'<div class="empty-state">Save places to your bucket list and they will appear here. ♡</div>';
const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(css);
const script=document.createElement('script');script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';script.onload=()=>{
 const map=L.map('places-map').setView([-26.12,28.15],9);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
 const pin=(p,lat,lng)=>{const m=L.marker([lat,lng]).addTo(map);m.bindPopup(`<strong>${esc(p.name)}</strong><br>${esc(p.area||'Gauteng')}${p.approx?'<br><small>Pin is approximate</small>':''}<br><a target="_blank" rel="noopener" href="${esc(mapsUrl(p))}">Directions ↗</a>`)};
 // Places with lat/lng in data.js appear straight away.
 places.filter(p=>p.lat!=null&&p.lng!=null).forEach(p=>pin(p,p.lat,p.lng));
 // Places you added (no coordinates) are looked up one at a time, to respect the free Nominatim service.
 // Google Maps links can't be looked up, so those places only appear in the list below the map.
 const lookup=places.filter(p=>p.lat==null&&!/^https?:\/\//i.test(p.address||''));
 let index=0;const addNext=()=>{if(index>=lookup.length)return;const p=lookup[index++],q=encodeURIComponent(p.address||`${p.name}, Gauteng, South Africa`);fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`).then(r=>r.json()).then(rows=>{if(rows?.[0])pin(p,+rows[0].lat,+rows[0].lon);setTimeout(addNext,1100)}).catch(()=>setTimeout(addNext,1200))};addNext();
};document.head.append(script);
