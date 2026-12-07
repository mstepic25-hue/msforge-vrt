/* Majstor: ako je mobitel učitao staru stranicu bez Majstor skripti, učitaj ih sada pa otvori */
function openMajstor(){if(typeof Majstor!=='undefined')return Majstor.open();
  const f=['majstor-data.js','majstor-data-2.js','majstor-dl3d.js','majstor.js'];let i=0;
  const next=()=>{if(i>=f.length){if(typeof Majstor!=='undefined')Majstor.open();else alertBox();return;}const s=document.createElement('script');s.src=f[i++]+'?v='+Date.now();s.onload=next;s.onerror=alertBox;document.body.appendChild(s);};
  const alertBox=()=>{if(typeof toast==='function')toast('Majstor se nije učitao – zatvori i ponovno otvori aplikaciju');};
  next();}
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
function newProject(name,mode){return {id:'p'+uid(),name:name||'Novi projekt',mode:mode||'pro',created:Date.now(),updated:Date.now(),
  cfg:{place:'',style:'nizo',light:'polu',facade:'',rules:'',dims:'',area:100,wish:'',desc:'',how:'stil',bold:'srednje'},site:defaultSite(),items:[],lv:{wallH:1.0,night:false,view:'Iz zraka'},photos:[],works:[],checks:[],nid:100};}

