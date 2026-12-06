/* MS Forge Vrt – tlocrt (2D uređivač) */
'use strict';
const SP={
 tree:{'Grab':2.0,'Klen':2.5,'Breza':1.6,'Tisa':1.3,'Japanski javor':1.4,'Merala':1.5},
 shrub:{'Božikovina':0.8,'Lovorvišnja':0.9,'Lijeska':1.0,'Hortenzija':0.7,'Veprina':0.5,'Šimšir':0.5,'Drijen':0.9},
 bed:{'Paprati':'#5f8a4f','Kukurijek':'#7d8f5a','Ždralinjak':'#6f9a5b','Šaš':'#8aa063','Mahovina i bršljan':'#5a7a4a','Trave (sunce)':'#a9a05a','Trajnice (sunce)':'#8f7fa6'}
};
const STAIR_KIND={blokovi:{n:'Veliki kameni blokovi',R:0.17,col:'#d8cfb8'},ploce:{n:'Kamene ploče na podlozi',R:0.16,col:'#cfc8b8'},drvo:{n:'Drveni pragovi u šljunku',R:0.15,col:'#b88f5f'}};
const ADD=[['stairs','Stepenice'],['path','Staza (ploče)'],['block','Kameni blok'],['tree','Drvo'],['shrub','Grm'],['bed','Grupa trajnica'],['light','Reflektor'],['lowlight','Nisko svjetlo']];
const NAME={stairs:'Stepenice',path:'Staza',block:'Kameni blok',tree:'Drvo',shrub:'Grm',bed:'Grupa trajnica',light:'Reflektor',lowlight:'Nisko svjetlo'};
function stairCalc(o){const H=Math.max(0.05,+o.H||0),k=STAIR_KIND[o.kind]||STAIR_KIND.blokovi;let n=Math.max(1,Math.round(H/k.R));if(H/n>0.20)n++;if(H/n<0.12&&n>1)n--;
  const R=H/n,T=Math.min(0.45,Math.max(0.30,0.63-2*R)),L=n*T;const vol=o.kind==='drvo'?0:(o.W*(T+0.05)*Math.max(R,0.15));const kg=Math.round(vol*2600);return {n,R,T,L,kg,tot:Math.round(kg*n/100)/10};}
function genProposal(){const b=houseBox(),it=[];let id=CP.nid||100;const add=o=>{o.id=++id;it.push(o);};const y0=b.y-2.2;
  const n=Math.max(2,Math.round(b.w/2.4));for(let i=0;i<n;i++)add({t:'path',x:b.x-1+i*(b.w+2)/n,y:y0,L:+((b.w+2)/n).toFixed(2),W:1,rot:0});
  for(let x=b.x+1;x<b.x+b.w-1;x+=3.5)add({t:'bed',sp:CP.cfg.light==='sunce'?'Trave (sunce)':'Paprati',x,y:b.y-0.8,w:2.2,h:0.7,rot:0});
  add({t:'tree',sp:'Grab',x:b.x-3,y:b.y+b.h+1,rot:0});add({t:'tree',sp:'Breza',x:b.x+b.w+3,y:b.y+b.h-1,rot:0});
  add({t:'shrub',sp:'Božikovina',x:b.x-1.5,y:b.y-1,rot:0});add({t:'shrub',sp:'Lijeska',x:b.x+b.w+1.5,y:b.y-1,rot:0});
  for(let x=b.x;x<=b.x+b.w;x+=b.w/3)add({t:'lowlight',x,y:y0+0.9,rot:0});CP.nid=id;return it;}

function scaleItem(o,k){const c=(v,a,b)=>+Math.min(b,Math.max(a,v)).toFixed(2);
  if(o.t==='stairs')o.W=c(o.W*k,0.6,4);else if(o.t==='path'){o.W=c(o.W*k,0.4,3);o.L=c(o.L*k,0.5,30);}else if(o.t==='block'||o.t==='bed'){o.w=c(o.w*k,0.3,10);o.h=c(o.h*k,0.3,6);}else o.sc=c((o.sc||1)*k,0.3,3);}
