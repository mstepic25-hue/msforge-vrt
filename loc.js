/* MS Forge Vrt – lokacija: GPS ili odabir na karti (OpenStreetMap) */
'use strict';
const Loc={
  async name(lat,lon){try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=14&accept-language=hr`);if(!r.ok)throw 0;const d=await r.json();const a=d.address||{};
      const place=a.village||a.hamlet||a.town||a.city||a.suburb||a.municipality||'';const reg=a.county||a.state||'';return [place,reg].filter(Boolean).join(', ')||d.display_name||'';}catch(e){return '';}},
  gps(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('uređaj nema lokaciju'));
    navigator.geolocation.getCurrentPosition(p=>res({lat:+p.coords.latitude.toFixed(6),lon:+p.coords.longitude.toFixed(6),acc:Math.round(p.coords.accuracy)}),e=>rej(new Error(e.code===1?'lokacija nije dopuštena – dopusti je u postavkama preglednika':'lokacija nije dostupna')),{enableHighAccuracy:true,timeout:15000,maximumAge:60000});});},
  lib(){if(window.L)return Promise.resolve();return new Promise((res,rej)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='lib/leaflet.css';document.head.appendChild(c);const s=document.createElement('script');s.src='lib/leaflet.js';s.onload=res;s.onerror=()=>rej(new Error('karta se ne može učitati'));document.head.appendChild(s);});},
  async pick(start){await this.lib();return new Promise(res=>{
    const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:60;background:#fff;display:flex;flex-direction:column';
    ov.innerHTML=`<div style="display:flex;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;border-bottom:1px solid var(--line)"><b style="flex:1">Dodirni kartu na mjestu objekta</b><button id="lm-g">📍 Moja lokacija</button></div>
      <div id="lm-map" style="flex:1"></div><div style="display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line)"><span id="lm-t" class="muted" style="flex:1;align-self:center">Nije odabrano</span><button id="lm-x">Odustani</button><button class="pri" id="lm-ok" disabled>Potvrdi</button></div>`;
    document.body.appendChild(ov);
    const c=start&&start.lat?[start.lat,start.lon]:[45.1,15.4];const map=L.map('lm-map',{zoomControl:true}).setView(c,start&&start.lat?17:7);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
    L.Icon.Default.imagePath='lib/images/';let mk=null,pos=null;
    const set=(lat,lon)=>{pos={lat:+lat.toFixed(6),lon:+lon.toFixed(6)};if(mk)mk.setLatLng([lat,lon]);else mk=L.marker([lat,lon]).addTo(map);$('#lm-t').textContent=`${pos.lat}, ${pos.lon}`;$('#lm-ok').disabled=false;};
    if(start&&start.lat)set(start.lat,start.lon);
    map.on('click',e=>set(e.latlng.lat,e.latlng.lng));
    $('#lm-g').onclick=async()=>{try{toast('Tražim lokaciju…');const p=await Loc.gps();map.setView([p.lat,p.lon],18);set(p.lat,p.lon);}catch(e){toast(e.message,4000);}};
    const done=v=>{map.remove();ov.remove();res(v);};$('#lm-x').onclick=()=>done(null);$('#lm-ok').onclick=()=>done(pos);setTimeout(()=>map.invalidateSize(),100);});},
  html(id){return `<div class="row" style="margin-top:6px"><button type="button" id="${id}-gps">📍 GPS lokacija</button><button type="button" id="${id}-map">Odaberi na karti</button></div><div class="muted" id="${id}-c"></div>`;},
  /* veže gumbe uz polje mjesta; get/set čuvaju koordinate */
  bind(id,input,get,set){const show=()=>{const g=get();$('#'+id+'-c').textContent=g&&g.lat?`Koordinate: ${g.lat}, ${g.lon}${g.acc?' (±'+g.acc+' m)':''} · ostaju samo na ovom uređaju`:'';};show();
    const apply=async p=>{if(!p)return;set(p);show();toast('Tražim naziv mjesta…');const n=await Loc.name(p.lat,p.lon);if(n){input.value=n;input.dispatchEvent(new Event('input'));toast(n);}else toast('Lokacija spremljena (naziv mjesta nije pronađen)');};
    $('#'+id+'-gps').onclick=async()=>{try{toast('Tražim lokaciju…',8000);apply(await Loc.gps());}catch(e){toast(e.message,4500);}};
    $('#'+id+'-map').onclick=async()=>{try{apply(await Loc.pick(get()));}catch(e){toast(e.message,4500);}};}
};
