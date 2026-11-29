/* =====================================================================
   La Malle à costumes — écrans et navigation (v2)
   v2 : chaque catégorie a sa couleur, son icône et sa section.
   Repris fidèlement de la maquette v9. Aucun accès direct au stockage :
   toutes les lectures et écritures passent par Data (data-v1.js).
   ===================================================================== */
const ICON = {
  hanger: (c,col) => `<svg aria-hidden="true" width="${c||24}" height="${c||24}" viewBox="0 0 24 24" fill="none" stroke="${col||'#1F2340'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6a2 2 0 1 1 2 2c-1 0-2 .6-2 1.6V11"/><path d="M12 11 3 17.5c-.8.6-.4 1.5.5 1.5h17c.9 0 1.3-.9.5-1.5L12 11z"/></svg>`,
  crown: (c,col) => `<svg aria-hidden="true" width="${c||24}" height="${c||24}" viewBox="0 0 24 24" fill="none" stroke="${col||'#1F2340'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8 8 12l4-6.5 4 6.5 4.5-4-1.8 10.5H5.3z"/><path d="M5.5 21h13"/></svg>`,
  back: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
  plus: `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  check: `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>`,
  chev: `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  search: `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5B5F7A" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>`,
  home: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9H3z"/></svg>`,
  grid: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`,
  list: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  clock: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  box: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 9 2 2 4-4M8 16h8"/></svg>`,
  cal: `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#92400E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`
};
// Les deux catégories : chacune a sa couleur et son icône, partout dans l'appli.
const CAT = {
  'Déguisement': { pluriel:'Déguisements', fond:'#FDE3D3', coul:'#9A3412', ico:ICON.hanger },
  'Accessoire':  { pluriel:'Accessoires',  fond:'#DCEBFB', coul:'#1E40AF', ico:ICON.crown }
};
const catDe = i => CAT[i.cat] ? i.cat : 'Déguisement';
const cat = i => CAT[catDe(i)];
const CLASSES = ['PS','MS','GS','CP','CE1','CE2','CM1','CM2'];
const PRIX = '[PRIX]', CAUTION = '[MONTANT]';
const day = 86400000;
// Dates en heure locale (et non UTC), pour que « aujourd'hui » soit juste même tard le soir.
const iso = d => { const x = new Date(d); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
const today = () => iso(Date.now());
const add = n => { const x = new Date(); x.setDate(x.getDate()+n); return iso(x); };
const fmt = s => new Date(s+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
const hm = t => new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- état de l'écran ---------- */
let D = { items:[], rentals:[], log:[], inv:{marques:{},date:null,par:null} };   // dernière copie lue via Data
let ME = Data.lireBenevole();
const UI0 = () => ({f:'Tout',age:'Tous',q:'',tab:'cours',toast:null,dep:true,ret:7,photo:null,confirm:null,busy:false});
let UI = UI0();
let VIEW = 'vitrine', P = {};

async function recharger(){ D = await Data.toutCharger(); }
// Lance une action sur les données, recharge, puis affiche le message (ou l'erreur).
async function agir(fn, msg, apres){
  if(UI.busy) return false;
  UI.busy = true;
  try{
    await fn(); await recharger();
    if(apres) apres();
    render();
    if(msg) toast(msg);
    return true;
  }catch(e){ toast(e && e.message ? e.message : 'Une erreur est survenue'); return false; }
  finally{ UI.busy = false; }
}
// Le message s'affiche par-dessus l'écran sans le redessiner : un formulaire en cours garde ce qui a été saisi.
function toast(m){ UI.toast=m; afficherToast(); clearTimeout(window._tt); window._tt=setTimeout(()=>{UI.toast=null;afficherToast()},2400); }
function afficherToast(){
  let t=document.querySelector('#app .toast');
  if(!UI.toast){ if(t) t.remove(); return; }
  if(!t){ t=document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); document.getElementById('app').appendChild(t); }
  t.textContent=UI.toast;
}

/* ---------- navigation (adresse #ecran/id : le bouton retour du téléphone fonctionne) ---------- */
function lireHash(){ const [v,id] = location.hash.slice(1).split('/'); VIEW = v||'vitrine'; P = id?{id:decodeURIComponent(id)}:{}; }
function haut(){ const sc=document.querySelector('.scroll'); if(sc) sc.scrollTop=0; window.scrollTo(0,0); }
function go(view,p){
  const h = '#'+view+(p&&p.id?'/'+encodeURIComponent(p.id):'');
  if(location.hash===h){ lireHash(); render(); haut(); } else location.hash = h;
}
window.addEventListener('hashchange',()=>{ lireHash(); render(); haut(); });

async function resetDemo(){
  if(!confirm('Réinitialiser la démo ? Toutes les données saisies seront effacées.')) return;
  await Data.reinitialiserDemo(); ME = null; UI = UI0(); await recharger(); go('vitrine');
}

const item = id => D.items.find(i=>i.id===id);
function state(i){
  const act = D.rentals.find(r=>r.itemId===i.id && r.status==='en cours');
  if(act){ const late = act.to < today(); return {k: late?'late':'out', label: late?'En retard':'Loué', pub:'Dispo le '+new Date(act.to+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'numeric'}), cls: late?'p-bad':'p-warn', r:act}; }
  const res = D.rentals.find(r=>r.itemId===i.id && r.status==='réservé');
  if(res) return {k:'res',label:'Réservé',pub:'Réservé',cls:'p-warn',r:res};
  return {k:'ok',label:'Disponible',pub:'Disponible',cls:'p-ok'};
}
const lateDays = r => Math.round((Date.parse(today())-Date.parse(r.to))/day);
// Photo de l'article si elle existe, sinon le cintre de la maquette.
const visuel = (i,size,alt) => i.photo ? `<img class="photo-img" src="${esc(i.photo)}" alt="${alt?esc('Photo : '+i.name):''}">` : cat(i).ico(size,cat(i).coul);
// Étiquette de catégorie (couleur + icône + nom).
const etiquette = i => { const c=cat(i); return `<span class="tag" style="color:${c.coul};background:${c.fond}">${c.ico(13,c.coul)}${esc(catDe(i))}</span>`; };
// Grille découpée en une section par catégorie, avec un titre bien visible.
const sections = (list, carte) => Object.keys(CAT).map(k=>{
  const l=list.filter(i=>catDe(i)===k); if(!l.length) return '';
  const c=CAT[k];
  return `<div class="pad sec-cat" style="--c:${c.coul};--f:${c.fond}"><span class="sec-ico">${c.ico(20,c.coul)}</span><h2>${c.pluriel}</h2><span class="sec-n">${l.length}</span></div>
  <div class="pad grid2">${l.map(carte).join('')}</div>`;
}).join('');
// Puces de filtre par type : la puce choisie prend la couleur de sa catégorie.
const puceType = (c, actif, action) => { const k=c.slice(0,-1), x=CAT[k];
  const st = actif&&x ? `background:${x.coul};border-color:${x.coul};color:#fff` : (x?`border-color:${x.fond}`:'');
  return `<button class="chip chip-ico ${actif?'on':''}" style="${st}" onclick="${action}">${x?x.ico(15,actif?'#fff':x.coul):''}${c}</button>`; };

