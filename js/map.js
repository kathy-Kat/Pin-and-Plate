// Full map page: filters, results list and map stay in step. Filters live in the address bar, so a map view can be
// shared or bookmarked, and "View as listings" opens Explore with the same filters.
import {$,$$,esc,icon,link,places,filterPlaces,fillAreaSelect,fillPriceSelect,isDestination,CATEGORIES,media,price,categoryLine,saveButton,placeUrl,plural,emptyState,toast} from './ui.js';
import {getSaved} from './storage.js';
import {createMap,coordsOf,distance,distanceText} from './map-core.js';

const params=new URLSearchParams(location.search),app=$('.map-app'),list=$('#map-place-list'),chips=$('#map-categories');
const area=$('#map-area-filter'),priceSel=$('#map-price-filter'),search=$('#map-search'),inViewOnly=$('#map-in-view');
let view=params.get('view')==='saved'?'saved':'all',category=params.get('category')||'',me=null,shown=[],controller=null,selected=null;

fillAreaSelect(area,places(),params.get('area')||'');fillPriceSelect(priceSel,places(),params.get('price')||'');search.value=params.get('q')||'';

function filters(){return {q:search.value.trim(),area:area.value,category,price:priceSel.value}}
function results(){const ids=getSaved(),all=places();return filterPlaces(view==='saved'?all.filter(p=>ids.includes(p.id)):all,filters())}
function drawChips(){
  const opts=[['','All'],...CATEGORIES.map(c=>[c.id,c.label])];if(places().some(isDestination))opts.push(['destinations','My destinations']);
  chips.innerHTML=opts.map(([id,label])=>`<button type="button" class="chip" data-category="${esc(id)}" aria-pressed="${id===category}">${esc(label)}</button>`).join('');
}
function syncUrl(){
  const f=filters(),q=new URLSearchParams();Object.entries({...f,view:view==='saved'?'saved':'',place:selected||''}).forEach(([k,v])=>v&&q.set(k,v));
  history.replaceState(null,'',location.pathname+(q.size?'?'+q:''));
  $('#map-to-listings').href=view==='saved'?link('bucket-list.html'):link('restaurants.html',category==='destinations'?{...f,category:''}:f);
  $('#map-to-listings span').textContent=view==='saved'?'Open My List':'View as listings';
  const n=[f.area,f.price].filter(Boolean).length;$('#map-filter-toggle .count').textContent=n||'';
  $('#map-clear').hidden=!(f.q||f.area||f.category||f.price);
}
function drawList(){
  let rows=inViewOnly.checked&&controller?shown.filter(p=>controller.inView(p)):[...shown];
  if(me)rows=rows.map(p=>({p,c:coordsOf(p)})).sort((a,b)=>(a.c?distance(me,a.c):1e9)-(b.c?distance(me,b.c):1e9)).map(x=>x.p);
  $('#map-place-count').textContent=plural(rows.length,'place')+(view==='saved'?' on My List':'')+(inViewOnly.checked?' in this map area':'');
  $$('[data-list-count]').forEach(e=>e.textContent=rows.length);
  if(!rows.length){
    list.innerHTML=view==='saved'&&!getSaved().length
      ?emptyState('Nothing saved yet','Save places from the map or from Explore and they will be pinned here.',`<button type="button" class="button button-primary" data-show-all>Show All Places</button>`)
      :emptyState('No places here',inViewOnly.checked?'Move or zoom out on the map, or change your filters.':'Try another category, location or search.',`<button type="button" class="button button-secondary" data-clear>Clear Filters</button>`);
    return;
  }
  list.innerHTML=rows.map(p=>{const c=coordsOf(p);return `<article class="map-row ${p.id===selected?'is-selected':''}" data-row="${esc(p.id)}">
    <button type="button" class="map-row-main" data-focus-place="${esc(p.id)}" aria-label="Show ${esc(p.name)} on the map">${media(p,'map-row-media')}<span class="map-row-text"><strong>${esc(p.name)}</strong><span>${esc(p.area||'Gauteng')} ${price(p)}</span><span class="map-row-note">${me&&c?distanceText(distance(me,c)):esc(categoryLine(p))}${p.approx?' (approximate pin)':''}</span></span></button>
    <div class="map-row-actions"><a href="${esc(placeUrl(p))}" aria-label="View details for ${esc(p.name)}">Details</a>${saveButton(p,{compact:true})}</div></article>`}).join('');
}
function render({fit=true}={}){shown=results();controller?.setPlaces(shown,{fit});drawList();syncUrl()}
function setPane(pane){app.dataset.pane=pane;$$('[data-pane-button]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.paneButton===pane)))}
function setView(v){view=v;$$('[data-map-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapView===v)))}
function clear(){search.value='';area.value='';priceSel.value='';category='';drawChips();render()}

chips.onclick=e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;$$('[data-category]',chips).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));b.scrollIntoView({block:'nearest',inline:'center'});render()};
$$('[data-map-view]').forEach(b=>b.onclick=()=>{setView(b.dataset.mapView);render()});
$$('[data-pane-button]').forEach(b=>b.onclick=()=>setPane(b.dataset.paneButton));
$('#map-filter-toggle').onclick=e=>{const open=$('#map-filters').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open))};
$('#map-search-form').onsubmit=e=>{e.preventDefault();if(shown.length===1)focusPlace(shown[0].id);search.blur()};
let typing;search.addEventListener('input',()=>{clearTimeout(typing);typing=setTimeout(render,180)});
[area,priceSel].forEach(s=>s.addEventListener('change',()=>render()));
inViewOnly.addEventListener('change',drawList);
$('#map-clear').onclick=clear;

