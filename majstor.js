/* MS Forge Dom – modul Majstor v0.2: početna, pretraga, kategorije, vodiči, upozorenja, plin, kalkulatori, rječnik,
   Moja kuća (podaci o kući, dokumenti, obavljeni radovi, podsjetnici). Bez interneta i bez troška; sve samo na uređaju. */
'use strict';
const Majstor=(()=>{
  const T=M_TXT.hr;
  const st={stack:[]}; // [{s:'home'|'list'|'guide'|'gas'|'calc'|'dict', ...}]
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
  const ic=(d,col)=>`<div class="ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="${col||'#2F5D45'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg></div>`;
  const eur=g=>g.trosakEUR.do?`${g.trosakEUR.od}–${g.trosakEUR.do} €`:'0 €';
  const risk=r=>{const k=M_RISK[r];return `<span class="pill" style="background:${k.b};color:${k.c};font-weight:600">${k.n}</span>`;};
  const OBJ={'':['Nije odabrano',[]],kamena:['Stara kamena kuća',['kamena','stara']],austro:['Austrougarska gradska zgrada',['stara','zgrada']],zgrada6080:['Zgrada 1960.–1980.',['zgrada6080','zgrada','stara']],
    kontinent:['Obiteljska kuća 1970.–2000.',[]],novogradnja:['Novogradnja',['novogradnja']],montazna:['Montažna ili drvena kuća',[]]};
  let obj='';try{obj=localStorage.getItem('msdom-obj')||'';}catch(e){}
  const acked={};

  function open(){st.stack=[{s:'home'}];NAV.view='majstor';render();}
  function back(){if(st.stack.length>1){st.stack.pop();render();return true;}return false;}
  function go(o){st.stack.push(o);render();}
  function render(){const v=$('#view');$('#main').scrollTop=0;$('#tabs').style.display='none';const top=st.stack[st.stack.length-1];
    ({home,list,guide,gas,calc,dict,kuca,docs,folder,works,workForm,rems}[top.s])(v,top);}

  /* M1 početna */
  function home(v){setHeader(T.title,true);
    v.innerHTML=`<button class="big" id="mgas" style="background:${M_RISK.crveno.b};color:${M_RISK.crveno.c};border-color:#efb8b3;margin-bottom:12px">⚠ ${T.gas}</button>
     <div class="card"><label for="mq" style="font-size:15px;color:var(--ink);font-weight:650">${T.search}</label><input type="text" id="mq" placeholder="${T.searchPh}" autocomplete="off" enterkeyhint="search">
      <button class="lnk" id="mph" style="text-align:left">📷 ${T.photo} <span class="muted">– ${T.photoSoon}</span></button></div>
     <h3>${T.cats}</h3><div class="styles" id="mcats">${M_CATS.map(c=>{const n=M_GUIDES.filter(g=>g.kategorija===c.id).length;return `<button class="sc" data-c="${c.id}" style="padding:10px;flex-direction:row;gap:10px;align-items:center">${ic(c.ic)}<div><b style="padding:0">${c.n}</b><span style="padding:0">${n?`${n} ${n===1?'vodič':'vodiča'}`:'uskoro'}</span></div></button>`;}).join('')}</div>
     <h3>Alati</h3><div class="grid2"><button class="card mod" id="mcalc" style="text-align:left;margin:0">${ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>')}<div><b>${T.calcs}</b><div class="muted">boja, pločice, fuga, silikon</div></div></button>
      <button class="card mod" id="mdict" style="text-align:left;margin:0">${ic('<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6M8 12h6"/>')}<div><b>${T.dict}</b><div class="muted">štekda, dihtung, holšraf…</div></div></button></div>
     <div id="mkuca"></div>
     <p class="muted" style="text-align:center">${T.disclaimer}</p>`;
    $('#mgas').onclick=()=>go({s:'gas'});
    $('#mph').onclick=()=>$('#mq').focus();
    $('#mq').addEventListener('keydown',e=>{if(e.key==='Enter'){const q=e.target.value.trim();if(q)go({s:'list',q});}});
    $('#mq').addEventListener('change',e=>{const q=e.target.value.trim();if(q&&st.stack[st.stack.length-1].s==='home')go({s:'list',q});});
    v.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>go({s:'list',c:b.dataset.c}));
    $('#mcalc').onclick=()=>go({s:'calc',k:'boja'});$('#mdict').onclick=()=>go({s:'dict'});
    homeHouse();
  }
  async function homeHouse(){await K.load();const due=dueList();const el=$('#mkuca');if(!el)return;
    el.innerHTML=`<h3>${T.myHouse}</h3><button class="card mod" id="mk" style="text-align:left;width:100%">${ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>')}<div style="flex:1"><b>${K.h.tip?esc(M_HOUSE.tip[K.h.tip]):T.houseSet}</b>
      <div class="muted">${K.works.length} ${K.works.length===1?'obavljen rad':'obavljenih radova'} · ${K.docCount()} ${T.docsShort}</div>
      ${due.length?`<div style="margin-top:4px"><span class="pill r">🔔 ${due.length} ${due.length===1?'podsjetnik':'podsjetnika'} na redu</span></div>`:''}</div><span aria-hidden="true">›</span></button>`;
    $('#mk').onclick=()=>go({s:'kuca'});}

  /* pretraga: naslov, ključne riječi, rječnik */
  function search(q){const w=norm(q).split(/\s+/).filter(x=>x.length>1);if(!w.length)return [];
    const dictHits=M_DICT.filter(d=>w.some(x=>norm(d[0]).includes(x)||x.includes(norm(d[0])))).map(d=>d[2]).filter(Boolean);
    return M_GUIDES.map(g=>{const hay=norm(g.naslov.hr+' '+g.kljucne.join(' '));let s=0;w.forEach(x=>{if(hay.includes(x))s+=2;else if(x.length>5&&hay.includes(x.slice(0,x.length-2)))s+=1;});if(dictHits.includes(g.id))s+=3;return [s,g];})
      .filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);}

  /* M2 popis */
  function list(v,o){const cat=o.c&&M_CATS.find(c=>c.id===o.c);const isGas=!cat&&/plin|bojler/.test(norm(o.q));const gs=cat?M_GUIDES.filter(g=>g.kategorija===o.c):isGas?[]:search(o.q);
    setHeader(cat?cat.n:'Rezultati',true);
    let h=o.q?`<p class="muted">Traženo: „${esc(o.q)}”</p>`:'';
    if(!gs.length&&!isGas)h+=`<div class="card">${T.noResults}</div>`;
    h+=gs.map(g=>`<div class="card proj" data-g="${g.id}"><div style="flex:1"><b>${esc(g.naslov.hr)}</b><div style="margin-top:4px">${risk(g.rizik)}<span class="pill">⏱ ${g.vrijemeMin} min</span><span class="pill">${eur(g)}</span></div></div><span aria-hidden="true">›</span></div>`).join('');
    if(cat&&M_PLANNED[cat.id]&&M_PLANNED[cat.id].length)h+=`<h3>Uskoro</h3><div class="card soon"><ul style="margin:0;padding-left:18px">${M_PLANNED[cat.id].map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="muted" style="margin:6px 0 0">${T.soonGuides}</p></div>`;
    if(isGas)h=`<button class="big" id="mgas2" style="background:${M_RISK.crveno.b};color:${M_RISK.crveno.c};border-color:#efb8b3;margin-bottom:12px">⚠ ${T.gas}</button>`+h;
    v.innerHTML=h;v.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>go({s:'guide',id:e.dataset.g}));if($('#mgas2'))$('#mgas2').onclick=()=>go({s:'gas'});}

  /* M3 vodič + M4 upozorenje */
  function guide(v,o){const g=M_GUIDES.find(x=>x.id===o.id);setHeader(g.naslov.hr,true);const R=M_RISK[g.rizik];
    if(g.rizik==='narancasto'&&!acked[g.id]){
      v.innerHTML=`<div class="card" style="border:2px solid ${R.c};background:${R.b}"><h2 style="color:${R.c}">⚠ Oprez – ${esc(g.naslov.hr)}</h2>
        <ul style="padding-left:18px;margin:6px 0 10px">${g.upozorenja.map(u=>`<li style="margin-bottom:6px">${esc(u)}</li>`).join('')}</ul>
        <p style="margin:0 0 10px"><b>${T.disclaimer}</b></p><button class="pri big" id="mack" style="background:${R.c};border-color:${R.c}">${T.understand}</button></div>`;
      $('#mack').onclick=()=>{acked[g.id]=1;render();};return;}
    const notes=(OBJ[obj]||OBJ[''])[1].map(k=>g.tip_objekta_napomene[k]).filter(Boolean);
    const done=o.done||(o.done={});
    v.innerHTML=`<div class="card" style="border-left:6px solid ${R.c}"><div>${risk(g.rizik)}<span class="pill">⏱ ${T.time}: ${g.vrijemeMin} min</span><span class="pill">${T.cost}: ${eur(g)}</span></div>
       ${g.upozorenja.length&&g.rizik!=='narancasto'?`<div class="calc" style="background:${M_RISK.zuto.b}">${g.upozorenja.map(esc).join('<br>')}</div>`:''}
       ${notes.map(n=>`<div class="calc">🏠 ${esc(n)}</div>`).join('')}</div>
     ${g.slika&&M_SVG[g.slika]?`<div class="card" style="padding:8px">${M_SVG[g.slika]}</div>`:''}
     <div class="card"><h2>${T.need}</h2><h3>${T.tools}</h3><ul style="margin:0;padding-left:18px">${g.alat.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>
       ${g.materijal.length?`<h3>${T.mat}</h3><table>${g.materijal.map(m=>`<tr><td>${esc(m.naziv)}<div class="muted">${esc(m.pakiranje)}</div></td><td class="n">${esc(m.cijenaOkvirna)}</td></tr>`).join('')}</table><p class="muted" style="margin:6px 0 0">Okvirne cijene, HR trgovine 2026.</p>`:''}</div>
     <div class="card"><h2>${T.steps} <span class="muted" id="mprog" style="font-weight:400"></span></h2>${g.koraci.map((k,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line);color:var(--ink);font-size:16px;margin:0">
        <input type="checkbox" data-k="${i}" ${done[i]?'checked':''} style="width:26px;height:26px;flex:none;margin-top:1px;accent-color:#2F5D45"><span><b>${i+1}.</b> ${esc(k.tekst)}${k.savjet?`<span class="muted" style="display:block;margin-top:4px">💡 ${esc(k.savjet)}</span>`:''}</span></label>`).join('')}</div>
     ${(window.M_DL3D&&M_DL3D[g.id])?`<div class="card"><h2>Dobro / Loše</h2>${M_DL3D[g.id].map(p=>`<h3 style="margin:14px 0 6px">${esc(p.naslov)}</h3>
        <figure style="margin:0 0 8px"><img src="${p.d.img}" alt="Dobro" loading="lazy" style="width:100%;border-radius:10px;border:3px solid #2F7D4F;display:block"><figcaption style="margin-top:4px"><b style="color:#2F7D4F">✓ Dobro:</b> ${esc(p.d.t)}</figcaption></figure>
        <figure style="margin:0 0 8px"><img src="${p.l.img}" alt="Loše" loading="lazy" style="width:100%;border-radius:10px;border:3px solid #B3261E;display:block"><figcaption style="margin-top:4px"><b style="color:#B3261E">✗ Loše:</b> ${esc(p.l.t)}</figcaption></figure>`).join('')}</div>`:''}
     <div class="card"><h2>${T.mistakes}</h2><ul style="margin:0;padding-left:18px">${g.ceste_greske.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="card"><h2>${T.notWorking}</h2><table>${g.nije_uspjelo.map(x=>`<tr><td><b>${esc(x.simptom)}</b><div class="muted">${esc(x.uzrok)}</div></td></tr>`).join('')}</table></div>
     <div class="card" style="background:${M_RISK.narancasto.b}"><h2 style="color:${M_RISK.narancasto.c}">${T.callPro}</h2><ul style="margin:0;padding-left:18px">${g.zovi_majstora_kad.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <button class="pri big" id="msave" style="margin-bottom:12px">✓ ${T.saveWork}</button>
     <p class="muted" style="text-align:center">${T.source}: ${esc(g.izvor)} · ${g.datumProvjere.split('-').reverse().join('. ')}.<br>${T.disclaimer}</p>`;
    const prog=()=>{const n=Object.values(done).filter(Boolean).length;$('#mprog').textContent=`${n}/${g.koraci.length}`;if(n===g.koraci.length)toast('Gotovo! Provjeri radi li sve kako treba.');};prog();
    v.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{done[c.dataset.k]=c.checked;prog();});
    $('#msave').onclick=()=>go({s:'workForm',w:{naslov:g.naslov.hr,vodic:g.id,trosak:'',biljeska:''}});}

  /* M5 plin */
  function gas(v){setHeader(M_GAS.naslov,true);const R=M_RISK.crveno;
    v.innerHTML=`<div class="card" style="border:2px solid ${R.c};background:${R.b}"><h2 style="color:${R.c};font-size:20px">⚠ ${M_GAS.naslov}</h2>
      <ol style="padding-left:20px;margin:6px 0;font-size:16px">${M_GAS.odmah.map(x=>`<li style="margin-bottom:8px">${esc(x)}</li>`).join('')}</ol>
      <a href="tel:112" class="big" style="display:block;text-align:center;background:${R.c};color:#fff;border-radius:12px;padding:16px;font-size:20px;font-weight:700;text-decoration:none;margin-top:8px">Nazovi 112 (kad si vani)</a></div>
      <div class="card"><p style="margin:0 0 8px">${esc(M_GAS.poslije)}</p><p class="muted" style="margin:0">${esc(M_GAS.bojler)}</p></div>`;}

  /* M6 kalkulatori */
  const CALCS={boja:'Boja',plocice:'Pločice i ljepilo',fuga:'Fuga',silikon:'Silikon'};
  const num=id=>{const e=$('#'+id);return e?parseFloat(String(e.value).replace(',','.'))||0:0;};
  const inp=(id,l,val,unit)=>`<div><label for="${id}">${l}${unit?` (${unit})`:''}</label><input type="number" id="${id}" value="${val}" inputmode="decimal" step="any"></div>`;
  function paintCans(L){const P=[15,5,2.5,0.75];let best=null;
    for(let a=0;a<=Math.ceil(L/15)+1;a++)for(let b=0;b<=3;b++)for(let c=0;c<=2;c++)for(let d=0;d<=4;d++){const t=a*15+b*5+c*2.5+d*0.75;if(t+1e-9<L)continue;const n=a+b+c+d;if(!best||t<best.t-1e-9||(Math.abs(t-best.t)<1e-9&&n<best.n))best={t,n,q:[a,b,c,d]};}
    return best.q.map((q,i)=>q?`${q} × ${fmt(P[i],P[i]%1?2:0)} L`:'').filter(Boolean).join(' + ')+` = ${fmt(best.t,2)} L`;}
  function calc(v,o){setHeader(T.calcs,true);const k=o.k;
    let f='';
    if(k==='boja')f=`<div class="f">${inp('c1','Dužina sobe',4,'m')}${inp('c2','Širina sobe',3.5,'m')}${inp('c3','Visina',2.6,'m')}${inp('c4','Prozori i vrata ukupno',4,'m²')}${inp('c5','Broj slojeva',2)}${inp('c6','Izdašnost',8,'m²/L po sloju')}</div><label style="margin-top:8px"><input type="checkbox" id="c7"> i strop</label>`;
    if(k==='plocice')f=`<div class="f">${inp('c1','Površina',6,'m²')}${inp('c2','m² u kutiji',1.44)}${inp('c3','Ljepilo',4,'kg/m²')}</div><h3>Polaganje</h3><select id="c4"><option value="1.10">Ravno (+10 %)</option><option value="1.15">Dijagonalno ili puno rezova (+15 %)</option></select>`;
    if(k==='fuga')f=`<div class="f">${inp('c1','Pločica dužina A',300,'mm')}${inp('c2','Pločica širina B',600,'mm')}${inp('c3','Širina fuge',3,'mm')}${inp('c4','Dubina fuge (debljina pločice)',9,'mm')}${inp('c5','Površina',10,'m²')}</div>`;
    if(k==='silikon')f=`<div class="f">${inp('c1','Dužina spoja',6,'m')}${inp('c2','Širina spoja',6,'mm')}${inp('c3','Dubina spoja',6,'mm')}</div>`;
    v.innerHTML=`<div class="row" style="margin-bottom:10px">${Object.entries(CALCS).map(([id,n])=>`<button data-ck="${id}" aria-pressed="${id===k}">${n}</button>`).join('')}</div>
      <div class="card"><h2>${CALCS[k]}</h2>${f}<div class="calc" id="cres" style="font-size:16px"></div><p class="muted" id="cnote" style="margin:8px 0 0"></p></div>
      <p class="muted" style="text-align:center">Formule su okvirne (opća praksa, čekaju potvrdu). Uvijek provjeri potrošnju na pakiranju.</p>`;
    const run=()=>{let r='',n='';
      if(k==='boja'){const A=Math.max(0,2*(num('c1')+num('c2'))*num('c3')-num('c4'))+($('#c7').checked?num('c1')*num('c2'):0);const L=A*Math.max(1,num('c5'))/Math.max(1,num('c6'))*1.1;
        r=`<b>Površina: ${fmt(A,1)} m²</b><br>Boje: <b>${fmt(L,1)} L</b> (s 10 % rezerve)<br>Kupi: ${L>0?paintCans(L):'–'}`;n='Zadano 8 m²/L po sloju; nova žbuka i tamne boje troše više. Prije boje temelj.';}
      if(k==='plocice'){const A=num('c1')*parseFloat($('#c4').value);const box=Math.ceil(A/Math.max(0.01,num('c2')));const kg=num('c1')*num('c3');
        r=`<b>${fmt(A,2)} m²</b> s rezervom → <b>${box} kutija</b> (${fmt(box*num('c2'),2)} m²)<br>Ljepilo: ${fmt(kg,0)} kg → <b>${Math.ceil(kg/25)} × 25 kg</b>`;n='Ljepilo 3–5 kg/m² (gladilica 8–10 mm); veće pločice traže više. Kupi pločice iz iste serije (ista oznaka na kutiji).';}
      if(k==='fuga'){const a=num('c1'),b=num('c2');const kgm=a&&b?(a+b)/(a*b)*num('c3')*num('c4')*1.6:0;const kg=kgm*num('c5');const p5=Math.floor(kg/5),rest=kg-p5*5;const p2=rest>0?Math.ceil(rest/2):0;
        r=`<b>${fmt(kgm,2)} kg/m²</b> → ukupno <b>${fmt(kg,1)} kg</b><br>Kupi: ${p2>=3?`${p5+1} × 5 kg`:[p5?`${p5} × 5 kg`:'',p2?`${p2} × 2 kg`:''].filter(Boolean).join(' + ')||'–'}`;n='Formula: (A + B) ÷ (A × B) × širina × dubina × 1,6. Dodaj malo rezerve za gubitak.';}
      if(k==='silikon'){const cross=Math.max(1,num('c2')*num('c3'));const per=300000/cross/1000*0.8;const n2=Math.ceil(num('c1')/per);
        r=`Jedna kartuša (300 ml): oko <b>${fmt(per,1)} m</b> spoja<br>Trebaš: <b>${n2} ${n2===1?'kartušu':n2<5?'kartuše':'kartuša'}</b>`;n='Uračunato 20 % gubitka. Spoj dublji od 10 mm prvo popuni zapornom trakom.';}
      $('#cres').innerHTML=r;$('#cnote').textContent=n;};
    v.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',run));run();
    v.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{st.stack[st.stack.length-1]={s:'calc',k:b.dataset.ck};render();});}

  /* M7 rječnik */
  function dict(v){setHeader(T.dict,true);
    v.innerHTML=`<div class="card"><input type="text" id="dq" placeholder="Traži riječ…" autocomplete="off"></div><div class="card" id="dl"></div><p class="muted" style="text-align:center">Rječnik se proširuje – javi svoje izraze.</p>`;
    const draw=q=>{const n=norm(q);$('#dl').innerHTML=`<table>${M_DICT.filter(d=>!n||norm(d[0]+' '+d[1]).includes(n)).map(d=>`<tr><td><b>${esc(d[0])}</b></td><td>${esc(d[1])}${d[2]?` <button class="lnk" data-g="${d[2]}" style="width:auto;margin:0;padding:0;min-height:0">vodič ›</button>`:''}</td></tr>`).join('')}</table>`;
      $('#dl').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go({s:'guide',id:b.dataset.g}));};
    draw('');$('#dq').oninput=e=>draw(e.target.value);}

  /* ---------- MOJA KUĆA (M8–M10): pohrana u IndexedDB (spremnik blobs, ključevi msdom-*) ---------- */
  const K={h:{tip:'',godina:'',grijanje:'',zidovi:'',povrsina:'',biljeska:''},works:[],docs:[],rem:{},loaded:false,
    async load(){if(this.loaded)return;try{const [h,w,d,r]=await Promise.all(['msdom-house','msdom-works','msdom-docs','msdom-rem'].map(k=>DB.get('blobs',k)));
      if(h)this.h=Object.assign(this.h,h);if(w)this.works=w;if(d)this.docs=d;if(r)this.rem=r;}catch(e){}
      if(!this.h.tip&&obj)this.h.tip=obj;this.loaded=true;},
    save(k){const m={house:['msdom-house',this.h],works:['msdom-works',this.works],docs:['msdom-docs',this.docs],rem:['msdom-rem',this.rem]}[k];
      return DB.put('blobs',m[1],m[0]).catch(e=>toast('Spremanje nije uspjelo: '+e.message));},
    docCount(){return this.docs.length;}};
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  const hrDate=s=>s?s.split('-').reverse().join('. ')+'.':'';
  const MJ=['siječanj','veljača','ožujak','travanj','svibanj','lipanj','srpanj','kolovoz','rujan','listopad','studeni','prosinac'];
  /* sljedeći rok podsjetnika: zadnje obavljeno + interval, ili prvi zadani mjesec nakon zadnjeg obavljanja */
  function nextDue(r,now){now=now||new Date();const last=K.rem[r.id];const L=last?new Date(last):null;
    if(r.interval){if(!L)return r.interval<=1?new Date(now.getFullYear(),now.getMonth(),1):null;const d=new Date(L);d.setMonth(d.getMonth()+r.interval);return d;}
    const cands=[];for(let y=now.getFullYear()-1;y<=now.getFullYear()+1;y++)r.mj.forEach(m=>cands.push(new Date(y,m-1,1)));cands.sort((a,b)=>a-b);
    const minAfter=L?new Date(L.getFullYear(),L.getMonth()+2,1):new Date(now.getFullYear(),now.getMonth(),1);/* obavljeno u tom mjesecu ili mjesec prije pokriva rok */
    return cands.find(c=>c>=minAfter)||cands[cands.length-1];}
  function dueList(){const now=new Date();const lim=new Date(now.getFullYear(),now.getMonth()+1,1);
    if(!(K.h.podsjetnici!==false))return [];
    return M_REMINDERS.filter(r=>!(K.h.ugaseni||[]).includes(r.id)).filter(r=>!(r.id==='r-bojler'&&K.h.grijanje&&!['plin','drva'].includes(K.h.grijanje))).filter(r=>{const d=nextDue(r,now);return d&&d<lim;});}

  /* M8 Moja kuća */
  async function kuca(v){setHeader(T.myHouse,true);await K.load();const h=K.h;const sel=(id,map)=>`<select id="${id}">${Object.entries(map).map(([k,n])=>`<option value="${k}"${k===h[id]?' selected':''}>${esc(n)}</option>`).join('')}</select>`;
    const due=dueList();
    v.innerHTML=`${due.length?`<div class="card" style="border-left:6px solid ${M_RISK.narancasto.c}"><h2>🔔 ${T.dueNow}</h2>${due.map(r=>`<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(r.n)}</span>
        ${r.vodic?`<button class="lnk" data-g="${r.vodic}" style="width:auto;margin:0">vodič</button>`:''}<button data-done="${r.id}" style="width:auto">✓ ${T.doneToday}</button></div>`).join('')}</div>`:''}
     <div class="grid2">
      <button class="card mod" id="kdocs" style="text-align:left;margin:0">${ic('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>')}<div><b>${T.docs}</b><div class="muted">${K.docs.length} ${T.docsShort}</div></div></button>
      <button class="card mod" id="kworks" style="text-align:left;margin:0">${ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>')}<div><b>${T.works}</b><div class="muted">${K.works.length} upisano</div></div></button>
      <button class="card mod" id="krem" style="text-align:left;margin:0">${ic('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>')}<div><b>${T.rems}</b><div class="muted">${T.remsSub}</div></div></button></div>
     <div class="card" style="margin-top:12px"><h2>${T.aboutHouse}</h2><p class="muted" style="margin:0 0 8px">${T.aboutHouseSub}</p>
      <label for="tip">Vrsta objekta</label>${sel('tip',M_HOUSE.tip)}
      <div class="f" style="margin-top:8px"><div><label for="godina">Godina gradnje</label><input type="number" id="godina" inputmode="numeric" value="${esc(h.godina)}" placeholder="npr. 1978"></div>
       <div><label for="povrsina">Površina (m²)</label><input type="number" id="povrsina" inputmode="decimal" value="${esc(h.povrsina)}"></div></div>
      <label for="grijanje" style="margin-top:8px">Grijanje</label>${sel('grijanje',M_HOUSE.grijanje)}
      <label for="zidovi" style="margin-top:8px">Zidovi (pretežno)</label>${sel('zidovi',M_HOUSE.zidovi)}
      <label for="biljeska" style="margin-top:8px">Bilješka (npr. gdje je glavni ventil, osigurači, plinski ventil)</label><textarea id="biljeska" rows="3">${esc(h.biljeska)}</textarea>
      <div id="khint"></div></div>
     <div class="card"><h2>${T.backup}</h2><p class="muted" style="margin:0 0 8px">${T.backupSub}</p><div class="row"><button id="kexp" style="width:auto">⬇ ${T.exp}</button><button id="kimp" style="width:auto">⬆ ${T.imp}</button><input type="file" id="kimpf" accept=".json,application/json" hidden></div></div>
     <p class="muted" style="text-align:center">${T.localOnly}</p>`;
    const hint=()=>{const t=[];const y=parseInt(K.h.godina)||0;
      if((y&&y<1990)||K.h.tip==='zgrada6080')t.push('⚠ Kuća građena prije 1990.: prije bušenja, brušenja ili rušenja ploča (krov, fasadne ploče, stare cijevi, podne pločice) provjeri azbest. Sumnjiv materijal ne lomi i ne buši – zovi ovlaštenu tvrtku.');
      if(K.h.zidovi==='porobeton')t.push('Porobeton: koristi tiple za porobeton (spiralne ili s dugim krilcima), buši bez udaraca.');
      if(K.h.zidovi==='gips')t.push('Gips-karton: za teže stvari tiple za šuplje zidove ili vijak u metalni profil.');
      if(K.h.tip==='kamena'||K.h.zidovi==='kamen')t.push('Kamen: zidovi moraju "disati" – ne zatvaraj ih paronepropusnom bojom ni cementnom žbukom; vapnena žbuka i boja.');
      if(K.h.grijanje==='plin')t.push('Plinski bojler: servis jednom godišnje radi samo ovlašteni serviser. Podsjetnik je uključen.');
      $('#khint').innerHTML=t.map(x=>`<div class="calc">${esc(x)}</div>`).join('');};hint();
    ['tip','grijanje','zidovi','godina','povrsina','biljeska'].forEach(id=>$('#'+id).addEventListener('change',e=>{K.h[id]=e.target.value;if(id==='tip'){obj=e.target.value;try{localStorage.setItem('msdom-obj',obj);}catch(err){}}K.save('house');hint();toast('Spremljeno');}));
    $('#kdocs').onclick=()=>go({s:'docs'});$('#kworks').onclick=()=>go({s:'works'});$('#krem').onclick=()=>go({s:'rems'});
    v.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go({s:'guide',id:b.dataset.g}));
    v.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{const r=M_REMINDERS.find(x=>x.id===b.dataset.done);markDone(r);render();});
    $('#kexp').onclick=exportHouse;$('#kimp').onclick=()=>$('#kimpf').click();$('#kimpf').onchange=e=>{if(e.target.files[0])importHouse(e.target.files[0]);};}

  function markDone(r){K.rem[r.id]=today();K.save('rem');K.works.unshift({id:'w'+uid(),datum:today(),naslov:r.n,vodic:r.vodic||'',trosak:'',biljeska:'',podsjetnik:r.id});K.save('works');toast('Upisano u obavljene radove');}

  /* M9 Dokumenti */
  async function docs(v){setHeader(T.docs,true);await K.load();
    v.innerHTML=`<p class="muted">${T.docsSub}</p><div class="styles">${M_DOCFOLDERS.map(f=>{const n=K.docs.filter(d=>d.mapa===f.id).length;return `<button class="sc" data-f="${f.id}" style="padding:12px;align-items:flex-start;text-align:left"><b style="padding:0;font-size:15px">${f.ic} ${f.n}</b><span style="padding:0">${n} ${n===1?'datoteka':'datoteka'}</span></button>`;}).join('')}</div>
     <p class="muted" style="text-align:center;margin-top:12px">${T.localOnly}</p>`;
    v.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>go({s:'folder',f:b.dataset.f}));}
  async function folder(v,o){const F=M_DOCFOLDERS.find(f=>f.id===o.f);setHeader(F.n,true);await K.load();const items=K.docs.filter(d=>d.mapa===o.f).sort((a,b)=>(b.datum||'').localeCompare(a.datum||''));
    v.innerHTML=`<div class="card"><h2>${T.addDoc}</h2><label for="dn">Naziv</label><input type="text" id="dn" placeholder="${o.f==='jamstva'?'npr. Perilica – jamstvo do 2028.':o.f==='racuni'?'npr. Račun – kartuša Bauhaus':'Naziv'}">
       <div class="f" style="margin-top:8px"><div><label for="dd">Datum</label><input type="date" id="dd" value="${today()}"></div><div><label for="dx">${o.f==='jamstva'?'Jamstvo vrijedi do':'Napomena'}</label><input type="${o.f==='jamstva'?'date':'text'}" id="dx"></div></div>
       <div class="row" style="margin-top:10px"><button id="dcam" style="width:auto">📷 ${T.takePhoto}</button><button id="dfile" style="width:auto">📎 ${T.pickFile}</button></div>
       <input type="file" id="dcamf" accept="image/*" capture="environment" hidden><input type="file" id="dfilef" accept="image/*,application/pdf" hidden><p class="muted" id="dsel" style="margin:6px 0 0"></p>
       <button class="pri big" id="dsave" style="margin-top:10px">${T.save}</button></div>
     ${items.length?items.map(d=>`<div class="card proj" style="align-items:center"><div style="width:56px;height:56px;flex:none;border-radius:8px;background:var(--mossl);display:grid;place-items:center;overflow:hidden" data-th="${d.blob||''}">${d.tip==='application/pdf'?'PDF':'📄'}</div>
        <div style="flex:1;min-width:0"><b>${esc(d.naziv)}</b><div class="muted">${hrDate(d.datum)}${d.dodatno?(o.f==='jamstva'?' · jamstvo do '+hrDate(d.dodatno):' · '+esc(d.dodatno)):''}</div>
        ${o.f==='jamstva'&&d.dodatno&&d.dodatno<today()?'<span class="pill r">jamstvo isteklo</span>':''}</div>
        <div class="row" style="flex-direction:column;gap:4px">${d.blob?`<button data-open="${d.id}" style="width:auto;min-height:36px">Otvori</button>`:''}<button data-del="${d.id}" class="lnk" style="width:auto;margin:0;color:var(--cor)">Obriši</button></div></div>`).join(''):`<div class="card muted">${T.emptyFolder}</div>`}`;
    let file=null;const pick=e=>{file=e.target.files[0]||null;$('#dsel').textContent=file?('Odabrano: '+file.name):'';if(file&&!$('#dn').value)$('#dn').value=file.name.replace(/\.[^.]+$/,'');};
    $('#dcam').onclick=()=>$('#dcamf').click();$('#dfile').onclick=()=>$('#dfilef').click();$('#dcamf').onchange=pick;$('#dfilef').onchange=pick;
    $('#dsave').onclick=async()=>{const n=$('#dn').value.trim();if(!n&&!file)return toast('Upiši naziv ili dodaj datoteku');let blob=null,tip='';
      if(file){tip=file.type;const b=file.type.startsWith('image/')&&file.size>1.5e6?await shrink(file,2000):file;if(b!==file)tip='image/jpeg';blob=await putBlob(b);}
      K.docs.push({id:'d'+uid(),mapa:o.f,naziv:n||file.name,datum:$('#dd').value,dodatno:$('#dx').value,blob,tip});await K.save('docs');toast('Spremljeno');render();};
    v.querySelectorAll('[data-th]').forEach(async el=>{const id=el.dataset.th;if(!id)return;const d=K.docs.find(x=>x.blob===id);if(d&&d.tip&&d.tip.startsWith('image/')){const u=await blobURL(id);if(u)el.innerHTML=`<img src="${u}" alt="" style="width:100%;height:100%;object-fit:cover">`;}});
    v.querySelectorAll('[data-open]').forEach(b=>b.onclick=async()=>{const d=K.docs.find(x=>x.id===b.dataset.open);const u=await blobURL(d.blob);if(!u)return toast('Datoteka nije pronađena');
      if(d.tip.startsWith('image/')){const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.9);z-index:99;display:grid;place-items:center';w.innerHTML=`<img src="${u}" alt="${esc(d.naziv)}" style="max-width:100%;max-height:100%"><button style="position:absolute;top:12px;right:12px;width:auto">✕ Zatvori</button>`;w.onclick=()=>w.remove();document.body.appendChild(w);}
      else{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.download=d.naziv+'.pdf';a.click();}});
    v.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const d=K.docs.find(x=>x.id===b.dataset.del);if(!confirmBox(b))return;K.docs=K.docs.filter(x=>x!==d);if(d.blob)DB.del('blobs',d.blob).catch(()=>{});await K.save('docs');render();});}
  /* dvostruki dodir umjesto confirm() */
  function confirmBox(b){if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent='Sigurno? Dodirni opet';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Obriši';}},3000);return false;}

  /* M10 Obavljeni radovi */
  async function works(v){setHeader(T.works,true);await K.load();const sum=K.works.reduce((a,w)=>a+(parseFloat(String(w.trosak).replace(',','.'))||0),0);
    v.innerHTML=`<button class="pri big" id="wadd" style="margin-bottom:12px">+ ${T.addWork}</button>
     ${K.works.length?`<div class="card"><table>${K.works.map(w=>`<tr><td style="white-space:nowrap;vertical-align:top" class="muted">${hrDate(w.datum)}</td><td><b>${esc(w.naslov)}</b>${w.biljeska?`<div class="muted">${esc(w.biljeska)}</div>`:''}
        ${w.vodic?`<button class="lnk" data-g="${w.vodic}" style="width:auto;margin:0;padding:0;min-height:0">vodič ›</button>`:''}</td><td class="n" style="vertical-align:top">${w.trosak?esc(w.trosak)+' €':''}<br><button class="lnk" data-ed="${w.id}" style="width:auto;margin:0;padding:0;min-height:0">uredi</button></td></tr>`).join('')}</table>
        ${sum?`<p style="margin:8px 0 0;text-align:right"><b>Ukupno: ${fmt(sum,2)} €</b></p>`:''}</div>`:`<div class="card muted">${T.noWorks}</div>`}
     <p class="muted" style="text-align:center">${T.worksSub}</p>`;
    $('#wadd').onclick=()=>go({s:'workForm',w:{naslov:'',vodic:'',trosak:'',biljeska:''}});
    v.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go({s:'guide',id:b.dataset.g}));
    v.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>go({s:'workForm',w:Object.assign({},K.works.find(x=>x.id===b.dataset.ed))}));}
  async function workForm(v,o){await K.load();const w=o.w;setHeader(w.id?'Uredi rad':T.addWork,true);
    v.innerHTML=`<div class="card"><label for="wn">Što je napravljeno</label><input type="text" id="wn" value="${esc(w.naslov)}" placeholder="npr. Zamijenjena kartuša u kupaonici">
      <div class="f" style="margin-top:8px"><div><label for="wd">Datum</label><input type="date" id="wd" value="${esc(w.datum||today())}"></div><div><label for="wt">Trošak (€)</label><input type="number" id="wt" inputmode="decimal" step="any" value="${esc(w.trosak)}"></div></div>
      <label for="wb" style="margin-top:8px">Bilješka (materijal, trgovina, tko je radio)</label><textarea id="wb" rows="3">${esc(w.biljeska)}</textarea>
      <button class="pri big" id="wsave" style="margin-top:10px">${T.save}</button>${w.id?`<button class="lnk" id="wdel" style="color:var(--cor)">Obriši</button>`:''}</div>
      ${!w.id?`<p class="muted" style="text-align:center">Račun ili jamstvo dodaj u Dokumente – mapa Računi.</p>`:''}`;
    $('#wsave').onclick=async()=>{const n=$('#wn').value.trim();if(!n)return toast('Upiši što je napravljeno');
      const rec={id:w.id||'w'+uid(),datum:$('#wd').value||today(),naslov:n,vodic:w.vodic||'',trosak:$('#wt').value,biljeska:$('#wb').value.trim(),podsjetnik:w.podsjetnik||''};
      const i=K.works.findIndex(x=>x.id===rec.id);if(i>=0)K.works[i]=rec;else K.works.unshift(rec);K.works.sort((a,b)=>b.datum.localeCompare(a.datum));
      /* rad povezan s vodičem zatvara pripadni podsjetnik */
      const r=M_REMINDERS.find(x=>x.vodic&&x.vodic===rec.vodic);if(r&&(!K.rem[r.id]||K.rem[r.id]<rec.datum)){K.rem[r.id]=rec.datum;K.save('rem');}
      await K.save('works');toast('Spremljeno u obavljene radove');st.stack.pop();if(st.stack[st.stack.length-1].s!=='works')st.stack.push({s:'works'});render();};
    if($('#wdel'))$('#wdel').onclick=async e=>{if(!confirmBox(e.target))return;K.works=K.works.filter(x=>x.id!==w.id);await K.save('works');st.stack.pop();render();};}

  /* Podsjetnici */
  async function rems(v){setHeader(T.rems,true);await K.load();const off=K.h.ugaseni||[];const now=new Date();
    const rows=M_REMINDERS.map(r=>{const d=nextDue(r,now);const late=d&&d<new Date(now.getFullYear(),now.getMonth()+1,1);
      return `<div class="card" style="${off.includes(r.id)?'opacity:.55':''}"><div class="row" style="justify-content:space-between"><b style="flex:1">${esc(r.n)}</b>
        <label style="display:flex;gap:6px;align-items:center;margin:0;width:auto"><input type="checkbox" data-on="${r.id}" ${off.includes(r.id)?'':'checked'} style="width:22px;height:22px;accent-color:#2F5D45"> uključen</label></div>
        <div class="muted" style="margin-top:4px">${r.interval?(r.interval===1?'Svaki mjesec':r.interval===12?'Jednom godišnje':'Svakih '+r.interval+' mjeseci'):'Svake godine: '+r.mj.map(m=>MJ[m-1]).join(', ')}${r.pro?' · ovlašteni serviser':''}</div>
        <div style="margin-top:4px">${K.rem[r.id]?`<span class="pill">zadnje: ${hrDate(K.rem[r.id])}</span>`:''}${d?`<span class="pill${late&&!off.includes(r.id)?' r':''}">${late?'na redu sada':'sljedeće: '+MJ[d.getMonth()]+' '+d.getFullYear()+'.'}</span>`:`<span class="pill">nije upisano – kad je zadnji put napravljeno?</span>`}</div>
        <div class="row" style="margin-top:6px"><label for="rl-${r.id}" class="muted" style="margin:0;width:auto">Zadnji put:</label><input type="date" id="rl-${r.id}" data-last="${r.id}" value="${K.rem[r.id]||''}" style="width:auto;flex:1;min-width:140px"></div>
        <div class="row" style="margin-top:6px">${r.vodic?`<button class="lnk" data-g="${r.vodic}" style="width:auto;margin:0">vodič ›</button>`:''}<button data-done="${r.id}" style="width:auto">✓ ${T.doneToday}</button></div></div>`;}).join('');
    v.innerHTML=`<p class="muted">${T.remsInfo}</p>${rows}`;
    v.querySelectorAll('[data-last]').forEach(i=>i.onchange=()=>{if(i.value){K.rem[i.dataset.last]=i.value;}else delete K.rem[i.dataset.last];K.save('rem');render();});
    v.querySelectorAll('[data-on]').forEach(c=>c.onchange=()=>{const s=new Set(K.h.ugaseni||[]);c.checked?s.delete(c.dataset.on):s.add(c.dataset.on);K.h.ugaseni=[...s];K.save('house');render();});
    v.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go({s:'guide',id:b.dataset.g}));
    v.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{markDone(M_REMINDERS.find(x=>x.id===b.dataset.done));render();});}

  /* Sigurnosna kopija (bez datoteka dokumenata – samo popis; slike ostaju na uređaju) */
  async function exportHouse(){await K.load();const data={app:'msforge-dom',v:'majstor-0.2',datum:today(),kuca:K.h,radovi:K.works,podsjetnici:K.rem,dokumenti:[]};
    for(const d of K.docs){const e=Object.assign({},d);if(d.blob){const b=await getBlob(d.blob);if(b&&b.size<4e6)e.data=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b);});}data.dokumenti.push(e);}
    const blob=new Blob([JSON.stringify(data)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='moja-kuca-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Kopija spremljena');}
  async function importHouse(f){try{const d=JSON.parse(await f.text());if(d.app!=='msforge-dom')throw new Error('nije kopija Moje kuće');
      K.h=Object.assign(K.h,d.kuca||{});const ids=new Set(K.works.map(w=>w.id));(d.radovi||[]).forEach(w=>{if(!ids.has(w.id))K.works.push(w);});K.works.sort((a,b)=>b.datum.localeCompare(a.datum));
      Object.entries(d.podsjetnici||{}).forEach(([k,val])=>{if(!K.rem[k]||K.rem[k]<val)K.rem[k]=val;});
      const dids=new Set(K.docs.map(x=>x.id));for(const e of (d.dokumenti||[])){if(dids.has(e.id))continue;let blob=null;if(e.data){const b=await (await fetch(e.data)).blob();blob=await putBlob(b);}K.docs.push({id:e.id,mapa:e.mapa,naziv:e.naziv,datum:e.datum,dodatno:e.dodatno,blob,tip:e.tip||''});}
      await Promise.all(['house','works','docs','rem'].map(k=>K.save(k)));if(K.h.tip){obj=K.h.tip;try{localStorage.setItem('msdom-obj',obj);}catch(e){}}toast('Uvezeno');render();}
    catch(e){toast('Uvoz nije uspio: '+e.message);}}

  return {open,back,search,_st:st,_K:K,_nextDue:nextDue,_due:dueList};
})();