/* ---------- PUBLIC ---------- */
function vVitrine(){
  const f=['Tout','Déguisements','Accessoires'].includes(UI.f)?UI.f:'Tout', a=UI.age, q=UI.q.toLowerCase();
  const list = D.items.filter(i => (f==='Tout'||catDe(i)===f.slice(0,-1)) && (a==='Tous'||i.size.startsWith(a.replace(' ans',''))) && (!q || (i.name+' '+i.size+' '+i.cat).toLowerCase().includes(q)));
  const carte = i=>{const s=state(i);return `<button class="item" onclick="go('fiche',{id:'${i.id}'})">
    <div class="ph" style="background:${cat(i).fond}">${visuel(i,38)}</div>
    <div class="col"><span style="font-weight:600;font-size:14px">${esc(i.name)}</span><span class="xs muted">${esc(i.size)}</span></div>
    <span class="pill ${s.k==='ok'?'p-ok':'p-warn'}" style="align-self:flex-start;font-size:11px">${s.pub}</span></button>`};
  return `<div class="scroll nonav">
  <div class="hero">
    <div class="small" style="font-weight:600;opacity:.9">APEL [NOM DE L'APEL]</div>
    <h1 style="font-size:28px;margin-top:4px">La Malle à costumes</h1>
    <p style="margin:6px 0 0;font-size:14px;line-height:1.45">Louez un déguisement pour le carnaval, une fête ou un spectacle. Tarif unique : ${PRIX} € la location.</p>
    <label class="sr" for="q">Rechercher</label>
    <div class="search">${ICON.search}<input id="q" type="search" placeholder="Pirate, fée, 6 ans…" value="${esc(UI.q)}" oninput="UI.q=this.value;renderKeep('q')"></div>
  </div>
  <div class="pad filtres" style="margin-top:14px">
    <div class="chips">${['Tout','Déguisements','Accessoires'].map(c=>puceType(c,c===f,`UI.f='${c}';render()`)).join('')}</div>
    <div class="chips chips-age"><span class="xs muted" style="font-weight:600">Âge</span>${['Tous','4-6 ans','6-8 ans','8-10 ans'].map(c=>`<button class="chip chip-sm ${c===a?'on':''}" onclick="UI.age='${c}';render()">${c}</button>`).join('')}</div>
  </div>
  ${sections(list,carte) || '<div class="empty">Aucun résultat</div>'}
  <div style="text-align:center;margin-top:16px"><button class="link" onclick="go('accueil')">Espace bénévoles</button></div>
  </div>`;
}
function vFiche(){
  const i=item(P.id); if(!i){ VIEW='vitrine'; return vVitrine(); }
  const s=state(i);
  const booked = D.rentals.filter(r=>r.itemId===i.id && ['en cours','réservé','demande'].includes(r.status));
  return `<div class="scroll nonav">
  <div style="height:260px;background:${cat(i).fond};position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden">
    ${i.photo?visuel(i,96,true):visuel(i,96)+`<span class="xs" style="position:absolute;bottom:12px;color:#3B4060">Photo ${catDe(i)==='Accessoire'?"de l'accessoire":'du déguisement'}</span>`}
    <button class="icon" aria-label="Retour" style="position:absolute;top:14px;left:14px;background:#fff;border-radius:22px" onclick="go('vitrine')">${ICON.back}</button>
  </div>
  <div class="pad stack" style="margin-top:16px;gap:14px">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div class="col" style="gap:6px"><h1>${esc(i.name)}</h1><div class="row" style="gap:8px;flex-wrap:wrap">${etiquette(i)}<span class="muted" style="font-size:14px">${esc(i.size)}</span></div></div><span class="pill ${s.k==='ok'?'p-ok':'p-warn'}">${s.pub}</span></div>
    <div class="grid2" style="gap:10px">
      <div class="card col"><span class="xs muted">Location · tarif unique</span><span class="baloo" style="font-size:22px;font-weight:800">${PRIX} €</span></div>
      <div class="card col"><span class="xs muted">Caution</span><span class="baloo" style="font-size:22px;font-weight:800">${CAUTION} €</span><span class="xs muted">rendue au retour</span></div>
    </div>
    <div><h2 style="font-size:15px;font-family:Inter">Dans le sac</h2><p style="margin:6px 0 0;font-size:14px;color:#3B4060">${esc(i.desc)}</p></div>
    <div><h2 style="font-size:15px;font-family:Inter">Déjà pris</h2>${booked.length?booked.map(r=>`<div class="card row" style="margin-top:6px;gap:10px">${ICON.cal}<span style="font-size:14px">du ${fmt(r.from)} au ${fmt(r.to)}</span></div>`).join(''):'<p class="small muted" style="margin:6px 0 0">Libre pour le moment</p>'}</div>
    <button class="btn" onclick="go('reserver',{id:'${i.id}'})">Réserver</button>
  </div></div>`;
}
function vReserver(){
  const i=item(P.id); if(!i){ VIEW='vitrine'; return vVitrine(); }
  return `<div class="scroll nonav"><div class="top"><button class="icon" aria-label="Retour" onclick="go('fiche',{id:'${i.id}'})">${ICON.back}</button><h1 style="font-size:24px">Réserver</h1></div>
  <form class="pad" onsubmit="event.preventDefault();sendReq('${i.id}',this)">
    <div class="card row" style="margin-bottom:16px"><div class="thumb" style="background:${cat(i).fond};width:52px;height:52px">${visuel(i,28)}</div><div class="col"><span style="font-weight:600">${esc(i.name)} · ${esc(i.size)}</span><span class="xs muted">${PRIX} € + caution ${CAUTION} €</span></div></div>
    <div class="field"><label for="parent">Votre nom</label><input id="parent" name="parent" required autocomplete="name" placeholder="Prénom et nom du parent"></div>
    <div class="row" style="gap:10px;align-items:flex-start"><div class="field" style="flex:3"><label for="child">Prénom de l'enfant</label><input id="child" name="child" required></div>
    <div class="field" style="flex:2"><label for="classe">Classe</label><select id="classe" name="classe">${CLASSES.map(c=>`<option>${c}</option>`).join('')}</select></div></div>
    <div class="field"><label for="phone">Téléphone</label><input id="phone" name="phone" type="tel" required autocomplete="tel" placeholder="06 …"></div>
    <div class="row" style="gap:10px"><div class="field" style="flex:1"><label for="from">Retrait le</label><input id="from" name="from" type="date" required min="${today()}" value="${add(2)}"></div>
    <div class="field" style="flex:1"><label for="to">Retour le</label><input id="to" name="to" type="date" required min="${today()}" value="${add(9)}"></div></div>
    <div style="background:var(--warnbg);border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.45;color:#5C3A06;margin-bottom:16px">Retrait et retour : [LIEU ET HORAIRES]. Le paiement et la caution se font sur place.</div>
    <button class="btn" type="submit">Envoyer ma demande</button>
  </form></div>`;
}
function sendReq(id,f){
  const d=Object.fromEntries(new FormData(f));
  if(d.to<d.from){ toast('La date de retour est avant le retrait'); return; }
  agir(()=>Data.creerDemande({itemId:id,parent:d.parent,child:d.child,classe:d.classe,phone:d.phone,from:d.from,to:d.to}), null,
       ()=>{ UI.confirm={id,from:d.from,to:d.to}; go('confirm',{id}); });
}
function vConfirm(){
  const c=UI.confirm, i=c&&item(c.id); if(!i){ VIEW='vitrine'; return vVitrine(); }
  return `<div class="scroll nonav pad" style="display:flex;flex-direction:column;gap:22px;padding-top:70px">
  <div style="display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center">
    <div style="width:116px;height:116px;border-radius:58px;background:var(--okbg);display:flex;align-items:center;justify-content:center;color:var(--ok)"><svg aria-hidden="true" width="58" height="58" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg></div>
    <h1 style="font-size:30px">Demande envoyée !</h1>
    <p style="margin:0;font-size:15px;line-height:1.55;color:#3B4060">Un bénévole de l'APEL la valide et vous envoie un SMS de confirmation.</p>
  </div>
  <div class="card stack" style="padding:16px">
    <div class="row" style="justify-content:space-between;font-size:14px"><span class="muted">${esc(catDe(i))}</span><b>${esc(i.name)}</b></div>
    <div class="row" style="justify-content:space-between;font-size:14px"><span class="muted">Retrait</span><b>${fmt(c.from)}</b></div>
    <div class="row" style="justify-content:space-between;font-size:14px"><span class="muted">Retour</span><b>${fmt(c.to)}</b></div>
    <div class="row" style="justify-content:space-between;font-size:14px"><span class="muted">À régler sur place</span><b>${PRIX} € + caution</b></div>
  </div>
  <button class="btn" onclick="go('vitrine')">Retour au catalogue</button>
  <button class="link" onclick="go('demandes')">Voir la demande côté bénévoles →</button>
  </div>`;
}

