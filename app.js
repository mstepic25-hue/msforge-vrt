/* MS Forge Vrt – aplikacija: projekti, pohrana, slike, Gemini, zaključavanje */
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt=(v,d=1)=>Number(v).toFixed(d).replace('.',',');
function toast(t,ms){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||2600);}

/* ---------- pohrana (IndexedDB) ---------- */
const DB={db:null,
  open(){return new Promise((res,rej)=>{const r=indexedDB.open('msforge-vrt',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('projects',{keyPath:'id'});d.createObjectStore('blobs');};r.onsuccess=()=>{this.db=r.result;res();};r.onerror=()=>rej(r.error);});},
  tx(st,mode){return this.db.transaction(st,mode).objectStore(st);},
  req(r){return new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
  put(st,v,k){return this.req(k===undefined?this.tx(st,'readwrite').put(v):this.tx(st,'readwrite').put(v,k));},
  get(st,k){return this.req(this.tx(st,'readonly').get(k));},
  all(st){return this.req(this.tx(st,'readonly').getAll());},
  del(st,k){return this.req(this.tx(st,'readwrite').delete(k));}
};
const URLS={};
async function putBlob(b){const id='b'+uid();await DB.put('blobs',b,id);return id;}
async function blobURL(id){if(!id)return null;if(URLS[id])return URLS[id];const b=await DB.get('blobs',id);if(!b)return null;return URLS[id]=URL.createObjectURL(b);}
async function getBlob(id){return id?DB.get('blobs',id):null;}
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});
function canvasBlob(c,type,q){return new Promise(r=>c.toBlob(r,type||'image/jpeg',q||0.9));}
async function shrink(file,max){const u=URL.createObjectURL(file);const im=await loadImg(u);URL.revokeObjectURL(u);const k=Math.min(1,max/Math.max(im.width,im.height));
  const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return canvasBlob(c,'image/jpeg',0.9);}

/* ---------- projekt ---------- */
let CP=null; // trenutni projekt
let saveT=null;
function saveProject(now){if(!CP)return;CP.updated=Date.now();clearTimeout(saveT);const go=()=>DB.put('projects',CP).catch(e=>toast('Spremanje nije uspjelo: '+e.message));if(now)return go();saveT=setTimeout(go,400);}
function defaultSite(){return {house:[[0,0],[12,0],[12,8],[0,8]],terrace:null,wall:null,side:null,rock:null,road:null,parking:null,door:{x:0,y0:3,y1:4.1},north:0,houseH:2.9,band:2.45,facade:null};}
function newProject(name){return {id:'p'+uid(),name:name||'Novi projekt',created:Date.now(),updated:Date.now(),
  cfg:{place:'',style:'nizo',light:'polu',facade:'',rules:'',dims:''},site:defaultSite(),items:[],lv:{wallH:1.0,night:false,view:'Iz zraka'},photos:[],works:[],checks:[],nid:100};}

