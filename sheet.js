/* MS Forge Vrt – količine, trošak i gotov list */
'use strict';
const Sheet={
lines(){const L=[];const add=(key,q,note)=>{if(q>0)L.push({key,q,note});};let plants={};
  CP.items.forEach(o=>{
    if(o.t==='stairs'){const c=stairCalc(o);if(o.kind==='blokovi')add('blok',c.n,`stepenice ${c.n} × ${Math.round(c.R*100)} cm, blok ≈ ${c.kg} kg`);else add('staza',+(c.L*o.W).toFixed(1),`stepenice (${STAIR_KIND[o.kind].n.toLowerCase()})`);}
    else if(o.t==='path')add('staza',+(o.L*o.W).toFixed(2));
    else if(o.t==='block')add('blok',1,'ukrasni blok');
    else if(o.t==='tree')add('stablo',1,o.sp);else if(o.t==='shrub')add('grm',1,o.sp);
    else if(o.t==='bed'){const m2=o.w*o.h*0.8;add('priprema',+m2.toFixed(1),o.sp);add('trajnica',Math.round(m2*7),o.sp);plants[o.sp]=(plants[o.sp]||0)+Math.round(m2*7);}
});
  (CP.works||[]).forEach(w=>{const v=w.v||{};
    if(w.type==='suhozid')add('suhozid',(v.d||0)*(v.v||0),'suhozid');else if(w.type==='potporni')add('potporni',(v.d||0)*(v.v||0),'potporni zid');
    else if(w.type==='drenaza')add('drenaza',v.d||0);else if(w.type==='staza')add('staza',v.m2||0,'kamena staza');else if(w.type==='terasa')add('staza',v.m2||0,'kamena terasa');
    else if(w.type==='corten')add('corten',v.d||0);else if(w.type==='gredica'){add('priprema',v.m2||0,'gredica');add('zemlja',+((v.m2||0)*0.25).toFixed(1),'gredica 25 cm');}
    else if(w.type==='iskop'){add('iskop',v.m3||0);if(v.odvoz)add('odvoz',v.m3||0);}});
  // spoji iste stavke
  const m={};const LL=Light.lines();L.forEach(l=>{if(!m[l.key])m[l.key]={key:l.key,q:0,notes:[]};m[l.key].q+=l.q;if(l.note&&!m[l.key].notes.includes(l.note))m[l.key].notes.push(l.note);});
  return Object.values(m).map(x=>{const p=PRICES[x.key];return Object.assign(x,{n:p.n,u:p.u,od:x.q*p.od,do:x.q*p.do,src:p.src});}).concat(LL,Water.lines());},
simpleLines(){const c=CP.cfg,A=Math.max(10,+c.area||100),st=c.style,L=[],r1=x=>Math.round(x*10)/10;
  const add=(key,q,note)=>{if(q>0){const p=PRICES[key];L.push({key,q,notes:note?[note]:[],n:p.n,u:p.u,od:q*p.od,do:q*p.do,src:p.src});}};
  const k={malo:0.6,srednje:1,novo:1.6}[c.bold]||1;const bed=(st==='kamen'||st==='nord'?0.18:st==='lako'?0.2:0.3)*k;
  add('priprema',r1(A*bed),'gredice');add('trajnica',Math.round(A*bed*6),'oko 6 po m²');add('zemlja',r1(A*bed*0.15),'15 cm u gredicama');
  if(c.bold!=='malo')add('staza',r1(A*(st==='mod'?0.15:0.1)*(c.bold==='novo'?2.5:1)),c.bold==='novo'?'nove staze i mjesto za sjedenje':'staza ili šljunčana površina');
  add('grm',Math.max(2,Math.round(A/15)));add('stablo',Math.max(1,Math.round(A/80)));
  add('blok',Math.round(A/(st==='kamen'?20:st==='nord'||st==='suma'?40:80)),'ukrasni kamen');
  if(st==='mod'||st==='nord')add('corten',r1(Math.sqrt(A)*2),'rub gredica');
  add('rasvjeta',Math.max(2,Math.round(A/30)));return L;},
totals(){const ls=CP.mode==='simple'?this.simpleLines():this.lines();const od=ls.reduce((s,l)=>s+l.od,0)*1.1,dd=ls.reduce((s,l)=>s+l.do,0)*1.1;return {ls,od,dd};},
warnings(){const W=[],s=CP.site;
  if(s.wall&&CP.lv.wallH>1)W.push(`Kameni zid je viši od 1 m (${fmt(CP.lv.wallH)} m): po Pravilniku o jednostavnim građevinama potporni zid do 1 m ne treba glavni projekt – za viši provjeri s projektantom.`);
  CP.items.filter(o=>o.t==='stairs').forEach(o=>{const c=stairCalc(o);if(o.kind==='blokovi'&&c.kg>150)W.push(`Stepenice: blok ≈ ${c.kg} kg – postavljanje bagerom ili kranom.`);});
  if(CP.cfg.light==='sjena'&&CP.items.some(o=>o.t==='bed'&&/sunce/.test(o.sp)))W.push('Dvorište je u sjeni, a na tlocrtu su biljke za sunce – zamijeni ih paprati, kukurijekom, ždralinjakom ili šašem.');
  if(CP.photos.some(p=>p.ai&&!p.comp))W.push('Neki prijedlozi nisu zaključani: kuća i zid na njima su AI, ne s fotografije.');
  return W;},
simpleCostView(v){const {ls,od,dd}=this.totals(),c=CP.cfg;const pl=plantSuggest(c.light,c.style,c);
  const tag=p=>{const s=Clim.stat(p,c);return [s==='auto'?'<span class="pill">domaća</span>':'',s==='mraz'?'<span class="pill r">osjetljiva na mraz</span>':'',p[5]?'<span class="pill r">otrovna</span>':''].join('')+(s==='mraz'?`<div class="muted">${esc(Clim.note(p,c))}</div>`:'');};
  v.innerHTML=`<div class="grid2"><div class="card"><h2>Okvirni trošak za oko ${c.area} m²</h2>
   <div class="calc" style="font-size:17px">Ukupno s 10 % nepredviđenog: <b>${Math.round(od).toLocaleString('hr-HR')}–${Math.round(dd).toLocaleString('hr-HR')} €</b></div>
   <table style="margin-top:8px"><tbody>${ls.map(l=>`<tr><td>${esc(l.n)}${l.notes.length?`<div class="muted">${esc(l.notes.join(', '))}</div>`:''}</td><td class="n">${fmt(l.q,l.q%1?1:0)} ${l.u}</td><td class="n">${Math.round(l.od).toLocaleString('hr-HR')}–${Math.round(l.do).toLocaleString('hr-HR')} €</td></tr>`).join('')}</tbody></table>
   <p class="muted">Okvirno, prema veličini dvorišta i stilu, cijene HR 2026. s radom. Ako radiš sam, trošak je bliže donjoj granici. Točan troškovnik daje profesionalni način (tlocrt i mjere).</p></div>
   <div class="card"><h2>Biljke za ${LIGHT[c.light][0].toLowerCase()}</h2>${pl.map(p=>`<div style="border-bottom:1px solid var(--line);padding:6px 0"><b>${esc(p[0])}</b> <span class="muted"><i>${esc(p[1])}</i> · ${esc(p[2])}</span><div class="muted">${esc(p[4])}</div>${tag(p)}</div>`).join('')}
   <p class="muted">${esc(Clim.line(c))}. Otrovne biljke nisu za mjesto gdje se igraju djeca i psi. Vrste s EU popisa invazivnih ne predlažemo.</p></div></div>`;},
costView(v){if(CP.mode==='simple')return this.simpleCostView(v);const {ls,od,dd}=this.totals();
  v.innerHTML=`<div class="grid2"><div class="card"><h2>Količine i okvirni trošak</h2>
   <table><thead><tr><th>Stavka</th><th class="n">Količina</th><th class="n">€ od–do</th></tr></thead><tbody>${ls.map(l=>`<tr><td>${esc(l.n)}${l.notes.length?`<div class="muted">${esc(l.notes.slice(0,3).join(', '))}</div>`:''}</td><td class="n">${fmt(l.q,l.q%1?1:0)} ${l.u}</td><td class="n">${Math.round(l.od).toLocaleString('hr-HR')}–${Math.round(l.do).toLocaleString('hr-HR')}</td></tr>`).join('')||'<tr><td colspan="3" class="muted">Dodaj predmete na tlocrt ili radove ispod.</td></tr>'}</tbody></table>
   <div class="calc">Ukupno s 10 % nepredviđenog: <b>${Math.round(od).toLocaleString('hr-HR')}–${Math.round(dd).toLocaleString('hr-HR')} €</b><br><span class="muted">Cijene HR 2026., okvirno, s radom. Ako radiš sam, rad otpada i trošak je bliže donjoj granici.</span></div></div>
   <div class="card"><h2>Dodatni radovi</h2><div id="works"></div><div class="row" style="margin-top:8px"><select id="wt">${Object.entries(TYPES).map(([k,t])=>`<option value="${k}">${t.n}</option>`).join('')}</select><button id="wadd">Dodaj</button></div>
   <h3>Što provjeriti</h3>${this.warnings().map(w=>`<p class="muted">• ${esc(w)}</p>`).join('')}
   <label for="chk">Moje napomene (idu na list, svaka u svoj red)</label><textarea id="chk">${esc((CP.checks||[]).join('\n'))}</textarea></div></div>`;
  const wd=$('#works');wd.innerHTML=(CP.works||[]).map((w,i)=>{const t=TYPES[w.type];return `<div style="border-bottom:1px solid var(--line);padding:6px 0"><div class="row" style="justify-content:space-between"><b>${esc(t.n)}</b><button class="icon warn" data-wd="${i}" aria-label="Ukloni">✕</button></div><div class="f">${t.f.map(([k,lab,def])=>`<div><label>${esc(lab)}</label><input type="number" step="0.1" data-w="${i}" data-k="${k}" value="${w.v[k]??def}"></div>`).join('')}</div></div>`;}).join('')||'<p class="muted">Npr. drenaža, suhozid, terasa, iskop.</p>';
  $('#wadd').onclick=()=>{const t=$('#wt').value,v={};TYPES[t].f.forEach(([k,,d])=>v[k]=d);CP.works.push({type:t,v});saveProject();this.costView(v0());};
  wd.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{CP.works.splice(+b.dataset.wd,1);saveProject();this.costView(v0());});
  wd.querySelectorAll('[data-w]').forEach(e=>e.onchange=()=>{CP.works[+e.dataset.w].v[e.dataset.k]=parseFloat(String(e.value).replace(',','.'))||0;saveProject();this.costView(v0());});
  $('#chk').oninput=e=>{CP.checks=e.target.value.split('\n').map(s=>s.trim()).filter(Boolean);saveProject();};
  v.insertAdjacentHTML('beforeend',Light.card());Light.bindCard(()=>this.costView(v0()));
  v.insertAdjacentHTML('beforeend',Water.card());Water.bindCard(()=>this.costView(v0()));},
