/* MS Forge Vrt – odvodnja: kišnica s krova i popločenja, cijev, upojni bunar ili rov, drenaža iza zida i uz ukopani objekt, trošak */
'use strict';
/* tla: k = propusnost (m/s), okvirno; točno daje pokus upijanja */
const SOIL={
 sljunak:{n:'Šljunak, kamenje s pijeskom',k:1e-3},
 pijesak:{n:'Pijesak',k:1e-4},
 pilov:{n:'Pjeskovita ilovača (rahla zemlja)',k:1e-5},
 ilovaca:{n:'Ilovača (masna zemlja)',k:1e-6},
 glina:{n:'Glina (lijepi se, voda stoji)',k:1e-8},
 test:{n:'Izmjereno pokusom upijanja',k:null}};
/* mjerodavni pljusak 1 h, okvirno za 5-godišnji povratni period; točnije: podaci s lokacije */
const RAIN=[[35,'Kontinent (Karlovac, Zagreb, Slavonija)'],[40,'Gorski kraj, Lika'],[45,'Istra, Kvarner'],[50,'Dalmacija (jaki ljetni pljuskovi)']];
const UPOJ={
 bunar:{n:'Upojni bunar (betonski prsteni Ø 1 m u šljunku)'},
 rov:{n:'Upojni rov sa šljunkom 16/32 (širina 0,6 m, dubina 1 m)'},
 kutije:{n:'Upojne kutije (plastični blokovi u filcu)'}};
const WPR={/* cijene: okvirno HR/EU 2026., materijal + rad kad piše „ugradnja“ */
 cijev:{n:'Odvodna cijev PVC DN110/DN125 (oluk → upoj), s ugradnjom',u:'m',od:8,do:16},
 okno:{n:'Revizijsko okno (pjeskolov) PVC Ø 315–400 s poklopcem',u:'kom',od:45,do:110},
 prsten:{n:'Betonski prsten Ø 100 cm, visina 50 cm',u:'kom',od:40,do:75},
 poklopac:{n:'Poklopac bunara (betonski ili lijevani)',u:'kom',od:40,do:100},
 kutija:{n:'Upojna kutija ~300 l (blok)',u:'kom',od:50,do:95},
 sljunak:{n:'Šljunak 16/32 (opran), s dovozom',u:'m³',od:28,do:45},
 filc:{n:'Geotekstil (filc) 150–200 g/m²',u:'m²',od:1,do:3},
 drencijev:{n:'Drenažna cijev DN100 perforirana, s filcom',u:'m',od:2.5,do:5},
 kanal:{n:'Linijski kanal s rešetkom (ulaz, popločenje)',u:'m',od:30,do:70},
 hidro:{n:'Čepasta folija (zaštita hidroizolacije ukopanog zida)',u:'m²',od:4,do:9},
 strojni:{n:'Iskop i zatrpavanje rova/jame mini bagerom',u:'m³',od:12,do:25},
 rad:{n:'Ugradnja drenaže (polaganje, pad, zasip)',u:'m',od:8,do:18}};