/* ---------- BÉNÉVOLES ---------- */
function vLogin(){
  return `<div class="scroll nonav pad" style="display:flex;flex-direction:column;gap:26px;padding-top:50px">
  <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
    <div style="width:104px;height:104px;border-radius:30px;background:#FDE3D3;display:flex;align-items:center;justify-content:center"><svg aria-hidden="true" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#C2410C" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18"/><path d="M10 13v2h4v-2"/><path d="M5 9c0-3 3-5 7-5s7 2 7 5"/></svg></div>
    <h1 style="font-size:30px">Espace bénévoles</h1>
    <p class="muted" style="margin:0;font-size:15px">La Malle à costumes · APEL [NOM DE L'APEL]</p>
  </div>
  <form class="card" style="padding:22px;border-radius:24px" onsubmit="event.preventDefault();login(this)">
    <div class="field"><label for="name">Ton prénom</label><input id="name" name="name" required autocomplete="given-name" placeholder="Ex. : Sophie"><div class="small muted" style="margin-top:6px">Il apparaît dans le journal : on sait qui a fait quoi.</div></div>
    <button class="btn" type="submit">Entrer</button>
  </form></div>`;
}
function login(f){
  const d=Object.fromEntries(new FormData(f)); const n=d.name.trim(); if(!n) return;
  ME=n; Data.definirBenevole(n);
  // On revient sur l'écran bénévole demandé (ex. « Demandes »), sinon l'accueil.
  if(VIEW!=='login' && !PUBLIC.includes(VIEW) && VIEWS[VIEW]){ render(); haut(); } else go('accueil');
}
function logout(){ ME=null; Data.definirBenevole(null); go('login'); }
function rentalCard(r){
  const i=item(r.itemId); if(!i) return ''; const late = r.status==='en cours' && r.to<today();
  const badge = r.status==='rendu'?`<span class="pill p-mute">Rendu</span>`: r.status==='refusé'?`<span class="pill p-mute">Refusé</span>`: r.status==='réservé'?`<span class="pill p-warn">Retrait ${fmt(r.from)}</span>`: late?`<span class="pill p-bad">Retard ${lateDays(r)} j</span>`:`<span class="pill p-warn">${fmt(r.to)}</span>`;
  let actions='';
  if(r.status==='en cours') actions=`<button class="btn sec sm" style="width:auto;padding:0 14px;color:var(--ok);border-color:var(--ok)" onclick="giveBack('${r.id}')">Rendu</button>`;
  if(r.status==='réservé') actions=`<button class="btn sm" style="width:auto;padding:0 14px" onclick="pickUp('${r.id}')">Retiré</button>`;
  return `<div class="card stack" style="border:1.5px solid ${late?'#F4C7C3':'#fff'}">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div class="col"><span style="font-weight:600;font-size:15px">${esc(i.name)} · ${esc(i.size)}</span><span class="small muted">${esc(r.child)} · ${esc(r.classe)} · ${esc(r.parent)}</span></div>${badge}</div>
    <div class="row" style="justify-content:space-between"><span class="xs muted">${r.by?('Par '+esc(r.by)+' · '):''}${r.deposit?'caution reçue':'sans caution'} · <span style="white-space:nowrap">${esc(r.phone)}</span></span>${actions}</div>
  </div>`;
}
function giveBack(id){ agir(()=>Data.marquerRendu(id,ME), 'Retour enregistré'); }
function pickUp(id){ agir(()=>Data.marquerRetire(id,ME), 'Remis à la famille'); }
function nav(on){
  const b=(v,ic,l)=>`<button class="${on===v?'on':''}" onclick="go('${v}')">${ic}${l}</button>`;
  return `<nav class="nav">${b('accueil',ICON.home,'Accueil')}${b('catalogue',ICON.grid,'Catalogue')}${b('locations',ICON.list,'Locations')}${b('inventaire',ICON.box,'Inventaire')}${b('journal',ICON.clock,'Journal')}</nav>`;
}
function vAccueil(){
  const cur=D.rentals.filter(r=>r.status==='en cours');
  const late=cur.filter(r=>r.to<today()).sort((a,b)=>a.to<b.to?-1:1);
  const soon=cur.filter(r=>r.to>=today()).sort((a,b)=>a.to<b.to?-1:1).slice(0,3);
  const dem=D.rentals.filter(r=>r.status==='demande').length;
  const res=D.rentals.filter(r=>r.status==='réservé').length;
  const dispo=D.items.filter(i=>state(i).k==='ok').length;
  const tile=(n,l,c)=>`<div class="card col" style="border-radius:16px"><span class="baloo" style="font-size:28px;font-weight:800;color:${c};line-height:1">${n}</span><span class="xs muted">${l}</span></div>`;
  return `<div class="scroll">
  <div class="top" style="justify-content:space-between"><div class="col"><span class="small muted">Bonjour ${esc(ME)}</span><h1>La Malle à costumes</h1></div>
    <button class="icon" style="background:#FDE3D3;color:var(--acc);border-radius:22px;font-weight:700;font-size:15px" onclick="logout()" aria-label="Se déconnecter" title="Se déconnecter">${esc(ME[0]||'?').toUpperCase()}</button></div>
  <div class="pad stack" style="gap:14px">
    ${dem?`<button class="banner" onclick="go('demandes')"><span class="badge">${dem}</span><span style="flex:1">demande${dem>1?'s':''} de famille${dem>1?'s':''} à valider</span>${ICON.chev}</button>`:''}
    <div class="grid3">${tile(cur.length,'Loués','#B45309')}${tile(late.length,'En retard','#B42318')}${tile(dispo,'Disponibles','#0F766E')}</div>
    ${res?`<button class="card row" style="border:none;font:inherit;color:inherit;cursor:pointer;text-align:left" onclick="UI.tab='res';go('locations')"><span class="pill p-warn">${res}</span><span style="flex:1;font-size:14px;font-weight:600">réservation${res>1?'s':''} à remettre</span>${ICON.chev}</button>`:''}
    <button class="card row" style="border:none;font:inherit;color:inherit;cursor:pointer;text-align:left" onclick="go('inventaire')"><span class="thumb" style="background:#D7F0EC;color:#0F766E">${ICON.box}</span><span class="col" style="flex:1"><b style="font-size:14px">Inventaire</b><span class="xs muted">${D.inv.date?'Dernier : '+fmt(D.inv.date)+' par '+esc(D.inv.par):'Pas encore fait · le lancer'}</span></span>${ICON.chev}</button>
    <div class="row" style="justify-content:space-between"><h2>En retard</h2><button class="link" onclick="UI.tab='cours';go('locations')">Tout voir</button></div>
    ${late.length?late.map(r=>rentalCard(r)).join(''):'<div class="card small muted">Aucun retard</div>'}
    <h2>À rendre bientôt</h2>
    ${soon.length?soon.map(r=>rentalCard(r)).join(''):'<div class="card small muted">Rien pour le moment</div>'}
  </div></div>
  <button class="fab" onclick="go('nouvelle')">${ICON.plus}Nouvelle location</button>${nav('accueil')}`;
}
function vCatalogue(){
  const f=['Tout','Déguisements','Accessoires','Disponibles'].includes(UI.f)?UI.f:'Tout';
  const list=D.items.filter(i=>f==='Tout'||(f==='Disponibles'?state(i).k==='ok':catDe(i)===f.slice(0,-1)));
  return `<div class="scroll">
  <div class="top" style="justify-content:space-between"><h1>Catalogue</h1><div class="row" style="gap:8px"><button class="btn sec sm" style="width:auto;padding:0 12px" onclick="go('inventaire')">Inventaire</button><button class="btn sec sm" style="width:auto;padding:0 12px" onclick="UI.photo=null;go('ajout')">${ICON.plus}Ajouter</button></div></div>
  <div class="pad chips">${['Tout','Déguisements','Accessoires','Disponibles'].map(c=>puceType(c,c===f,`UI.f='${c}';render()`)).join('')}</div>
  ${sections(list, i=>{const s=state(i);return `<button class="item" onclick="go('nouvelle',{id:'${i.id}'})">
    <div class="ph" style="background:${cat(i).fond};height:80px">${visuel(i,34)}</div>
    <div class="col"><span style="font-weight:600;font-size:14px">${esc(i.name)}</span><span class="xs muted">${esc(i.size)}</span></div>
    <span class="pill ${s.cls}" style="align-self:flex-start">${s.label}</span></button>`}) || '<div class="empty">Aucun article</div>'}
  </div>${nav('catalogue')}`;
}
function vAjout(){
  return `<div class="scroll nonav"><div class="top"><button class="icon" aria-label="Retour" onclick="go('catalogue')">${ICON.back}</button><h1 style="font-size:24px">Ajouter un article</h1></div>
  <form class="pad" onsubmit="event.preventDefault();addItem(this)">
    <div class="field"><label for="n">Nom</label><input id="n" name="name" required placeholder="Ex. : Astronaute"></div>
    <div class="row" style="gap:10px"><div class="field" style="flex:1"><label for="c">Type</label><select id="c" name="cat"><option>Déguisement</option><option>Accessoire</option></select></div>
    <div class="field" style="flex:1"><label for="s">Taille</label><select id="s" name="size"><option>3-5 ans</option><option>4-6 ans</option><option>6-8 ans</option><option>8-10 ans</option><option>Taille unique</option><option>Enfant</option><option>Adulte</option></select></div></div>
    <div class="field"><label for="d">Dans le sac</label><input id="d" name="desc" placeholder="Ex. : combinaison, casque"></div>
    <div class="field"><span class="lbl" id="ph-lbl">Photo</span><label for="ph-in" id="ph-zone" class="card small muted photo-pick ${UI.photo?'has':''}" aria-describedby="ph-lbl">${UI.photo?`<img class="photo-img" src="${UI.photo}" alt="Photo choisie">`:'Prendre une photo'}</label><input id="ph-in" type="file" accept="image/*" class="sr" onchange="choisirPhoto(this)"></div>
    <button class="btn" type="submit">${ICON.check}Ajouter au catalogue</button>
  </form></div>`;
}
// Réduit la photo (800 px max) pour qu'elle reste légère à enregistrer.
function choisirPhoto(input){
  const file=input.files&&input.files[0]; if(!file) return;
  const zone=document.getElementById('ph-zone'); if(zone) zone.textContent='Chargement…';
  const url=URL.createObjectURL(file); const img=new Image();
  img.onload=()=>{
    const k=Math.min(1,800/Math.max(img.width,img.height));
    const cv=document.createElement('canvas'); cv.width=Math.round(img.width*k); cv.height=Math.round(img.height*k);
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    UI.photo=cv.toDataURL('image/jpeg',0.72); URL.revokeObjectURL(url);
    const z=document.getElementById('ph-zone'); if(z){ z.classList.add('has'); z.innerHTML=`<img class="photo-img" src="${UI.photo}" alt="Photo choisie">`; }
  };
  img.onerror=()=>{ URL.revokeObjectURL(url); const z=document.getElementById('ph-zone'); if(z) z.textContent='Prendre une photo'; toast('Photo illisible, essayez-en une autre'); };
  img.src=url;
}
function addItem(f){
  const d=Object.fromEntries(new FormData(f));
  agir(()=>Data.ajouterArticle({name:d.name.trim(),cat:d.cat,size:d.size,desc:d.desc.trim(),photo:UI.photo},ME), 'Article ajouté',
       ()=>{ UI.photo=null; go('catalogue'); });
}
function vNouvelle(){
  const free=D.items.filter(i=>state(i).k==='ok');
  const pi=P.id && item(P.id);
  if(pi && state(pi).k!=='ok'){ const s=state(pi); return `<div class="scroll nonav"><div class="top"><button class="icon" aria-label="Retour" onclick="go('catalogue')">${ICON.back}</button><h1 style="font-size:24px">${esc(pi.name)}</h1></div><div class="pad stack"><div class="card small">Cet article est <b>${s.label.toLowerCase()}</b>.</div>${s.r?rentalCard(s.r):''}<button class="btn sec" onclick="go('catalogue')">Retour au catalogue</button></div></div>`; }
  const sel=pi?pi.id:(free[0]||{}).id;
  return `<div class="scroll nonav"><div class="top"><button class="icon" aria-label="Retour" onclick="go('accueil')">${ICON.back}</button><h1 style="font-size:24px">Nouvelle location</h1></div>
  <form class="pad" onsubmit="event.preventDefault();newRental(this)">
    <div class="field"><label for="it">Article</label><select id="it" name="itemId">${free.map(i=>`<option value="${i.id}" ${i.id===sel?'selected':''}>${esc(i.name)} · ${esc(i.size)}</option>`).join('')}</select></div>
    <div class="row" style="gap:10px;align-items:flex-start"><div class="field" style="flex:3"><label for="ch">Enfant</label><input id="ch" name="child" required placeholder="Prénom"></div>
    <div class="field" style="flex:2"><label for="cl">Classe</label><select id="cl" name="classe">${CLASSES.map(c=>`<option>${c}</option>`).join('')}</select></div></div>
    <div class="row" style="gap:10px"><div class="field" style="flex:1"><label for="pa">Parent</label><input id="pa" name="parent" required placeholder="Nom"></div>
    <div class="field" style="flex:1"><label for="ph">Téléphone</label><input id="ph" name="phone" type="tel" required></div></div>
    <div class="field"><label>À rendre dans</label><div class="row" style="gap:8px">${[[7,'1 semaine'],[14,'2 semaines'],[3,'3 jours']].map(([n,l])=>`<button type="button" class="chip ${UI.ret===n?'on':''}" style="flex:1;height:44px" onclick="UI.ret=${n};keepForm(this.form)">${l}</button>`).join('')}</div><div class="small muted" style="margin-top:6px">Retour prévu : ${fmt(add(UI.ret))}</div></div>
    <div class="card row" style="justify-content:space-between;margin-bottom:16px"><div class="col"><span style="font-weight:600;font-size:14px">Caution reçue</span><span class="xs muted">${CAUTION} € · chèque ou espèces</span></div><button type="button" class="toggle ${UI.dep?'on':''}" aria-pressed="${UI.dep}" aria-label="Caution reçue" onclick="UI.dep=!UI.dep;keepForm(this.form)"><span></span></button></div>
    <button class="btn" type="submit">${ICON.check}Valider la location</button>
    <div class="xs muted" style="text-align:center;margin-top:8px">Enregistrée par ${esc(ME)} · visible par tous les bénévoles</div>
  </form></div>`;
}
function keepForm(f){ const k=Object.fromEntries(new FormData(f)); render(); const g=document.querySelector('form'); if(g){ for(const [n,v] of Object.entries(k)){ if(g.elements[n]) g.elements[n].value=v; } } }
function newRental(f){
  const d=Object.fromEntries(new FormData(f)); if(!d.itemId){ toast('Aucun article disponible'); return; }
  agir(()=>Data.louerAuComptoir({itemId:d.itemId,child:d.child,classe:d.classe,parent:d.parent,phone:d.phone,jours:UI.ret,deposit:UI.dep},ME), 'Location enregistrée',
       ()=>{ UI.tab='cours'; go('locations'); });
}
function vLocations(){
  const cur=D.rentals.filter(r=>r.status==='en cours'), late=cur.filter(r=>r.to<today()), res=D.rentals.filter(r=>r.status==='réservé');
  const hist=D.rentals.filter(r=>['rendu','refusé'].includes(r.status));
  const tabs=[['cours',`En cours (${cur.length})`],['res',`Réservés (${res.length})`],['hist','Historique']];
  if(!['cours','res','hist'].includes(UI.tab)) UI.tab='cours';
  const list = UI.tab==='res'?res: UI.tab==='hist'?hist.slice().reverse(): [...late.sort((a,b)=>a.to<b.to?-1:1), ...cur.filter(r=>r.to>=today()).sort((a,b)=>a.to<b.to?-1:1)];
  return `<div class="scroll"><div class="top"><h1>Locations</h1></div>
  <div class="pad"><div class="seg">${tabs.map(([k,l])=>`<button class="${UI.tab===k?'on':''}" onclick="UI.tab='${k}';render()">${l}</button>`).join('')}</div></div>
  <div class="pad stack" style="margin-top:14px">${list.length?list.map(r=>rentalCard(r)).join(''):'<div class="empty">Rien ici pour le moment</div>'}</div>
  ${UI.tab==='res'&&list.length?`<p class="xs muted pad" style="text-align:center">« Retiré » : la famille est venue chercher le déguisement, la location démarre.</p>`:''}
  </div>${nav('locations')}`;
}
function vJournal(){
  const col={}; const pal=[['#FDE3D3','#9A3412'],['#D7F0EC','#115E59'],['#E8E4FB','#4C3BA8'],['#DCEBFB','#1E40AF'],['#FEF3C7','#92400E']];
  let k=0; const c=w=>col[w]||(col[w]=pal[k++%pal.length]);
  const groups={}; D.log.forEach(e=>{const d=iso(e.t); (groups[d]=groups[d]||[]).push(e)});
  const label=d=>d===today()?"Aujourd'hui":d===add(-1)?'Hier':fmt(d);
  return `<div class="scroll"><div class="top"><div class="col"><h1>Journal</h1><span class="small muted">Tout ce qui se passe, en direct</span></div></div>
  <div class="pad">${Object.keys(groups).sort().reverse().map(d=>`<div class="xs muted" style="font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin:14px 0 4px">${label(d)}</div>`+groups[d].map(e=>{const [bg,fg]=c(e.who);return `<div class="row" style="align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--soft)"><div class="avatar" style="background:${bg};color:${fg}">${esc(e.who[0]||'?').toUpperCase()}</div><div class="col" style="flex:1"><span style="font-size:14px;line-height:1.4"><b>${esc(e.who)}</b> ${esc(e.what)}</span><span class="xs muted">${hm(e.t)}</span></div></div>`}).join('')).join('')}</div>
  </div>${nav('journal')}`;
}
function vDemandes(){
  const dem=D.rentals.filter(r=>r.status==='demande').sort((a,b)=>b.created-a.created);
  return `<div class="scroll nonav"><div class="top"><button class="icon" aria-label="Retour" onclick="go('accueil')">${ICON.back}</button><div class="col"><h1 style="font-size:24px">Demandes des familles</h1><span class="small muted">${dem.length?dem.length+' à valider':'Tout est traité'}</span></div></div>
  <div class="pad stack">${dem.map(r=>{const i=item(r.itemId); if(!i) return ''; const busy=state(i).k!=='ok';return `<div class="card stack" style="padding:14px">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div class="col"><span style="font-weight:600;font-size:15px">${esc(i.name)} · ${esc(i.size)}</span><span class="small muted">${esc(r.child)} · ${esc(r.classe)} · ${esc(r.parent)}</span></div><span class="xs muted">${esc(r.phone)}</span></div>
    <span class="small">Du ${fmt(r.from)} au ${fmt(r.to)}</span>
    ${busy?`<span class="xs" style="color:var(--bad)">Attention : l'article est actuellement ${state(i).label.toLowerCase()}</span>`:''}
    <div class="row" style="gap:8px"><button class="btn ok sm" onclick="decide('${r.id}',true)">Accepter</button><button class="btn sec sm" onclick="decide('${r.id}',false)">Refuser</button></div>
  </div>`}).join('')||'<div class="empty">Aucune demande en attente.<br>Faites-en une côté familles pour tester !</div>'}
  <p class="xs muted" style="text-align:center;line-height:1.5">Accepter met l'article de côté et envoie un SMS à la famille (dans la vraie app).</p></div></div>`;
}
function decide(id,ok){ agir(()=>ok?Data.accepterDemande(id,ME):Data.refuserDemande(id,ME), ok?'Demande acceptée · SMS envoyé':'Demande refusée'); }