/* ---------- navigacija ---------- */
const NAV={view:'home',tab:'slike'};
function setHeader(title,back,btns){$('#title').textContent=title;$('#back').style.display=back?'':'none';$('#hbtns').innerHTML=btns||'';}
$('#back').onclick=()=>{if(window.V3&&V3.active())V3.close();saveProject(true);NAV.view='home';CP=null;route();};
document.querySelectorAll('#tabs [data-t]').forEach(b=>b.onclick=()=>{if(window.V3&&V3.active())V3.close();NAV.tab=b.dataset.t;route();});
async function route(){
  const v=$('#view');$('#main').scrollTop=0;
  if(NAV.view==='home'||!CP){$('#tabs').style.display='none';return homeView(v);}
  $('#tabs').style.display='';document.querySelectorAll('#tabs [data-t]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===NAV.tab)));
  setHeader(CP.name,true);
  if(NAV.tab==='slike')return photosView(v);
  if(NAV.tab==='tlocrt')return Plan.view(v);
  if(NAV.tab==='trosak')return Sheet.costView(v);
  if(NAV.tab==='list')return Sheet.listView(v);
  if(NAV.tab==='postavke')return settingsView(v);
}

/* ---------- početni zaslon ---------- */
async function homeView(v){
  setHeader('MS Forge Vrt',false);
  const ps=(await DB.all('projects')).sort((a,b)=>b.updated-a.updated);
  let h=`<div class="card"><h2>Projekti</h2><p class="muted" style="margin:0 0 10px">Svaki projekt ima svoje fotografije, tlocrt, 3D, količine i gotov list. Sve se sprema na ovom uređaju.</p>
   <div class="row"><button class="pri" id="np">Novi projekt</button><button id="ip">Uvezi projekt iz datoteke</button></div></div>`;
  for(const p of ps){const cov=p.photos&&p.photos[0]?await blobURL(p.photos[0].comp||p.photos[0].ai||p.photos[0].orig):null;
    h+=`<div class="card proj" data-p="${p.id}">${cov?`<img src="${cov}" alt="">`:'<div class="ph"></div>'}<div style="flex:1;min-width:0"><b>${esc(p.name)}</b><div class="muted">${p.photos.length} fotografija · ${p.items.length} predmeta na tlocrtu · ${new Date(p.updated).toLocaleDateString('hr-HR')}</div></div><span aria-hidden="true">›</span></div>`;}
  if(!ps.length) h+=`<div class="card"><h2>Kako početi</h2><p class="muted" style="margin:0">1. Novi projekt: naziv, svjetlo i veličina kuće.<br>2. Dodaj fotografiju dvorišta i pošalji je u Gemini.<br>3. Vrati Geminijevu sliku, oboji što mora ostati i složi.<br>4. Na tlocrtu pomakni biljke i stepenice, pogledaj 3D i napravi list.</p></div>`;
  h+=`<p class="muted" style="text-align:center;margin-top:18px">Za instalaciju: u Chromeu izbornik ⋮ → „Dodaj na početni zaslon”.</p>`;
  v.innerHTML=h;
  $('#np').onclick=()=>wizard(v);
  $('#ip').onclick=()=>$('#fileProj').click();
  v.querySelectorAll('[data-p]').forEach(e=>e.onclick=async()=>{CP=await DB.get('projects',e.dataset.p);if(!CP)return;fixProject(CP);NAV.view='proj';NAV.tab='slike';route();});
}
function wizard(v){
  v.innerHTML=`<div class="card"><h2>Novi projekt</h2>
   <label for="w-n">Naziv</label><input type="text" id="w-n" placeholder="npr. Dvorište Karlovac">
   <label for="w-p" style="margin-top:8px">Mjesto</label><input type="text" id="w-p" placeholder="npr. Karlovac">${Loc.html('wl')}
   <h3>Koliko sunca ima dvorište?</h3><div class="row" id="w-l"><button data-l="sunce">Sunce</button><button data-l="polu" aria-pressed="true">Polusjena</button><button data-l="sjena">Sjena</button></div>
   <h3>Kuća (približno, za tlocrt)</h3><div class="f"><div><label for="w-hl">Dužina (m)</label><input type="number" id="w-hl" value="10" step="0.5" inputmode="decimal"></div><div><label for="w-hw">Širina (m)</label><input type="number" id="w-hw" value="8" step="0.5" inputmode="decimal"></div></div>
   <label for="w-d" style="margin-top:8px">Stvarne mjere dvorišta (idu u upit za Gemini, možeš pisati hrvatski)</label><input type="text" id="w-d" placeholder="npr. od kuće do ograde 6 m, travnjak 8 × 12 m">
   <div class="row" style="margin-top:12px"><button class="pri" id="w-go">Napravi projekt</button><button id="w-x">Odustani</button></div></div>`;
  let wloc=null;Loc.bind('wl',$('#w-p'),()=>wloc,p=>wloc=p);
  let light='polu';v.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{light=b.dataset.l;v.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
  $('#w-x').onclick=()=>route();
  $('#w-go').onclick=async()=>{CP=newProject($('#w-n').value.trim()||'Moje dvorište');CP.cfg.place=$('#w-p').value.trim();CP.cfg.light=light;if(wloc){CP.cfg.lat=wloc.lat;CP.cfg.lon=wloc.lon;}CP.cfg.dims=$('#w-d').value.trim();
    const L=parseFloat(String($('#w-hl').value).replace(',','.'))||10,W=parseFloat(String($('#w-hw').value).replace(',','.'))||8;CP.site.house=[[0,0],[L,0],[L,W],[0,W]];CP.site.door={x:0,y0:W/2-0.55,y1:W/2+0.55};
    CP.items=genProposal();await saveProject(true);NAV.view='proj';NAV.tab='slike';route();toast('Projekt napravljen. Dodaj prvu fotografiju.',3500);};
}
function fixProject(p){p.cfg=Object.assign({place:'',style:'nizo',light:'polu',facade:'',rules:'',dims:''},p.cfg||{});p.site=Object.assign(defaultSite(),p.site||{});p.items=p.items||[];p.lv=Object.assign({wallH:1,night:false,view:'Iz zraka'},p.lv||{});p.photos=p.photos||[];p.works=p.works||[];p.checks=p.checks||[];p.nid=p.nid||500;return p;}

/* ---------- uvoz / izvoz ---------- */
$('#fileProj').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{toast('Uvozim…',8000);const d=JSON.parse(await f.text());if(!d||!d.site||!Array.isArray(d.items))throw new Error('nije datoteka projekta');
    const p=fixProject(Object.assign({},d));p.id='p'+uid();
    for(const ph of p.photos){for(const k of ['orig','ai','comp','mask']){if(ph[k]&&String(ph[k]).startsWith('data:')){const b=await (await fetch(ph[k])).blob();ph[k]=await putBlob(b);}else if(ph[k]&&!String(ph[k]).startsWith('b'))ph[k]=null;}}
    p.updated=Date.now();await DB.put('projects',p);toast('Projekt uvezen: '+p.name);CP=p;NAV.view='proj';NAV.tab='slike';route();
  }catch(err){toast('Uvoz nije uspio: '+err.message,5000);}};
async function exportProject(){
  const d=JSON.parse(JSON.stringify(CP));
  for(const ph of d.photos){for(const k of ['orig','ai','comp','mask']){if(ph[k]){const b=await getBlob(ph[k]);ph[k]=b?await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b);}):null;}}}
  const blob=new Blob([JSON.stringify(d)],{type:'application/json'});const name=(CP.name||'projekt').replace(/[^\wčćžšđČĆŽŠĐ-]+/g,'_')+'.msvrt.json';
  await shareOrSave(blob,name,'application/json');
}
let DL=null;try{if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>{DL=d;}).catch(()=>{});}catch(e){}
async function shareOrSave(blob,name,type){
  const file=new File([blob],name,{type});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name});return;}catch(e){if(e.name==='AbortError')return;}}
  if(DL){try{await DL.save({filename:name,data:blob});toast('Spremljeno');return;}catch(e){}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Spremljeno u Preuzimanja');
}