const Water={
DEF:{rain:35,rainSrc:'karta',soil:'pilov',rate:'',upoj:'bunar',roof:null,hard:null,wallL:null,wallH:1.2,buried:0,buriedH:2.5,kanal:0,dist:8,on:true},
cfg(){if(!CP.water)CP.water={};const w=CP.water;for(const k in this.DEF)if(!(k in w))w[k]=this.DEF[k];return w;},
area(P){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return Math.abs(a/2);},
/* automatski iz projekta: krov = tlocrt kuće + 10 % strehe; tvrde površine = staze, stepenice, terasa, radovi staza/terasa */
autoRoof(){const H=CP.site&&CP.site.house;return H&&H.length>2?Math.round(this.area(H)*1.1):100;},
autoHard(){let a=0;(CP.items||[]).forEach(o=>{if(o.t==='path')a+=(o.L||0)*(o.W||0);else if(o.t==='stairs'&&typeof stairCalc==='function'){const c=stairCalc(o);a+=c.L*(o.W||1);}});
  if(CP.site&&CP.site.terrace&&CP.site.terrace.length>2)a+=this.area(CP.site.terrace);
  (CP.works||[]).forEach(w=>{if(w.type==='staza'||w.type==='terasa')a+=(w.v&&w.v.m2)||0;});return Math.round(a);},
autoWall(){const w=CP.site&&CP.site.wall;return w?Math.round((w.x1-w.x0)*10)/10:0;},
k(c){if(c.soil==='test'){const r=parseFloat(String(c.rate).replace(',','.'));return r>0?r/100/3600*0.5:null;}return SOIL[c.soil].k;},
/* Manning, puna cijev, n = 0,011 (PVC) */
pipeQ(dn,s){const d=dn*0.94/1000,A=Math.PI*d*d/4,R=d/4;return A*Math.pow(R,2/3)*Math.sqrt(s)/0.011*1000;},
/* upoj: potreban volumen = kiša 1 h − ono što tlo upije za 1 h; dno + pola boka (oprezno) */
upoj(c,V,k){const T=3600;
  if(c.upoj==='bunar'){for(let n=2;n<=8;n++){const h=n*0.5,Vs=h*(Math.PI*0.25+Math.PI*(0.8*0.8-0.25)*0.3),Ai=Math.PI*0.64+Math.PI*1.6*h/2,inf=k*Ai*T;
      if(Vs+inf>=V)return {n,h,cnt:1,Vs,inf,ok:true,dig:Math.PI*0.81*(h+0.3)};}
    const cnt=Math.ceil(V/(4*(Math.PI*0.25+Math.PI*0.39*0.3)+k*(Math.PI*0.64+Math.PI*1.6*2)*T));return {n:8,h:4,cnt:Math.max(2,cnt),ok:false,dig:Math.PI*0.81*4.3*Math.max(2,cnt)};}
  if(c.upoj==='rov'){const w=0.6,d=1,por=0.3;for(let L=2;L<=80;L+=1){const Vs=L*w*d*por,inf=k*(L*w+L*d)*T;if(Vs+inf>=V)return {L,Vs,inf,ok:true,dig:L*w*(d+0.3)};}
    return {L:80,ok:false,dig:80*0.6*1.3};}
  const bv=0.29;for(let n=2;n<=80;n++){const Vs=n*bv,base=n*0.72,inf=k*(base+Math.sqrt(base)*4*0.42/2)*T;if(Vs+inf>=V)return {n,Vs,inf,ok:true,dig:n*0.95};}
  return {n:80,ok:false,dig:80*0.95};},
calc(){const c=this.cfg(),roof=c.roof!=null&&c.roof!==''?+c.roof:this.autoRoof(),hard=c.hard!=null&&c.hard!==''?+c.hard:this.autoHard();
  const Aeff=roof*0.95+hard*0.8,i=+c.rain||35,V=Aeff*i/1000,Q=Aeff*i/3600,k=this.k(c);
  const pipes=[110,125,160].map(dn=>({dn,q:this.pipeQ(dn,0.01)}));const pipe=(pipes.find(p=>p.q*0.7>=Q)||pipes[2]);
  const bad=k==null||k<1e-6,u=bad?null:this.upoj(c,V,k);
  const wallL=c.wallL!=null&&c.wallL!==''?+c.wallL:this.autoWall();
  return {c,roof,hard,Aeff,i,V,Q,k,pipe,bad,u,wallL,wallH:+c.wallH||1.2,buried:+c.buried||0,buriedH:+c.buriedH||2.5,kanal:+c.kanal||0,dist:+c.dist||8};},
lines(){const c=this.cfg();if(!c.on)return [];const r=this.calc(),L=[],add=(key,q,note)=>{q=Math.round(q*10)/10;if(q>0){const p=WPR[key];L.push({key:'vo_'+key+L.length,n:p.n,u:p.u,q,od:q*p.od,do:q*p.do,notes:note?[note]:[],src:'procjena, provjeriti u trgovini'});}};
  add('cijev',r.dist+2,'od oluka do upoja, pad 1–2 %');add('okno',1,'pjeskolov prije upoja');
  if(r.u){if(c.upoj==='bunar'){add('prsten',r.u.n*r.u.cnt,`${r.u.cnt>1?r.u.cnt+' bunara, ':''}dubina ${fmt(r.u.h,1)} m`);add('poklopac',r.u.cnt);add('sljunak',r.u.cnt*r.u.h*Math.PI*0.39*0.3+0.3*r.u.cnt,'oko prstena i na dnu');add('filc',r.u.cnt*Math.PI*1.6*(r.u.h+0.3),'oko šljunka');}
    else if(c.upoj==='rov'){add('sljunak',r.u.L*0.6*1,`rov ${r.u.L} m`);add('filc',r.u.L*(0.6*2+2),'omotati šljunak');add('drencijev',r.u.L,'razdjelna cijev u rovu');}
    else{add('kutija',r.u.n,'upojne kutije');add('filc',r.u.n*1.6+4,'omotati blokove');add('sljunak',r.u.n*0.1+0.5,'podloga 10 cm');}
    add('strojni',r.u.dig,'iskop za upoj');}
  if(r.wallL>0){const H=r.wallH;add('drencijev',r.wallL,`iza zida, pad ${fmt(r.wallL*1,0)} cm na ${fmt(r.wallL,0)} m`);add('sljunak',r.wallL*0.4*H,`drenažni sloj 40 cm × ${fmt(H,1)} m`);add('filc',r.wallL*(H+0.8),'između zemlje i šljunka');add('rad',r.wallL,'drenaža iza zida');}
  if(r.buried>0){add('drencijev',r.buried,'uz temelj ukopanog objekta');add('sljunak',r.buried*0.4*0.5,'oko cijevi');add('filc',r.buried*1.6);add('hidro',r.buried*r.buriedH,'zaštita hidroizolacije');add('rad',r.buried,'drenaža uz temelj');}
  if(r.kanal>0)add('kanal',r.kanal);
  return L;},
summary(){const c=this.cfg();if(!c.on)return '';const r=this.calc();
  const up=r.bad?'tlo slabo upija – odvod u kanal ili spremnik':c.upoj==='bunar'?`upojni bunar ${r.u.cnt>1?r.u.cnt+' × ':''}${fmt(r.u.h,1)} m`:c.upoj==='rov'?`upojni rov ${r.u.L} m`:`${r.u.n} upojnih kutija`;
  return `kiša ${r.i} mm/h na ${Math.round(r.roof+r.hard)} m² = ${fmt(r.V,1)} m³ vode u satu, cijev DN${r.pipe.dn}, ${up}${r.wallL>0?`, drenaža iza zida ${fmt(r.wallL,0)} m`:''}${r.buried>0?`, drenaža uz ukopani zid ${fmt(r.buried,0)} m`:''}`;},
/* najjači sat kiše na lokaciji (Open-Meteo, ERA5, 10 godina) */
async rainFetch(lat,lon){const key='msd_rain_'+lat.toFixed(2)+'_'+lon.toFixed(2);try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&c.v===1)return c;}catch(e){}
  const y=new Date().getFullYear()-1,u=`https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=${y-9}-01-01&end_date=${y}-12-31&hourly=precipitation&daily=precipitation_sum&timezone=auto`;
  let res;try{res=await fetch(u);}catch(e){throw new Error('nema interneta');}const d=await res.json().catch(()=>null);
  if(!res.ok||!d||d.error)throw new Error('podaci o kiši nisu dostupni');const out=this.rainCalc(d.hourly.time,d.hourly.precipitation,d.daily.time,d.daily.precipitation_sum);out.v=1;
  try{localStorage.setItem(key,JSON.stringify(out));}catch(e){}return out;},
