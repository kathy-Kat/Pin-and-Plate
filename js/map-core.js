// The map engine shared by the full map page, the homepage map and each place page.
// Leaflet 1.9.4 is bundled in assets/vendor, map images come from OpenStreetMap.
import {esc,isDestination,isGem,isWebLink,mapCard} from './ui.js';
import {isSaved} from './storage.js';

const GAUTENG=[[-26.120,28.100],10];
let leaflet;
function loadLeaflet(){
  return leaflet??=new Promise((resolve,reject)=>{
    const base=new URL('../assets/vendor/leaflet/',import.meta.url),css=document.createElement('link'),script=document.createElement('script');
    css.rel='stylesheet';css.href=base+'leaflet.css';
    script.src=base+'leaflet.js';script.onerror=()=>reject(new Error('Leaflet did not load'));
    // Wait for the stylesheet as well, or the map is measured before it has its layout.
    const styled=new Promise(r=>{css.onload=css.onerror=r});
    script.onload=()=>styled.then(()=>resolve(window.L));
    document.head.prepend(css);document.head.append(script);
  });
}

// Coordinates from the listing, or a previous address lookup cached in this browser.
export function coordsOf(p){
  if(p.lat!=null&&p.lng!=null)return {lat:Number(p.lat),lng:Number(p.lng)};
  try{const c=JSON.parse(localStorage.getItem(`tpp_geocode_${p.id}`));return c?.lat&&c?.lng?c:null}catch{return null}
}
// Straight-line distance in km.
export function distance(a,b){
  const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;
  return 12742*Math.asin(Math.sqrt(h));
}
export const distanceText=km=>km<1?'Less than 1 km away':`About ${km<10?km.toFixed(1):Math.round(km)} km away`;

// Address lookups use the public Nominatim service: one request at a time, about a second apart, each result cached.
let queue=Promise.resolve();const tried=new Set();
export function geocode(p){
  if(tried.has(p.id))return Promise.resolve(null);tried.add(p.id);
  const job=queue.then(async()=>{
    // A Google Maps link can't be looked up, so search by name and area instead.
    const q=!isWebLink(p.address)&&p.address?p.address:`${p.name}, ${p.area||'Gauteng'}, South Africa`;
    try{
      const res=await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,{headers:{'Accept-Language':'en'}});
      const row=res.ok?(await res.json())[0]:null;if(!row)return null;
      const c={lat:Number(row.lat),lng:Number(row.lon)};
      try{localStorage.setItem(`tpp_geocode_${p.id}`,JSON.stringify(c))}catch{}
      return c;
    }catch{return null}
  });
  queue=job.then(()=>new Promise(r=>setTimeout(r,1100)));
  return job;
}

function pinIcon(p,selected,shift){
  const saved=isSaved(p.id);
  const inner=saved?'<path class="pin-inner" d="M10 8h8v11l-4-2.600-4 2.600z"/>':'<circle class="pin-inner" cx="14" cy="13" r="4.200"/>';
  return L.divIcon({className:`pin ${isDestination(p)?'pin-destination':isGem(p)?'pin-gem':''} ${selected?'is-selected':''}`,
    html:`<svg viewBox="0 0 28 36" aria-hidden="true"><path class="pin-shape" d="M14 1C6.800 1 1 6.700 1 13.800 1 23.300 14 35 14 35s13-11.700 13-21.200C27 6.700 21.200 1 14 1Z"/>${inner}</svg>`,
    iconSize:[28,36],iconAnchor:[14+shift,35]});
}