/* ---------- navigacija ---------- */
const NAV={view:'home',tab:'slike'};
function setHeader(title,back,btns){$('#title').textContent=title;$('#back').style.display=back?'':'none';$('#hbtns').innerHTML=btns||'';}
$('#back').onclick=()=>{if(NAV.view==='majstor'){if(Majstor.back())return;NAV.view='home';return route();}if(window.V3&&V3.active())V3.close();saveProject(true);NAV.view='home';CP=null;route();};
document.querySelectorAll('#tabs [data-t]').forEach(b=>b.onclick=()=>{if(window.V3&&V3.active())V3.close();NAV.tab=b.dataset.t;route();});
async function route(){
  const v=$('#view');$('#main').scrollTop=0;
  if(NAV.view==='majstor'){$('#tabs').style.display='none';return openMajstor();}
  if(NAV.view==='home'||!CP){$('#tabs').style.display='none';return homeView(v);}
  const S=CP.mode==='simple';if(S&&NAV.tab==='tlocrt')NAV.tab='slike';
  $('#tabs').style.display='';document.querySelectorAll('#tabs [data-t]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.t===NAV.tab));b.style.display=S&&(b.dataset.t==='tlocrt'||b.dataset.t==='postavke')?'none':'';});
  const lt=document.querySelector('#tabs [data-t=list]');lt.lastChild.nodeValue=S?'Podijeli':'List';const tt=document.querySelector('#tabs [data-t=trosak]');tt.lastChild.nodeValue=S?'Trošak':'Količine';
  setHeader(CP.name,true,S?`<button class="icon" id="hset" aria-label="Postavke projekta">⚙</button>`:'');if(S)$('#hset').onclick=()=>{NAV.tab='postavke';route();};
  if(S&&NAV.tab==='postavke')return simpleSettings(v);
  if(NAV.tab==='slike')return photosView(v);
  if(NAV.tab==='tlocrt')return Plan.view(v);
  if(NAV.tab==='trosak')return Sheet.costView(v);
  if(NAV.tab==='list')return Sheet.listView(v);
  if(NAV.tab==='postavke')return settingsView(v);
}

/* ---------- početni zaslon ---------- */
async function homeView(v){
  setHeader('MS Forge Dom',false);
  const ps=(await DB.all('projects')).sort((a,b)=>b.updated-a.updated);
  const ic=d=>`<div class="ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#2F5D45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg></div>`;
  let h=`<div class="card"><div class="mod">${ic('<path d="M12 22V12"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 15c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/><path d="M4 22h16"/>')}<div style="flex:1"><h2 style="margin:0">Vrt i dvorište</h2><p class="muted" style="margin:2px 0 0">Slikaj dvorište i izaberi stil. Dobiješ prijedlog, okvirni trošak i biljke.</p></div></div>
   <button class="pri big" id="snap" style="margin-top:12px">Slikaj dvorište</button>
   <button class="lnk" id="np">Profesionalni projekt (tlocrt, 3D, točne mjere)</button></div>
   <div class="card"><div class="mod">${ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>')}<div><h2 style="margin:0">Kuća i unutra <span class="tag">test</span></h2><p class="muted" style="margin:2px 0 0">Izmjeri zid mobitelom (kamera, AR) i provjeri metrom. Dizajn sobe dolazi kasnije.</p></div></div><button class="pri big" onclick="location.href='mjeri.html'">Izmjeri zid</button></div>
   <div class="card"><div class="mod">${ic('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>')}<div style="flex:1"><h2 style="margin:0">Majstor <span class="tag">novo</span></h2><p class="muted" style="margin:2px 0 0">Popravci korak po korak, kalkulatori, rječnik i Moja kuća (dokumenti, radovi, podsjetnici).</p></div></div>
   <button class="pri big" id="mj" style="margin-top:12px">Što se pokvarilo?</button></div>`;
  if(ps.length)h+=`<h3>Moji projekti</h3>`;
  for(const p of ps){const cov=p.photos&&p.photos[0]?await blobURL(p.photos[0].comp||p.photos[0].ai||p.photos[0].orig):null;
    h+=`<div class="card proj" data-p="${p.id}">${cov?`<img src="${cov}" alt="">`:'<div class="ph"></div>'}<div style="flex:1;min-width:0"><b>${esc(p.name)}</b> <span class="tag">${p.mode==='simple'?'jednostavno':'profesionalno'}</span><div class="muted">${p.photos.length} fotografija · ${new Date(p.updated).toLocaleDateString('hr-HR')}</div></div><span aria-hidden="true">›</span></div>`;}
  h+=`<div class="row" style="justify-content:center;margin-top:6px"><button id="ip">Uvezi projekt iz datoteke</button></div>
   <p class="muted" style="text-align:center;margin-top:14px">Za instalaciju: u Chromeu izbornik ⋮ → „Dodaj na početni zaslon”.</p>`;
  v.innerHTML=h;
  $('#mj').onclick=()=>openMajstor();
  $('#snap').onclick=()=>simpleWizard(v);
  $('#np').onclick=()=>wizard(v);
  $('#ip').onclick=()=>$('#fileProj').click();
  v.querySelectorAll('[data-p]').forEach(e=>e.onclick=async()=>{CP=await DB.get('projects',e.dataset.p);if(!CP)return;fixProject(CP);NAV.view='proj';NAV.tab='slike';route();});
}

/* ---------- jednostavni način: stilovi, plan, čarobnjak ---------- */
const STYLES={
 nizo:{n:'Prirodni vrt',d:'trave i trajnice, nizozemski i nordijski',en:'Dutch / Nordic natural garden (Piet Oudolf style), modest and realistic',pl:'naturalistic drifts of ornamental grasses and perennials (Calamagrostis, Molinia, Echinacea, Salvia, Sedum, Geranium), a narrow gravel path, a few natural boulders, one multi-stem tree',art:'linear-gradient(170deg,#dfe7cf 0 35%,#a9b98a 35% 55%,#c9a86a 55% 60%,#7d9a5c 60%)'},
 kamen:{n:'Kameni vrt',d:'veliko kamenje, šljunak, malo biljaka',en:'stone garden with large natural boulders and gravel',pl:'large natural limestone boulders in groups, gravel areas, low cushion plants and grasses between the stones, stepping stones',art:'radial-gradient(circle at 30% 70%,#8d877c 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#a29b8f 0 22%,transparent 23%),linear-gradient(#e3e1db 0 45%,#c9c4b9 45%)'},
 nord:{n:'Nordijski minimalni',d:'kamen, šljunak, čiste linije',en:'Nordic minimal garden with stone and gravel',pl:'large-format stone slabs and fine gravel in clean straight lines, few plant species in big blocks, a birch or pine, a simple wooden bench',art:'linear-gradient(90deg,transparent 0 62%,#6f7a70 62% 64%,transparent 64%),linear-gradient(#eceae4 0 50%,#cfd2cb 50% 80%,#8fa08c 80%)'},
 mod:{n:'Moderni',d:'ravne linije, corten, travnjak',en:'modern clean garden with straight lines',pl:'large-format concrete or stone slabs, flush planting beds with corten steel edging, repeated blocks of ornamental grasses (Pennisetum, Calamagrostis) and clipped evergreen balls, one multi-stem feature tree, warm LED uplights, a crisp lawn rectangle',art:'linear-gradient(#e6e8e4 0 45%,#9fbf7d 45% 70%,#a65a2a 70% 74%,#d9d6cf 74%)'},
 medi:{n:'Mediteranski',d:'lavanda, kamen, šljunak (otporne biljke)',en:'Mediterranean-style garden with gravel, stone and drought-tolerant plants; choose only plants hardy for the local winter',pl:'gravel garden with natural stone, lavender, sage, rosemary, hardy silver-leaved shrubs, terracotta pots',art:'radial-gradient(circle at 25% 65%,#8b7bb8 0 10%,transparent 11%),radial-gradient(circle at 60% 70%,#8b7bb8 0 9%,transparent 10%),linear-gradient(#f2e6c8 0 45%,#d8c49a 45%)'},
 lako:{n:'Lako održavanje',d:'malo košnje, pokrivači tla, malč',en:'low-maintenance garden: ground covers, mulch, few lawn areas',pl:'ground covers and bark mulch instead of most of the lawn, evergreen shrubs that need little pruning, a gravel path with steel edging',art:'linear-gradient(#e8ebe3 0 45%,#b9c7a5 45% 60%,#8a6f55 60% 66%,#a3b38f 66%)'},
 suma:{n:'Šumski vrt u sjeni',d:'paprati, mahovina, prirodni kamen',en:'woodland shade garden with ferns, moss and natural stone',pl:'ferns, hellebores, hostas, moss, a natural stone slab path, small multi-stem trees, dappled light',art:'radial-gradient(circle at 50% 20%,#2f4733 0 35%,transparent 36%),linear-gradient(#5f7d5a 0 50%,#3f5a3d 50%)'}};
const BOLD={malo:['Malo','zadrži travnjak i popločenje, dodaj gredice uz rub'],srednje:['Srednje','nove gredice, staza, rubovi, stablo i rasvjeta'],novo:['Sve novo','novo dvorište, ostaju samo kuća i ograde']};
function boldBtns(sel){return `<div class="row" id="bb">${Object.entries(BOLD).map(([k,[n,h]])=>`<button data-b="${k}" aria-pressed="${sel===k}" style="flex:1;min-width:96px"><b>${n}</b><br><span class="muted">${h}</span></button>`).join('')}</div>`;}
const LIGHT={sunce:['Puno sunce','više od 6 sati'],polu:['Polusjena','4 do 6 sati'],sjena:['Sjena','manje od 4 sata']};
function styleCards(sel){return `<div class="styles">${Object.entries(STYLES).map(([k,t])=>`<button class="sc" data-st="${k}" aria-pressed="${sel===k}"><div class="art" style="background:${t.art}"></div><b>${t.n}</b><span>${t.d}</span></button>`).join('')}
  <button class="sc" data-st="opis" aria-pressed="${sel==='opis'}"><div class="art" style="background:linear-gradient(135deg,#f6f4ee,#e3ece5);display:grid;place-items:center;font-size:30px;color:#2F5D45">✎</div><b>Opiši svojim riječima</b><span>napiši kakvo dvorište želiš</span></button></div>`;}
function lightBtns(sel){return `<div class="row" id="lb">${Object.entries(LIGHT).map(([k,[n,h]])=>`<button data-l="${k}" aria-pressed="${sel===k}" style="flex:1;min-width:96px"><b>${n}</b><br><span class="muted">${h}</span></button>`).join('')}</div>`;}
function plantSuggest(light,style,cfg){const sh=light!=='sunce',c=cfg||(CP&&CP.cfg)||{};const ok=PLANTS.filter(p=>{const s=Clim.stat(p,c);return s!=='zab'&&s!=='ne'&&(sh?p[6]===1:p[6]!==1)&&!(light==='polu'&&s==='mraz');});
  const by={};ok.forEach(p=>{(by[p[2]]=by[p[2]]||[]).push(p);});const out=[];for(let i=0;out.length<10&&i<6;i++)for(const t of ['trajnica','trava','grm','drvo'])if(by[t]&&by[t][i]&&out.length<10)out.push(by[t][i]);return out;}
function planBullets(c){const A=Math.max(10,+c.area||100),s=c.style,B=[];
  const S={nizo:['Gredice s travama i trajnicama u slobodnim skupinama','Uska šljunčana staza do ulaza','Nekoliko većih kamenova kao naglasak'],
   kamen:['Veliki prirodni kamenovi u skupinama','Šljunčane površine umjesto dijela travnjaka','Niske biljke u džepovima između kamenja'],
   nord:['Šljunak i ploče u ravnim linijama','Malo vrsta biljaka u većim skupinama','Jedan do dva veća kamena'],
   mod:['Gredice s ravnim corten rubom','Uredan travnjak i staza od velikih ploča','Niske trave i grmovi u redu'],
   medi:['Šljunak, kamen i otporne aromatične biljke','Lavanda i kadulja na suncu','Posude za biljke osjetljive na mraz'],
   lako:['Pokrivači tla i malč umjesto velikog travnjaka','Grmovi koji ne traže orezivanje','Staza od šljunka s rubom'],
   suma:['Paprati, kukurijek i mahovina u sjeni','Prirodni kamen i staza od kamenih ploča','Nisko grmlje uz rub']};
  B.push('Koliko mijenjamo: '+BOLD[c.bold||'srednje'][0].toLowerCase()+' – '+BOLD[c.bold||'srednje'][1]);
  if(c.how==='opis'&&c.desc)B.push('Tvoj opis: '+c.desc);else B.push(...(S[s]||S.nizo));
  const pl=plantSuggest(c.light,s,c).slice(0,4).map(p=>p[0].toLowerCase());if(pl.length)B.push(`Biljke za ${LIGHT[c.light][0].toLowerCase()}: ${pl.join(', ')}`);B.push(Clim.line(c)+' – biljke odabrane da prezime');
  B.push(`Za oko ${A} m²: gredice oko ${Math.round(A*(s==='kamen'||s==='nord'?0.18:0.3))} m², staza ili šljunak oko ${Math.round(A*0.1)} m²`);
  B.push('Kuća, krovovi, ograde i susjedne zgrade ostaju kakvi jesu; nered (kante, bicikli, alat) se uklanja');if(c.wish)B.push('Želim drugačije: '+c.wish);return B;}
const TIPS=['Slikaj s visine očiju, mobitel drži vodoravno','Neka se vidi cijelo dvorište i dio kuće','Po danu, bez jakog sunca u kameru','Bez auta i ljudi ispred, ako možeš'];
function simpleWizard(v){
  const st={step:1,file:null,url:null,c:{style:'nizo',how:'stil',desc:'',light:'polu',area:100,place:'',wish:'',bold:'srednje'},loc:null,name:''};
  const steps=()=>`<div class="steps">${[1,2,3,4].map(i=>`<i class="${i<=st.step?'on':''}"></i>`).join('')}</div>`;
  const nav=(next)=>`<div class="row" style="margin-top:14px"><button id="wb">${st.step===1?'Odustani':'Natrag'}</button>${next?`<button class="pri" id="wn" style="flex:1">${next}</button>`:''}</div>`;
  const pick=(cam)=>{const f=cam?$('#fileCam'):$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Pripremam fotografiju…');st.file=await shrink(file,2400);if(st.url)URL.revokeObjectURL(st.url);st.url=URL.createObjectURL(st.file);st.step=2;render();};f.click();};
  const render=()=>{let h='';
    if(st.step===1){h=`<div class="card">${steps()}<h2>1. Fotografija dvorišta</h2><ul class="muted" style="margin:6px 0 12px;padding-left:18px">${TIPS.map(t=>`<li>${t}</li>`).join('')}</ul>
      <button class="pri big" id="wcam">Slikaj</button><button class="big" id="wgal" style="margin-top:8px">Izaberi iz galerije</button>${nav('')}</div>`;}
    else if(st.step===2){h=`<div class="card">${steps()}<img src="${st.url}" alt="Tvoja fotografija" style="width:100%;border-radius:10px;margin-bottom:10px"><h2>2. Kako želiš da izgleda?</h2>${styleCards(st.c.how==='opis'?'opis':st.c.style)}
      <div id="wdesc" style="margin-top:10px;${st.c.how==='opis'?'':'display:none'}"><label for="wd">Opiši dvorište koje želiš</label><textarea id="wd" placeholder="npr. puno kamena, malo trave, staza do ulaza, mjesto za roštilj">${esc(st.c.desc)}</textarea></div><h3>Koliko mijenjati?</h3>${boldBtns(st.c.bold)}${nav('Dalje')}</div>`;}
    else if(st.step===3){h=`<div class="card">${steps()}<h2>3. Uvjeti</h2><label for="wp">Mjesto (neobavezno)</label><input type="text" id="wp" value="${esc(st.c.place)}" placeholder="npr. Karlovac">${Loc.html('swl')}${Clim.html('swl')}
      <h3>Koliko sunca dobije dvorište ljeti?</h3>${lightBtns(st.c.light)}
      <h3>Koliko je dvorište veliko?</h3><div class="row"><input type="number" id="wa" value="${st.c.area}" inputmode="decimal" style="max-width:140px"><span class="muted">m² (npr. 10 × 12 m = 120 m²)</span></div>${nav('Dalje')}</div>`;}
    else{h=`<div class="card">${steps()}<h2>4. Plan</h2><p class="muted" style="margin:0 0 6px">Ovo šaljemo Geminiju zajedno s fotografijom:</p><ul style="margin:0 0 10px;padding-left:18px">${planBullets(st.c).map(b=>`<li>${esc(b)}</li>`).join('')}</ul>
      <label for="ww">Želiš nešto drugačije? (neobavezno)</label><textarea id="ww" placeholder="npr. bez travnjaka, više kamena, staza ravno do vrata">${esc(st.c.wish)}</textarea>
      <label for="wn2" style="margin-top:8px">Naziv projekta</label><input type="text" id="wn2" value="${esc(st.name)}" placeholder="Moje dvorište">
      <button class="pri big" id="wgo" style="margin-top:12px">Napravi i pošalji u Gemini</button><button class="lnk" id="wsave">Samo spremi, poslat ću kasnije</button>${nav('')}</div>`;}
    v.innerHTML=h;$('#main').scrollTop=0;
    $('#wb').onclick=()=>{if(st.step===1)return route();st.step--;render();};
    if(st.step===1){$('#wcam').onclick=()=>pick(true);$('#wgal').onclick=()=>pick(false);}
    if(st.step===2){v.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const k=b.dataset.st;if(k==='opis')st.c.how='opis';else{st.c.how='stil';st.c.style=k;}v.querySelectorAll('[data-st]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#wdesc').style.display=k==='opis'?'':'none';if(k==='opis')$('#wd').focus();});
      v.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{st.c.bold=b.dataset.b;v.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
      $('#wd').oninput=e=>st.c.desc=e.target.value.trim();$('#wn').onclick=()=>{if(st.c.how==='opis'&&!st.c.desc)return toast('Napiši kratko kakvo dvorište želiš');st.step=3;render();};}
    if(st.step===3){Loc.bind('swl',$('#wp'),()=>st.loc,p=>{st.loc=p;st.c.lat=p.lat;st.c.lon=p.lon;Clim.relocate('swl',st.c);});Clim.bind('swl',st.c,()=>{});$('#wp').oninput=e=>st.c.place=e.target.value.trim();
      v.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{st.c.light=b.dataset.l;v.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
      $('#wn').onclick=()=>{st.c.place=$('#wp').value.trim();const a=parseFloat(String($('#wa').value).replace(',','.'));st.c.area=a>5?Math.round(a):100;st.step=4;render();};}
    if(st.step===4){$('#ww').oninput=e=>{st.c.wish=e.target.value.trim();};$('#wn2').oninput=e=>st.name=e.target.value.trim();
      const make=async()=>{CP=newProject(st.name||'Moje dvorište','simple');Object.assign(CP.cfg,st.c);if(st.loc){CP.cfg.lat=st.loc.lat;CP.cfg.lon=st.loc.lon;}
        CP.photos.push({id:uid(),label:'',orig:await putBlob(st.file),ai:null,comp:null,mask:null,al:{dx:0,dy:0,sc:0}});CP.items=genProposal();await saveProject(true);NAV.view='proj';NAV.tab='slike';};
      $('#wsave').onclick=async()=>{await make();route();toast('Spremljeno. Kad budeš spreman, stisni „Pošalji u Gemini”.',4000);};
      $('#wgo').onclick=async()=>{const text=buildPrompt({label:''},st.c);try{navigator.clipboard.writeText(text).catch(()=>{});}catch(e){}
        const file=new File([st.file],'dvoriste.jpg',{type:'image/jpeg'});let sh=null;
        if(navigator.canShare&&navigator.canShare({files:[file]})){try{sh=navigator.share({files:[file],text});}catch(e){sh=null;}}
        await make();CP.photos[0].sent=true;await saveProject(true);route();
        if(sh){sh.then(()=>toast('Upit je i kopiran – ako ga Gemini ne prikaže, zalijepi ga.',5000)).catch(e=>{if(e.name!=='AbortError')toast('Dijeljenje nije uspjelo – stisni „Pošalji u Gemini”.',5000);});}
        else{window.open('https://gemini.google.com/app','_blank');toast('Upit kopiran. U Geminiju priloži fotografiju i zalijepi upit.',6000);}};}
  };render();
}
function simpleSettings(v){const c=CP.cfg;
  v.innerHTML=`<div class="card"><h2>Projekt</h2><label for="ss-n">Naziv</label><input type="text" id="ss-n" value="${esc(CP.name)}">
    <label for="ss-p" style="margin-top:8px">Mjesto</label><input type="text" id="ss-p" value="${esc(c.place)}">${Loc.html('ssl')}${Clim.html('ssl')}</div>
   <div class="card"><h2>Stil</h2>${styleCards(c.how==='opis'?'opis':c.style)}<div id="ssd" style="margin-top:10px;${c.how==='opis'?'':'display:none'}"><label for="ss-d">Opis</label><textarea id="ss-d">${esc(c.desc)}</textarea></div><h3>Koliko mijenjati?</h3>${boldBtns(c.bold)}</div>
   <div class="card"><h2>Uvjeti</h2><h3>Sunce ljeti</h3>${lightBtns(c.light)}<h3>Veličina dvorišta</h3><div class="row"><input type="number" id="ss-a" value="${c.area}" inputmode="decimal" style="max-width:140px"><span class="muted">m²</span></div>
    <label for="ss-w" style="margin-top:8px">Želim drugačije</label><textarea id="ss-w">${esc(c.wish)}</textarea>
    <p class="muted">Promjene vrijede za sljedeće slanje u Gemini.</p></div>
   <div class="card"><h2>Profesionalni način</h2><p class="muted" style="margin:0 0 8px">Tlocrt, 3D, točne mjere kuće, zaključavanje kuće i zida na slici, dodatni radovi i detaljan troškovnik.</p><button class="pri" id="ss-pro">Uključi profesionalni način</button></div>
   <div class="card"><h2>Datoteka</h2><div class="row"><button id="ss-exp">Izvezi projekt</button><button class="warn" id="ss-del">Obriši projekt</button></div></div>`;
  const sv=()=>saveProject();
  $('#ss-n').oninput=e=>{CP.name=e.target.value||'Projekt';$('#title').textContent=CP.name;sv();};$('#ss-p').oninput=e=>{c.place=e.target.value;sv();};
  Loc.bind('ssl',$('#ss-p'),()=>c.lat?{lat:c.lat,lon:c.lon}:null,p=>{c.lat=p.lat;c.lon=p.lon;sv();Clim.relocate('ssl',c);});Clim.bind('ssl',c,sv);
  v.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const k=b.dataset.st;if(k==='opis')c.how='opis';else{c.how='stil';c.style=k;}v.querySelectorAll('[data-st]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#ssd').style.display=k==='opis'?'':'none';sv();});
  v.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{c.bold=b.dataset.b;v.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sv();});
  $('#ss-d').oninput=e=>{c.desc=e.target.value.trim();sv();};$('#ss-w').oninput=e=>{c.wish=e.target.value.trim();sv();};
  $('#ss-a').onchange=e=>{const a=parseFloat(String(e.target.value).replace(',','.'));c.area=a>5?Math.round(a):c.area;sv();};
  v.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{c.light=b.dataset.l;v.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sv();});
  $('#ss-pro').onclick=()=>{CP.mode='pro';saveProject(true);NAV.tab='slike';route();toast('Profesionalni način uključen. Natrag: Projekt → Jednostavni način.',4500);};
  $('#ss-exp').onclick=()=>exportProject().catch(e=>toast('Izvoz nije uspio: '+e.message));
  $('#ss-del').onclick=async()=>{if(!confirm('Obrisati projekt „'+CP.name+'” s ovog uređaja? Ovo se ne može poništiti.'))return;for(const ph of CP.photos)for(const k of ['orig','ai','comp','mask'])if(ph[k])await DB.del('blobs',ph[k]);await DB.del('projects',CP.id);CP=null;NAV.view='home';route();};
}
function wizard(v){
  v.innerHTML=`<div class="card"><h2>Novi projekt</h2>
   <label for="w-n">Naziv</label><input type="text" id="w-n" placeholder="npr. Dvorište Karlovac">
   <label for="w-p" style="margin-top:8px">Mjesto</label><input type="text" id="w-p" placeholder="npr. Karlovac">${Loc.html('wl')}${Clim.html('wl')}
   <h3>Koliko sunca ima dvorište?</h3><div class="row" id="w-l"><button data-l="sunce">Sunce</button><button data-l="polu" aria-pressed="true">Polusjena</button><button data-l="sjena">Sjena</button></div>
   <h3>Kuća (približno, za tlocrt)</h3><div class="f"><div><label for="w-hl">Dužina (m)</label><input type="number" id="w-hl" value="10" step="0.5" inputmode="decimal"></div><div><label for="w-hw">Širina (m)</label><input type="number" id="w-hw" value="8" step="0.5" inputmode="decimal"></div></div>
   <label for="w-d" style="margin-top:8px">Stvarne mjere dvorišta (idu u upit za Gemini, možeš pisati hrvatski)</label><input type="text" id="w-d" placeholder="npr. od kuće do ograde 6 m, travnjak 8 × 12 m">
   <div class="row" style="margin-top:12px"><button class="pri" id="w-go">Napravi projekt</button><button id="w-x">Odustani</button></div></div>`;
  let wloc=null;const wc={};Loc.bind('wl',$('#w-p'),()=>wloc,p=>{wloc=p;wc.lat=p.lat;wc.lon=p.lon;Clim.relocate('wl',wc);});Clim.bind('wl',wc,()=>{});
  let light='polu';v.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{light=b.dataset.l;v.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
  $('#w-x').onclick=()=>route();
  $('#w-go').onclick=async()=>{CP=newProject($('#w-n').value.trim()||'Moje dvorište','pro');CP.cfg.place=$('#w-p').value.trim();CP.cfg.light=light;if(wloc){CP.cfg.lat=wloc.lat;CP.cfg.lon=wloc.lon;}if(wc.clim)CP.cfg.clim=wc.clim;if(wc.zima!=null)CP.cfg.zima=wc.zima;CP.cfg.dims=$('#w-d').value.trim();
    const L=parseFloat(String($('#w-hl').value).replace(',','.'))||10,W=parseFloat(String($('#w-hw').value).replace(',','.'))||8;CP.site.house=[[0,0],[L,0],[L,W],[0,W]];CP.site.door={x:0,y0:W/2-0.55,y1:W/2+0.55};
    CP.items=genProposal();await saveProject(true);NAV.view='proj';NAV.tab='slike';route();toast('Projekt napravljen. Dodaj prvu fotografiju.',3500);};
}
function fixPrilisce(s){if(!s||s.fill1||!/157,90/.test(s.houseLabel||''))return;
  s.low=(s.low||[]).map(r=>r[0]===-3.2&&r[1]===2.6&&r[2]===0&&r[3]===6.2?[-3.2,2.6,-2,6.2]:r);(s.yard3d=s.yard3d||[]).push([-2,2.6,0,6.2]);(s.yard=s.yard||[]).push([-2,4.3,0,6.2]);
  if(s.side3d)s.side3d.y1=6.2;if(s.side)s.side.y1=6.2;s.fill1=1;}
function fixPrilisce2(s){if(!s||s.fill2||!/157,90/.test(s.houseLabel||''))return;
  s.berm={pts:[[-0.3,5.55],[6.42,7.75],[16.74,7.75],[19,10.6],[-1.2,10.6]],h:3.52};s.skylights=[{x:8.65,y:5.9,w:1,h:1,top:3.6}];s.fill2=1;}
function fixProject(p){p.mode=p.mode||'pro';fixPrilisce(p.site);fixPrilisce2(p.site);p.cfg=Object.assign({place:'',style:'nizo',light:'polu',facade:'',rules:'',dims:'',area:100,wish:'',desc:'',how:'stil',bold:'srednje'},p.cfg||{});p.site=Object.assign(defaultSite(),p.site||{});p.items=p.items||[];p.lv=Object.assign({wallH:1,night:false,view:'Iz zraka'},p.lv||{});p.photos=p.photos||[];p.works=p.works||[];p.checks=p.checks||[];p.nid=p.nid||500;return p;}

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
function settingsView(v){
  const c=CP.cfg,s=CP.site;
  v.innerHTML=`<div class="grid2"><div class="card"><h2>Projekt</h2>
   <label for="s-name">Naziv</label><input type="text" id="s-name" value="${esc(CP.name)}">
   <label for="s-place" style="margin-top:8px">Mjesto</label><input type="text" id="s-place" value="${esc(c.place)}" placeholder="npr. Karlovac">${Loc.html('sl')}${Clim.html('sl')}
   <div class="f" style="margin-top:8px"><div><label for="s-style">Stil vrta</label><select id="s-style">${Object.entries(STYLES).map(([k,t])=>`<option value="${k}"${c.style===k?' selected':''}>${t.n}</option>`).join('')}</select></div>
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
   <h3>Realistična slika</h3><p class="muted" style="margin:0 0 6px">Za testere s pristupnim kodom. Kod ostaje samo na ovom uređaju.</p>
   <div class="f"><div><label for="ai-url">Adresa servera</label><input type="text" id="ai-url" value="${esc(AIcfg().url||'')}" placeholder="https://…workers.dev"></div><div><label for="ai-code">Pristupni kod</label><input type="password" id="ai-code" value="${esc(AIcfg().code||'')}" autocomplete="off"></div>
   <div><label for="ai-m">Kvaliteta</label><select id="ai-m"><option value="flash"${AIcfg().m!=='pro'?' selected':''}>Brza (oko 6 centi)</option><option value="pro"${AIcfg().m==='pro'?' selected':''}>Najbolja (oko 12 centi)</option></select></div></div>
   <div class="row" style="margin-top:6px"><button id="ai-save">Spremi</button><button id="ai-test">Provjeri vezu</button><span class="muted" id="ai-st"></span></div>
   <h3>Način rada</h3><div class="row"><button id="s-simple">Prebaci na jednostavni način</button></div>
   <h3>Datoteka projekta</h3><div class="row"><button class="pri" id="s-exp">Izvezi projekt</button><button class="warn" id="s-del">Obriši projekt</button></div>
   <p class="muted">Izvoz sprema sve (fotke, tlocrt, postavke) u jednu datoteku – za Google Drive ili drugi uređaj (tablet).</p></div></div>`;
  const bind=(id,fn)=>{const e=$('#'+id);e.onchange=e.oninput=()=>{fn(e.value);saveProject();};};
  Loc.bind('sl',$('#s-place'),()=>c.lat?{lat:c.lat,lon:c.lon}:null,p=>{c.lat=p.lat;c.lon=p.lon;saveProject();Clim.relocate('sl',c);});Clim.bind('sl',c,()=>saveProject());
  bind('s-name',x=>{CP.name=x||'Projekt';$('#title').textContent=CP.name;});bind('s-place',x=>c.place=x);bind('s-style',x=>c.style=x);bind('s-light',x=>c.light=x);
  bind('s-dims',x=>c.dims=x);bind('s-fac',x=>c.facade=x);bind('s-rules',x=>c.rules=x);
  bind('s-hh',x=>s.houseH=parseFloat(x)||2.9);bind('s-nb',x=>s.north=parseFloat(x)||0);
  $('#s-rect').onclick=()=>{const L=parseFloat($('#s-hl').value),W=parseFloat($('#s-hw').value);if(!(L>2&&W>2))return toast('Upiši dužinu i širinu');s.house=[[0,0],[L,0],[L,W],[0,W]];s.door={x:0,y0:W/2-0.55,y1:W/2+0.55};s.facade=null;saveProject();toast('Kuća postavljena');};
  bindAI();
  $('#s-simple').onclick=()=>{CP.mode='simple';saveProject(true);NAV.tab='slike';route();};
  $('#s-exp').onclick=()=>exportProject().catch(e=>toast('Izvoz nije uspio: '+e.message));
  $('#s-del').onclick=async()=>{if(!confirm('Obrisati projekt „'+CP.name+'” s ovog uređaja? Ovo se ne može poništiti.'))return;for(const ph of CP.photos)for(const k of ['orig','ai','comp','mask'])if(ph[k])await DB.del('blobs',ph[k]);await DB.del('projects',CP.id);CP=null;NAV.view='home';route();};
}
function houseBox(){const H=CP.site.house;const xs=H.map(p=>p[0]),ys=H.map(p=>p[1]);return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};}