rainCalc(ht,hp,dt,dp){const Y={};for(let i=0;i<ht.length;i++){const v=hp[i];if(v==null)continue;const y=ht[i].slice(0,4);if(!Y[y]||v>Y[y].v)Y[y]={v,t:ht[i]};}
  const ys=Object.keys(Y).sort();if(ys.length<5)throw new Error('premalo podataka');let mx=Y[ys[0]];ys.forEach(y=>{if(Y[y].v>mx.v)mx=Y[y];});
  let dmax=0,dd='';for(let i=0;i<dt.length;i++)if(dp[i]>dmax){dmax=dp[i];dd=dt[i];}
  const avg=ys.reduce((a,y)=>a+Y[y].v,0)/ys.length;
  /* ERA5 izglađuje kratke pljuskove (mreža ~30 km): mjerodavno = 1,5 × najjači sat, ne manje od 30 mm */
  return {max:Math.round(mx.v*10)/10,maxT:mx.t.slice(0,10),avg:Math.round(avg*10)/10,day:Math.round(dmax),dayT:dd,n:ys.length,design:Math.max(30,Math.round(mx.v*1.5))};},
rules:['Teren uz kuću pada OD kuće najmanje 2 % (2 cm na metar) prve 3 m – voda nikad ne smije stajati uz zid ni temelj.',
 'Oluk nikad ne izlijevaj uz temelj: cijev s padom 1–2 % do pjeskolova (okna), pa u upoj ili kanal.',
 'Upojni bunar ili rov najmanje 3 m od kuće, 5 m od ukopanog objekta ili podruma, nikad na kosini iznad kuće ni iznad potpornog zida.',
 'Ne odvodi vodu prema susjedu ni na cestu; razmak od međe i septičke jame po lokalnim propisima (pitaj općinu / komunalno poduzeće).',
 'Drenaža iza zida i uz temelj: perforirana cijev na dnu, oko nje šljunak 16/32, sve odvojeno filcom od zemlje; pad najmanje 0,5–1 %, okno za čišćenje na lomovima i svakih 20–25 m.',
 'Drenaža skuplja podzemnu vodu, oluk krovnu – ne spajaj oluk u drenažu uz temelj (jak pljusak tada tjera vodu natrag prema zidu).',
 'Prije gradnje upoja napravi pokus upijanja: rupa 30 × 30 cm, dubina kao dno upoja, natopi vodom, pa izmjeri koliko cm padne u 1 h.'],
