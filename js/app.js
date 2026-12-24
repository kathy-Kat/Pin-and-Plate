// Page set-up: header, footer, backup, and the code for each page. The map page is in map.js.
import {$,$$,esc,icon,mark,link,cleanHref,cleanLinks,placeUrl,mapsUrl,isWebLink,places,restaurantPlaces,findPlace,isMine,isDestination,isGem,filterPlaces,inArea,areaOptions,fillAreaSelect,fillPriceSelect,categoryLabel,categoryLine,isStock,media,price,card,saveButton,emptyState,plural,toast,confirmClick,initSaving,refreshSaveButtons,removeWithUndo,listChanged,suggest,surprise,CATEGORIES,PRICE_LEVELS} from './ui.js';
import {getCustom,getSaved,getVisited,getTasks,getJournal,saveCustom,saveSaved,saveTasks,saveJournal,toggleVisited,deletePlace,isSaved,getPlaceNotes,setPlaceNote,getVisitDetails,saveVisitDetails} from './storage.js';

const page=document.body.dataset.page;
const niceDate=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?new Date(m[1],m[2]-1,m[3]).toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'}):d||''};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const savedPlaces=()=>{const ids=getSaved();return places().filter(p=>ids.includes(p.id)).sort((a,b)=>ids.indexOf(b.id)-ids.indexOf(a.id))};// newest first
const mapWhenVisible=(el,run)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();run()}},{rootMargin:'300px'});o.observe(el)};

// ---------- Backup ----------
function exportBackup(){
  const backup={app:'Pin & Plate',version:1,createdAt:new Date().toISOString(),data:{custom:getCustom(),saved:getSaved(),visited:getVisited(),tasks:getTasks(),journal:getJournal(),placeNotes:getPlaceNotes(),visitDetails:getVisitDetails()}};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=`pin-and-plate-backup-${today()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your backup has been downloaded');
}
// Backups made on the original site restore here too.
function importBackup(e){
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  const reader=new FileReader();reader.onload=()=>{try{
    let backup;try{backup=JSON.parse(reader.result)}catch{throw new Error('This file is not a Pin & Plate backup.')}
    const d=backup?.data,obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
    if(backup?.app!=='Pin & Plate'||backup?.version!==1||!d||![d.custom,d.saved,d.visited,d.tasks,d.journal].every(Array.isArray)||!obj(d.placeNotes)||!obj(d.visitDetails))throw new Error('This file is not a Pin & Plate backup.');
    if(!confirm('Restore this backup? It will replace the Pin & Plate data currently saved in this browser. Download your current backup first if you want to keep it.'))return;
    [['tpp_custom',d.custom],['tpp_saved',d.saved],['tpp_visited',d.visited],['tpp_tasks',d.tasks],['tpp_journal',d.journal],['tpp_place_notes',d.placeNotes],['tpp_visit_details',d.visitDetails]].forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)));
    toast('Backup restored');setTimeout(()=>location.reload(),700);
  }catch(err){toast(err.message||'Could not read this backup.')}};
  reader.onerror=()=>toast('Could not read that file.');reader.readAsText(file);
}

// ---------- Header and footer ----------
const searchForm=(id,label,placeholder)=>`<form class="search-bar" id="${id}" action="restaurants.html" role="search">${icon('search')}<input type="search" name="q" aria-label="${label}" placeholder="${placeholder}"><button type="submit" class="button button-primary">Search</button></form>`;
function bindSearch(form){const input=$('input',form);suggest(input);form.addEventListener('submit',e=>{e.preventDefault();location.href=link('restaurants.html',{q:input.value.trim()})})}
function shell(){
  const nav=[['home','index.html','Home'],['restaurants','restaurants.html','Explore'],['categories','categories.html','Categories'],['hidden-gems','hidden-gems.html','Hidden Gems'],['bucket-list','bucket-list.html','My List'],['map','map.html','Map']];
  const current={visited:'bucket-list',journal:'bucket-list',place:'restaurants'}[page]||page;
  $('#site-header').innerHTML=`<header class="site-header"><div class="wrap header-row">
    <a class="brand" href="index.html" aria-label="Pin &amp; Plate home">${mark()}<span>Pin &amp; Plate</span></a>
    <nav class="main-nav" id="main-nav" aria-label="Main navigation">${nav.map(([id,href,label])=>`<a href="${href}" ${id===current?`class="active" aria-current="${id===page?'page':'true'}"`:''}>${label}${id==='bucket-list'?'<span class="count" data-saved-count hidden></span>':''}</a>`).join('')}</nav>
    <button class="icon-button" id="search-toggle" type="button" aria-label="Search places" aria-controls="header-search-panel" aria-expanded="false">${icon('search')}</button>
    <button class="icon-button menu-toggle" id="menu-toggle" type="button" aria-label="Open navigation" aria-controls="main-nav" aria-expanded="false">${icon('menu')}</button></div>
    <div class="header-search" id="header-search-panel" hidden><div class="wrap">${searchForm('header-search','Search places','Search by name, cuisine or location')}</div></div></header>`;
  $('#site-footer').innerHTML=`<footer class="site-footer"><div class="wrap footer-grid">
    <div class="footer-about"><a class="brand" href="index.html">${mark()}<span>Pin &amp; Plate</span></a><p>A guide to restaurants, cafés and destinations across Gauteng.</p><p class="tagline">Pin it. Plate it. Love it.</p></div>
    <nav aria-label="Footer"><h2>Discover</h2>${nav.map(([,href,label])=>`<a href="${href}">${label}</a>`).join('')}</nav>
    <nav aria-label="Categories"><h2>Categories</h2>${CATEGORIES.map(c=>`<a href="${esc(c.id==='Hidden Gems'?'hidden-gems.html':link('restaurants.html',{category:c.id}))}">${esc(c.label)}</a>`).join('')}</nav>
    <div><h2>Your data</h2><p>Your list, notes and journal are stored in this browser only.</p><button type="button" class="text-button" id="export-data">Download my backup</button><button type="button" class="text-button" id="import-data-button">Restore a backup</button><input id="import-data" type="file" accept="application/json,.json" hidden></div>
    </div><div class="wrap footer-base"><p class="footer-note">Photos marked "Stock photo", and the photos on the homepage banner and category cards, are for illustration only and may not show the actual venue, food or view. Please confirm hours, prices and bookings with each venue.</p><p>&copy;&#xFE0E; ${new Date().getFullYear()} Pin &amp; Plate. All rights reserved.</p><p>Website designed by <a href="https://cathymaps.co.za/" target="_blank" rel="noopener">CathyMaps</a></p></div></footer>`;

  const menu=$('#menu-toggle'),navEl=$('#main-nav'),finder=$('#search-toggle'),panel=$('#header-search-panel');
  const setMenu=open=>{navEl.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu.innerHTML=icon(open?'close':'menu')};
  const setSearch=open=>{panel.hidden=!open;finder.setAttribute('aria-expanded',String(open));if(open)$('input',panel).focus()};
  menu.onclick=()=>{setSearch(false);setMenu(!navEl.classList.contains('open'))};
  // Pages with their own main search use that one instead of opening a second.
  const own=$('#home-search input,#restaurant-search,#map-search');
  finder.onclick=()=>{setMenu(false);if(own&&own.offsetParent){own.scrollIntoView({block:'center'});own.focus({preventScroll:true})}else setSearch(panel.hidden)};
  navEl.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(navEl.classList.contains('open')){setMenu(false);menu.focus()}if(!panel.hidden){setSearch(false);finder.focus()}});
  bindSearch($('#header-search'));
  $('#export-data').onclick=exportBackup;$('#import-data-button').onclick=()=>$('#import-data').click();$('#import-data').onchange=importBackup;
}

