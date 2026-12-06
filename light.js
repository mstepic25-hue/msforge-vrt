/* MS Forge Vrt – rasvjeta: vrste svjetala, prijedlog rasporeda, napajanje 24 V, kabel, trošak */
'use strict';
const LT={
 stijena:{n:'Stijena / kameni blok',sh:'Stijena',b:'light',W:4,lm:300,kut:'24–36°',ip:'IP67',pr:[35,90],how:'0,5–1 m ispred kamena, nagib 60–75°, tijelo svjetiljke u tlu ili iza manjeg kamena da se izvor ne vidi.'},
 stablo:{n:'Stablo – svjetlo u krošnju',sh:'Stablo',b:'light',W:6,lm:500,kut:'15–25° visoko stablo, 36–60° široka krošnja',ip:'IP67',pr:[40,110],how:'30–60 cm od debla. Veće stablo: dva svjetla s dvije strane, da krošnja nije ravna ploha.'},
 zid:{n:'Kameni zid – svjetlo uz zid',sh:'Zid',b:'light',W:3,lm:200,kut:'10–20° ili linijsko',ip:'IP67',pr:[30,80],how:'15–30 cm od zida, svakih 1,5–2 m. Svjetlo klizi uz kamen i ističe teksturu (sjene između kamenja).'},
 mjesec:{n:'„Mjesečina“ iz krošnje',sh:'Mjesečina',b:'light',W:5,lm:350,kut:'36–60°',ip:'IP65',pr:[45,120],how:'4–6 m visoko u stablu, prema dolje; na tlu ostanu sjene lišća kao na mjesečini.'},
 staza:{n:'Staza – nisko svjetlo prema dolje',sh:'Staza',b:'lowlight',W:2.5,lm:150,kut:'prema tlu',ip:'IP65',pr:[30,90],how:'Visina 30–60 cm, svakih 3–4 m, naizmjence lijevo-desno. Svijetli tlo, ne oči.'},
 stepenica:{n:'Stepenice – bočno ili u bloku',sh:'Stepenice',b:'lowlight',W:1.5,lm:60,kut:'na gazište',ip:'IP67',pr:[25,70],how:'Svaka 2. stepenica, bočno ili ugrađeno u blok; svjetlo pada na gazište da se vidi rub.'},
 ulaz:{n:'Ulaz – zidna prema dolje',sh:'Ulaz',b:'lowlight',W:6,lm:450,kut:'prema dolje',ip:'IP54',pr:[40,150],how:'1,8–2 m visine uz vrata, samo prema dolje (lice i brava vidljivi, bez blještanja).'}};
const LV=24,RHO=0.0175,DROP=0.05,SECT=[1.5,2.5,4,6],PSU=[20,35,60,100,150,200,240,320];
const LPR={psu:{n:'Napajanje 24 V (vanjsko, IP67)',u:'kom'},kab:{n:'Kabel za niski napon u zemlju',u:'m'},spoj:{n:'Vodootporne spojnice (IP68, gel)',u:'kom'},
 sat:{n:'Sumračna sklopka ili tajmer',u:'kom',od:15,do:40},ugr:{n:'Ugradnja svjetla (rov 30 cm, spoj, poravnanje)',u:'kom',od:15,do:40}};