/* ---------- postavke projekta ---------- */
const STYLE_TXT={nizo:'Dutch / Nordic natural garden (Piet Oudolf style), modest and realistic',nord:'Nordic minimal garden with stone and gravel',kamen:'stone garden with large natural boulders and gravel',mod:'modern clean garden with straight lines'};
function settingsView(v){
  const c=CP.cfg,s=CP.site;
  v.innerHTML=`<div class="grid2"><div class="card"><h2>Projekt</h2>
   <label for="s-name">Naziv</label><input type="text" id="s-name" value="${esc(CP.name)}">
   <label for="s-place" style="margin-top:8px">Mjesto</label><input type="text" id="s-place" value="${esc(c.place)}" placeholder="npr. Karlovac">${Loc.html('sl')}
   <div class="f" style="margin-top:8px"><div><label for="s-style">Stil vrta</label><select id="s-style">${Object.entries({nizo:'Nizozemski / nordijski prirodni',nord:'Nordijski minimalni',kamen:'Kameni vrt',mod:'Moderni'}).map(([k,n])=>`<option value="${k}"${c.style===k?' selected':''}>${n}</option>`).join('')}</select></div>
   <div><label for="s-light">Svjetlo</label><select id="s-light">${Object.entries({sunce:'Sunce',polu:'Polusjena',sjena:'Sjena'}).map(([k,n])=>`<option value="${k}"${c.light===k?' selected':''}>${n}</option>`).join('')}</select></div></div>
   <details style="margin-top:10px"><summary><b>Napredno: upute za Gemini</b> <span class="muted">(možeš pisati hrvatski)</span></summary>
   <label for="s-dims" style="margin-top:8px">Stvarne mjere</label><textarea id="s-dims" placeholder="npr. dvorište između kuće i zida 4,5–5 m; kod parkinga 2 m">${esc(c.dims)}</textarea>
   <label for="s-fac" style="margin-top:8px">Pravila za fasadu</label><textarea id="s-fac" placeholder="npr. sivi nadvoj iznad prozora cijelom dužinom; drvene letvice samo ispod nadvoja">${esc(c.facade)}</textarea>
   <label for="s-rules" style="margin-top:8px">Što se NE smije mijenjati / ostale napomene</label><textarea id="s-rules" placeholder="npr. kameni zid ostaje točno kakav je">${esc(c.rules)}</textarea></details>
  </div><div class="card"><h2>Kuća na tlocrtu</h2>
   <p class="muted">Za novi projekt kuća je pravokutnik. Upiši dužinu i širinu. Točan oblik kuće, zid i stijena dolaze iz datoteke projekta.</p>
   <div class="f"><div><label for="s-hl">Dužina kuće (m)</label><input type="number" id="s-hl" step="0.1" value="${houseBox().w.toFixed(2)}"></div><div><label for="s-hw">Širina kuće (m)</label><input type="number" id="s-hw" step="0.1" value="${houseBox().h.toFixed(2)}"></div>
   <div><label for="s-hh">Visina kuće (m)</label><input type="number" id="s-hh" step="0.1" value="${s.houseH}"></div><div><label for="s-nb">Sjever (° od gore, približno)</label><input type="number" id="s-nb" step="1" value="${s.north||0}"></div></div>
   <div class="row" style="margin-top:8px"><button id="s-rect">Postavi pravokutnu kuću</button></div>
   <h3>Datoteka projekta</h3><div class="row"><button class="pri" id="s-exp">Izvezi projekt</button><button class="warn" id="s-del">Obriši projekt</button></div>
   <p class="muted">Izvoz sprema sve (fotke, tlocrt, postavke) u jednu datoteku – za Google Drive ili drugi uređaj (tablet).</p></div></div>`;
  const bind=(id,fn)=>{const e=$('#'+id);e.onchange=e.oninput=()=>{fn(e.value);saveProject();};};
  Loc.bind('sl',$('#s-place'),()=>c.lat?{lat:c.lat,lon:c.lon}:null,p=>{c.lat=p.lat;c.lon=p.lon;saveProject();});
  bind('s-name',x=>{CP.name=x||'Projekt';$('#title').textContent=CP.name;});bind('s-place',x=>c.place=x);bind('s-style',x=>c.style=x);bind('s-light',x=>c.light=x);
  bind('s-dims',x=>c.dims=x);bind('s-fac',x=>c.facade=x);bind('s-rules',x=>c.rules=x);
  bind('s-hh',x=>s.houseH=parseFloat(x)||2.9);bind('s-nb',x=>s.north=parseFloat(x)||0);
  $('#s-rect').onclick=()=>{const L=parseFloat($('#s-hl').value),W=parseFloat($('#s-hw').value);if(!(L>2&&W>2))return toast('Upiši dužinu i širinu');s.house=[[0,0],[L,0],[L,W],[0,W]];s.door={x:0,y0:W/2-0.55,y1:W/2+0.55};s.facade=null;saveProject();toast('Kuća postavljena');};
  $('#s-exp').onclick=()=>exportProject().catch(e=>toast('Izvoz nije uspio: '+e.message));
  $('#s-del').onclick=async()=>{if(!confirm('Obrisati projekt „'+CP.name+'” s ovog uređaja? Ovo se ne može poništiti.'))return;for(const ph of CP.photos)for(const k of ['orig','ai','comp','mask'])if(ph[k])await DB.del('blobs',ph[k]);await DB.del('projects',CP.id);CP=null;NAV.view='home';route();};
}
function houseBox(){const H=CP.site.house;const xs=H.map(p=>p[0]),ys=H.map(p=>p[1]);return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};}