/* ---------- slike i AI ---------- */
function simplePrompt(c){const t=STYLES[c.style]||STYLES.nizo;
  const shade=c.light==='sjena'?'Only shade-loving plants (ferns, hellebores, hostas, sedges, moss); no lavender or sun plants.':c.light==='polu'?'Plants for part shade.':'Plants for full sun.';
  const B={malo:'Light touch: keep the existing paving and lawn as they are; add planting beds along the edges, a few accents and garden lighting.',
   srednje:'Medium change: keep the main paved area, but redesign everything else: new planting beds with clear shapes, a path, clean edging, one feature tree and garden lighting.',
   novo:'Full redesign: everything on the ground may change (paving, lawn, beds, paths). Create a complete new garden layout with a clear structure, a small seating area, planting and lighting.'};
  return ['Redesign the garden in THIS exact photo the way a professional landscape architect would, and show the finished garden as a realistic photograph.',
   'Keep the camera position, perspective and framing the same. Do not crop or zoom.',
   'Keep the house, roofs, walls, fences, neighbouring buildings and large existing trees exactly as they are.',
   B[c.bold]||B.srednje,
   c.how==='opis'&&c.desc?`The owner describes the garden they want (in Croatian): "${c.desc}".`:`Style: ${t.en}. Design elements: ${t.pl}.`,
   `${shade} Plants in full growth in late spring, lush but realistic and ${Clim.en(c)}${c.place?', '+c.place:''}. No invasive species. Nothing tall in front of windows.`,
   c.wish?`Owner's extra wishes (in Croatian): "${c.wish}".`:'',
   'Remove clutter: bins, bikes, hoses, tools, building materials, cars and people.',
   'Pleasant soft daylight. Photorealistic, high detail, like a photo from a garden magazine. No text or labels.'].filter(Boolean).join('\n\n');}