safety:['Iskop dublji od 1,25 m: kosina ili razupiranje; nikad ne ulazi u neosiguran rov ili jamu (zatrpavanje).',
 'Betonski prsten Ø 1 m težak je 300–450 kg – postavlja se bagerom ili dizalicom, ne rukama; nitko ne stoji ispod tereta.',
 'Prije kopanja provjeri gdje idu cijevi i kabeli (voda, struja, plin, odvod, telefon).',
 'Otvoreni bunar uvijek pokrij nosivim poklopcem – opasnost za djecu i životinje.'],
fld(id,lab,val,step,min,max,ph){return `<div><label for="${id}">${lab}</label><input type="number" id="${id}" value="${val==null?'':val}" step="${step}" min="${min}" max="${max}" inputmode="decimal"${ph!=null?` placeholder="${ph}"`:''}></div>`;},
card(){const c=this.cfg(),r=this.calc(),loc=CP.cfg&&CP.cfg.lat!=null;
  const sel=(id,obj,v)=>`<select id="${id}">${Object.entries(obj).map(([k,x])=>`<option value="${k}"${k===v?' selected':''}>${esc(x.n)}</option>`).join('')}</select>`;
  let up='';if(r.bad)up=`<div class="calc"><b>Tlo slabo upija</b> (${r.k==null?'upiši rezultat pokusa':'k ≈ '+r.k.toExponential(0)+' m/s'}). Upojni bunar ovdje ne radi – voda ostaje u jami.<br>Rješenja: odvod u javni kanal ili jarak (uz dozvolu), spremnik kišnice za zalijevanje s preljevom, ili plitki upojni rov preko velike površine. Pitaj općinu kamo smiješ ispustiti oborinsku vodu.</div>`;
  else if(c.upoj==='bunar')up=`<div class="calc">Upojni bunar: <b>${r.u.cnt>1?r.u.cnt+' bunara × ':''}${r.u.n} prstena = dubina ${fmt(r.u.h,1)} m</b>${r.u.ok?` · prima ${fmt(r.u.Vs,1)} m³ + tlo upije ${fmt(r.u.inf,1)} m³ u satu`:' – jedan bunar nije dovoljan'}<br><span class="muted">Oko prstena 30 cm šljunka 16/32, na dnu 30 cm šljunka, gore filc i poklopac. Dno bunara najmanje 1 m iznad podzemne vode.</span></div>`;
  else if(c.upoj==='rov')up=`<div class="calc">Upojni rov: <b>${r.u.L} m</b> × 0,6 m × 1 m dubine${r.u.ok?'':' – ni 80 m nije dosta, tlo slabo upija'}<br><span class="muted">Šljunak 16/32 omotan filcom, u sredini perforirana cijev; vrh rova 30 cm zemlje i trava.</span></div>`;
  else up=`<div class="calc">Upojne kutije: <b>${r.u.n} kom</b> (~${fmt(r.u.n*0.29,1)} m³), u jednom ili dva reda, 80 cm zemlje iznad (ili po uputi proizvođača za promet).</div>`;
  return `<div class="card" id="wcard"><h2>Odvodnja – kamo ide voda</h2>
   <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="w-on"${c.on?' checked':''}> Uključi u količine i trošak</label>
   <div class="f">${this.fld('w-roof','Krov (m²)',c.roof,1,0,2000,r.roof)}${this.fld('w-hard','Popločenje, staze, terasa (m²)',c.hard,1,0,2000,r.hard)}</div>
   <p class="muted">Prazno = iz projekta (krov ${r.roof} m² iz tlocrta kuće + streha, popločenje ${r.hard} m² s tlocrta).</p>
   <div class="f"><div><label for="w-rain">Jaki pljusak (mm u 1 h)</label><select id="w-rain">${RAIN.map(([v,n])=>`<option value="${v}"${+c.rain===v&&c.rainSrc!=='lok'?' selected':''}>${v} mm – ${esc(n)}</option>`).join('')}${c.rainSrc==='lok'?`<option value="${c.rain}" selected>${c.rain} mm – s lokacije</option>`:''}</select></div>
    <div><label for="w-soil">Tlo</label>${sel('w-soil',SOIL,c.soil)}</div></div>
   ${loc?`<div class="row"><button id="w-rf">🌧 Najjači pljusak na lokaciji (10 god.)</button></div><div id="w-rinfo" class="muted">${c.rainInfo?esc(c.rainInfo):''}</div>`:'<p class="muted">Uz lokaciju projekta aplikacija može dohvatiti najjače kiše zadnjih 10 godina.</p>'}
   ${c.soil==='test'?`<div class="f">${this.fld('w-rate','Pokus: pad vode (cm u 1 h)',c.rate,0.5,0,200)}</div>`:''}
   <div class="calc">Mjerodavno: <b>${Math.round(r.roof+r.hard)} m²</b> × <b>${r.i} mm/h</b> = <b>${fmt(r.V,1)} m³</b> vode u satu (${fmt(r.Q,1)} l/s)<br>
   Cijev od oluka: <b>DN${r.pipe.dn}</b> s padom 1 % (nosi ~${fmt(r.pipe.q,1)} l/s puna, računano do 70 %)</div>
   <div class="f"><div><label for="w-up">Kamo s vodom</label>${sel('w-up',UPOJ,c.upoj)}</div>${this.fld('w-dist','Cijev od kuće do upoja (m)',c.dist,1,3,100)}</div>
   ${up}
   ${(CP.works||[]).some(w=>w.type==='drenaza')?'<p class="muted"><b>Pazi:</b> u Dodatnim radovima već imaš „Drenažu” – ako je to ista drenaža, obriši je tamo da se ne zbraja dvaput.</p>':''}
   <h3>Drenaža</h3><div class="f">${this.fld('w-wl','Iza kamenog/potpornog zida (m)',c.wallL,0.5,0,300,r.wallL)}${this.fld('w-wh','Visina zida (m)',c.wallH,0.1,0.3,6)}
    ${this.fld('w-bl','Uz ukopani zid objekta (m)',c.buried,0.5,0,300)}${this.fld('w-bh','Visina ukopanog dijela (m)',c.buriedH,0.1,0.5,6)}${this.fld('w-kn','Linijski kanal s rešetkom (m)',c.kanal,0.5,0,100)}</div>
   ${r.wallL>0?`<p class="muted">Iza zida: cijev DN100 na dnu (iznad temelja), šljunak 40 cm cijelom visinom, filc prema zemlji, izlaz cijevi na kraju zida ili u upoj; pad ${fmt(r.wallL,0)} cm na ${fmt(r.wallL,0)} m (1 %).</p>`:''}
   ${r.buried>0?`<p class="muted">Ukopani objekt: hidroizolacija + čepasta folija na zidu, drenaža uz temelj (ne iznad razine poda), voda iz nje u okno pa u upoj ili kanal – nikad natrag prema objektu.</p>`:''}
   <p class="muted">Pravila iz opće prakse – <b>čekaju Mladenovu potvrdu</b> (kako on radi temelj, drenažu i kamo vodi vodu).</p>
   <h3>Pravila</h3>${this.rules.map(t=>`<p class="muted">• ${esc(t)}</p>`).join('')}
   <h3>Sigurnost</h3>${this.safety.map(t=>`<p class="muted">• ${esc(t)}</p>`).join('')}
   <p class="muted">Izračun je okvirni (pljusak 1 h, tlo upija dnom i pola boka). Za veće površine ili loše tlo – hidrotehnički proračun projektanta. Kiša: Open-Meteo (ERA5, CC BY 4.0).</p></div>`;},
