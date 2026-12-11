import {starterRestaurants} from './data.js';
import {getSaved,allPlaces} from './storage.js';

const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
// A pasted Google Maps link is used as is; otherwise search Maps for name + address.
const isLink = text => /^https?:\/\//i.test(text || '');
const mapsUrl = place => isLink(place.address) ? place.address : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${place.address || place.area || 'Gauteng, South Africa'}`)}`;
const placeType = place => {
  if (String(place.id).startsWith('destination-')) return 'destination';
  const categories = (place.category || []).join(' ').toLowerCase();
  const cuisine = String(place.cuisine || '').toLowerCase();
  if (place.hidden || categories.includes('hidden gems')) return 'gem';
  if (categories.includes('café') || categories.includes('cafe') || cuisine.includes('café') || cuisine.includes('cafe')) return 'cafe';
  return 'restaurant';
};
const typeLabels = {restaurant:'Restaurants',cafe:'Cafés',gem:'Hidden gems',destination:'Destinations'};
const typeColours = {restaurant:'#e86f98',cafe:'#e8b63e',gem:'#8b70ce',destination:'#4b9b78'};
const all = allPlaces(starterRestaurants);
const savedIds = new Set(getSaved());
let view = 'all';
let map;
let markers = new Map();
let markerLayer;
let filteredPlaces = [];
let geocodeQueue = [];
let geocodeRunning = false;
const count = $('#map-place-count');
const list = $('#map-place-list');
const areaFilter = $('#map-area-filter');
const typeFilter = $('#map-type-filter');
const searchInput = $('#map-search');