const Light={
d2(a,b){return Math.hypot(a.x-b.x,a.y-b.y);},
type(o){if(o.lt&&LT[o.lt])return o.lt;const near=(t,r)=>CP.items.some(x=>x.t===t&&this.d2(x,o)<r);
  if(o.t==='lowlight')return near('stairs',3)?'stepenica':'staza';
  if(near('tree',2.5))return 'stablo';if(near('block',2.5))return 'stijena';
  const w=CP.site&&CP.site.wall;if(w&&o.x>=w.x0-0.5&&o.x<=w.x1+0.5&&Math.abs(o.y-w.yIn)<1.2)return 'zid';return 'stijena';},
watt(o){return +o.W>0?+o.W:LT[this.type(o)].W;},
list(){return (CP.items||[]).filter(o=>o.t==='light'||o.t==='lowlight');},
src(){const s=CP.site||{};if(s.door)return {x:s.door.x,y:(s.door.y0+s.door.y1)/2,n:'kod ulaza'};const b=houseBox();return {x:b.x,y:b.y,n:'kut kuće'};},
/* prijedlog: svjetlo za kamen, stabla, zid, stepenice, stazu i ulaz – „manje je više“ */
propose(){const it=CP.items.filter(o=>o.t!=='light'&&o.t!=='lowlight'),L=[],s=CP.site||{},hb=houseBox(),hc={x:hb.x+hb.w/2,y:hb.y+hb.h/2};let id=CP.nid||100;
  const add=(t,lt,x,y,tx,ty)=>{const rot=tx==null?0:Math.atan2(ty-y,tx-x)*180/Math.PI;L.push({id:++id,t,lt,x:+x.toFixed(2),y:+y.toFixed(2),rot:Math.round(rot)});};
  const toward=(p,q,d)=>{const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1;return {x:p.x+dx/l*d,y:p.y+dy/l*d};};
  const loc=(o,lx,ly)=>{const a=(o.rot||0)*Math.PI/180;return {x:o.x+lx*Math.cos(a)-ly*Math.sin(a),y:o.y+lx*Math.sin(a)+ly*Math.cos(a)};};
  it.filter(o=>o.t==='block').forEach(o=>{const p=toward(o,hc,Math.max(o.w||1,o.h||1)/2+0.7);add('light','stijena',p.x,p.y,o.x,o.y);});
  it.filter(o=>o.t==='tree').forEach(o=>{const r=(SP.tree[o.sp]||2)*(o.sc||1);const p=toward(o,hc,0.5);add('light','stablo',p.x,p.y,o.x,o.y);
    if(r>=2){const a=Math.atan2(p.y-o.y,p.x-o.x)+2.1;add('light','stablo',o.x+0.5*Math.cos(a),o.y+0.5*Math.sin(a),o.x,o.y);}});
  it.filter(o=>o.t==='stairs').forEach(o=>{const c=stairCalc(o);for(let i=1;i<c.n;i+=2){const p=loc(o,i*c.T+c.T/2,o.W/2+0.15);add('lowlight','stepenica',p.x,p.y);}});
  let next=1.2,acc=0,side=1;it.filter(o=>o.t==='path').forEach(o=>{for(let d=next-acc;d<o.L;d=next-acc){const p=loc(o,d,side*(o.W/2+0.3));add('lowlight','staza',p.x,p.y);side=-side;next+=3.5;}acc+=o.L;});
  if(s.wall){const w=s.wall,n=Math.min(8,Math.max(2,Math.round((w.x1-w.x0)/2)));for(let i=0;i<n;i++){const x=w.x0+(i+0.5)*(w.x1-w.x0)/n;add('light','zid',x,w.yIn+0.25,x,w.yIn-0.5);}}
  if(s.rock&&s.rock.length>2){const c=s.rock.reduce((a,p)=>({x:a.x+p[0]/s.rock.length,y:a.y+p[1]/s.rock.length}),{x:0,y:0});
    const v=s.rock.map(p=>({x:p[0],y:p[1]})).sort((a,b)=>this.d2(a,hc)-this.d2(b,hc)).slice(0,2);v.forEach(p=>{const q=toward(p,hc,0.8);add('light','stijena',q.x,q.y,c.x,c.y);});}
  if(s.door){const d=s.door;add('lowlight','ulaz',d.x+0.35,(d.y0+d.y1)/2);}
  CP.nid=id;CP.items=it.concat(L);return L.length;},
/* krugovi: od izvora redom do najbližeg svjetla; ako pad napona traži > 4 mm², podijeli na dva kruga */
route(ls,s){let cur=s,left=ls.slice(),L=0;while(left.length){left.sort((a,b)=>this.d2(cur,a)-this.d2(cur,b));const n=left.shift();L+=this.d2(cur,n);cur=n;}return L*1.15+ls.length*1.0+2;},
circ(ls,s){const P=ls.reduce((a,o)=>a+this.watt(o),0),L=this.route(ls,s),I=P/LV,need=2*L*I*RHO/(DROP*LV);const A=SECT.find(a=>a>=need);return {ls,P,L,I,need,A,dU:A?2*L*I*RHO/A:null};},
calc(){const ls=this.list();if(!ls.length)return null;const s=this.src();let C=[this.circ(ls,s)];
  if(!C[0].A||C[0].P>150){const sorted=ls.slice().sort((a,b)=>Math.atan2(a.y-s.y,a.x-s.x)-Math.atan2(b.y-s.y,b.x-s.x));let acc=0,half=C[0].P/2,k=0;while(k<sorted.length&&acc<half){acc+=this.watt(sorted[k]);k++;}
    if(k>0&&k<sorted.length)C=[this.circ(sorted.slice(0,k),s),this.circ(sorted.slice(k),s)];}
  const P=ls.reduce((a,o)=>a+this.watt(o),0),lm=ls.reduce((a,o)=>a+LT[this.type(o)].lm*(this.watt(o)/LT[this.type(o)].W),0);
  const psu=C.map(c=>PSU.find(p=>p>=c.P*1.25)||320);const by={};ls.forEach(o=>{const t=this.type(o);by[t]=(by[t]||0)+1;});
  const kwh=P*5*365/1000;return {ls,s,C,P,lm,psu,by,kwh,eur:kwh*0.15};},
psuPrice(w){return w<=60?[25,60]:w<=150?[50,120]:[90,200];},
kabPrice(a){return a<=1.5?[1,2]:a<=2.5?[1.5,3]:a<=4?[2.5,4.5]:[3.5,6];},
lines(){const r=this.calc();if(!r)return [];const L=[],add=(n,u,q,od,dd,note)=>L.push({key:'sv_'+L.length,n,u,q,od:q*od,do:q*dd,notes:note?[note]:[],src:'procjena, provjeriti u trgovini'});
  Object.entries(r.by).forEach(([t,q])=>{const x=LT[t];add('Svjetiljka: '+x.n.toLowerCase(),'kom',q,x.pr[0],x.pr[1],`LED 2.700 K, ${fmt(x.W,x.W%1?1:0)} W, ${x.ip}, 24 V`);});
  r.psu.forEach((w,i)=>{const p=this.psuPrice(w);add(`${LPR.psu.n}, ${w} W`,'kom',1,p[0],p[1],r.C.length>1?`krug ${i+1}`:'');});
  r.C.forEach((c,i)=>{const a=c.A||6,p=this.kabPrice(a);add(`${LPR.kab.n} 2 × ${fmt(a,a%1?1:0)} mm²`,'m',Math.ceil(c.L),p[0],p[1],r.C.length>1?`krug ${i+1}`:'');});
  add(LPR.spoj.n,'kom',r.ls.length+2*r.C.length,3,8);add(LPR.sat.n,'kom',1,LPR.sat.od,LPR.sat.do);add(LPR.ugr.n,'kom',r.ls.length,LPR.ugr.od,LPR.ugr.do,'ako radiš sam, otpada');
  return L;},
summary(){const r=this.calc();if(!r)return '';return `${r.ls.length} svjetala, ${fmt(r.P,0)} W, napajanje ${r.psu.map(w=>w+' W').join(' + ')} (24 V), kabel ${r.C.map(c=>Math.ceil(c.L)+' m '+fmt(c.A||6,(c.A||6)%1?1:0)+' mm²').join(' + ')}`;},
rules:['Manje je više: osvijetli 3–5 stvari koje želiš da se vide (stijena, stablo, zid, stepenice), ostalo neka ostane u polumraku – tako nastaje dubina.',
 'Topla bijela 2.700 K (ili 3.000 K) za kamen, drvo i biljke; hladno svjetlo kamen čini sivim.',
 'Izvor svjetla se ne vidi: svjetiljka u tlu, iza kamena ili grma, a snop prema predmetu, nikad u prozore, prema cesti ili susjedu.',
 'Svjetlo ide na predmet i prema tlu, ne u nebo – manje rasipanja, manje kukaca, manje troška.',
 'Stepenice i promjene visine uvijek osvijetli – to je sigurnost, ne ukras.',
 'Sumračna sklopka ili tajmer: npr. od mraka do 23 h, a na stazi i stepenicama cijelu noć slabije.'],
safety:['Sustav 24 V (SELV) siguran je za samostalni rad: kabel u rov 25–30 cm ili u zaštitnu cijev, spojevi samo vodootpornim spojnicama.',
 'Napajanje se priključuje na vanjsku utičnicu IP44 na krugu sa zaštitnom sklopkom FI 30 mA. Ako je nema, novu utičnicu i sve na 230 V u vrtu radi ovlašteni električar.',
 'Kabel 230 V u zemlji (dublje, s upozoravajućom trakom) nije posao za laika – to je za ovlaštenog električara.',
 'Prije kopanja provjeri gdje idu cijevi i kabeli (voda, struja, plin, odvod).'],
card(){const r=this.calc();const rows=r?Object.entries(r.by).map(([t,q])=>{const x=LT[t];return `<tr><td>${esc(x.n)}<div class="muted">${fmt(x.W,x.W%1?1:0)} W · ~${x.lm} lm · ${esc(x.kut)} · ${x.ip}</div></td><td class="n">${q}</td></tr>`;}).join(''):'';
  const circ=r?r.C.map((c,i)=>`<div>${r.C.length>1?`<b>Krug ${i+1}</b>: `:''}${c.ls.length} svjetala · ${fmt(c.P,0)} W · struja ${fmt(c.I,1)} A · kabel ≈ ${Math.ceil(c.L)} m → presjek <b>2 × ${fmt(c.A||6,(c.A||6)%1?1:0)} mm²</b>${c.A?` (pad napona ${fmt(c.dU,2)} V = ${fmt(c.dU/LV*100,1)} %)`:' – predug krug, podijeli ga'}</div>`).join(''):'';
  return `<div class="card" id="lcard"><h2>Rasvjeta – igra sa svjetlom</h2>
   ${r?`<table><thead><tr><th>Svjetlo</th><th class="n">kom</th></tr></thead><tbody>${rows}</tbody></table>
   <div class="calc">Ukupno <b>${fmt(r.P,0)} W</b> (~${Math.round(r.lm/100)*100} lm) · napajanje <b>${r.psu.map(w=>w+' W').join(' + ')}</b>, 24 V, ${esc(r.s.n)}<br>${circ}
   <span class="muted">5 h na noć ≈ ${fmt(r.kwh,0)} kWh godišnje ≈ ${fmt(r.eur,0)} € (uz ~0,15 €/kWh). Napajanje 25 % jače od zbroja svjetala. Kabel: najgori slučaj (sva svjetla na kraju), pad napona do 5 %.</span></div>`:'<p class="muted">Na tlocrtu još nema svjetala.</p>'}
   <div class="row" style="margin-top:8px"><button class="pri" id="lprop">${r?'Predloži ponovno':'Predloži rasvjetu'}</button><button id="lplan">Pogledaj na tlocrtu</button></div>
   <h3>Pravila</h3>${this.rules.map(t=>`<p class="muted">• ${esc(t)}</p>`).join('')}
   <h3>Sigurnost</h3>${this.safety.map(t=>`<p class="muted">• ${esc(t)}</p>`).join('')}
   <p class="muted">Svjetiljke i cijene su okvirne (HR/EU 2026.), bez marki. Noćni izgled: tlocrt → 3D → Noć.</p></div>`;},
bindCard(redraw){const b=$('#lprop');if(b)b.onclick=()=>{if(this.list().length&&!confirm('Zamijeniti sadašnja svjetla prijedlogom?'))return;if(window.Plan)Plan.push();const n=this.propose();saveProject();toast(`Predloženo ${n} svjetala. Pomakni ih na tlocrtu po želji.`,3500);redraw();};
  const p=$('#lplan');if(p)p.onclick=()=>{NAV.tab='tlocrt';route();};},
panelHtml(o){const t=this.type(o),x=LT[t];const opts=Object.entries(LT).filter(([,v])=>v.b===o.t).map(([k,v])=>`<option value="${k}"${k===t?' selected':''}>${esc(v.n)}</option>`).join('');
  return `<div class="f"><div><label for="k-lt">Što osvjetljava</label><select id="k-lt">${opts}</select></div><div><label for="k-Wl">Snaga (W)</label><input type="number" id="k-Wl" value="${this.watt(o)}" step="0.5" min="0.5" max="30" inputmode="decimal"></div></div>
   <div class="calc">~${Math.round(x.lm*this.watt(o)/x.W)} lm · ${esc(x.kut)} · ${x.ip} · 2.700 K<br><span class="muted">${esc(x.how)}</span></div><p class="muted">Snop (žuti klin) pokazuje smjer – zakreni ga prema predmetu.</p>`;}
};