async listView(v){const S=CP.mode==='simple';v.innerHTML=`<div class="card"><h2>${S?'Podijeli prijedlog':'Gotov list'}</h2><p class="muted">${S?'Prije i poslije, plan, okvirni trošak i biljke na jednoj slici. Pošalji je majstoru, ukućanima ili si je spremi.':'Fotografije sada/prijedlog, tlocrt, 3D, količine, trošak i što provjeriti – na jednoj slici za slanje ili ispis.'}</p>
   <div class="row">${S?'':'<label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="l3d" checked> s 3D pogledom</label>'}<button class="pri${S?' big':''}" id="lgen">Napravi sliku za slanje</button></div></div><div id="lout"></div>`;
  $('#lgen').onclick=async()=>{$('#lout').innerHTML='<p class="muted">Slažem…</p>';try{const b=await this.make(!S&&$('#l3d').checked);const u=URL.createObjectURL(b);
    $('#lout').innerHTML=`<div class="card"><div class="row" style="margin-bottom:10px"><button class="pri" id="lsh">Podijeli / spremi</button></div><img src="${u}" alt="Gotov list" style="width:100%;border-radius:10px;border:1px solid var(--line)"></div>`;
    $('#lsh').onclick=()=>shareOrSave(b,(CP.name+'_prijedlog').replace(/\s+/g,'_')+'.jpg','image/jpeg');}catch(e){$('#lout').innerHTML=`<p class="muted">Nije uspjelo: ${esc(e.message)}</p>`;}};},