const Plan={vb:{x:-8,y:-12,w:30,h:24},sel:null,snap:true,hist:[],
view(v){
  v.innerHTML=`<div class="planlay"><div><div class="stage" id="stage"><svg id="psvg" aria-label="Tlocrt"></svg><div class="hint" id="phint">Povuci predmet · prazno = pomicanje · dva prsta = zoom · mreža 1 m</div>
    <div class="zb" id="pzb"><button id="zin" aria-label="Povećaj">+</button><button id="zout" aria-label="Smanji">−</button><button id="zfit" aria-label="Cijeli plan" style="font-size:14px">⤢</button></div></div>
    <div id="qbar"></div>
    <div class="row" style="margin-top:8px"><button class="pri" id="b3d">3D</button><button id="undo">↶ Poništi</button><button id="snapb" aria-pressed="${this.snap}">Mreža</button><button id="walkb">▶ Šetnja</button>${AIon()?'<button class="pri" id="realb">✨ Realistična slika</button>':''}<span class="muted" style="align-self:center;font-size:13px">✓ sve se sprema samo</span></div></div>
   <div class="card" id="ppanel" style="margin-top:10px"></div></div>`;
  this.svg=$('#psvg');this.panelEl=$('#ppanel');this.bind();this.render();requestAnimationFrame(()=>this.fit());
  $('#b3d').onclick=()=>{if(window.V3)V3.open($('#stage'),this.panelEl);else toast('3D se još učitava…');};
},
setVB(){this.svg.setAttribute('viewBox',`${this.vb.x} ${this.vb.y} ${this.vb.w} ${this.vb.h}`);},
byId(id){return CP.items.find(o=>o.id===id);},
push(){this.hist.push(JSON.stringify(CP.items));if(this.hist.length>40)this.hist.shift();},
el(n,a,p){const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;},
txt(p,x,y,s,size,anchor,fill,weight){const t=this.el('text',{x,y,'font-size':size||0.4,'text-anchor':anchor||'middle',fill:fill||'#3b3f3a','font-family':'system-ui,sans-serif','font-weight':weight||400},p);t.textContent=s;return t;},
P(pts){return pts.map(([x,y])=>`${x},${-y}`).join(' ');},
bounds(){const s=CP.site;let xs=s.house.map(p=>p[0]),ys=s.house.map(p=>p[1]);const add=a=>{if(a){a.forEach(p=>{xs.push(p[0]);ys.push(p[1]);});}};
  add(s.rock);add(s.terrace);if(s.wall){xs.push(s.wall.x0,s.wall.x1);ys.push(s.wall.yIn-s.wall.t);}if(s.road)ys.push(s.road.y0);if(s.parking){xs.push(s.parking.x0);}
  CP.items.forEach(o=>{xs.push(o.x);ys.push(o.y);});return {x0:Math.min(...xs)-2,x1:Math.max(...xs)+2,y0:Math.min(...ys)-2,y1:Math.max(...ys)+2};},
drawBase(g){const s=CP.site,el=this.el.bind(this),txt=this.txt.bind(this);const ns={'vector-effect':'non-scaling-stroke'};
  if(s.road){el('rect',{x:-60,y:-s.road.y1,width:140,height:s.road.y1-s.road.y0,fill:'#cfc6b0'},g);txt(g,(s.house[0][0]+s.house[1][0])/2,-(s.road.y0+s.road.y1)/2+0.2,'CESTA',0.55,'middle','#6b624f',600);}
  if(s.parking){const p=s.parking;el('rect',{x:p.x0,y:-p.y1,width:p.x1-p.x0,height:p.y1-p.y0,fill:'#d6cfbb'},g);txt(g,(p.x0+p.x1)/2,-(p.y0+p.y1)/2,'PARKING',0.5,'middle','#6b624f',600);}
  if(s.rock){el('polygon',{points:this.P(s.rock),fill:'#a39b90',opacity:0.75},g);const c=s.rock.reduce((a,p)=>[a[0]+p[0]/s.rock.length,a[1]+p[1]/s.rock.length],[0,0]);txt(g,c[0],-c[1],'STIJENA',0.5,'middle','#3d3a35',600);}
  (s.yard||[]).forEach(r=>el('rect',{x:r[0],y:-r[3],width:r[2]-r[0],height:r[3]-r[1],fill:'#e2ded3'},g));
  if(s.terrace){el('polygon',Object.assign({points:this.P(s.terrace),fill:'#c9c6bd',stroke:'#9a968b','stroke-width':1},ns),g);}
  if(s.wall){const w=s.wall;el('rect',Object.assign({x:w.x0,y:-w.yIn,width:w.x1-w.x0,height:w.t,fill:'#a8916f',stroke:'#6d5a42','stroke-width':1},ns),g);txt(g,(w.x0+w.x1)/2,-w.yIn+w.t/2+0.18,'KAMENI ZID (postoji)',0.48,'middle','#fff',600);}
  if(s.side){const r=s.side;el('rect',{x:r.x0,y:-r.y1,width:r.x1-r.x0,height:r.y1-r.y0,fill:'#a8916f',opacity:0.65},g);}
  el('polygon',Object.assign({points:this.P(s.house),fill:'#3a3d3a',stroke:'#c4a074','stroke-width':3},ns),g);
  (s.skylights||[]).forEach(k=>el('rect',Object.assign({x:k.x-k.w/2,y:-(k.y+k.h/2),width:k.w,height:k.h,fill:'#9cc1d4',stroke:'#e8eef0','stroke-width':1.5},ns),g));
  const hb=houseBox();txt(g,hb.x+hb.w*0.4,-(hb.y+hb.h*0.5),'KUĆA',0.8,'middle','#fff',650);if(s.houseLabel)txt(g,hb.x+hb.w*0.4,-(hb.y+hb.h*0.5)+0.8,s.houseLabel,0.4,'middle','#ddd');
  if(s.door){const d=s.door;el('rect',{x:d.x-0.12,y:-d.y1,width:0.24,height:d.y1-d.y0,fill:'#111'},g);txt(g,d.x+0.3,-(d.y0+d.y1)/2+0.15,'ULAZ',0.42,'start','#fff',600);}
  const b=this.bounds(),a=(s.north||0)*Math.PI/180,nx=Math.sin(a),ny=Math.cos(a),cx=b.x1-1,cy=b.y1-1.2;
  el('line',{x1:cx-nx*0.8,y1:-(cy-ny*0.8),x2:cx+nx*0.8,y2:-(cy+ny*0.8),stroke:'#222','stroke-width':2.5,'vector-effect':'non-scaling-stroke','marker-end':'url(#arr)'},g);
  txt(g,cx+nx*1.25,-(cy+ny*1.25)+0.18,'S',0.5,'middle','#222',700);
},
drawItem(o,g){const sel=this.sel===o.id,el=this.el.bind(this),txt=this.txt.bind(this);const grp=el('g',{transform:`translate(${o.x},${-o.y}) rotate(${-(o.rot||0)})`,'data-id':o.id},g);
  const hl=sel?{stroke:'#A9471F','stroke-width':3,'vector-effect':'non-scaling-stroke'}:{};const ns={'vector-effect':'non-scaling-stroke'};
  if(o.t==='stairs'){const c=stairCalc(o),k=STAIR_KIND[o.kind]||STAIR_KIND.blokovi;el('rect',Object.assign({x:-0.05,y:-o.W/2-0.05,width:c.L+0.1,height:o.W+0.1,fill:'transparent'},hl),grp);
    for(let i=0;i<c.n;i++)el('rect',Object.assign({x:i*c.T,y:-o.W/2,width:c.T,height:o.W,fill:k.col,'fill-opacity':0.88+0.12*(i/Math.max(1,c.n-1)),stroke:'#6d5a42','stroke-width':1},ns),grp);
    el('line',{x1:0.15,y1:0,x2:c.L-0.1,y2:0,stroke:'#222','stroke-width':1.6,'vector-effect':'non-scaling-stroke','marker-end':'url(#arr)'},grp);txt(grp,c.L/2,-o.W/2-0.18,`${c.n} × ${Math.round(c.R*100)} cm`,0.36,'middle','#222',600);}
  else if(o.t==='path'){el('rect',Object.assign({x:0,y:-o.W/2,width:o.L,height:o.W,fill:'transparent'},hl),grp);const n=Math.max(1,Math.round(o.L/0.75)),s=o.L/n;for(let i=0;i<n;i++)el('rect',Object.assign({x:i*s+0.05,y:-o.W/2+0.08,width:s-0.1,height:o.W-0.16,rx:0.08,fill:'#8c8172',stroke:'#5b5247','stroke-width':0.7},ns),grp);}
  else if(o.t==='block')el('rect',Object.assign({x:-o.w/2,y:-o.h/2,width:o.w,height:o.h,rx:0.12,fill:'#c9bfa6',stroke:'#6d5a42','stroke-width':1},ns,hl),grp);
  else if(o.t==='tree'){const r=(SP.tree[o.sp]||2)*(o.sc||1);el('circle',Object.assign({r,fill:o.sp==='Tisa'?'#3f6b45':'#6f9a5b','fill-opacity':0.55,stroke:'#3f6b45','stroke-width':1},ns,hl),grp);el('circle',{r:0.15,fill:'#5b4a35'},grp);txt(grp,0,r*0.2+0.6,o.sp,0.42,'middle','#1e2a1f',600);}
  else if(o.t==='shrub'){const r=(SP.shrub[o.sp]||0.7)*(o.sc||1);el('circle',Object.assign({r,fill:'#4f7f4a','fill-opacity':0.85,stroke:'#2f5534','stroke-width':1},ns,hl),grp);txt(grp,0,r+0.45,o.sp,0.36,'middle','#1e2a1f',600);}
  else if(o.t==='bed'){el('rect',Object.assign({x:-o.w/2,y:-o.h/2,width:o.w,height:o.h,rx:Math.min(o.h,o.w)/2,fill:SP.bed[o.sp]||'#6f9a5b','fill-opacity':0.85},hl),grp);txt(grp,0,0.13,o.sp,0.34,'middle','#fff',600);}
  else{el('circle',Object.assign({r:0.6,fill:'transparent'},hl),grp);el('circle',Object.assign({r:0.2,fill:'#e8a317',stroke:'#7a5208','stroke-width':1},ns),grp);if(o.t==='light')el('path',{d:'M0.2,-0.15 L1.1,-0.6 L1.1,0.6 L0.2,0.15 Z',fill:'#f3c45a','fill-opacity':0.35},grp);}
},
drawSvg(){const svg=this.svg;if(!svg)return;svg.innerHTML='';const el=this.el.bind(this);
  const m=el('marker',{id:'arr',viewBox:'0 0 10 10',refX:8,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'},el('defs',{},svg));el('path',{d:'M0,0 L10,5 L0,10 z',fill:'#222'},m);
  if(this.snap){const b=this.bounds(),gg=el('g',{opacity:0.35},svg);for(let x=Math.floor(b.x0)-10;x<=b.x1+10;x++)el('line',{x1:x,y1:-(b.y1+10),x2:x,y2:-(b.y0-10),stroke:x%5?'#c9cbc3':'#a9aca2','stroke-width':1,'vector-effect':'non-scaling-stroke'},gg);
    for(let y=Math.floor(b.y0)-10;y<=b.y1+10;y++)el('line',{x1:b.x0-10,y1:-y,x2:b.x1+10,y2:-y,stroke:y%5?'#c9cbc3':'#a9aca2','stroke-width':1,'vector-effect':'non-scaling-stroke'},gg);}
  this.drawBase(el('g',{},svg));const items=el('g',{},svg);const ord={path:0,bed:1,block:2,stairs:3,shrub:4,lowlight:5,light:5,tree:6};
  [...CP.items].sort((a,b)=>(ord[a.t]-ord[b.t])||((a.id===this.sel)-(b.id===this.sel))).forEach(o=>this.drawItem(o,items));},
render(){this.drawSvg();this.panel();},
fit(){if(!this.svg)return;const r=this.svg.getBoundingClientRect();const b=this.bounds();const ar=r.height/Math.max(1,r.width);let w=b.x1-b.x0,h=w*ar;if(h<b.y1-b.y0){h=b.y1-b.y0;w=h/ar;}
  this.vb={x:(b.x0+b.x1)/2-w/2,y:-(b.y0+b.y1)/2-h/2,w,h};this.setVB();},
toWorld(cx,cy){const pt=this.svg.createSVGPoint();pt.x=cx;pt.y=cy;const p=pt.matrixTransform(this.svg.getScreenCTM().inverse());return [p.x,-p.y];},
center(){const r=this.svg.getBoundingClientRect();return this.toWorld(r.left+r.width/2,r.top+r.height/2);},
zoomAt(c,k,cx,cy){const r=this.svg.getBoundingClientRect();const mx=((cx??r.left+r.width/2)-r.left)/r.width,my=((cy??r.top+r.height/2)-r.top)/r.height;const w=Math.min(120,Math.max(4,this.vb.w*k)),h=w*this.vb.h/this.vb.w;this.vb={x:c[0]-mx*w,y:-c[1]-my*h,w,h};this.setVB();},
bind(){const svg=this.svg,ptrs=new Map();let drag=null,pinch=null,moved=false;
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;
    if(ptrs.size===2){drag=null;const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),c:this.toWorld((a.x+b.x)/2,(a.y+b.y)/2),vb:{...this.vb}};return;}
    const g=e.target.closest('[data-id]');if(g){const o=this.byId(+g.dataset.id);const w=this.toWorld(e.clientX,e.clientY);this.push();drag={o,dx:w[0]-o.x,dy:w[1]-o.y};if(this.sel!==o.id){this.sel=o.id;this.render();}}
    else drag={pan:true,sx:e.clientX,sy:e.clientY,vb:{...this.vb}};});
  svg.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()];const k=Math.min(4,Math.max(0.25,pinch.d/Math.hypot(a.x-b.x,a.y-b.y)));const w=pinch.vb.w*k,h=pinch.vb.h*k;const r=svg.getBoundingClientRect();
      const mx=((a.x+b.x)/2-r.left)/r.width,my=((a.y+b.y)/2-r.top)/r.height;this.vb={x:pinch.c[0]-mx*w,y:-pinch.c[1]-my*h,w,h};this.setVB();moved=true;return;}
    if(!drag)return;if(drag.pan){const r=svg.getBoundingClientRect(),s=this.vb.w/r.width;this.vb.x=drag.vb.x-(e.clientX-drag.sx)*s;this.vb.y=drag.vb.y-(e.clientY-drag.sy)*s;this.setVB();if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)>6)moved=true;return;}
    const w=this.toWorld(e.clientX,e.clientY);let x=w[0]-drag.dx,y=w[1]-drag.dy;if(this.snap){x=Math.round(x*4)/4;y=Math.round(y*4)/4;}
    if(x!==drag.o.x||y!==drag.o.y){drag.o.x=+x.toFixed(2);drag.o.y=+y.toFixed(2);moved=true;const g=svg.querySelector(`[data-id="${drag.o.id}"]`);if(g)g.setAttribute('transform',`translate(${drag.o.x},${-drag.o.y}) rotate(${-(drag.o.rot||0)})`);}});
  const end=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(drag&&!drag.pan){if(!moved)this.hist.pop();else{saveProject();this.render();}}
    if(drag&&drag.pan&&!moved&&this.sel!=null){this.sel=null;this.render();}if(ptrs.size===0)drag=null;};
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  svg.addEventListener('wheel',e=>{e.preventDefault();this.zoomAt(this.toWorld(e.clientX,e.clientY),e.deltaY>0?1.12:1/1.12,e.clientX,e.clientY);},{passive:false});
  $('#zin').onclick=()=>this.zoomAt(this.center(),1/1.3);$('#zout').onclick=()=>this.zoomAt(this.center(),1.3);$('#zfit').onclick=()=>this.fit();
  $('#undo').onclick=()=>{const h=this.hist.pop();if(!h)return toast('Nema što poništiti');CP.items=JSON.parse(h);if(this.sel!=null&&!this.byId(this.sel))this.sel=null;saveProject();this.render();};
  $('#snapb').onclick=e=>{this.snap=!this.snap;e.target.setAttribute('aria-pressed',String(this.snap));this.drawSvg();};
  if($('#realb'))$('#realb').onclick=()=>{if(!window.V3)return toast('3D se još učitava…');if(!V3.active())V3.open($('#stage'),this.panelEl);setTimeout(()=>V3.real(),700);};
  $('#walkb').onclick=()=>{if(!window.V3)return toast('3D se još učitava…');if(!V3.active())V3.open($('#stage'),this.panelEl);setTimeout(()=>V3.walk(),500);};
},
async png(W){W=W||2400;const keep={...this.vb},ks=this.sel;this.sel=null;const b=this.bounds();const w=b.x1-b.x0,h=b.y1-b.y0;this.vb={x:b.x0,y:-b.y1,w,h};this.drawSvg();this.setVB();
  const s=new XMLSerializer().serializeToString(this.svg);this.vb=keep;this.sel=ks;this.setVB();this.drawSvg();const H=Math.round(W*h/w);
  const img=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg','<svg width="'+W+'" height="'+H+'"')));const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#E9EAE4';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);return canvasBlob(c,'image/png');},