/* ---------- slike i AI ---------- */
function buildPrompt(ph){
  const c=CP.cfg;const shade=c.light==='sjena'?'Only shade-loving plants (ferns, hellebores, cranesbill, sedges, moss); no lavender or sun plants.':c.light==='polu'?'Plants for part shade.':'Plants for full sun.';
  return [`Edit THIS exact photo into a finished, landscaped version${ph.label?` (${ph.label})`:''}. Keep the camera position, perspective, framing and image size exactly the same, so it overlays the original pixel for pixel. Do not crop or zoom.`,
   `Do not move, remove, resize or add any wall, boulder, rock or part of the building. The house keeps exactly its shape, roof, window and door positions.`,
   `Remove all construction mess: scaffolding, ladders, building materials, foil, hoses, tools, cars and people.`,
   c.facade?`Facade rules: ${c.facade}`:'',c.dims?`Real dimensions for scale: ${c.dims}. Do not make the yard larger.`:'',c.rules?`Keep exactly: ${c.rules}`:'',
   `Style: ${STYLE_TXT[c.style]||STYLE_TXT.nizo}. ${shade} Modest planting, nothing tall in front of windows.`,
   `Realistic photograph, same light and background as the original. No new structures, furniture, fences or text.`].filter(Boolean).join('\n\n');
}
async function photosView(v){
  let h=`<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Fotografije i prijedlozi</h2><button class="pri" id="addph">+ Dodaj fotografiju</button></div>
   <p class="muted" style="margin:8px 0 0">1) Dodaj fotografiju. 2) „Pošalji u Gemini” – upit je već složen. 3) Spremi Geminijevu sliku i „Učitaj rezultat”. 4) Prstom oboji što mora ostati točno s fotke (kuća, zid, stijena) i „Složi”.</p></div>`;
  if(!CP.photos.length) h+=`<p class="muted">Još nema fotografija.</p>`;
  CP.photos.forEach((ph,i)=>{h+=`<div class="card" data-ph="${i}"><div class="row" style="justify-content:space-between"><input type="text" value="${esc(ph.label||'')}" placeholder="Naziv (npr. Pogled od terase)" data-lab="${i}" style="flex:1;min-width:160px"><button class="icon warn" data-delph="${i}" aria-label="Obriši fotografiju">✕</button></div>
    <div class="grid2" style="margin-top:10px"><div><div class="pair" id="pair${i}"></div><input type="range" min="0" max="100" value="50" data-cmp="${i}" aria-label="Usporedba prije i poslije" style="margin-top:6px;${ph.ai?'':'display:none'}"></div>
    <div><p class="muted" style="margin:0 0 6px">${stepTxt(ph)}</p><div class="row"><button class="${!ph.sent&&!ph.ai?'pri':''}" data-gem="${i}">1 · Pošalji u Gemini</button><button class="${(ph.sent||ph.ai)&&!ph.ai?'pri':''}" data-res="${i}">2 · Učitaj rezultat</button><button data-cp="${i}">Kopiraj upit</button></div>
     <details style="margin-top:8px"><summary class="muted">Upit za Gemini (možeš ga urediti)</summary><textarea data-pr="${i}" style="min-height:160px;margin-top:6px">${esc(ph.prompt||buildPrompt(ph))}</textarea><button data-prr="${i}" style="margin-top:6px">Vrati automatski upit</button></details>
     <div id="lock${i}"></div></div></div></div>`;});
  v.innerHTML=h;
  $('#addph').onclick=()=>{const f=$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Spremam fotografiju…');const b=await shrink(file,2400);CP.photos.push({id:uid(),label:'',orig:await putBlob(b),ai:null,comp:null,mask:null,al:{dx:0,dy:0,sc:0}});await saveProject(true);photosView(v);};f.click();};
  CP.photos.forEach((ph,i)=>{renderPair(i);if(ph.ai)Lock.mount(i);});
  v.querySelectorAll('[data-lab]').forEach(e=>e.oninput=()=>{CP.photos[+e.dataset.lab].label=e.value;saveProject();});
  v.querySelectorAll('[data-delph]').forEach(e=>e.onclick=async()=>{const i=+e.dataset.delph;if(!confirm('Obrisati ovu fotografiju i njen prijedlog?'))return;const ph=CP.photos[i];for(const k of ['orig','ai','comp','mask'])if(ph[k])await DB.del('blobs',ph[k]);CP.photos.splice(i,1);await saveProject(true);photosView(v);});
  v.querySelectorAll('[data-pr]').forEach(e=>e.oninput=()=>{CP.photos[+e.dataset.pr].prompt=e.value;saveProject();});
  v.querySelectorAll('[data-prr]').forEach(e=>e.onclick=()=>{const i=+e.dataset.prr;delete CP.photos[i].prompt;v.querySelector(`[data-pr="${i}"]`).value=buildPrompt(CP.photos[i]);saveProject();});
  v.querySelectorAll('[data-cp]').forEach(e=>e.onclick=async()=>{const i=+e.dataset.cp;try{await navigator.clipboard.writeText(promptOf(i));toast('Upit kopiran');}catch(err){toast('Kopiranje nije dopušteno – otvori „Upit za Gemini” i kopiraj ručno');}});
  v.querySelectorAll('[data-gem]').forEach(e=>e.onclick=()=>sendGemini(+e.dataset.gem));
  v.querySelectorAll('[data-res]').forEach(e=>e.onclick=()=>{const i=+e.dataset.res;const f=$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Učitavam i poravnavam…',6000);
    const ph=CP.photos[i];if(ph.ai)await DB.del('blobs',ph.ai);if(ph.comp){await DB.del('blobs',ph.comp);ph.comp=null;}ph.ai=await putBlob(await shrink(file,2400));
    try{ph.al=await Lock.autoAlign(i);}catch(err){ph.al={dx:0,dy:0,sc:0};}
    await saveProject(true);photosView(v);toast('Učitano. Sada oboji što mora ostati s fotke i stisni „Složi”.',4000);};f.click();});
  v.querySelectorAll('[data-cmp]').forEach(e=>e.oninput=()=>{const b=document.querySelector(`#pair${e.dataset.cmp} .before`);if(b)b.style.clipPath=`inset(0 ${100-e.value}% 0 0)`;});
}
function stepTxt(ph){if(ph.comp)return '✓ Gotovo – prijedlog je zaključan. Možeš na tlocrt ili na list.';if(ph.ai)return 'Korak 3: prstom oboji kuću, zid i stijenu (što mora ostati s fotografije) pa stisni „Složi”.';if(ph.sent)return 'Korak 2: kad Gemini napravi sliku, spremi je i stisni „Učitaj rezultat”.';return 'Korak 1: pošalji fotografiju u Gemini – upit je već složen i kopiran.';}
const promptOf=i=>CP.photos[i].prompt||buildPrompt(CP.photos[i]);
async function renderPair(i){const ph=CP.photos[i],el=$('#pair'+i);if(!el)return;const o=await blobURL(ph.orig),a=await blobURL(ph.comp||ph.ai);
  el.innerHTML=a?`<img src="${a}" alt="Prijedlog"><div class="before" style="clip-path:inset(0 50% 0 0)"><img src="${o}" alt="Sada"></div><span class="lab" style="left:8px">sada</span><span class="lab" style="right:8px">${ph.comp?'prijedlog (zaključano)':'prijedlog'}</span>`:`<img src="${o}" alt="Fotografija">`;}
