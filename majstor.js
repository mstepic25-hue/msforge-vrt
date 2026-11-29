/* MS Forge Dom – modul Majstor v0.1: početna, pretraga, kategorije, vodiči, upozorenja, plin, kalkulatori, rječnik. Bez interneta i bez troška. */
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
    ({home,list,guide,gas,calc,dict}[top.s])(v,top);}

  /* M1 početna */
  function home(v){setHeader(T.title,true);
    v.innerHTML=`<button class="big" id="mgas" style="background:${M_RISK.crveno.b};color:${M_RISK.crveno.c};border-color:#efb8b3;margin-bottom:12px">⚠ ${T.gas}</button>
     <div class="card"><label for="mq" style="font-size:15px;color:var(--ink);font-weight:650">${T.search}</label><input type="text" id="mq" placeholder="${T.searchPh}" autocomplete="off" enterkeyhint="search">
      <button class="lnk" id="mph" style="text-align:left">📷 ${T.photo} <span class="muted">– ${T.photoSoon}</span></button></div>
     <h3>${T.cats}</h3><div class="styles" id="mcats">${M_CATS.map(c=>{const n=M_GUIDES.filter(g=>g.kategorija===c.id).length;return `<button class="sc" data-c="${c.id}" style="padding:10px;flex-direction:row;gap:10px;align-items:center">${ic(c.ic)}<div><b style="padding:0">${c.n}</b><span style="padding:0">${n?`${n} ${n===1?'vodič':'vodiča'}`:'uskoro'}</span></div></button>`;}).join('')}</div>
     <h3>Alati</h3><div class="grid2"><button class="card mod" id="mcalc" style="text-align:left;margin:0">${ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>')}<div><b>${T.calcs}</b><div class="muted">boja, pločice, fuga, silikon</div></div></button>
      <button class="card mod" id="mdict" style="text-align:left;margin:0">${ic('<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6M8 12h6"/>')}<div><b>${T.dict}</b><div class="muted">štekda, dihtung, holšraf…</div></div></button></div>
     <div class="card" style="margin-top:12px"><label for="mobj">Moja kuća – vrsta objekta (savjeti se prilagode)</label><select id="mobj">${Object.entries(OBJ).map(([k,[n]])=>`<option value="${k}"${k===obj?' selected':''}>${n}</option>`).join('')}</select>
      <p class="muted" style="margin:6px 0 0">Dokumenti (jamstva, upute, računi) i popis obavljenih radova dolaze u sljedećoj verziji.</p></div>
     <p class="muted" style="text-align:center">${T.disclaimer}</p>`;
    $('#mgas').onclick=()=>go({s:'gas'});
    $('#mph').onclick=()=>$('#mq').focus();
    $('#mq').addEventListener('keydown',e=>{if(e.key==='Enter'){const q=e.target.value.trim();if(q)go({s:'list',q});}});
    $('#mq').addEventListener('change',e=>{const q=e.target.value.trim();if(q&&st.stack[st.stack.length-1].s==='home')go({s:'list',q});});
    v.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>go({s:'list',c:b.dataset.c}));
    $('#mcalc').onclick=()=>go({s:'calc',k:'boja'});$('#mdict').onclick=()=>go({s:'dict'});
    $('#mobj').onchange=e=>{obj=e.target.value;try{localStorage.setItem('msdom-obj',obj);}catch(err){}toast('Spremljeno: '+OBJ[obj][0]);};
  }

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
     <div class="card"><h2>${T.mistakes}</h2><ul style="margin:0;padding-left:18px">${g.ceste_greske.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="card"><h2>${T.notWorking}</h2><table>${g.nije_uspjelo.map(x=>`<tr><td><b>${esc(x.simptom)}</b><div class="muted">${esc(x.uzrok)}</div></td></tr>`).join('')}</table></div>
     <div class="card" style="background:${M_RISK.narancasto.b}"><h2 style="color:${M_RISK.narancasto.c}">${T.callPro}</h2><ul style="margin:0;padding-left:18px">${g.zovi_majstora_kad.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <p class="muted" style="text-align:center">${T.source}: ${esc(g.izvor)} · ${g.datumProvjere.split('-').reverse().join('. ')}.<br>${T.disclaimer}</p>`;
    const prog=()=>{const n=Object.values(done).filter(Boolean).length;$('#mprog').textContent=`${n}/${g.koraci.length}`;if(n===g.koraci.length)toast('Gotovo! Provjeri radi li sve kako treba.');};prog();
    v.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{done[c.dataset.k]=c.checked;prog();});}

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

  return {open,back,search,_st:st};
})();