// ---------- Home ----------
const platePhoto=c=>{const photo=findPlace(c.plate)?.photo;return photo?`<img class="category-plate" src="${esc(photo)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:''};
const categoryCard=c=>{const n=filterPlaces(restaurantPlaces(),{category:c.id}).length;return `<a class="category-card tone-${c.tone}" href="${esc(c.id==='Hidden Gems'?cleanHref('hidden-gems.html'):link('restaurants.html',{category:c.id}))}">${platePhoto(c)}<h3>${esc(c.label)}</h3><p>${esc(c.description)}</p><span class="category-more"><span>See </span>${plural(n,'place')}</span></a>`};
function home(){
  $('#home-search').innerHTML=searchForm('home-search-form','Search places','Restaurant, cuisine or location');bindSearch($('#home-search-form'));
  const list=restaurantPlaces(),{cities,areas}=areaOptions(list),count=a=>list.filter(p=>inArea(p,a)).length;
  const popular=[...cities,...areas.sort((a,b)=>count(b)-count(a)||a.localeCompare(b))].slice(0,8);
  $('#home-areas').innerHTML=popular.map(a=>`<a href="${esc(link('restaurants.html',{area:a}))}">${esc(a)}<span>${count(a)}</span></a>`).join('');
  $('#home-categories').innerHTML=CATEGORIES.filter(c=>c.featured).map(categoryCard).join('');
  $('#featured-restaurants').innerHTML=list.slice(0,6).map(p=>card(p)).join('');
  $('#home-gems').innerHTML=list.filter(isGem).slice(0,3).map(p=>card(p)).join('');
  $('#home-map-areas').innerHTML=popular.slice(0,6).map(a=>`<a href="${esc(link('map.html',{area:a}))}"><span>${esc(a)}</span><span>${plural(count(a),'place')}</span></a>`).join('');
  mapWhenVisible($('#home-map'),async()=>{const {createMap}=await import('./map-core.js');(await createMap($('#home-map'),{card:$('#home-map-card'),preview:true}))?.setPlaces(list)});
  function draw(){
    const saved=savedPlaces(),visited=getVisited(),n=saved.length;
    $('#home-saved-count').textContent=n?`${plural(n,'saved place')}, ${saved.filter(p=>!visited.includes(p.id)).length} still to visit`:'';
    $('#home-saved-all').hidden=!n;
    $('#home-saved').innerHTML=n?`<div class="saved-previews">${saved.slice(0,4).map(p=>`<a class="saved-preview" href="${esc(placeUrl(p))}">${media(p)}<span><strong>${esc(p.name)}</strong><small>${esc(p.area||'Gauteng')}${visited.includes(p.id)?', visited':''}</small></span></a>`).join('')}</div>`
      :emptyState('Nothing on your plate yet','Your saved places will appear here. Start exploring and build your own collection.',`<a class="button button-primary" href="${cleanHref('restaurants.html')}">Explore Places</a>`);
  }
  draw();document.addEventListener('listchange',draw);
}

// ---------- Explore ----------
const PAGE_SIZE=12;
function restaurants(){
  const g=$('#restaurant-grid'),params=new URLSearchParams(location.search),q=$('#restaurant-search'),area=$('#area-filter'),priceSel=$('#price-filter'),sort=$('#sort-filter'),chips=$('#category-filter');
  let category=params.get('category')||'',limit=PAGE_SIZE;
  if(!CATEGORIES.some(c=>c.id===category))category='';
  q.value=params.get('q')||'';if([...sort.options].some(o=>o.value===params.get('sort')))sort.value=params.get('sort');
  const fill=(a,p)=>{fillAreaSelect(area,restaurantPlaces(),a);fillPriceSelect(priceSel,restaurantPlaces(),p);const n=restaurantPlaces().filter(p=>p.priceLevel).length;$('#price-hint').textContent=`Price guides are listed for ${n} of ${restaurantPlaces().length} places so far, so this filter hides the rest.`};
  fill(params.get('area')||'',params.get('price')||'');
  chips.innerHTML=[['','All places'],...CATEGORIES.map(c=>[c.id,c.label])].map(([id,label])=>`<button type="button" class="chip" data-category="${esc(id)}">${esc(label)}</button>`).join('');
  function draw(){
    const f={q:q.value.trim(),area:area.value,category,price:priceSel.value},a=filterPlaces(restaurantPlaces(),f),by=sort.value;
    if(by==='az')a.sort((x,y)=>x.name.localeCompare(y.name));else if(by==='area')a.sort((x,y)=>(x.area||'').localeCompare(y.area||'')||x.name.localeCompare(y.name));else if(by==='hidden')a.sort((x,y)=>isGem(y)-isGem(x));
    $$('[data-category]',chips).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
    $('#restaurant-results-title').textContent=(category?categoryLabel(category):'All places')+(f.area?` in ${f.area}`:'');
    $('#restaurant-count').textContent=plural(a.length,'place');$('#price-hint').hidden=!f.price;
    $('#clear-filters').hidden=!(f.q||f.area||f.category||f.price);
    $('#filter-toggle .count').textContent=[f.area,f.price,by!=='featured'].filter(Boolean).length||'';
    $('#results-on-map').href=link('map.html',f);
    g.innerHTML=a.length?a.slice(0,limit).map(p=>card(p)).join(''):emptyState('Not on the menu yet','Try a different craving, or clear your filters to see everything.','<button type="button" class="button button-primary" data-clear>Clear Filters</button><button type="button" class="button button-secondary" data-add>Add a Place</button>');
    $('#show-more').hidden=a.length<=limit;$('#show-more').textContent=`Show ${Math.min(PAGE_SIZE,a.length-limit)} More`;
    const u=new URLSearchParams(Object.entries({...f,sort:by==='featured'?'':by}).filter(([,v])=>v));history.replaceState(null,'',location.pathname+(u.size?'?'+u:''));
  }
  const reset=()=>{limit=PAGE_SIZE;draw()},clear=()=>{q.value='';area.value='';priceSel.value='';category='';reset()};
  let typing;q.addEventListener('input',()=>{clearTimeout(typing);typing=setTimeout(reset,150)});
  $('#explore-search').onsubmit=e=>{e.preventDefault();clearTimeout(typing);reset();q.blur()};
  [area,priceSel,sort].forEach(s=>s.addEventListener('change',reset));
  chips.onclick=e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;b.scrollIntoView({block:'nearest',inline:'center'});reset()};
  $('#clear-filters').onclick=clear;
  $('#filter-toggle').onclick=e=>{const open=$('#explore-filters').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open))};
  $('#show-more').onclick=()=>{const from=limit;limit+=PAGE_SIZE;draw();$('.card-title a',g.children[from])?.focus({preventScroll:true})};
  draw();
  // Add a place
  const modal=$('#add-modal'),open=()=>modal.showModal();
  $('#open-add-form').onclick=open;$('#close-add-form').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  g.addEventListener('click',e=>{if(e.target.closest('[data-clear]'))clear();if(e.target.closest('[data-add]'))open()});
  $('#add-restaurant-form').onsubmit=e=>{
    e.preventDefault();const d=new FormData(e.target),v=k=>(d.get(k)||'').trim(),cat=v('category');
    const item={id:'custom-'+Date.now(),name:v('name'),address:v('address'),area:v('area')||'Gauteng',category:[cat],cuisine:v('cuisine')||'Your discovery',priceLevel:v('priceLevel'),photo:v('photo'),description:v('description')||'Added by you.',hidden:cat==='Hidden Gems'};
    saveCustom([...getCustom(),item]);saveSaved([...new Set([...getSaved(),item.id])]);e.target.reset();modal.close();fill();listChanged();draw();
    toast(`${item.name} added and saved to My List`,{action:'View it',href:placeUrl(item)});
  };
}

// ---------- Categories ----------
function categories(){
  const list=restaurantPlaces();
  $('#category-index').innerHTML=CATEGORIES.map(categoryCard).join('');
  $('#category-sections').innerHTML=CATEGORIES.map(c=>{const a=filterPlaces(list,{category:c.id});if(!a.length)return '';
    return `<section class="section" aria-labelledby="cat-${esc(c.id.replace(/\W+/g,'-'))}"><div class="section-heading"><div><h2 id="cat-${esc(c.id.replace(/\W+/g,'-'))}">${esc(c.label)}</h2><p>${esc(c.description)}</p></div><div class="button-row"><a class="button button-secondary" href="${esc(link('restaurants.html',{category:c.id}))}">Explore Category</a><a class="button button-quiet" href="${esc(link('map.html',{category:c.id}))}">View on Map</a></div></div><div class="card-grid">${a.slice(0,3).map(p=>card(p)).join('')}</div></section>`}).join('');
}

// ---------- Hidden Gems ----------
function hiddenGems(){
  const area=$('#gems-area'),gems=()=>restaurantPlaces().filter(isGem);
  fillAreaSelect(area,gems(),new URLSearchParams(location.search).get('area')||'');
  function draw(){
    const a=filterPlaces(gems(),{area:area.value}),[lead,...rest]=a;
    $('#gems-count').textContent=`${plural(a.length,'place')} in this collection`;
    $('#gems-map').href=link('map.html',{category:'Hidden Gems',area:area.value});
    $('#gems-lead').innerHTML=lead?`<article class="gem-lead"><a class="gem-lead-media" href="${esc(placeUrl(lead))}" tabindex="-1" aria-hidden="true">${media(lead,'',true)}</a><div><p class="card-category"><span>${esc(lead.area)}</span>${price(lead)}</p><h2><a href="${esc(placeUrl(lead))}">${esc(lead.name)}</a></h2><p class="gem-lead-text">${esc(lead.description)}</p><p class="card-meta">${esc(lead.cuisine||'')}</p><div class="button-row">${saveButton(lead,{primary:true})}<a class="button button-secondary" href="${esc(placeUrl(lead))}">View Details</a><a class="button button-secondary" href="${esc(link('map.html',{place:lead.id}))}">View on Map</a></div></div></article>`:'';
    $('#gems-grid').innerHTML=rest.map(p=>card(p,{level:2})).join('');
  }
  area.addEventListener('change',draw);draw();
}

// ---------- Place details ----------
async function place(){
  const id=new URLSearchParams(location.search).get('id'),p=findPlace(id),root=$('#place');
  if(!p){root.innerHTML=emptyState('We could not find that place','It may have been removed, or it was added in a different browser.',`<a class="button button-primary" href="${cleanHref('restaurants.html')}">Explore Places</a>`);return}
  document.title=`${p.name} | Pin & Plate`;$('meta[name="description"]').content=`${p.name}, ${p.area||'Gauteng'}. ${p.description||''}`;
  const cats=(p.category||[]).filter(Boolean);
  const {createMap,coordsOf,distance,distanceText,geocode}=await import('./map-core.js');
  root.innerHTML=`<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${cleanHref('restaurants.html')}">Explore</a>${p.area&&!isDestination(p)?`<a href="${esc(link('restaurants.html',{area:p.area}))}">${esc(p.area)}</a>`:''}<span aria-current="page">${esc(p.name)}</span></nav>
    ${new URLSearchParams(location.search).has('surprise')?`<div class="surprise-bar"><p><strong>How about this one?</strong> We picked it for you.</p><button type="button" class="button button-secondary" data-surprise>Pick Another</button></div>`:''}<div class="place-layout"><div>
      <figure class="place-photo">${media(p,'',true)}${isStock(p)?'<figcaption>Stock photo, for illustration only. It may not show the actual venue, food or view.</figcaption>':''}</figure>
      <p class="card-category"><span>${esc(categoryLine(p))}</span>${price(p)}</p><h1>${esc(p.name)}</h1>
      <p class="place-meta">${esc(p.area||'Gauteng')}${p.cuisine?`, ${esc(p.cuisine)}`:''}</p><p class="place-description">${esc(p.description||'')}</p>
      <div class="button-row">${saveButton(p,{primary:true})}<a class="button button-secondary" href="${esc(link('map.html',{place:p.id}))}">View on Map</a><a class="button button-secondary" href="${esc(mapsUrl(p))}" target="_blank" rel="noopener">Get Directions</a></div>
      <div id="place-planning"></div>
    </div><aside class="place-side">
      <div class="map-frame place-map"><div id="place-map" class="map-canvas" aria-label="Map showing ${esc(p.name)}"></div></div>
      ${p.approx?'<p class="notice">This pin is approximate. Confirm the exact address before travelling.</p>':''}
      <dl class="facts"><div><dt>Address</dt><dd>${isWebLink(p.address)?`<a href="${esc(p.address)}" target="_blank" rel="noopener">Open in Google Maps</a>`:esc(p.address||'Not added yet')}</dd></div>
        ${p.cuisine?`<div><dt>Cuisine</dt><dd>${esc(p.cuisine)}</dd></div>`:''}
        ${isDestination(p)?'':`<div><dt>Price guide</dt><dd>${p.priceLevel?`${esc(p.priceLevel)} (${esc(PRICE_LEVELS[p.priceLevel]||'')})`:'Not listed yet'}</dd></div>`}
        ${cats.length?`<div><dt>Categories</dt><dd>${cats.map(c=>`<a href="${esc(link('restaurants.html',{category:c}))}">${esc(categoryLabel(c))}</a>`).join(', ')}</dd></div>`:''}</dl>
      <p class="small muted">Details can change. Please check hours and bookings with the venue.</p>
      ${isMine(p)?`<p class="small muted">You added this place.</p><button type="button" class="button button-quiet button-danger" id="delete-place">Delete This Place</button>`:''}
    </aside></div><section class="section" id="nearby" hidden><div class="section-heading"><div><h2>Close by</h2><p>Other places near ${esc(p.name)}.</p></div></div><div class="card-grid" id="nearby-grid"></div></section>`;
  if($('#delete-place'))$('#delete-place').onclick=e=>confirmClick(e.currentTarget,()=>{deletePlace(p.id);location.href=cleanHref(isDestination(p)?'bucket-list.html':'restaurants.html')});
  // Notes and "visited" appear once the place is on the list.
  const plan=$('#place-planning');
  function drawPlan(){
    const saved=isSaved(p.id),done=getVisited().includes(p.id);
    plan.innerHTML=saved?`<section class="planning" aria-label="My List"><h2>On My List</h2><label class="field-label">My note<textarea class="field" id="place-note" rows="3" placeholder="Why do you want to visit? What should you try?">${esc(getPlaceNotes()[p.id]||'')}</textarea></label><div class="button-row"><button type="button" class="button button-secondary" id="save-note">Save Note</button><label class="check"><input type="checkbox" id="place-visited" ${done?'checked':''}>I have been here</label><a class="text-link" href="${cleanHref(done?'visited.html':'bucket-list.html')}">${done?'Add your review':'Open My List'}</a></div></section>`:'';
    if(!saved)return;
    $('#place-note').onchange=e=>setPlaceNote(p.id,e.target.value.trim());
    $('#save-note').onclick=()=>{setPlaceNote(p.id,$('#place-note').value.trim());toast('Your note has been saved')};
    $('#place-visited').onchange=()=>{toggleVisited(p.id);drawPlan();toast(getVisited().includes(p.id)?'Marked as visited':'Moved back to places to visit')};
  }
  drawPlan();document.addEventListener('listchange',drawPlan);
  const nearby=c=>{if(!c)return;const a=restaurantPlaces().filter(x=>x.id!==p.id&&coordsOf(x)).map(x=>({x,d:distance(c,coordsOf(x))})).filter(o=>o.d<25).sort((m,n)=>m.d-n.d).slice(0,3);if(!a.length)return;$('#nearby-grid').innerHTML=a.map(o=>`<div class="nearby"><p class="small muted">${distanceText(o.d)}</p>${card(o.x)}</div>`).join('');$('#nearby').hidden=false};
  nearby(coordsOf(p));
  const m=await createMap($('#place-map'),{preview:true});if(!m)return;
  const c=coordsOf(p)||await geocode(p);
  if(c){m.setPlaces([p]);m.select(p.id);nearby(c)}else{const f=$('.place-map');f.innerHTML='<p class="map-error">No map position for this place yet. Use Get Directions to find it in Google Maps.</p>'}
}

// ---------- My List ----------
function subnav(){
  const el=$('#list-tabs');if(!el)return;
  const draw=()=>{const ids=getVisited(),n={'bucket-list':savedPlaces().length,visited:places().filter(p=>ids.includes(p.id)).length,journal:getJournal().length};
    el.innerHTML=[['bucket-list','bucket-list.html','Saved'],['visited','visited.html','Visited'],['journal','journal.html','Journal']].map(([id,h,l])=>`<a href="${cleanHref(h)}" ${id===page?'class="active" aria-current="page"':''}>${l}<span class="count">${n[id]||''}</span></a>`).join('')};
  draw();document.addEventListener('listchange',draw);
}
function bucket(){
  const g=$('#bucket-list-items'),sort=$('#bucket-sort');let filter='all';
  function draw(){
    const items=savedPlaces(),done=getVisited(),notes=getPlaceNotes(),n=items.filter(p=>done.includes(p.id)).length,pct=items.length?Math.round(n/items.length*100):0;
    const shown=items.filter(p=>filter==='done'?done.includes(p.id):filter==='todo'?!done.includes(p.id):true);
    if(sort.value==='az')shown.sort((a,b)=>a.name.localeCompare(b.name));else if(sort.value==='area')shown.sort((a,b)=>(a.area||'').localeCompare(b.area||'')||a.name.localeCompare(b.name));
    $('#bucket-total').textContent=items.length;$('#bucket-todo').textContent=items.length-n;$('#bucket-done').textContent=n;$('#bucket-progress').style.width=pct+'%';$('#bucket-progress').parentElement.setAttribute('aria-valuenow',pct);
    $('#bucket-tools').hidden=$('#bucket-summary').hidden=!items.length;
    $$('[data-status]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.status===filter)));
    if(!items.length){
      const ids=getSaved(),ideas=restaurantPlaces().filter(p=>!ids.includes(p.id)).slice(0,3);
      g.innerHTML=emptyState('Nothing on your plate yet','Your saved places will appear here. Start exploring and build your own collection.',`<a class="button button-primary" href="${cleanHref('restaurants.html')}">Explore Places</a><a class="button button-secondary" href="${cleanHref('map.html')}">Explore the Map</a>`)+`<h2 class="ideas-title">A few places to start with</h2><div class="card-grid">${ideas.map(p=>card(p)).join('')}</div>`;return;
    }
    g.innerHTML=shown.length?shown.map(p=>{const v=done.includes(p.id);return `<article class="list-item" data-item="${esc(p.id)}"><a class="list-item-media" href="${esc(placeUrl(p))}" tabindex="-1" aria-hidden="true">${media(p)}</a>
      <div class="list-item-main"><p class="card-category"><span>${esc(categoryLine(p))}</span>${price(p)}</p><h2><a href="${esc(placeUrl(p))}">${esc(p.name)}</a></h2><p class="card-meta">${esc(p.area||'Gauteng')}${p.cuisine?`, ${esc(p.cuisine)}`:''}</p>
        <label class="check"><input type="checkbox" data-visited="${esc(p.id)}" ${v?'checked':''}>${v?'Visited':'Mark as visited'}</label>${v?`<a class="text-link" href="${cleanHref('visited.html')}">Add a review</a>`:''}</div>
      <div class="list-item-note"><label class="field-label">My note<textarea class="field" data-note="${esc(p.id)}" rows="3" placeholder="Why do you want to visit? What should you try?">${esc(notes[p.id]||'')}</textarea></label><button type="button" class="text-button" data-save-note="${esc(p.id)}">Save note</button></div>
      <div class="list-item-actions"><a class="button button-secondary" href="${esc(placeUrl(p))}">View Details</a><a class="button button-secondary" href="${esc(link('map.html',{place:p.id,view:'saved'}))}">View on Map</a><button type="button" class="button button-quiet button-danger" data-remove="${esc(p.id)}" aria-label="${isDestination(p)?'Delete':'Remove'} ${esc(p.name)}">${isDestination(p)?'Delete':'Remove'}</button></div></article>`}).join('')
      :emptyState(filter==='done'?'No visits yet':'Nothing left to visit',filter==='done'?'Tick Mark as visited on a place once you have been there.':'You have been to every place on your list. Time to find a few more.',`<a class="button button-primary" href="${cleanHref('restaurants.html')}">Explore Places</a>`);
  }
  const note=id=>setPlaceNote(id,g.querySelector(`[data-note="${CSS.escape(id)}"]`)?.value.trim()||'');
  $$('[data-status]').forEach(b=>b.onclick=()=>{filter=b.dataset.status;draw()});sort.onchange=draw;
  // Notes also save when you leave the field, so nothing is lost.
  g.addEventListener('change',e=>{if(e.target.dataset.note)note(e.target.dataset.note);if(e.target.dataset.visited){const id=e.target.dataset.visited;toggleVisited(id);listChanged();toast(getVisited().includes(id)?'Marked as visited':'Moved back to places to visit')}});
  g.addEventListener('click',e=>{
    const s=e.target.closest('[data-save-note]');if(s){note(s.dataset.saveNote);toast('Your note has been saved');return}
    const b=e.target.closest('[data-remove]');if(!b)return;const id=b.dataset.remove;
    if(id.startsWith('destination-'))confirmClick(b,()=>{deletePlace(id);listChanged();toast('Destination deleted')});else removeWithUndo(id,true);
  });
  $('#add-destination-form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target),area=d.get('area').trim()||'Gauteng',p={id:'destination-'+Date.now(),name:d.get('name').trim(),area,address:area+', South Africa',description:'Personal destination added by you.',category:null};if(!p.name)return;saveCustom([...getCustom(),p]);saveSaved([...getSaved(),p.id]);e.target.reset();filter='all';listChanged();toast(`${p.name} added to My List`)};
  document.addEventListener('listchange',draw);draw();outingIdeas();
}
// Outing ideas: edit the words between the quotes. Each line needs its own letter.
// "was" is the wording on the original site, so ticks made there still count.
const OUTINGS=[{id:'a',text:'Try a new rooftop restaurant',category:'Rooftop Dining'},{id:'b',text:'Find a brunch spot',was:'Find a cute brunch spot',category:'Café & Brunch'},{id:'c',text:'Discover a hidden gem',category:'Hidden Gems'},{id:'d',text:'Live in the moment'}];
function outingIdeas(){
  const old=getTasks();let tasks=OUTINGS.map(t=>({id:t.id,text:t.text,done:old.some(s=>s.done&&(s.text===t.text||s.text===t.was))}));
  const el=$('#outing-ideas');
  function draw(){saveTasks(tasks);$('#outing-progress').textContent=`${tasks.filter(t=>t.done).length} of ${tasks.length} done`;el.innerHTML=tasks.map((t,i)=>`<li><label class="check"><input type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><span>${esc(t.text)}</span></label>${OUTINGS[i].category?`<a class="text-link" href="${esc(link('restaurants.html',{category:OUTINGS[i].category}))}" aria-label="Browse ${esc(categoryLabel(OUTINGS[i].category))}">Browse</a>`:''}</li>`).join('')}
  el.onchange=e=>{const id=e.target.dataset.task;tasks=tasks.map(t=>t.id===id?{...t,done:e.target.checked}:t);draw();$(`[data-task="${id}"]`,el)?.focus()};draw();
}

// ---------- Visited ----------
function visited(){
  const g=$('#visited-grid');
  function draw(){
    const ids=getVisited(),a=places().filter(p=>ids.includes(p.id)),details=getVisitDetails();
    $('#visited-count').textContent=a.length;$('#visited-restaurants').textContent=a.filter(p=>!isDestination(p)).length;$('#visited-summary').hidden=!a.length;
    g.innerHTML=a.length?a.map(p=>{const d=details[p.id]||{},id=esc(p.id);return `<article class="visit-card"><a class="visit-media" href="${esc(placeUrl(p))}" tabindex="-1" aria-hidden="true">${media(p)}</a><div class="visit-body"><h2><a href="${esc(placeUrl(p))}">${esc(p.name)}</a></h2><p class="card-meta">${esc(p.area||'Gauteng')}${p.cuisine?`, ${esc(p.cuisine)}`:''}</p>
      <div class="field-pair"><label class="field-label">Date visited<input class="field" type="date" max="${today()}" data-visit-date="${id}" value="${esc(d.date||'')}"></label><label class="field-label">My rating<select class="field" data-visit-rating="${id}"><option value="">Not rated</option>${[5,4,3,2,1].map(n=>`<option value="${n}" ${String(d.rating||'')===String(n)?'selected':''}>${n} out of 5</option>`).join('')}</select></label></div>
      <label class="field-label">My review<textarea class="field" rows="3" data-visit-review="${id}" placeholder="What did you think? Would you go again?">${esc(d.review||'')}</textarea></label>
      <div class="button-row"><button type="button" class="button button-primary" data-save-visit="${id}">Save Review</button><button type="button" class="button button-quiet" data-unvisit="${id}">Move Back to My List</button></div></div></article>`}).join('')
      :emptyState('No visits recorded yet','When you have been to a place on your list, mark it as visited and it will appear here for your rating and review.',`<a class="button button-primary" href="${cleanHref('bucket-list.html')}">Open My List</a>`);
  }
  g.onclick=e=>{
    const b=e.target.closest('[data-save-visit]');
    if(b){const id=b.dataset.saveVisit,v=k=>g.querySelector(`[data-visit-${k}="${CSS.escape(id)}"]`)?.value.trim()||'',d=getVisitDetails();d[id]={date:v('date'),rating:v('rating'),review:v('review')};saveVisitDetails(d);toast('Your review has been saved');return}
    const u=e.target.closest('[data-unvisit]');
    if(u){const id=u.dataset.unvisit;toggleVisited(id);if(!isSaved(id))saveSaved([...getSaved(),id]);listChanged();toast('Moved back to My List')}
  };
  draw();document.addEventListener('listchange',draw);
}

// ---------- Journal ----------
function journal(){
  const f=$('#journal-form'),g=$('#journal-entries'),photoInput=f.elements.photoFile,preview=$('#journal-photo-preview'),submit=f.querySelector('[type="submit"]'),cancel=$('#journal-cancel-edit');let editing=null,photoData='';
  const showPreview=src=>{preview.hidden=!src;if(src)preview.src=src;else preview.removeAttribute('src')};
  function resetEditor(){editing=null;photoData='';f.reset();showPreview('');submit.textContent='Save Entry';cancel.hidden=true}
  function draw(){const a=getJournal();g.innerHTML=a.length?a.map((x,i)=>`<article class="journal-entry">${x.photo?`<div class="media"><img src="${esc(x.photo)}" alt="Photo from ${esc(x.place)}" loading="lazy" onerror="this.parentElement.remove()"></div>`:''}<div class="journal-copy">${x.date?`<p class="card-category">${esc(niceDate(x.date))}</p>`:''}<h3>${esc(x.place)}</h3>${x.note?`<p class="journal-note">${esc(x.note)}</p>`:''}<div class="button-row"><button type="button" class="text-button" data-edit-entry="${i}">Edit</button><button type="button" class="text-button button-danger" data-entry="${i}">Delete</button></div></div></article>`).join(''):emptyState('No entries yet','Write your first entry using the form. It stays in this browser.')}
  photoInput.addEventListener('change',()=>{
    const file=photoInput.files?.[0];if(!file)return;
    if(!file.type.startsWith('image/')){toast('Please choose an image file');photoInput.value='';return}
    if(file.size>12*1024*1024){toast('Choose an image smaller than 12 MB');photoInput.value='';return}
    const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onerror=()=>{toast('That image could not be read');photoInput.value=''};img.onload=()=>{const scale=Math.min(1,1200/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);photoData=canvas.toDataURL('image/jpeg',.78);showPreview(photoData)};img.src=reader.result};reader.readAsDataURL(file);
  });
  g.onclick=e=>{
    const edit=e.target.closest('[data-edit-entry]');
    if(edit){const i=Number(edit.dataset.editEntry),x=getJournal()[i];if(!x)return;resetEditor();editing=i;f.elements.place.value=x.place||'';f.elements.date.value=x.date||'';f.elements.note.value=x.note||'';
      if(isWebLink(x.photo))f.elements.photo.value=x.photo;else photoData=x.photo||'';showPreview(x.photo||'');submit.textContent='Update Entry';cancel.hidden=false;f.scrollIntoView({behavior:'smooth',block:'center'});f.elements.place.focus({preventScroll:true});return}
    const del=e.target.closest('[data-entry]');if(!del)return;
    confirmClick(del,()=>{const a=getJournal();a.splice(+del.dataset.entry,1);saveJournal(a);resetEditor();draw();listChanged();toast('Entry deleted')});
  };
  cancel.onclick=resetEditor;
  f.onsubmit=e=>{e.preventDefault();const d=new FormData(f),entry={place:d.get('place').trim(),date:d.get('date'),note:d.get('note').trim(),photo:photoData||d.get('photo')||''},a=getJournal(),was=editing!==null;if(was)a[editing]=entry;else a.push(entry);try{saveJournal(a);draw();resetEditor();listChanged();toast(was?'Entry updated':'Entry saved')}catch{toast('Storage is full. Try a smaller photo.')}};
  draw();
}

document.addEventListener('click',e=>{if(e.target.closest('[data-surprise]'))surprise(new URLSearchParams(location.search).get('id'))});
shell();initSaving();subnav();
({home,restaurants,categories,'hidden-gems':hiddenGems,place,'bucket-list':bucket,visited,journal}[page]||(()=>{}))();
cleanLinks();refreshSaveButtons();
if(page==='map')import('./map.js').then(refreshSaveButtons);