function buildPrompt(ph,cfg){
  if(ph&&ph.kind==='3d'){const c=CP.cfg;return ['This is a simple low-poly 3D model render of a planned garden and house. Turn it into a realistic photograph of the finished garden.',
   'Keep exactly the same camera, perspective and framing, and exactly the same layout: house shape and roof, stone walls, rocks, stairs (position, direction and number of steps), paths, trees and plant groups stay where they are.',
   'Replace the simple shapes with real materials: natural limestone boulders and dry-stone walls, real plants in late spring, gravel and stone paths, realistic light and shadows.',
   `Style: ${(STYLES[c.style]||STYLES.nizo).en}.`,c.facade?`Facade: ${c.facade}`:'','No text or labels.'].filter(Boolean).join('\n\n');}
  if(ph&&ph.kind==='plan')return 'Redraw this garden site plan as a clean, attractive landscape architect\'s colour plan (top view). Keep every element exactly where it is, with the same shapes and sizes. Keep the labels readable. No new elements.';
  if(cfg||(CP&&CP.mode==='simple'))return simplePrompt(cfg||CP.cfg);
  const c=CP.cfg;const shade=(c.light==='sjena'?'Only shade-loving plants (ferns, hellebores, cranesbill, sedges, moss); no lavender or sun plants.':c.light==='polu'?'Plants for part shade.':'Plants for full sun.')+` Only plants ${Clim.en(c)}.`;
  return [`Edit THIS exact photo into a finished, landscaped version${ph.label?` (${ph.label})`:''}. Keep the camera position, perspective, framing and image size exactly the same, so it overlays the original pixel for pixel. Do not crop or zoom.`,
   `Do not move, remove, resize or add any wall, boulder, rock or part of the building. The house keeps exactly its shape, roof, window and door positions.`,
   `Remove all construction mess: scaffolding, ladders, building materials, foil, hoses, tools, cars and people.`,
   c.facade?`Facade rules: ${c.facade}`:'',c.dims?`Real dimensions for scale: ${c.dims}. Do not make the yard larger.`:'',c.rules?`Keep exactly: ${c.rules}`:'',
   c.how==='opis'&&c.desc?`The owner describes the garden they want (in Croatian): "${c.desc}". ${shade} Nothing tall in front of windows.`:`Style: ${(STYLES[c.style]||STYLES.nizo).en}. ${shade} Modest planting, nothing tall in front of windows.`,
   c.wish?`Owner's extra wishes (in Croatian): "${c.wish}".`:'',
   `Realistic photograph, same light and background as the original. No new structures, furniture, fences or text.`].filter(Boolean).join('\n\n');
}
async function photosView(v){
  if(CP.mode==='simple')return simplePhotos(v);
  let h=`<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Fotografije i prijedlozi</h2><button class="pri" id="addph">+ Dodaj fotografiju</button></div>
   <p class="muted" style="margin:8px 0 0">1) Dodaj fotografiju. 2) „Pošalji u Gemini” – upit je već složen. 3) Spremi Geminijevu sliku i „Učitaj rezultat”. 4) Prstom oboji što mora ostati točno s fotke (kuća, zid, stijena) i „Složi”.</p></div>`;
  if(!CP.photos.length) h+=`<p class="muted">Još nema fotografija.</p>`;
  CP.photos.forEach((ph,i)=>{h+=`<div class="card" data-ph="${i}"><div class="row" style="justify-content:space-between"><input type="text" value="${esc(ph.label||'')}" placeholder="Naziv (npr. Pogled od terase)" data-lab="${i}" style="flex:1;min-width:160px"><button class="icon warn" data-delph="${i}" aria-label="Obriši fotografiju">✕</button></div>
    <div class="phgrid" style="margin-top:10px"><div><div class="pair" id="pair${i}"></div><input type="range" min="0" max="100" value="50" data-cmp="${i}" aria-label="Usporedba prije i poslije" style="margin-top:6px;${ph.ai?'':'display:none'}"></div>
    <div><p class="muted" style="margin:0 0 6px">${stepTxt(ph)}</p><div class="row"><button class="${!ph.sent&&!ph.ai?'pri':''}" data-gem="${i}">1 · Pošalji u Gemini</button><button class="${(ph.sent||ph.ai)&&!ph.ai?'pri':''}" data-res="${i}">2 · Učitaj rezultat</button><button data-cp="${i}">Kopiraj upit</button><button data-sh="${i}">Podijeli</button></div>
     <details style="margin-top:8px"><summary class="muted">Upit za Gemini (možeš ga urediti)</summary><textarea data-pr="${i}" style="min-height:160px;margin-top:6px">${esc(ph.prompt||buildPrompt(ph))}</textarea><button data-prr="${i}" style="margin-top:6px">Vrati automatski upit</button></details></div>
     ${ph.ai?`<details class="lockw" data-lk="${i}"${ph.comp?'':' open'}><summary>Zaključaj dijelove s fotografije (kuća, zid, stijena)${ph.comp?' – složeno ✓':''}</summary><div id="lock${i}"></div></details>`:''}</div></div>`;});
  v.innerHTML=h;
  $('#addph').onclick=()=>{const f=$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Spremam fotografiju…');const b=await shrink(file,2400);CP.photos.push({id:uid(),label:'',orig:await putBlob(b),ai:null,comp:null,mask:null,al:{dx:0,dy:0,sc:0}});await saveProject(true);photosView(v);};f.click();};
  CP.photos.forEach((ph,i)=>{renderPair(i);if(ph.ai&&!ph.comp)Lock.mount(i);});
  v.querySelectorAll('details[data-lk]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&!d.dataset.m){d.dataset.m=1;Lock.mount(+d.dataset.lk);}}));
  v.querySelectorAll('details[data-lk][open]').forEach(d=>d.dataset.m=1);
  v.querySelectorAll('[data-lab]').forEach(e=>e.oninput=()=>{CP.photos[+e.dataset.lab].label=e.value;saveProject();});
  v.querySelectorAll('[data-delph]').forEach(e=>e.onclick=async()=>{const i=+e.dataset.delph;if(!confirm('Obrisati ovu fotografiju i njen prijedlog?'))return;const ph=CP.photos[i];for(const k of ['orig','ai','comp','mask'])if(ph[k])await DB.del('blobs',ph[k]);CP.photos.splice(i,1);await saveProject(true);photosView(v);});
  v.querySelectorAll('[data-pr]').forEach(e=>e.oninput=()=>{CP.photos[+e.dataset.pr].prompt=e.value;saveProject();});
  v.querySelectorAll('[data-prr]').forEach(e=>e.onclick=()=>{const i=+e.dataset.prr;delete CP.photos[i].prompt;v.querySelector(`[data-pr="${i}"]`).value=buildPrompt(CP.photos[i]);saveProject();});
  v.querySelectorAll('[data-sh]').forEach(e=>e.onclick=async()=>{const ph=CP.photos[+e.dataset.sh];const k=ph.comp||ph.ai||ph.orig;const b=await getBlob(k);shareOrSave(b,(CP.name+'_'+(ph.label||'slika')).replace(/[^\wčćšđžČĆŠĐŽ-]+/g,'_')+(b.type==='image/png'?'.png':'.jpg'),b.type||'image/jpeg');});
  v.querySelectorAll('[data-cp]').forEach(e=>e.onclick=async()=>{const i=+e.dataset.cp;try{await navigator.clipboard.writeText(promptOf(i));toast('Upit kopiran');}catch(err){toast('Kopiranje nije dopušteno – otvori „Upit za Gemini” i kopiraj ručno');}});
  v.querySelectorAll('[data-gem]').forEach(e=>e.onclick=()=>sendGemini(+e.dataset.gem));
  v.querySelectorAll('[data-res]').forEach(e=>e.onclick=()=>{const i=+e.dataset.res;const f=$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Učitavam i poravnavam…',6000);
    const ph=CP.photos[i];if(ph.ai)await DB.del('blobs',ph.ai);if(ph.comp){await DB.del('blobs',ph.comp);ph.comp=null;}ph.ai=await putBlob(await shrink(file,2400));
    try{ph.al=await Lock.autoAlign(i);}catch(err){ph.al={dx:0,dy:0,sc:0};}
    await saveProject(true);photosView(v);toast('Učitano. Sada oboji što mora ostati s fotke i stisni „Složi”.',4000);};f.click();});
  v.querySelectorAll('[data-cmp]').forEach(e=>e.oninput=()=>{const b=document.querySelector(`#pair${e.dataset.cmp} .before`);if(b)b.style.clipPath=`inset(0 ${100-e.value}% 0 0)`;});
}
async function simplePhotos(v){const c=CP.cfg;
  let h=`<div class="card"><div class="row" style="justify-content:space-between"><div><b>${esc(c.how==='opis'?'Tvoj opis':(STYLES[c.style]||STYLES.nizo).n)}</b> <span class="muted">· ${LIGHT[c.light][0]} · oko ${c.area} m²</span></div><button id="splan">Promijeni plan</button></div>
    <details style="margin-top:6px"><summary class="muted">Plan za Gemini</summary><ul style="margin:6px 0 0;padding-left:18px">${planBullets(c).map(b=>`<li>${esc(b)}</li>`).join('')}</ul></details></div>`;
  CP.photos.forEach((ph,i)=>{const done=!!ph.ai;h+=`<div class="card"><div class="pair" id="pair${i}"></div><input type="range" min="0" max="100" value="50" data-cmp="${i}" aria-label="Usporedba prije i poslije" style="margin-top:8px;${done?'':'display:none'}">
    ${done?`<p class="muted" style="margin:6px 0">✓ Gotovo. Povuci klizač: lijevo je sada, desno prijedlog.</p><div class="row"><button data-sv="${i}">Spremi sliku</button><button data-res="${i}">Zamijeni rezultat</button><button data-gem="${i}">Pošalji ponovo</button><button class="icon warn" data-delph="${i}" aria-label="Obriši fotografiju">✕</button></div>`
     :`<p class="muted" style="margin:8px 0">${ph.sent?'Kad Gemini napravi sliku, spremi je na mobitel pa stisni 2.':'Stisni 1. Fotografija i plan idu u Gemini, upit je već složen.'} U izborniku dijeljenja izaberi <b>Gemini</b> – ako ga ne vidiš, povuci red ikona ulijevo.</p>
     <button class="${ph.sent?'':'pri '}big" data-gem="${i}">1 · Pošalji u Gemini</button><button class="${ph.sent?'pri ':''}big" data-res="${i}" style="margin-top:8px">2 · Vrati sliku iz Geminija</button>
     <div class="row" style="margin-top:8px"><button data-cp="${i}">Kopiraj upit</button><button class="icon warn" data-delph="${i}" aria-label="Obriši fotografiju">✕</button></div>`}</div>`;});
  h+=`<button class="big" id="addph">+ Još jedna slika istog dvorišta</button>`;
  v.innerHTML=h;
  $('#splan').onclick=()=>{NAV.tab='postavke';route();};
  $('#addph').onclick=()=>{const f=$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Spremam fotografiju…');const b=await shrink(file,2400);CP.photos.push({id:uid(),label:'',orig:await putBlob(b),ai:null,comp:null,mask:null,al:{dx:0,dy:0,sc:0}});await saveProject(true);simplePhotos(v);};f.click();};
  CP.photos.forEach((ph,i)=>renderPair(i));
  v.querySelectorAll('[data-gem]').forEach(e=>e.onclick=()=>sendGemini(+e.dataset.gem));
  v.querySelectorAll('[data-cp]').forEach(e=>e.onclick=async()=>{try{await navigator.clipboard.writeText(promptOf(+e.dataset.cp));toast('Upit kopiran');}catch(err){toast('Kopiranje nije dopušteno');}});
  v.querySelectorAll('[data-sv]').forEach(e=>e.onclick=async()=>{const ph=CP.photos[+e.dataset.sv];shareOrSave(await getBlob(ph.comp||ph.ai),(CP.name+'_prijedlog').replace(/\s+/g,'_')+'.jpg','image/jpeg');});
  v.querySelectorAll('[data-delph]').forEach(e=>e.onclick=async()=>{const i=+e.dataset.delph;if(!confirm('Obrisati ovu fotografiju i njen prijedlog?'))return;const ph=CP.photos[i];for(const k of ['orig','ai','comp','mask'])if(ph[k])await DB.del('blobs',ph[k]);CP.photos.splice(i,1);await saveProject(true);simplePhotos(v);});
  v.querySelectorAll('[data-res]').forEach(e=>e.onclick=()=>{const i=+e.dataset.res;const f=$('#fileImg');f.onchange=async()=>{const file=f.files[0];f.value='';if(!file)return;toast('Učitavam…');
    const ph=CP.photos[i];if(ph.ai)await DB.del('blobs',ph.ai);if(ph.comp){await DB.del('blobs',ph.comp);ph.comp=null;}ph.ai=await putBlob(await shrink(file,2400));ph.sent=true;
    await saveProject(true);simplePhotos(v);toast('Gotovo. Pogledaj Trošak i Podijeli.',4000);};f.click();});
  v.querySelectorAll('[data-cmp]').forEach(e=>e.oninput=()=>{const b=document.querySelector(`#pair${e.dataset.cmp} .before`);if(b)b.style.clipPath=`inset(0 ${100-e.value}% 0 0)`;});
}
const AI_URL='';
function AIcfg(){try{const c=JSON.parse(localStorage.getItem('msd_ai')||'{}');if(!c.url&&AI_URL)c.url=AI_URL;return c;}catch(e){return {url:AI_URL};}}
function AIon(){const c=AIcfg();return !!(c.url&&c.code);}
function bindAI(){const sv=$('#ai-save');if(!sv)return;
  sv.onclick=()=>{try{localStorage.setItem('msd_ai',JSON.stringify({url:$('#ai-url').value.trim(),code:$('#ai-code').value.trim(),m:$('#ai-m').value}));}catch(e){}toast('Spremljeno na ovom uređaju.');};
  $('#ai-test').onclick=async()=>{const c={url:$('#ai-url').value.trim(),code:$('#ai-code').value.trim()};const st=$('#ai-st');st.textContent='Provjeravam…';
    try{const r=await fetch(c.url.replace(/\/$/,'')+'/status',{headers:{'X-Access-Code':c.code}});const j=await r.json().catch(()=>({}));st.textContent=r.ok?`✓ Radi. Danas ${j.used} od ${j.max} slika.`:r.status===401?'Pristupni kod nije dobar.':'Server se javio s greškom '+r.status+'.';}catch(e){st.textContent='Server nije dostupan.';}};}
function showRender(st){let o=$('#rov');if(!o){o=document.createElement('div');o.id='rov';o.className='ov';document.body.appendChild(o);}
  if(st.wait){o.innerHTML=`<div class="ovb"><p style="margin:0 0 6px"><b>Radim realističnu sliku…</b></p><p class="muted" style="margin:0">Obično 10 do 30 sekundi. Ne zatvaraj aplikaciju.</p></div>`;return;}
  if(st.err){o.innerHTML=`<div class="ovb"><p style="margin:0 0 10px">${esc(st.err)}</p><button class="pri" id="rovx">Zatvori</button></div>`;$('#rovx').onclick=()=>o.remove();return;}
  const u=URL.createObjectURL(st.blob);o.innerHTML=`<div class="ovb wide"><img src="${u}" alt="Realistična slika" style="width:100%;border-radius:10px"><div class="row" style="margin-top:8px"><button class="pri" id="rovs">Spremi / podijeli</button><button id="rovx">Zatvori</button></div></div>`;
  $('#rovs').onclick=()=>shareOrSave(st.blob,(CP.name+'_realisticno').replace(/\s+/g,'_')+'.jpg',st.blob.type||'image/jpeg');$('#rovx').onclick=()=>{URL.revokeObjectURL(u);o.remove();};}
async function aiRender(canvas){const c=AIcfg();if(!c.url||!c.code)return toast('Realistična slika još nije uključena.');
  const W=Math.min(1536,canvas.width),H=Math.round(canvas.height*W/canvas.width),t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').drawImage(canvas,0,0,W,H);
  const ar=W/H,opts=[['1:1',1],['4:3',4/3],['3:4',3/4],['16:9',16/9],['9:16',9/16]].sort((a,b)=>Math.abs(Math.log(a[1]/ar))-Math.abs(Math.log(b[1]/ar)))[0][0];
  const body={contents:[{parts:[{text:buildPrompt({kind:'3d'})},{inline_data:{mime_type:'image/jpeg',data:t.toDataURL('image/jpeg',0.9).split(',')[1]}}]}],generationConfig:{responseModalities:['IMAGE'],imageConfig:{aspectRatio:opts}}};
  showRender({wait:1});
  try{const r=await fetch(c.url.replace(/\/$/,'')+'/render?m='+(c.m==='pro'?'pro':'flash'),{method:'POST',headers:{'Content-Type':'application/json','X-Access-Code':c.code},body:JSON.stringify(body)});
    if(r.status===401)return showRender({err:'Pristupni kod nije dobar. Provjeri ga u Projekt → Realistična slika.'});
    if(r.status===429)return showRender({err:'Današnji broj slika je potrošen. Sutra opet.'});
    const j=await r.json().catch(()=>null);const parts=j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts||[];const im=parts.find(p=>p.inlineData||p.inline_data);
    if(!r.ok||!im)return showRender({err:'Slika nije napravljena'+(r.ok?' (model nije vratio sliku). Pokušaj s drugim pogledom.':' (greška '+r.status+').')});
    const d=im.inlineData||im.inline_data,bin=atob(d.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    const blob=new Blob([u8],{type:d.mimeType||d.mime_type||'image/png'});if(CP.lastRender)await DB.del('blobs',CP.lastRender).catch(()=>{});CP.lastRender=await putBlob(blob);saveProject();showRender({blob});
  }catch(e){showRender({err:'Server nije dostupan. Provjeri internet.'});}}
function stepTxt(ph){if(ph.kind==='3d'&&!ph.ai)return 'Slika iz 3D makete. „Pošalji u Gemini” pretvara je u realističan prikaz istog rasporeda.';if(ph.kind==='plan'&&!ph.ai)return 'Slika tlocrta. Možeš je podijeliti ili poslati u Gemini za uredan crtež.';if(ph.comp)return '✓ Gotovo – prijedlog je zaključan. Možeš na tlocrt ili na list.';if(ph.ai)return 'Korak 3: prstom oboji kuću, zid i stijenu (što mora ostati s fotografije) pa stisni „Složi”.';if(ph.sent)return 'Korak 2: kad Gemini napravi sliku, spremi je i stisni „Učitaj rezultat”.';return 'Korak 1: pošalji fotografiju u Gemini – upit je već složen i kopiran.';}
const promptOf=i=>CP.photos[i].prompt||buildPrompt(CP.photos[i]);
async function renderPair(i){const ph=CP.photos[i],el=$('#pair'+i);if(!el)return;const o=await blobURL(ph.orig),a=await blobURL(ph.comp||ph.ai);
  el.innerHTML=a?`<img src="${a}" alt="Prijedlog"><div class="before" style="clip-path:inset(0 50% 0 0)"><img src="${o}" alt="Sada"></div><span class="lab" style="left:8px">sada</span><span class="lab" style="right:8px">${ph.comp?'prijedlog (zaključano)':'prijedlog'}</span>`:`<img src="${o}" alt="Fotografija">`;}
async function sendGemini(i){const ph=CP.photos[i];ph.sent=true;saveProject();const rv=()=>photosView($('#view'));const text=promptOf(i);try{await navigator.clipboard.writeText(text);}catch(e){}
  const b=await getBlob(ph.orig);const file=new File([b],'fotografija.jpg',{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text});toast('Upit je i kopiran – ako ga Gemini ne prikaže, zalijepi ga.',5000);rv();return;}catch(e){if(e.name==='AbortError')return;}}
  window.open('https://gemini.google.com/app','_blank');toast('Upit kopiran. U Geminiju priloži fotografiju i zalijepi upit.',6000);}

/* ---------- zaključavanje i slaganje ---------- */
const Lock={st:{},
  async mount(i){const ph=CP.photos[i],box=$('#lock'+i);if(!box)return;
    box.innerHTML=`<canvas class="mask" id="lk${i}" aria-label="Oboji dijelove koji ostaju"></canvas>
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

/* Tipka Nazad na mobitelu = korak nazad u aplikaciji, ne izlaz (Mladen 7. 12. 2026.) */
const HB={skip:false};
function hbRoot(){return NAV.view==='home'&&!!document.querySelector('#view #mj')&&!document.querySelector('.ov');}
function hbSync(){const g=history.state&&history.state.msg;
  if(!hbRoot()){if(!g)history.pushState({msg:1},'');}
  else if(g){HB.skip=true;history.back();}}
window.addEventListener('popstate',()=>{if(HB.skip){HB.skip=false;return;}
  const ov=document.querySelector('.ov');
  if(ov)ov.remove();
  else if(window.V3&&V3.active())V3.close();
  else if(NAV.view==='proj'&&CP&&NAV.tab!=='slike'){NAV.tab='slike';route();}
  else if(NAV.view==='home')route();
  else $('#back').onclick();
  setTimeout(hbSync,150);});
document.addEventListener('click',()=>setTimeout(hbSync,150),true);
