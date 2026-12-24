// Shared pieces used by every page: icons, links, search and filtering, place cards, save buttons, toasts.
import {starterRestaurants,CATEGORIES,PRICE_LEVELS} from './data.js';
import {allPlaces,getSaved,saveSaved,getVisited,saveVisited,isSaved,toggleSaved,unsavePlace} from './storage.js';

export const $=(s,root=document)=>root.querySelector(s);
export const $$=(s,root=document)=>[...root.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const plural=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`;

// ---------- Icons (Lucide, lucide.dev, ISC licence) ----------
const ICONS={
  search:'<path d="m21 21-4.340-4.340"/><circle cx="11" cy="11" r="8"/>',
  bookmark:'<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>',
  pin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  filter:'<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
  close:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  menu:'<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  locate:'<path d="M2 12h3M19 12h3M12 2v3M12 19v3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  map:'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.830A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.830A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  list:'<path d="M3 5h.010M3 12h.010M3 19h.010M8 5h13M8 12h13M8 19h13"/>'
};
export const icon=name=>`<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
const MARK='<svg class="mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 2C9.400 2 4 7.300 4 13.800 4 22.300 16 30 16 30s12-7.700 12-16.200C28 7.300 22.600 2 16 2Z"/><circle cx="16" cy="13.500" r="6"/></svg>';
export const mark=()=>MARK;

// ---------- Links ----------
// Clean addresses (pinandplate.netlify.app/map instead of /map.html), only on the live site.
// Netlify serves /map from map.html by itself. Live Server and previews still need the .html names.
// If you add your own domain later, add it to this check.
const CLEAN=/(\.netlify\.app|cathymaps\.co\.za)$/.test(location.hostname);
export const cleanHref=h=>{if(!CLEAN)return h;const m=/^(?:\.\/)?([\w-]+)\.html((?:[?#].*)?)$/.exec(h||'');if(!m)return h;return (m[1]==='index'?'/':'/'+m[1])+m[2]};
export function cleanLinks(root=document){if(CLEAN)$$('a[href]',root).forEach(a=>{const h=a.getAttribute('href'),c=cleanHref(h);if(c!==h)a.setAttribute('href',c)})}
// link('map.html',{area:'Rosebank'}) gives "map.html?area=Rosebank". Empty values are left out.
export function link(file,params={}){const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v)).toString();return cleanHref(file+(q?'?'+q:''))}
export const placeUrl=p=>link('place.html',{id:p.id});
// If the address is a Google Maps link, use it as is; otherwise search Maps for name + address.
export const isWebLink=text=>/^https?:\/\//i.test(text||'');
export const mapsUrl=p=>isWebLink(p.address)?p.address:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+' '+(p.address||p.area||'Gauteng, South Africa'))}`;

// ---------- Places ----------
// Places you added yourself have ids starting with custom- (restaurants) or destination- (personal trips).
export const isMine=p=>/^(custom|destination)-/.test(String(p.id));
export const isDestination=p=>String(p.id).startsWith('destination-');
export const isGem=p=>!!(p.hidden||p.category?.includes('Hidden Gems'));
export const places=()=>allPlaces(starterRestaurants);
export const restaurantPlaces=()=>places().filter(p=>!isDestination(p));
export const findPlace=id=>places().find(p=>p.id===id);
export const categoryLabel=id=>CATEGORIES.find(c=>c.id===id)?.label||id;
export const inCategory=(p,id)=>id==='Hidden Gems'?isGem(p):id==='destinations'?isDestination(p):!!p.category?.includes(id);
const areaText=p=>`${p.area||'Gauteng'} ${isWebLink(p.address)?'':p.address||''}`.toLowerCase();
export const inArea=(p,area)=>areaText(p).includes(area.toLowerCase());

// Search ignores accents and word order: "rosebank cafe" matches a café listed in Rosebank.
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function filterPlaces(list,{q='',area='',category='',price=''}={}){
  const words=plain(q).split(/\s+/).filter(Boolean);
  return list.filter(p=>{
    if(area&&!inArea(p,area))return false;
    if(category&&!inCategory(p,category))return false;
    if(price&&p.priceLevel!==price)return false;
    if(!words.length)return true;
    const text=plain([p.name,p.area,isWebLink(p.address)?'':p.address,p.cuisine,p.description,...(p.category||[]),...(p.category||[]).map(categoryLabel),isGem(p)?'hidden gem':''].join(' '));
    return words.every(w=>text.includes(w));
  });
}
// Cities match on the address, so "Pretoria" includes its suburbs. Areas come from the listings
// themselves, so the menus never offer a location with nothing in it.
export function areaOptions(list){
  const cities=['Johannesburg','Sandton','Pretoria','Midrand'].filter(c=>list.some(p=>inArea(p,c)));
  const areas=[...new Set(list.map(p=>p.area).filter(a=>a&&!cities.includes(a)))].sort((a,b)=>a.localeCompare(b));
  return {cities,areas};
}
export function fillAreaSelect(select,list,keep=select.value){
  const {cities,areas}=areaOptions(list),opts=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
  select.innerHTML=`<option value="">All locations</option>${cities.length?`<optgroup label="Cities">${opts(cities)}</optgroup>`:''}<optgroup label="Areas">${opts(areas)}</optgroup>`;
  select.value=[...select.options].some(o=>o.value===keep)?keep:'';
}
// Only the price levels that at least one listing actually has.
export function fillPriceSelect(select,list,keep=select.value){
  const have=Object.keys(PRICE_LEVELS).filter(l=>list.some(p=>p.priceLevel===l));
  select.innerHTML=`<option value="">Any price</option>${have.map(l=>`<option value="${l}">${l} (${PRICE_LEVELS[l]})</option>`).join('')}`;
  select.value=have.includes(keep)?keep:'';
}

// ---------- Templates ----------
// The neutral placeholder always sits underneath, so a missing or broken photo never leaves a gap.
// Stock photos are labelled wherever they stand in for a named place. A real photo removes the label.
export const isStock=p=>p.stock===true||/images\.unsplash\.com/.test(p.photo||p.image||'');
export function media(p,cls='',eager=false){
  const photo=p.photo||p.image;
  return `<div class="media ${cls}">${mark()}${photo?`<img src="${esc(photo)}" alt="" ${eager?'':'loading="lazy"'} decoding="async" onerror="this.remove()">${isStock(p)?'<span class="stock-label">Stock<span> photo</span></span>':''}`:''}</div>`;
}
export const price=p=>p.priceLevel?`<span class="price" title="Price guide: ${esc(PRICE_LEVELS[p.priceLevel]||p.priceLevel)}">${esc(p.priceLevel)}</span>`:'';
export const categoryLine=p=>(p.category||[]).filter(c=>c!=='Hidden Gems').map(categoryLabel).join(', ')||(isDestination(p)?'My destination':isGem(p)?'Hidden Gems':'');
// Coloured category labels on cards, matched to the category cards.
const categoryTags=p=>{const a=(p.category||[]).filter(c=>c!=='Hidden Gems').slice(0,2);return a.length?a.map(id=>`<span class="cat cat-${CATEGORIES.find(c=>c.id===id)?.tone||1}">${esc(categoryLabel(id))}</span>`).join(''):`<span class="cat cat-1">${esc(categoryLine(p)||'Place')}</span>`};
export function saveButton(p,{primary=false,compact=false}={}){
  if(isDestination(p))return '';// Destinations always live on My List; they are deleted there instead.
  const on=isSaved(p.id);
  return `<button type="button" class="button ${primary?'button-primary':'button-secondary'} save-button ${compact?'button-icon':''}" data-save="${esc(p.id)}" data-long="${primary?1:''}" aria-pressed="${on}" aria-label="${on?'Remove':'Save'} ${esc(p.name)}">${icon('bookmark')}<span class="save-text">${saveText(on,primary)}</span></button>`;
}
const saveText=(on,long)=>on?'Saved':long?'Save Place':'Save';
export function card(p,{level=3}={}){
  return `<article class="card" data-place="${esc(p.id)}">
    <a class="card-media" href="${esc(placeUrl(p))}" tabindex="-1" aria-hidden="true">${media(p)}${isGem(p)?'<span class="tag tag-gem">Hidden gem</span>':''}</a>
    <div class="card-body">
      <div class="card-tags">${categoryTags(p)}${price(p)}</div>
      <h${level} class="card-title"><a href="${esc(placeUrl(p))}">${esc(p.name)}</a></h${level}>
      <p class="card-meta">${esc(p.cuisine||'Place to explore')}</p>
      <p class="card-description">${esc(p.description||'A place on your personal list.')}</p>
      <a class="card-location" href="${esc(link('map.html',{place:p.id}))}" aria-label="Show ${esc(p.name)} on the map">${icon('pin')}<span>${esc(p.area||'Gauteng')}</span><span class="card-location-action">View on map</span></a>
      <div class="card-actions"><a class="button button-secondary" href="${esc(placeUrl(p))}" aria-label="View details for ${esc(p.name)}">View Details</a>${saveButton(p)}</div>
    </div></article>`;
}
// Shown over the map when a marker is selected.
export function mapCard(p){
  return `<button type="button" class="icon-button map-card-close" data-close-card aria-label="Close">${icon('close')}</button>
    <div class="map-card-top">${media(p,'map-card-media')}<div><p class="card-category"><span>${esc(categoryLine(p))}</span>${price(p)}</p><h3><a href="${esc(placeUrl(p))}">${esc(p.name)}</a></h3><p class="card-meta">${esc(p.area||'Gauteng')}${p.cuisine?`, ${esc(p.cuisine)}`:''}</p></div></div>
    <p class="map-card-description">${esc(p.description||'')}</p>${p.approx?'<p class="notice">Approximate pin. Confirm the address before travelling.</p>':''}
    <div class="map-card-actions"><a class="button button-primary" href="${esc(placeUrl(p))}">View Details</a>${saveButton(p)}<a class="button button-secondary" href="${esc(mapsUrl(p))}" target="_blank" rel="noopener" aria-label="Directions to ${esc(p.name)} (opens Google Maps)">Directions</a></div>`;
}
export const emptyState=(title,text,actions='')=>`<div class="empty-state"><h3>${title}</h3><p>${text}</p>${actions?`<div class="button-row">${actions}</div>`:''}</div>`;

// ---------- Feedback ----------
export function toast(message,{action,onAction,href}={}){
  const e=$('#toast');if(!e)return;
  e.innerHTML=`<span>${esc(message)}</span>${href?`<a href="${esc(href)}">${esc(action)}</a>`:onAction?`<button type="button">${esc(action)}</button>`:''}`;
  if(onAction)$('button',e).onclick=()=>{e.classList.remove('show');onAction()};
  e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),onAction||href?5000:2600);
}
// Delete needs two clicks: the first asks "Confirm?", the second deletes. (Pop-up confirm boxes are avoided on purpose.)
export function confirmClick(b,run){
  if(b.dataset.armed){run();return}
  b.dataset.armed='1';const old=b.innerHTML;b.textContent='Confirm delete';b.classList.add('armed');
  setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.innerHTML=old;b.classList.remove('armed')}},3500);
}

// ---------- Saving ----------
// One place handles every save button on the site. Pages listen for "listchange" to redraw.
export const listChanged=()=>document.dispatchEvent(new CustomEvent('listchange'));
export function refreshSaveButtons(){
  $$('[data-save]').forEach(b=>{const on=isSaved(b.dataset.save),p=findPlace(b.dataset.save);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',`${on?'Remove':'Save'} ${p?.name||'place'}`);$('.save-text',b).textContent=saveText(on,b.dataset.long)});
  $$('[data-saved-count]').forEach(e=>{const ids=getSaved(),n=places().filter(p=>ids.includes(p.id)).length;e.textContent=n;e.hidden=!n});
}
// Remove with a way back: restores the list and the "visited" tick exactly as they were.
export function removeWithUndo(id,alsoUnvisit){
  const saved=getSaved(),visited=getVisited();
  if(alsoUnvisit)unsavePlace(id);else toggleSaved(id);
  listChanged();
  toast(`${findPlace(id)?.name||'Place'} is off My List`,{action:'Undo',onAction(){saveSaved(saved);saveVisited(visited);listChanged();toast('Back on My List')}});
}
export function initSaving(){
  document.addEventListener('listchange',refreshSaveButtons);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-save]');if(!b)return;
    const id=b.dataset.save;
    if(isSaved(id)){removeWithUndo(id,false);return}
    try{toggleSaved(id)}catch{toast('This browser is blocking storage, so the place could not be saved.');return}
    listChanged();b.classList.add('just-saved');toast(`Good choice! ${findPlace(id)?.name||'That place'} is on My List`,{action:'View My List',href:cleanHref('bucket-list.html')});
  });
  // Keep other open tabs in step.
  window.addEventListener('storage',e=>{if(e.key===null||/^tpp_(saved|visited|custom)$/.test(e.key))listChanged()});
}

// ---------- Surprise Me ----------
// Picks a place you have not been to yet, and never the one you are looking at.
export function surprise(current){
  const been=getVisited(),all=restaurantPlaces().filter(p=>p.id!==current),fresh=all.filter(p=>!been.includes(p.id)),from=fresh.length?fresh:all;
  location.href=link('place.html',{id:from[Math.floor(Math.random()*from.length)].id,surprise:'1'});
}

// ---------- Search suggestions ----------
// Adds matching places, areas and categories under a search field. Enter without choosing one runs a normal search.
let suggestId=0;
export function suggest(input){
  const box=document.createElement('ul'),id=`suggest-${++suggestId}`;let active=-1;
  box.className='suggestions';box.id=id;box.role='listbox';box.hidden=true;box.setAttribute('aria-label','Suggestions');
  input.closest('.search-bar').append(box);
  Object.entries({role:'combobox','aria-autocomplete':'list','aria-expanded':'false','aria-controls':id,autocomplete:'off'}).forEach(([k,v])=>input.setAttribute(k,v));
  const close=()=>{box.hidden=true;active=-1;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')};
  const row=(href,label,note)=>({href,label,note});
  function draw(){
    const q=input.value.trim();if(q.length<2){close();return}
    const list=restaurantPlaces(),{cities,areas}=areaOptions(list),has=s=>plain(s).includes(plain(q));
    const rows=[...[...cities,...areas].filter(has).slice(0,2).map(a=>row(link('restaurants.html',{area:a}),a,'Location')),
      ...CATEGORIES.filter(c=>has(c.label)||has(c.id)).slice(0,2).map(c=>row(link('restaurants.html',{category:c.id}),c.label,'Category')),
      ...filterPlaces(list,{q}).sort((a,b)=>has(b.name)-has(a.name)).slice(0,5).map(p=>row(placeUrl(p),p.name,p.area||'Gauteng'))];
    if(!rows.length){close();return}
    active=-1;input.removeAttribute('aria-activedescendant');
    box.innerHTML=rows.map((r,i)=>`<li role="option" id="${id}-${i}" aria-selected="false"><a href="${esc(r.href)}" tabindex="-1"><span>${esc(r.label)}</span><small>${esc(r.note)}</small></a></li>`).join('');
    box.hidden=false;input.setAttribute('aria-expanded','true');
  }
  input.addEventListener('input',draw);input.addEventListener('focus',draw);
  input.addEventListener('keydown',e=>{
    if(box.hidden)return;const items=$$('li',box);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=(active+(e.key==='ArrowDown'?1:active<0?0:-1)+items.length)%items.length;items.forEach((li,i)=>li.setAttribute('aria-selected',String(i===active)));input.setAttribute('aria-activedescendant',items[active].id)}
    else if(e.key==='Enter'&&active>=0){e.preventDefault();location.href=$('a',items[active]).href}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
  });
  input.addEventListener('blur',()=>setTimeout(()=>{if(!box.contains(document.activeElement))close()},150));
  box.addEventListener('mousedown',e=>e.preventDefault());
}
export {CATEGORIES,PRICE_LEVELS};