async make(with3d){
  const W=1080,M=40,CW=W-2*M,c=document.createElement('canvas');c.width=W;c.height=9000;const x=c.getContext('2d');x.fillStyle='#F6F4EE';x.fillRect(0,0,W,c.height);let y=M;
  const F=(w,s)=>`${w} ${s}px system-ui,-apple-system,Segoe UI,Roboto,sans-serif`;const INK='#20241e',GR='#6e7068',MOSS='#345c40';
  const text=(t,font,col,lh,maxw)=>{x.font=font;x.fillStyle=col;const words=String(t).split(' ');let line='';for(const w of words){const tt=(line+' '+w).trim();if(x.measureText(tt).width>(maxw||CW)&&line){x.fillText(line,M,y);y+=lh;line=w;}else line=tt;}if(line){x.fillText(line,M,y);y+=lh;}};
  const label=t=>{y+=6;text(t,F(650,27),MOSS,40);};
  const pic=async src=>{if(!src)return;const im=await loadImg(src);const h=Math.round(CW*im.height/im.width);x.drawImage(im,M,y-24,CW,h);y+=h+14;};
  const SIM=CP.mode==='simple';
  y+=24;text(CP.name+' · uređenje dvorišta',F(650,44),INK,58);text(`Prijedlog${CP.cfg.place?' · '+CP.cfg.place:''} · ${new Date().toLocaleDateString('hr-HR')} · MS Forge Dom`,F(400,22),GR,44);
  for(const ph of CP.photos){if(!ph.ai&&!ph.comp)continue;label((ph.label||'Pogled').toUpperCase());text('sada',F(400,22),GR,30);await pic(await blobURL(ph.orig));text('prijedlog'+(ph.comp?' (kuća i zid s fotografije)':''),F(400,22),GR,30);await pic(await blobURL(ph.comp||ph.ai));}
  if(SIM){label('PLAN');for(const b of planBullets(CP.cfg))text('• '+b,F(400,24),INK,34);}
  if(!SIM){label('TLOCRT');const hold=Plan.svg;const hd=document.createElement('div');hd.style.cssText='position:fixed;left:-9999px;top:0;width:1200px;height:900px';const hs=document.createElementNS('http://www.w3.org/2000/svg','svg');hd.appendChild(hs);document.body.appendChild(hd);Plan.svg=hs;
  try{await pic(URL.createObjectURL(await Plan.png(2000)));}finally{hd.remove();Plan.svg=hold;}}
  if(with3d&&window.V3){try{label('3D MAKETA (približno)');await pic(await V3.snapshot('Iz zraka',1600,1000));}catch(e){}}
  const {ls,od,dd}=this.totals();label(SIM?`OKVIRNI TROŠAK (OKO ${CP.cfg.area} M²)`:'KOLIČINE I OKVIRNI TROŠAK');
  for(const l of ls){x.font=F(400,25);x.fillStyle=INK;x.fillText(l.n,M,y);const r=`${fmt(l.q,l.q%1?1:0)} ${l.u} · ${Math.round(l.od)}–${Math.round(l.do)} €`;x.font=F(650,25);x.fillText(r,W-M-x.measureText(r).width,y);y+=12;x.fillStyle='#ddd8cc';x.fillRect(M,y,CW,1);y+=30;}
  x.font=F(650,28);x.fillStyle=INK;const tt=`Ukupno (+10 %): ${Math.round(od).toLocaleString('hr-HR')}–${Math.round(dd).toLocaleString('hr-HR')} €`;x.fillText(tt,M,y);y+=40;text('Cijene HR 2026., okvirno, s radom.',F(400,21),GR,34);
  if(SIM){label('BILJKE');for(const p of plantSuggest(CP.cfg.light,CP.cfg.style,CP.cfg))text(`• ${p[0]} (${p[1]})${p[5]?' – otrovna':''}${Clim.stat(p,CP.cfg)==='mraz'?' – osjetljiva na mraz':''}`,F(400,24),INK,34);text(Clim.line(CP.cfg),F(400,22),GR,32);}
  if(!SIM&&Light.list().length){label('RASVJETA');text('• '+Light.summary(),F(400,24),INK,34);}
  if(!SIM&&Water.cfg().on){label('ODVODNJA');text('• '+Water.summary(),F(400,24),INK,34);}
  const chk=SIM?[]:[...this.warnings(),...(CP.checks||[])];if(chk.length){label('PROVJERITI');for(const w of chk)text('• '+w,F(400,24),INK,34);}
  y+=M;const out=document.createElement('canvas');out.width=W;out.height=y;out.getContext('2d').drawImage(c,0,0);return canvasBlob(out,'image/jpeg',0.9);}
};
const v0=()=>$('#view');
