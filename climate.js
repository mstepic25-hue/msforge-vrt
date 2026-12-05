/* MS Forge Vrt – zima na lokaciji: najniže temperature i mrazovi iz 10 zadnjih zima (Open-Meteo, ERA5) → koje biljke prezime */
'use strict';
const Clim={
  DEF:-20,               /* bez lokacije: kontinentalna Hrvatska, jaka zima */
  MANUAL:[[-26,'Planine, Lika, Gorski kotar (do −26 °C)'],[-20,'Kontinent: Karlovac, Zagreb, Slavonija (do −20 °C)'],[-15,'Blaži kontinent, Istra u unutrašnjosti (do −15 °C)'],[-10,'Obala sjever, Kvarner (do −10 °C)'],[-6,'Dalmacija uz more, otoci (do −6 °C)']],
  key(lat,lon){return 'msd_clim_'+lat.toFixed(2)+'_'+lon.toFixed(2);},
  /* 10 zadnjih cijelih zima (1. 7. – 30. 6.) */
  range(now){const d=now||new Date();let y=d.getFullYear();if(d.getMonth()<6||(d.getMonth()===6&&d.getDate()<20))y--;
    return {start:`${y-10}-07-01`,end:`${y}-06-30`};},
  async fetch(lat,lon){const k=this.key(lat,lon);try{const c=JSON.parse(localStorage.getItem(k)||'null');if(c&&c.v===1)return c;}catch(e){}
    const r=this.range();const u=`https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=${r.start}&end_date=${r.end}&daily=temperature_2m_min&timezone=auto`;
    let res;try{res=await fetch(u);}catch(e){throw new Error('nema interneta');}
    const d=await res.json().catch(()=>null);if(!res.ok||!d||d.error)throw new Error(d&&/limit/i.test(d.reason||'')?'previše upita danas, probaj sutra':'podaci o klimi nisu dostupni');
    const out=this.calc(d.daily.time,d.daily.temperature_2m_min);out.elev=Math.round(d.elevation);out.v=1;out.t=Date.now();
    try{localStorage.setItem(k,JSON.stringify(out));}catch(e){}return out;},
  /* čisti izračun (testira se bez interneta) */
  calc(time,tmin){const W={},SP={},AU={};
    for(let i=0;i<time.length;i++){const v=tmin[i];if(v==null)continue;const a=time[i],y=+a.slice(0,4),m=+a.slice(5,7),s=m>=7?y:y-1;
      if(!W[s]||v<W[s].v)W[s]={v,d:a};
      if(v<=0){if(m<7)SP[y]=a.slice(5);else if(!AU[y])AU[y]=a.slice(5);}}
    const ws=Object.keys(W).map(Number).sort();if(ws.length<5)throw new Error('premalo podataka za ovu lokaciju');
    const mins=ws.map(s=>W[s].v),avg=mins.reduce((a,b)=>a+b,0)/mins.length;let ci=0;mins.forEach((v,i)=>{if(v<mins[ci])ci=i;});
    const med=o=>{const a=Object.values(o).sort();return a.length?a[Math.floor(a.length/2)]:null;};
    return {avg:Math.round(avg*10)/10,cold:mins[ci],coldW:`${ws[ci]}./${String(ws[ci]+1).slice(2)}.`,n:ws.length,from:ws[0],to:ws[ws.length-1]+1,lf:med(SP),ff:med(AU),zone:this.zone(avg)};},
  /* USDA zona otpornosti iz prosjeka najhladnijih noći */
  zone(t){const x=t+51.1;if(x<0)return '1a';const z=Math.floor(x/5.556)+1;return Math.min(13,z)+((x%5.556)>=2.778?'b':'a');},
  /* temperatura koju biljka mora preživjeti: najhladnija noć u 10 zima */
  cold(c){c=c||{};if(c.clim&&typeof c.clim.cold==='number')return c.clim.cold;if(c.zima!=null&&c.zima!=='')return +c.zima;return this.DEF;},
  known(c){return !!(c&&((c.clim&&typeof c.clim.cold==='number')||(c.zima!=null&&c.zima!=='')));},
  /* zab = EU zabrana; ne = ne prezimi ni u zavjetrini (samo posuda); mraz = prezimi većinu zima, u jakoj strada; auto/ok = prezimi */
  stat(p,c){if(p[3]==='zab')return 'zab';const t=p[7];if(typeof t!=='number')return p[3];const d=t-this.cold(c);
    if(d>8)return 'ne';if(d>0)return 'mraz';return p[3]==='auto'?'auto':'ok';},
  note(p,c){const s=this.stat(p,c),t=p[7];if(s==='ne')return `podnosi samo do oko ${this.f(t)} – ovdje samo u posudi, zimi unutra`;if(s==='mraz')return `podnosi oko ${this.f(t)} – u jakoj zimi strada; zavjetrina, malč, zaštita`;return '';},
  f(t){return (t<0?'−':'')+String(Math.abs(t)).replace('.',',')+' °C';},
  dt(md){if(!md)return '–';const [m,d]=md.split('-');return `${+d}. ${+m}.`;},
  line(c){if(c&&c.clim)return `Zima: najhladnije ${this.f(c.clim.cold)} u ${c.clim.n} zima, zona ${c.clim.zone}`;if(this.known(c))return `Zima: do ${this.f(+c.zima)} (upisano ručno)`;return `Zima: računamo s ${this.f(this.DEF)} (lokacija nije zadana)`;},
  en(c){return `hardy to ${this.cold(c)} °C (the coldest night of the last 10 winters at this place)`;},
  html(id){return `<div id="${id}-clim" class="calc" style="margin-top:8px"></div>`;},
  /* prikaz u kartici; c = cfg projekta, save() = spremanje, after() = nakon promjene */
  bind(id,c,save,after){const el=document.getElementById(id+'-clim');if(!el)return;
    const draw=(msg)=>{const k=c.clim;let h='';
      if(k){h=`<b>Zima na ovoj lokaciji</b> <span class="muted">(${k.n} zima, ${k.from}.–${k.to}.${k.elev!=null?`, ${k.elev} m n. v.`:''})</span>
        <div style="margin-top:4px">Najhladnija noć prosječno: <b>${this.f(k.avg)}</b> · zona otpornosti <b>${k.zone}</b></div>
        <div>Najhladnije u ${k.n} zima: <b>${this.f(k.cold)}</b> (zima ${k.coldW})</div>
        <div>Zadnji proljetni mraz oko <b>${this.dt(k.lf)}</b> · prvi jesenski oko <b>${this.dt(k.ff)}</b></div>
        <div style="margin-top:4px">Biljke biramo da prežive <b>${this.f(k.cold)}</b>. Osjetljive dobiju oznaku i savjet.</div>
        <div class="muted" style="margin-top:4px">U udolinama i mrazištima zna biti 3–5 °C hladnije. Podaci: Open-Meteo.com (ERA5, CC BY 4.0).</div>
        <div class="row" style="margin-top:6px"><button type="button" id="${id}-cr">Osvježi</button><button type="button" id="${id}-cm">Upiši ručno</button></div>`;}
      else{h=`<b>Zima na ovoj lokaciji</b><div class="muted" style="margin:2px 0 6px">${msg||(c.lat?'Računam iz lokacije…':'Zadaj lokaciju (GPS ili karta) pa aplikacija sama izračuna najniže temperature – ili odaberi ručno.')}</div>
        <label for="${id}-cs">Ručno</label><select id="${id}-cs"><option value="">— računaj s ${this.f(this.DEF)} —</option>${this.MANUAL.map(([v,n])=>`<option value="${v}"${String(c.zima)===String(v)?' selected':''}>${n}</option>`).join('')}</select>
        ${c.lat?`<div class="row" style="margin-top:6px"><button type="button" id="${id}-cr">Izračunaj iz lokacije</button></div>`:''}`;}
      el.innerHTML=h;
      const r=document.getElementById(id+'-cr');if(r)r.onclick=()=>{if(c.clim&&c.lat){try{localStorage.removeItem(this.key(c.lat,c.lon));}catch(e){}}go(true);};
      const m=document.getElementById(id+'-cm');if(m)m.onclick=()=>{delete c.clim;save();draw('Ručni unos. Za ponovni izračun stisni „Izračunaj iz lokacije”.');after&&after();};
      const s=document.getElementById(id+'-cs');if(s)s.onchange=()=>{c.zima=s.value===''?null:+s.value;save();after&&after();};};
    const go=async(force)=>{if(!c.lat)return draw();draw('Računam iz lokacije…');
      try{const k=await this.fetch(c.lat,c.lon);if(c.lat==null)return;c.clim={cold:k.cold,avg:k.avg,coldW:k.coldW,zone:k.zone,lf:k.lf,ff:k.ff,n:k.n,from:k.from,to:k.to,elev:k.elev};save();draw();after&&after();}
      catch(e){draw('Nije izračunato: '+e.message+'. Možeš odabrati ručno.');}};
    el._go=go;draw();if(c.lat&&!c.clim&&(c.zima==null||c.zima===''))go();},
  /* zovi nakon promjene lokacije */
  relocate(id,c){delete c.clim;const el=document.getElementById(id+'-clim');if(el&&el._go)el._go(true);}
};