num(id,lab,val,step,min,max){return `<div><label for="${id}">${lab}</label><input type="number" id="${id}" value="${val}" step="${step}" min="${min}" max="${max}" inputmode="decimal"></div>`;},
selF(id,lab,opts,val){return `<div><label for="${id}">${lab}</label><select id="${id}">${opts.map(([v,t])=>`<option value="${v}"${v===val?' selected':''}>${t}</option>`).join('')}</select></div>`;},
calcHtml(o){const c=stairCalc(o);return `<b>${c.n}</b> stepenica · visina <b>${fmt(c.R*100)} cm</b> · gazište <b>${Math.round(c.T*100)} cm</b> · dužina <b>${fmt(c.L,2)} m</b>${o.kind!=='drvo'?`<br>jedan blok ≈ <b>${c.kg} kg</b>, ukupno ≈ <b>${fmt(c.tot)} t</b>${c.kg>150?' – treba bager ili kran':''}`:''}`;},
panel(){const p=this.panelEl;if(!p)return;const o=this.sel!=null?this.byId(this.sel):null;const qb=$('#qbar');if(qb)qb.innerHTML='';
  if(!o){p.innerHTML=`<h2>Dodaj na tlocrt</h2><div class="btns">${ADD.map(([t,n])=>`<button data-add="${t}">${n}</button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button id="prop">${CP.proposal?'Vrati prijedlog':'Predloži raspored'}</button><button id="lprop2">💡 Predloži rasvjetu</button></div>
    <p class="muted">Kuća, zid i stijena su iz projekta i ne pomiču se. Dodirni predmet za uređivanje. Količine i trošak su na kartici „Količine”.</p>`;
    p.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>this.add(b.dataset.add));
    $('#lprop2').onclick=()=>{if(Light.list().length&&!confirm('Zamijeniti sadašnja svjetla prijedlogom?'))return;this.push();const n=Light.propose();saveProject();this.render();if(window.V3&&V3.active())V3.rebuild();toast(`Predloženo ${n} svjetala – popis, napajanje i kabel su na kartici „Količine”.`,4000);};
    $('#prop').onclick=()=>{if(CP.items.length&&!confirm('Zamijeniti sadašnji raspored prijedlogom?'))return;this.push();CP.items=CP.proposal?JSON.parse(JSON.stringify(CP.proposal)):genProposal();this.sel=null;saveProject();this.render();};return;}
  let f='';
  if(o.t==='stairs')f=`<div class="f">${this.selF('k-kind','Vrsta',Object.entries(STAIR_KIND).map(([k,v])=>[k,v.n]),o.kind)}${this.num('k-H','Visina koju svladavaju (m)',o.H,0.01,0.1,6)}${this.num('k-W','Širina (m)',o.W,0.1,0.6,4)}</div><div class="calc" id="scalc">${this.calcHtml(o)}</div><p class="muted">Račun: 2 × visina + gazište ≈ 63 cm. Strelica = smjer gore.</p>`;
  else if(o.t==='path')f=`<div class="f">${this.num('k-L','Dužina (m)',o.L,0.25,0.5,30)}${this.num('k-W','Širina (m)',o.W,0.1,0.5,3)}</div>`;
  else if(o.t==='block')f=`<div class="f">${this.num('k-w','Dužina (m)',o.w,0.1,0.3,4)}${this.num('k-h','Širina (m)',o.h,0.1,0.3,4)}</div>`;
  else if(o.t==='tree'||o.t==='shrub')f=`<div class="f">${this.selF('k-sp','Vrsta',Object.keys(SP[o.t]).map(k=>[k,k]),o.sp)}</div>`;
  else if(o.t==='light'||o.t==='lowlight')f=Light.panelHtml(o);
  else if(o.t==='bed')f=`<div class="f">${this.selF('k-sp','Biljke',Object.keys(SP.bed).map(k=>[k,k]),o.sp)}${this.num('k-w','Dužina (m)',o.w,0.1,0.4,10)}${this.num('k-h','Širina (m)',o.h,0.1,0.3,5)}</div>`;
  if(qb)qb.innerHTML=`<div class="qbar"><span class="qn">${NAME[o.t]} <b id="rotv">${Math.round(o.rot||0)}°</b></span><button id="rl" aria-label="Zakreni ulijevo 15°">↺</button><input type="range" id="k-rot" aria-label="Zakret" min="-180" max="180" step="1" value="${Math.round(o.rot||0)}"><button id="rr" aria-label="Zakreni udesno 15°">↻</button><button class="pri" id="done">Gotovo</button></div>`;
  p.innerHTML=`<h2>${NAME[o.t]}</h2>${f}
   <div class="row" style="margin-top:8px"><button id="smin">− Manje</button><button id="smax">+ Veće</button><button id="dup">Kopiraj</button><button class="warn" id="del">Obriši</button></div>`;
  const bind=(id,key,isNum)=>{const e=$('#'+id);if(!e)return;e.onfocus=()=>this.push();e.oninput=e.onchange=()=>{const v=isNum?parseFloat(String(e.value).replace(',','.')):e.value;if(isNum&&!isFinite(v))return;o[key]=v;saveProject();this.drawSvg();if(window.V3&&V3.active())V3.rebuild();const sc=$('#scalc');if(sc&&o.t==='stairs')sc.innerHTML=this.calcHtml(o);};};
  bind('k-kind','kind');bind('k-H','H',1);bind('k-W','W',1);bind('k-L','L',1);bind('k-w','w',1);bind('k-h','h',1);bind('k-sp','sp');bind('k-Wl','W',1);
  const lt=$('#k-lt');if(lt)lt.onchange=()=>{this.push();o.lt=lt.value;delete o.W;saveProject();this.render();if(window.V3&&V3.active())V3.rebuild();};
  const r3=()=>{if(window.V3&&V3.active())V3.rebuild();};const r=$('#k-rot');r.onpointerdown=()=>this.push();r.oninput=()=>{o.rot=+r.value;$('#rotv').textContent=o.rot+'°';saveProject();this.drawSvg();r3();};
  const nr=a=>((a+540)%360)-180;
  const st=d=>{this.push();o.rot=nr((o.rot||0)+d);saveProject();this.drawSvg();r3();r.value=Math.round(o.rot);$('#rotv').textContent=Math.round(o.rot)+'°';};$('#rl').onclick=()=>st(15);$('#rr').onclick=()=>st(-15);
  const sz=k=>{this.push();scaleItem(o,k);saveProject();this.render();r3();};$('#smin').onclick=()=>sz(1/1.15);$('#smax').onclick=()=>sz(1.15);
  $('#dup').onclick=()=>{this.push();const c=JSON.parse(JSON.stringify(o));c.id=++CP.nid;c.x+=0.8;c.y-=0.8;CP.items.push(c);this.sel=c.id;saveProject();this.render();};
  $('#del').onclick=()=>{this.push();CP.items=CP.items.filter(x=>x!==o);this.sel=null;saveProject();this.render();};
  $('#done').onclick=()=>{this.sel=null;this.render();};
},
add(t){this.push();const c=this.center();const o={id:++CP.nid,t,x:+c[0].toFixed(2),y:+c[1].toFixed(2),rot:0};
  if(t==='stairs')Object.assign(o,{kind:'blokovi',H:1.0,W:1.2});if(t==='path')Object.assign(o,{L:3,W:1});if(t==='block')Object.assign(o,{w:1.2,h:0.7});
  if(t==='tree')o.sp='Grab';if(t==='shrub')o.sp='Božikovina';if(t==='bed')Object.assign(o,{sp:'Paprati',w:2,h:0.8});CP.items.push(o);this.sel=o.id;saveProject();this.render();}
};