/* ---------- INVENTAIRE ---------- */
function vInventaire(){
  const inv = D.inv.marques;
  const rows = D.items.map(i=>({i, away: state(i).k==='out'||state(i).k==='late', v: inv[i.id]}));
  const toCheck = rows.filter(x=>!x.away);
  const done = toCheck.filter(x=>x.v).length;
  const n = k => toCheck.filter(x=>x.v===k).length;
  const pct = toCheck.length?Math.round(done*100/toCheck.length):100;
  const btn = (id,k,l,c) => `<button class="chip ${inv[id]===k?'on':''}" style="height:38px;padding:0 10px;${inv[id]===k?'background:'+c+';border-color:'+c:''}" onclick="mark('${id}','${k}')">${l}</button>`;
  return `<div class="scroll"><div class="top"><div class="col"><h1>Inventaire</h1><span class="small muted">${D.inv.date?'Dernier inventaire : '+fmt(D.inv.date)+' par '+esc(D.inv.par):'Pas encore fait'}</span></div></div>
  <div class="pad stack">
    <div class="card stack">
      <div class="row" style="justify-content:space-between"><b>${done} / ${toCheck.length} vérifiés</b><span class="small muted">${pct} %</span></div>
      <div style="height:10px;border-radius:5px;background:#F3E9DC;overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--ok)"></div></div>
      <div class="row small" style="gap:14px;flex-wrap:wrap"><span><b style="color:var(--ok)">${n('ok')}</b> présents</span><span><b style="color:var(--warn)">${n('abime')}</b> abîmés</span><span><b style="color:var(--bad)">${n('manque')}</b> manquants</span><span class="muted">${rows.length-toCheck.length} chez des familles</span></div>
    </div>
    ${rows.map(({i,away})=>`<div class="card stack" style="gap:8px">
      <div class="row"><div class="thumb" style="background:${cat(i).fond}">${visuel(i,22)}</div><div class="col" style="flex:1"><span style="font-weight:600;font-size:15px">${esc(i.name)}</span><span class="xs muted">${esc(i.size)} · <span style="color:${cat(i).coul};font-weight:600">${esc(catDe(i))}</span></span></div></div>
      ${away?`<span class="small muted">Chez une famille (${esc(state(i).r.child)}) · retour ${fmt(state(i).r.to)}</span>`:`<div class="row" style="gap:6px;flex-wrap:wrap">${btn(i.id,'ok','Présent','#0F766E')}${btn(i.id,'abime','Abîmé','#92400E')}${btn(i.id,'manque','Manquant','#B42318')}</div>`}
    </div>`).join('')}
    <button class="btn" onclick="finishInv(${done},${toCheck.length})">${ICON.check}Terminer l'inventaire</button>
    <button class="link" onclick="agir(()=>Data.recommencerInventaire())">Recommencer à zéro</button>
  </div></div>${nav('inventaire')}`;
}
function mark(id,k){ agir(()=>Data.marquerInventaire(id, D.inv.marques[id]===k?null:k)); }
function finishInv(done,total){
  if(done<total){ toast(`Il reste ${total-done} article${total-done>1?'s':''} à vérifier`); return; }
  agir(()=>Data.terminerInventaire(ME), 'Inventaire enregistré', ()=>go('inventaire'));
}

