// Everything personal is kept in this browser's localStorage. Key names are unchanged from the
// original site, so lists, notes, visits and journals saved there carry over.
const K={custom:'tpp_custom',saved:'tpp_saved',visited:'tpp_visited',tasks:'tpp_tasks',journal:'tpp_journal'};
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
export const getCustom=()=>read(K.custom),getSaved=()=>read(K.saved),getVisited=()=>read(K.visited),getTasks=()=>read(K.tasks),getJournal=()=>read(K.journal);
export const saveCustom=v=>write(K.custom,v),saveSaved=v=>write(K.saved,v),saveVisited=v=>write(K.visited,v),saveTasks=v=>write(K.tasks,v),saveJournal=v=>write(K.journal,v);
export const allPlaces=starter=>[...starter,...getCustom()];
export const isSaved=id=>getSaved().includes(id);
export function toggleSaved(id){const a=getSaved(),n=a.includes(id)?a.filter(x=>x!==id):[...a,id];saveSaved(n);return n}
export function toggleVisited(id){const a=getVisited(),n=a.includes(id)?a.filter(x=>x!==id):[...a,id];saveVisited(n);return n}
// Remove a place from your list (and its "visited" tick).
export function unsavePlace(id){saveSaved(getSaved().filter(x=>x!==id));saveVisited(getVisited().filter(x=>x!==id))}
// Delete a place you added yourself, everywhere it appears.
export function deletePlace(id){saveCustom(getCustom().filter(p=>p.id!==id));unsavePlace(id);const notes=getPlaceNotes();delete notes[id];savePlaceNotes(notes);const visits=getVisitDetails();delete visits[id];saveVisitDetails(visits);localStorage.removeItem(`tpp_geocode_${id}`)}

// Personal notes and visit details are stored separately so existing saved places remain compatible.
export const getPlaceNotes=()=>read('tpp_place_notes',{});
export const savePlaceNotes=v=>write('tpp_place_notes',v);
export function setPlaceNote(id,text){const notes=getPlaceNotes();if(text)notes[id]=text;else delete notes[id];savePlaceNotes(notes)}
export const getVisitDetails=()=>read('tpp_visit_details',{});
export const saveVisitDetails=v=>write('tpp_visit_details',v);