function pinIcon(place) {
  const type = placeType(place);
  return L.divIcon({className:'pnp-map-icon-wrap',html:`<span class="pnp-map-pin pin-${type}" aria-hidden="true"><span>${type==='gem'?'✦':type==='cafe'?'☕':type==='destination'?'⌖':'•'}</span></span>`,iconSize:[34,42],iconAnchor:[17,39],popupAnchor:[0,-36]});
}
function popupContent(place) {
  const photo = place.photo || place.image;
  const category = (place.category || []).join(' · ') || typeLabels[placeType(place)];
  return `<div class="map-popup">${photo?`<img class="map-popup-photo" src="${esc(photo)}" alt="${esc(place.name)}" loading="lazy" onerror="this.style.display='none'">`:''}<strong>${esc(place.name)}</strong><span>${esc(place.area || 'Gauteng')} · ${esc(place.cuisine || category)}</span><p>${esc(place.description || 'A place to add to your Gauteng adventures.')}</p>${place.approx?'<small class="map-approx-note">Approximate pin — verify before travelling.</small>':''}<a href="${esc(mapsUrl(place))}" target="_blank" rel="noopener">Get directions ↗</a></div>`;
}
function addMarker(place, lat = place.lat, lng = place.lng) {
  if (!map || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return;
  if (markers.has(place.id)) markerLayer.removeLayer(markers.get(place.id));
  const marker = L.marker([Number(lat),Number(lng)],{icon:pinIcon(place),title:place.name,alt:place.name});
  marker.bindPopup(popupContent(place),{maxWidth:250});
  marker.addTo(markerLayer);
  markers.set(place.id,marker);
}
function visiblePlaces() {
  const area = areaFilter.value;
  const type = typeFilter.value;
  const query = searchInput.value.trim().toLowerCase();
  return all.filter(place => {
    if (view === 'saved' && !savedIds.has(place.id)) return false;
    if (area !== 'all' && (place.area || 'Gauteng') !== area) return false;
    if (type !== 'all' && placeType(place) !== type) return false;
    const haystack = [place.name,place.area,place.address,place.cuisine,...(place.category || [])].join(' ').toLowerCase();
    return !query || haystack.includes(query);
  });
}
function drawList(places) {
  const heading = $('#map-list-heading');
  heading.textContent = view === 'saved' ? 'Your saved places' : 'All discoveries';
  count.textContent = `${places.length} ${places.length === 1 ? 'place' : 'places'}`;
  if (!places.length) {
    list.innerHTML = view === 'saved' ? '<div class="empty-state">You haven’t saved any places yet. Explore the directory and add a few favourites! ♡</div>' : '<div class="empty-state">No places match those filters. Try another area or category. ♡</div>';
    return;
  }
  list.innerHTML = places.map(place => {
    const type = placeType(place);
    return `<article class="map-place-item"><div class="map-place-item-top"><span class="map-place-type type-${type}">${esc(typeLabels[type])}</span>${place.approx?'<span class="map-approx-tag">Approx.</span>':''}</div><strong>${esc(place.emoji || '📍')} ${esc(place.name)}</strong><div class="muted small">${esc(place.area || 'Gauteng')} · ${esc(place.cuisine || typeLabels[type])}</div><div class="map-place-actions"><button type="button" class="text-button" data-focus-place="${esc(place.id)}">Show on map</button><a target="_blank" rel="noopener" href="${esc(mapsUrl(place))}">Directions ↗</a></div></article>`;
  }).join('');
}
function render() {
  filteredPlaces = visiblePlaces();
  markerLayer.clearLayers();
  markers.clear();
  filteredPlaces.forEach(place => {
    if (place.lat != null && place.lng != null) addMarker(place);
  });
  drawList(filteredPlaces);
  const located = filteredPlaces.filter(place => place.lat != null && place.lng != null);
  if (located.length) {
    const bounds = L.latLngBounds(located.map(place => [Number(place.lat),Number(place.lng)]));
    if (bounds.isValid()) map.fitBounds(bounds.pad(.12),{maxZoom:12});
  } else map.setView([-26.12,28.15],9);
  queueMissingCoordinates(filteredPlaces);
}
function queueMissingCoordinates(places) {
  const missing = places.filter(place => place.lat == null && place.lng == null && !/^https?:\/\//i.test(place.address || ''));
  geocodeQueue = [...new Map([...geocodeQueue,...missing].map(place=>[place.id,place])).values()];
  processGeocodeQueue();
}
function processGeocodeQueue() {
  if (geocodeRunning || !geocodeQueue.length) return;
  geocodeRunning = true;
  const place = geocodeQueue.shift();
  const cacheKey = `tpp_geocode_${place.id}`;
  let cached;
  try { cached = JSON.parse(localStorage.getItem(cacheKey) || 'null'); } catch { cached = null; }
  if (cached?.lat && cached?.lng) {
    addMarker(place,cached.lat,cached.lng);
    geocodeRunning = false;
    setTimeout(processGeocodeQueue,100);
    return;
  }
  // A Google Maps link can't be looked up, so search by name and area instead.
  const query = encodeURIComponent(!isLink(place.address) && place.address ? place.address : `${place.name}, ${place.area || 'Gauteng'}, South Africa`);
  fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`,{headers:{'Accept-Language':'en'}})
    .then(response => { if (!response.ok) throw new Error('Address lookup failed'); return response.json(); })
    .then(rows => {
      if (!rows?.[0]) return;
      const coords = {lat:Number(rows[0].lat),lng:Number(rows[0].lon)};
      try { localStorage.setItem(cacheKey,JSON.stringify(coords)); } catch {}
      if (filteredPlaces.some(item=>item.id===place.id)) addMarker(place,coords.lat,coords.lng);
    })
    .catch(() => {})
    .finally(() => { geocodeRunning = false; setTimeout(processGeocodeQueue,1100); });
}
function fillFilters() {
  const areas = [...new Set(all.map(place=>place.area || 'Gauteng'))].sort((a,b)=>a.localeCompare(b));
  areas.forEach(area => areaFilter.add(new Option(area,area)));
  Object.entries(typeLabels).forEach(([value,label])=>typeFilter.add(new Option(label,value)));
}
function loadLeaflet() {
  const css = document.createElement('link');
  css.rel='stylesheet'; css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.append(css);
  const script = document.createElement('script');
  script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  script.onload=()=>{
    map=L.map('places-map').setView([-26.12,28.15],9);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
    markerLayer=L.layerGroup().addTo(map);
    fillFilters();
    render();
    setTimeout(()=>map.invalidateSize(),150);
  };
  script.onerror=()=>{ $('#places-map').innerHTML='<div class="map-load-error">The map could not load. Please check your internet connection and refresh the page.</div>'; };
  document.head.append(script);
}
document.querySelectorAll('[data-map-view]').forEach(button=>button.addEventListener('click',()=>{
  view=button.dataset.mapView;
  document.querySelectorAll('[data-map-view]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
  render();
}));
[areaFilter,typeFilter].forEach(control=>control.addEventListener('change',render));
searchInput.addEventListener('input',render);
list.addEventListener('click',event=>{
  const button=event.target.closest('[data-focus-place]');
  if (!button) return;
  const marker=markers.get(button.dataset.focusPlace);
  if (marker) { map.setView(marker.getLatLng(),15,{animate:true}); marker.openPopup(); }
  else { const place=filteredPlaces.find(item=>item.id===button.dataset.focusPlace); if(place) window.open(mapsUrl(place),'_blank','noopener'); }
});
window.addEventListener('storage',event=>{if(event.key==='tpp_saved'){savedIds.clear();getSaved().forEach(id=>savedIds.add(id));if(view==='saved')render();}});
loadLeaflet();