/* ---------- affichage ---------- */
const VIEWS={inventaire:vInventaire,vitrine:vVitrine,fiche:vFiche,reserver:vReserver,confirm:vConfirm,login:vLogin,accueil:vAccueil,catalogue:vCatalogue,ajout:vAjout,nouvelle:vNouvelle,locations:vLocations,journal:vJournal,demandes:vDemandes};
const PUBLIC=['vitrine','fiche','reserver','confirm'];
function render(){
  if(!VIEWS[VIEW]) VIEW='vitrine';
  const shown = (!PUBLIC.includes(VIEW) && !ME) ? 'login' : VIEW;
  const sc=document.querySelector('.scroll'); const top=sc?sc.scrollTop:0; const wy=window.scrollY;
  document.getElementById('app').innerHTML = VIEWS[shown]() + (UI.toast?`<div class="toast" role="status">${esc(UI.toast)}</div>`:'');
  const sc2=document.querySelector('.scroll'); if(sc2) sc2.scrollTop=top; window.scrollTo(0,wy);
  const pub=PUBLIC.includes(VIEW);
  document.getElementById('sw-pub').className=pub?'on':''; document.getElementById('sw-adm').className=pub?'':'on';
}
function renderKeep(id){ const el=document.getElementById(id); const pos=el.selectionStart; render(); const n=document.getElementById(id); n.focus(); try{n.setSelectionRange(pos,pos)}catch(e){} }

(async()=>{ lireHash(); await recharger(); render(); })();