function focusPlace(id){
  setPane('map');
  if(controller?.hasMarker(id)){controller.select(id,{zoom:14});return}
  toast('This place has no map position yet. Its details page has the address.');
}
list.addEventListener('click',e=>{
  if(e.target.closest('[data-clear]')){inViewOnly.checked=false;clear();return}
  if(e.target.closest('[data-show-all]')){setView('all');render();return}
  const b=e.target.closest('[data-focus-place]');if(b)focusPlace(b.dataset.focusPlace);
});
['mouseover','mouseout'].forEach(t=>list.addEventListener(t,e=>{const r=e.target.closest('[data-row]');if(r)controller?.highlight(r.dataset.row,t==='mouseover')}));
document.addEventListener('listchange',()=>{if(view==='saved')render({fit:false})});

// Location is only requested when this button is pressed, is used in this page only, and is never stored.
$('#map-near-me').onclick=e=>{
  const b=e.currentTarget;if(!navigator.geolocation||!controller){toast('Your location is not available in this browser.');return}
  b.disabled=true;
  navigator.geolocation.getCurrentPosition(({coords})=>{
    b.disabled=false;me={lat:coords.latitude,lng:coords.longitude};const {map,L}=controller;
    controller.meMarker?.remove();controller.meMarker=L.circleMarker([me.lat,me.lng],{radius:8,color:'#fff',weight:3,fillColor:'#12333D',fillOpacity:1}).bindTooltip('You are here').addTo(map);
    const near=shown.map(coordsOf).filter(Boolean).sort((a,b)=>distance(me,a)-distance(me,b)).slice(0,4);
    map.fitBounds(L.latLngBounds([[me.lat,me.lng],...near.map(c=>[c.lat,c.lng])]),{padding:[60,60],maxZoom:14});
    drawList();toast('Sorted by distance from you');
  },()=>{b.disabled=false;toast('We could not get your location. Check the location permission for this site.')},{timeout:10000,maximumAge:60000});
};

setView(view);setPane('map');drawChips();shown=results();drawList();syncUrl();
const wanted=params.get('place');
createMap($('#places-map'),{card:$('#map-card'),
  onMove(){if(inViewOnly.checked)drawList()},
  onSelect(id){selected=id;$$('[data-row]',list).forEach(r=>r.classList.toggle('is-selected',r.dataset.row===id));if(id){const r=$(`[data-row="${CSS.escape(id)}"]`,list);if(r&&matchMedia('(min-width:900px)').matches)list.scrollTo({top:r.offsetTop-list.offsetTop-8,behavior:'smooth'})}syncUrl()}
}).then(c=>{controller=c;if(!c)return;render();if(wanted)focusPlace(wanted)});