// createMap(element,{card,preview,onSelect,onMove}) returns a controller used by the pages.
export async function createMap(el,{card=null,preview=false,onSelect=()=>{},onMove=()=>{}}={}){
  let L;
  try{L=await loadLeaflet()}catch{el.innerHTML='<p class="map-error">The map could not load. Check your internet connection and refresh the page.</p>';return null}
  el.replaceChildren();
  const map=L.map(el,{zoomControl:false,scrollWheelZoom:!preview,dragging:!(preview&&L.Browser.mobile)}).setView(...GAUTENG);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.control.zoom({position:'bottomright'}).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'Map data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  const layer=L.layerGroup().addTo(map),markers=new Map();
  let shown=[],selected=null,shifts=new Map();

  function addMarker(p,c){
    const m=L.marker([c.lat,c.lng],{icon:pinIcon(p,selected===p.id,shifts.get(p.id)||0),title:p.name,riseOnHover:true,zIndexOffset:selected===p.id?1000:0});
    m.on('click',()=>select(p.id));m.on('keypress',e=>e.originalEvent.key==='Enter'&&select(p.id));m.on('add',()=>m.getElement()?.setAttribute('aria-label',`${p.name}, ${p.area||'Gauteng'}`));
    m.addTo(layer);markers.set(p.id,m);
  }
  // Places in the same building share coordinates. Nudge their pins apart so each one can be clicked.
  function spread(){
    const groups=new Map();shifts=new Map();
    shown.forEach(p=>{const c=coordsOf(p);if(!c)return;const k=`${c.lat.toFixed(4)},${c.lng.toFixed(4)}`;groups.set(k,[...(groups.get(k)||[]),p.id])});
    groups.forEach(ids=>{if(ids.length>1)ids.forEach((id,i)=>shifts.set(id,((ids.length-1)/2-i)*26))});
  }
  function paint(id){const m=markers.get(id),p=shown.find(x=>x.id===id);if(!m||!p)return;m.setIcon(pinIcon(p,id===selected,shifts.get(id)||0));m.setZIndexOffset(id===selected?1000:0);m.getElement()?.setAttribute('aria-label',`${p.name}, ${p.area||'Gauteng'}`)}
  function drawCard(){if(!card)return;const p=shown.find(x=>x.id===selected);card.hidden=!p;card.innerHTML=p?mapCard(p):''}
  function select(id,{zoom}={}){
    const before=selected;selected=id;if(before)paint(before);
    if(id)paint(id);drawCard();onSelect(id);
    const m=markers.get(id);if(!m)return !id;
    // The card covers the bottom of the map, so on small maps the pin is centred in the space above it.
    const z=Math.max(map.getZoom(),zoom||0),small=card&&map.getSize().x<700;
    if(zoom||small||!map.getBounds().pad(-.15).contains(m.getLatLng()))map.setView(map.unproject(map.project(m.getLatLng(),z).add([0,small?map.getSize().y*.2:0]),z),z);
    return true;
  }
  function setPlaces(list,{fit=true}={}){
    shown=list;layer.clearLayers();markers.clear();spread();
    if(selected&&!list.some(p=>p.id===selected)){selected=null;onSelect(null)}
    const missing=[];list.forEach(p=>{const c=coordsOf(p);if(c)addMarker(p,c);else missing.push(p)});
    drawCard();if(fit)fitAll();
    missing.forEach(p=>geocode(p).then(c=>{if(c&&shown.some(x=>x.id===p.id)&&!markers.has(p.id)){addMarker(p,c);onMove()}}));
  }
  function fitAll(){
    const pts=[...markers.values()].map(m=>m.getLatLng());
    if(pts.length)map.fitBounds(L.latLngBounds(pts),{paddingTopLeft:[44,preview?50:120],paddingBottomRight:[60,44],maxZoom:14,animate:false});else map.setView(...GAUTENG);
  }
  card?.addEventListener('click',e=>{if(e.target.closest('[data-close-card]')){const id=selected;select(null);markers.get(id)?.getElement()?.focus()}});
  map.on('moveend',()=>onMove());map.on('click',()=>selected&&select(null));
  document.addEventListener('listchange',()=>{markers.forEach((_,id)=>paint(id))});
  new ResizeObserver(()=>map.invalidateSize()).observe(el);
  return {map,L,setPlaces,select,fitAll,hasMarker:id=>markers.has(id),highlight:(id,on)=>markers.get(id)?.getElement()?.classList.toggle('is-hover',on),
    inView:p=>{const c=coordsOf(p);return !!c&&map.getBounds().contains([c.lat,c.lng])}};
}