async function sendGemini(i){const ph=CP.photos[i];ph.sent=true;saveProject();const text=promptOf(i);try{await navigator.clipboard.writeText(text);}catch(e){}
  const b=await getBlob(ph.orig);const file=new File([b],'fotografija.jpg',{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text});toast('Upit je i kopiran – ako ga Gemini ne prikaže, zalijepi ga.',5000);photosView($('#view'));return;}catch(e){if(e.name==='AbortError')return;}}
  window.open('https://gemini.google.com/app','_blank');toast('Upit kopiran. U Geminiju priloži fotografiju i zalijepi upit.',6000);}

/* ---------- zaključavanje i slaganje ---------- */
const Lock={st:{},
  async mount(i){const ph=CP.photos[i],box=$('#lock'+i);if(!box)return;
    box.innerHTML=`<h3>Zaključaj dijelove s fotografije</h3><canvas class="mask" id="lk${i}" aria-label="Oboji dijelove koji ostaju"></canvas>
     <div class="row" style="margin-top:8px"><button data-br="16">Tanki</button><button data-br="40" aria-pressed="true">Srednji</button><button data-br="80">Široki</button><button id="lke${i}">Gumica</button><button id="lkc${i}">Očisti</button></div>
     <div class="row" style="margin-top:8px"><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="lkk${i}"> Provjera poravnanja</label><button id="lka${i}">Poravnaj automatski</button></div>
     <div class="f" style="margin-top:6px"><div><label>Lijevo–desno</label><input type="range" min="-60" max="60" id="lkx${i}"></div><div><label>Gore–dolje</label><input type="range" min="-60" max="60" id="lky${i}"></div><div><label>Veličina</label><input type="range" min="-60" max="60" id="lks${i}"></div></div>
     <div class="row" style="margin-top:10px"><button class="pri" id="lkg${i}">3 · Složi</button>${ph.comp?`<button id="lkd${i}">Spremi sliku</button>`:''}</div>`;
    const o=await loadImg(await blobURL(ph.orig)),a=await loadImg(await blobURL(ph.ai));const cv=$('#lk'+i),W=o.width,H=o.height;cv.width=W;cv.height=H;
    const m=document.createElement('canvas');m.width=W;m.height=H;if(ph.mask){try{m.getContext('2d').drawImage(await loadImg(await blobURL(ph.mask)),0,0,W,H);}catch(e){}}
    const S=this.st[i]={o,a,cv,m,br:40,er:false,last:null,draw:false};
    const al=ph.al||(ph.al={dx:0,dy:0,sc:0});$('#lkx'+i).value=al.dx;$('#lky'+i).value=al.dy;$('#lks'+i).value=al.sc;
    const redraw=()=>this.draw(i);redraw();
    const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H,W/r.width];};
    const stroke=p=>{const c=m.getContext('2d');c.globalCompositeOperation=S.er?'destination-out':'source-over';c.strokeStyle=c.fillStyle='#fff';c.lineCap=c.lineJoin='round';c.lineWidth=S.br*p[2];c.beginPath();
      if(S.last){c.moveTo(S.last[0],S.last[1]);c.lineTo(p[0],p[1]);c.stroke();}else{c.arc(p[0],p[1],S.br*p[2]/2,0,7);c.fill();}S.last=p;redraw();};
    cv.onpointerdown=e=>{if($('#lkk'+i).checked)return;S.draw=true;S.last=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}stroke(pt(e));e.preventDefault();};
    cv.onpointermove=e=>{if(S.draw){stroke(pt(e));e.preventDefault();}};
    cv.onpointerup=cv.onpointercancel=async()=>{if(!S.draw)return;S.draw=false;S.last=null;const b=await canvasBlob(m,'image/png');if(ph.mask)await DB.del('blobs',ph.mask);ph.mask=await putBlob(b);saveProject();};
    box.querySelectorAll('[data-br]').forEach(b=>b.onclick=()=>{S.br=+b.dataset.br;S.er=false;$('#lke'+i).setAttribute('aria-pressed','false');box.querySelectorAll('[data-br]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
    $('#lke'+i).onclick=e=>{S.er=!S.er;e.target.setAttribute('aria-pressed',String(S.er));};
    $('#lkc'+i).onclick=async()=>{m.getContext('2d').clearRect(0,0,W,H);if(ph.mask){await DB.del('blobs',ph.mask);ph.mask=null;}saveProject();redraw();};
    $('#lkk'+i).onchange=redraw;
    ['x','y','s'].forEach(k=>$(`#lk${k}${i}`).oninput=e=>{al[{x:'dx',y:'dy',s:'sc'}[k]]=+e.target.value;$('#lkk'+i).checked=true;saveProject();redraw();});
    $('#lka'+i).onclick=async()=>{toast('Poravnavam…');ph.al=await this.autoAlign(i);Object.assign(al,ph.al);$('#lkx'+i).value=al.dx;$('#lky'+i).value=al.dy;$('#lks'+i).value=al.sc;$('#lkk'+i).checked=true;saveProject();redraw();toast('Poravnato – provjeri prekrivanje');};
    $('#lkg'+i).onclick=async()=>{const out=document.createElement('canvas');out.width=W;out.height=H;const c=out.getContext('2d');this.drawAI(c,i,W,H);
      const f=document.createElement('canvas');f.width=W;f.height=H;const fc=f.getContext('2d');try{fc.filter=`blur(${Math.max(2,Math.round(W/450))}px)`;}catch(e){}fc.drawImage(m,0,0);
      const t=document.createElement('canvas');t.width=W;t.height=H;const tc=t.getContext('2d');tc.drawImage(o,0,0);tc.globalCompositeOperation='destination-in';tc.drawImage(f,0,0);c.drawImage(t,0,0);
      if(ph.comp)await DB.del('blobs',ph.comp);ph.comp=await putBlob(await canvasBlob(out,'image/jpeg',0.9));await saveProject(true);toast('Složeno');photosView($('#view'));};
    const d=$('#lkd'+i);if(d)d.onclick=async()=>shareOrSave(await getBlob(ph.comp),(CP.name+'_'+(ph.label||'prijedlog')).replace(/\s+/g,'_')+'.jpg','image/jpeg');
  },
  drawAI(c,i,W,H){const S=this.st[i],al=CP.photos[i].al||{dx:0,dy:0,sc:0},k=1+al.sc/1000,w=W*k,h=H*k;c.drawImage(S.a,(W-w)/2+al.dx/1000*W,(H-h)/2+al.dy/1000*H,w,h);},
  draw(i){const S=this.st[i];if(!S)return;const c=S.cv.getContext('2d'),W=S.cv.width,H=S.cv.height;c.clearRect(0,0,W,H);
    if($('#lkk'+i)&&$('#lkk'+i).checked){this.drawAI(c,i,W,H);c.globalAlpha=0.5;c.drawImage(S.o,0,0,W,H);c.globalAlpha=1;return;}
    c.drawImage(S.o,0,0,W,H);const t=document.createElement('canvas');t.width=W;t.height=H;const tc=t.getContext('2d');tc.drawImage(S.m,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle='rgba(214,58,47,.55)';tc.fillRect(0,0,W,H);c.drawImage(t,0,0);},
  /* automatsko poravnanje: traži pomak i mjerilo koji najbolje poklapaju rubove (gradijente) */
  async autoAlign(i){const ph=CP.photos[i];const o=await loadImg(await blobURL(ph.orig)),a=await loadImg(await blobURL(ph.ai));
    let mask=null;if(ph.mask){try{mask=await loadImg(await blobURL(ph.mask));}catch(e){}}
    const grad=(img,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h).data;const g=new Float32Array(w*h),G=new Float32Array(w*h);
      for(let p=0;p<w*h;p++)g[p]=d[p*4]*0.3+d[p*4+1]*0.59+d[p*4+2]*0.11;
      for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const p=y*w+X;G[p]=Math.abs(g[p+1]-g[p-1])+Math.abs(g[p+w]-g[p-w]);}return G;};
    const run=(w,cand)=>{const h=Math.round(w*o.height/o.width);const Go=grad(o,w,h),Ga=grad(a,w,h);let M=null;
      if(mask){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(mask,0,0,w,h);const d=x.getImageData(0,0,w,h).data;M=new Uint8Array(w*h);let n=0;for(let p=0;p<w*h;p++){M[p]=d[p*4+3]>40?1:0;n+=M[p];}if(n<w*h*0.03)M=null;}
      const pts=[];const st=w>300?2:1;for(let y=4;y<h-4;y+=st)for(let X=4;X<w-4;X+=st){const p=y*w+X;if(M&&!M[p])continue;if(Go[p]<6&&(p%3))continue;pts.push(X,y,Go[p]);}
      let best=null;for(const [sc,dx,dy] of cand){const k=1+sc/1000;let e=0,n=0;
        for(let j=0;j<pts.length;j+=3){const X=pts[j],y=pts[j+1];const u=((X/w)-(1-k)/2-dx/1000)/k*w,v=((y/h)-(1-k)/2-dy/1000)/k*h;const ui=u|0,vi=v|0;if(ui<1||vi<1||ui>=w-1||vi>=h-1)continue;e+=Math.abs(pts[j+2]-Ga[vi*w+ui]);n++;}
        if(n<pts.length/9)continue;const s=e/n;if(!best||s<best.s)best={s,sc,dx,dy};}return best;};
    const c1=[];for(let sc=-60;sc<=60;sc+=10)for(let dx=-60;dx<=60;dx+=6)for(let dy=-60;dy<=60;dy+=6)c1.push([sc,dx,dy]);
    const b1=run(180,c1)||{sc:0,dx:0,dy:0};await new Promise(r=>setTimeout(r,0));
    const c2=[];for(let sc=b1.sc-10;sc<=b1.sc+10;sc+=2)for(let dx=b1.dx-6;dx<=b1.dx+6;dx+=1)for(let dy=b1.dy-6;dy<=b1.dy+6;dy+=1)c2.push([sc,dx,dy]);
    const b2=run(380,c2)||b1;return {dx:b2.dx,dy:b2.dy,sc:b2.sc};}
};

/* ---------- pokretanje ---------- */
DB.open().then(route).catch(e=>{$('#view').innerHTML=`<div class="card">Pohrana na uređaju nije dostupna (${esc(e.message)}). Otvori aplikaciju u Chromeu.</div>`;});