bindCard(redraw){const c=this.cfg(),num=(id,key,empty)=>{const e=$('#'+id);if(!e)return;e.onchange=()=>{const s=String(e.value).trim().replace(',','.');c[key]=s===''&&empty?null:(parseFloat(s)||0);saveProject();redraw();};};
  num('w-roof','roof',1);num('w-hard','hard',1);num('w-wl','wallL',1);num('w-wh','wallH');num('w-bl','buried');num('w-bh','buriedH');num('w-kn','kanal');num('w-dist','dist');
  const rt=$('#w-rate');if(rt)rt.onchange=()=>{c.rate=rt.value;saveProject();redraw();};
  const on=$('#w-on');if(on)on.onchange=()=>{c.on=on.checked;saveProject();redraw();};
  const so=$('#w-soil');if(so)so.onchange=()=>{c.soil=so.value;saveProject();redraw();};
  const up=$('#w-up');if(up)up.onchange=()=>{c.upoj=up.value;saveProject();redraw();};
  const rn=$('#w-rain');if(rn)rn.onchange=()=>{c.rain=+rn.value;c.rainSrc=rn.selectedOptions[0].textContent.includes('lokacije')?'lok':'karta';saveProject();redraw();};
  const rf=$('#w-rf');if(rf)rf.onclick=async()=>{const inf=$('#w-rinfo');inf.textContent='Dohvaćam kiše za 10 godina…';rf.disabled=true;
    try{const d=await this.rainFetch(+CP.cfg.lat,+CP.cfg.lon);c.rain=d.design;c.rainSrc='lok';
      c.rainInfo=`${d.n} godina: najjači sat ${fmt(d.max,1)} mm (${d.maxT}), prosjek najjačeg sata ${fmt(d.avg,1)} mm, najkišniji dan ${d.day} mm (${d.dayT}). Podaci su izglađeni (mreža ~30 km), pa je mjerodavno 1,5 × najjači sat = ${d.design} mm/h.`;
      saveProject();redraw();}catch(e){inf.textContent='Nije uspjelo: '+e.message+'. Ostaje vrijednost s karte.';rf.disabled=false;}};}
};
