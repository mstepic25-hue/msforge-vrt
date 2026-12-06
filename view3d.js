/* MS Forge Vrt – 3D maketa iz tlocrta (three.js r149) */
'use strict';
(function(){
const T=window.THREE;if(!T)return;if(T.ColorManagement)T.ColorManagement.legacyMode=false;
let R3=null;
function rnd(seed){let s=seed>>>0||1;return ()=>((s=Math.imul(s^s>>>15,1|s),s=s+Math.imul(s^s>>>7,61|s)^s,((s^s>>>14)>>>0)/4294967296));}
const V=(x,h,y)=>new T.Vector3(x,h,-y);
const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:0.95,metalness:0},o||{}));
function box(x0,x1,y0,y1,h0,h1,m){if(h1-h0<0.005)h1=h0+0.005;const me=new T.Mesh(new T.BoxGeometry(x1-x0,h1-h0,y1-y0),m);me.position.set((x0+x1)/2,(h0+h1)/2,-(y0+y1)/2);me.receiveShadow=me.castShadow=true;return me;}
function prism(pts,h0,h1,m){const g=new T.ExtrudeGeometry(new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y))),{depth:h1-h0,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,h0,0);const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;return me;}
function inPoly(x,y,P){if(!P)return false;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;}
const inR=(x,y,r)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
const n2=v=>{const l=Math.hypot(v[0],v[1])||1;return [v[0]/l,v[1]/l];};
function offsetPoly(P,d){const n=P.length,out=[];let a=0;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1];}const s=a>0?1:-1;
  for(let i=0;i<n;i++){const p=P[(i-1+n)%n],c=P[i],q=P[(i+1)%n];const a1=n2([(c[1]-p[1])*s,-(c[0]-p[0])*s]),a2=n2([(q[1]-c[1])*s,-(q[0]-c[0])*s]),b=n2([a1[0]+a2[0],a1[1]+a2[1]]);const k=d/Math.max(0.3,b[0]*a1[0]+b[1]*a1[1]);out.push([c[0]+b[0]*k,c[1]+b[1]*k]);}return out;}
function levels(){const s=CP.site,st=CP.items.find(o=>o.t==='stairs');const H=st?Math.max(0.2,+st.H||1):1;const R=s.wall?-Math.max(0.3,+CP.lv.wallH||1):0;return {R,P:(s.low&&s.low.length)?Math.max(R,-H):0};}
function levelAt(x,y,L){const s=CP.site;if(inPoly(x,y,s.rock))return s.rockLevel!=null?s.rockLevel:1.1;if((s.low||[]).some(r=>inR(x,y,r)))return L.P;if(s.wall&&y<s.wall.yIn-s.wall.t)return L.R;return 0;}
function stairTop(o){const c=stairCalc(o),a=(o.rot||0)*Math.PI/180;return [o.x+Math.cos(a)*c.L,o.y+Math.sin(a)*c.L];}
function itemBase(o,L){const b=levelAt(o.x,o.y,L);if(o.t==='stairs'){const t=stairTop(o),tl=levelAt(t[0],t[1],L);if(tl>b+0.05)return tl-Math.max(0.1,+o.H||1);}return b;}
function inStairs(px,py){return CP.items.some(o=>{if(o.t!=='stairs')return false;const c=stairCalc(o),a=(o.rot||0)*Math.PI/180,dx=px-o.x,dy=py-o.y,u=dx*Math.cos(a)+dy*Math.sin(a),v=-dx*Math.sin(a)+dy*Math.cos(a);return u>-0.35&&u<c.L+0.35&&Math.abs(v)<o.W/2+0.4;});}
function bnds(){const b=Plan.bounds();return b;}

function build(){
  const s=CP.site,sc=new T.Scene(),L=levels(),night=!!CP.lv.night,rr=rnd(7),b=bnds();const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
  sc.background=new T.Color(night?0x0d1622:0xdfe7ee);sc.fog=new T.Fog(night?0x0d1622:0xdfe7ee,40,110);
  sc.add(new T.HemisphereLight(night?0x223044:0xeef4ff,night?0x0a0a08:0x5a5446,night?0.3:0.7));
  const sun=new T.DirectionalLight(0xfff4e0,night?0:0.75);sun.position.set(cx-18,30,-cy-14);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:100});sc.add(sun);sc.add(sun.target);sun.target.position.set(cx,0,-cy);
  const mG=mat(0x55603d),mRoad=mat(0xa89d85),mGrav=mat(0xb4afa3),mPark=mat(0xa59e8b),mStone=mat(0xb39c74,{flatShading:true}),mRock=mat(0x8f877a,{flatShading:true});
  sc.add(box(cx-80,cx+80,cy-80,cy+80,L.R-0.3,L.R-0.02,mG));
  if(s.road)sc.add(box(cx-80,cx+80,s.road.y0,s.road.y1,L.R-0.02,L.R,mRoad));
  const yard=s.yard3d||s.yard||[[b.x0+1,b.y0+1,b.x1-1,b.y1-1]];yard.forEach(r=>sc.add(box(r[0],r[2],r[1],r[3],L.R,s.wall?0:0.02,mGrav)));
  (s.low||[]).forEach(r=>sc.add(box(r[0],r[2],r[1],r[3],L.R,L.P,mPark)));
  if(s.hill)sc.add(box(cx-80,cx+80,s.hill.y0,s.hill.y0+40,L.R,s.hill.h,mG));
  (s.ground3d||[]).forEach(r=>sc.add(box(r[0],r[2],r[1],r[3],L.R,r[4]==='P'?L.P+0.3:r[4],mG)));
  if(s.rock){const rock=prism(s.rock,Math.min(L.P,0),s.rockTop||3.8,mRock);const pa=rock.geometry.attributes.position,r2=rnd(11);
    for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y>Math.min(L.P,0)+0.1){pa.setX(i,pa.getX(i)+(r2()-0.5)*0.7);pa.setZ(i,pa.getZ(i)+(r2()-0.5)*0.7);pa.setY(i,y+(r2()-0.5)*0.8);}}
    rock.geometry.computeVertexNormals();sc.add(rock);
    const xs=s.rock.map(p=>p[0]),ys=s.rock.map(p=>p[1]);for(let i=0;i<30;i++){const x=Math.min(...xs)+r2()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+r2()*(Math.max(...ys)-Math.min(...ys));if(!inPoly(x,y,s.rock))continue;
      const m=new T.Mesh(new T.DodecahedronGeometry(0.6+r2()*0.9,0),mRock);m.position.copy(V(x,0.4+r2()*2.6,y));m.rotation.set(r2()*3,r2()*3,r2()*3);m.castShadow=m.receiveShadow=true;sc.add(m);}}
  const row=(a0,a1,c,h0,h1,along)=>{const n=Math.ceil(Math.abs(a1-a0)/0.95),rows=Math.max(1,Math.ceil((h1-h0)/0.85));for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const t=(i+0.5+(r%2)*0.45)/n;
    const me=new T.Mesh(new T.DodecahedronGeometry(0.45+rr()*0.25,0),mStone.clone());me.material.color.offsetHSL(0,(rr()-0.5)*0.05,(rr()-0.5)*0.12);const a=a0+(a1-a0)*t,bb=c+(rr()-0.5)*0.35;if(along?inStairs(a,bb):inStairs(bb,a))continue;me.scale.set(1.15,0.8+rr()*0.25,0.95);
    me.position.copy(along?V(a,h0+0.4+r*0.8,bb):V(bb,h0+0.4+r*0.8,a));me.rotation.set(rr()*2,rr()*2,rr()*2);me.castShadow=me.receiveShadow=true;sc.add(me);}};
  if(s.wall)row(s.wall.x0,s.wall.x1,s.wall.yIn-s.wall.t/2,L.R,0.35,true);
  if(s.side3d)row(s.side3d.y0,s.side3d.y1,s.side3d.x,L.R,0.35,false);
  // kuća
  const H=s.houseH||2.9,band=s.band||Math.min(H-0.45,2.45),Hs=s.house;
  sc.add(prism(Hs,0,H,mat(0x7d807d)));sc.add(prism(offsetPoly(Hs,0.35),H,H+0.55,mat(0x55585a)));sc.add(prism(Hs,H+0.55,H+0.62,mat(s.greenRoof?0x6f8f4f:0x4b4e50)));
  if(s.terrace)sc.add(prism(s.terrace,0,0.12,mat(0xc9c6bd)));
  if(s.berm)sc.add(prism(s.berm.pts,Math.min(L.R,0),s.berm.h!=null?s.berm.h:H+0.6,mG));
  (s.skylights||[]).forEach(k=>{const top=k.top||H+0.95;sc.add(box(k.x-k.w/2,k.x+k.w/2,k.y-k.h/2,k.y+k.h/2,H,top,mat(0x6f7273)));sc.add(box(k.x-k.w/2+0.1,k.x+k.w/2-0.1,k.y-k.h/2+0.1,k.y+k.h/2-0.1,top,top+0.04,mat(0x2a3a44,{roughness:0.1,metalness:0.5})));});
  const mW=mat(0xb98a52,{roughness:0.8}),mGl=mat(0x5d7385,{roughness:0.12,metalness:0.15}),mD=mat(0x1a1c1d,{roughness:0.5});
  const along=(ei,a,bb,h0,h1,m)=>{const p=Hs[ei],q=Hs[(ei+1)%Hs.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);const ux=(q[0]-p[0])/l,uy=(q[1]-p[1])/l,nx=uy,ny=-ux;const w=bb-a;if(w<=0.02)return;
    const me=new T.Mesh(new T.BoxGeometry(w,h1-h0,0.06),m);const mx=p[0]+ux*(a+bb)/2+nx*0.04,my=p[1]+uy*(a+bb)/2+ny*0.04;me.position.copy(V(mx,(h0+h1)/2,my));me.rotation.y=Math.atan2(uy,ux);sc.add(me);};
  let fac=s.facade;if(!fac){const l=Math.hypot(Hs[1][0]-Hs[0][0],Hs[1][1]-Hs[0][1]);fac=[];for(let a=0.3;a<l-0.3;a+=2.6){fac.push(['w',a,Math.min(l-0.3,a+1.5)]);if(a+2.6<l-0.3)fac.push(['g',a+1.5,a+2.6]);}}
  fac.forEach(([k,a,bb])=>along(0,a,bb,k==='w'?0.3:0.05,band,k==='w'?mW:k==='g'?mGl:mD));
  (s.glass||[]).forEach(ei=>{const p=Hs[ei],q=Hs[(ei+1)%Hs.length];along(ei,0.15,Math.hypot(q[0]-p[0],q[1]-p[1])-0.15,0.05,band,mGl);});
  if(s.door)sc.add(box(s.door.x-0.06,s.door.x,s.door.y0,s.door.y1,0,2.2,mD));
  // predmeti
  CP.items.forEach(o=>{const base=itemBase(o,L);const g=new T.Group();g.userData.itemId=o.id;g.position.copy(V(o.x,base,o.y));g.rotation.y=(o.rot||0)*Math.PI/180;if(o.sc&&o.t!=='stairs'&&o.t!=='path'&&o.t!=='block'&&o.t!=='bed')g.scale.setScalar(o.sc);const ri=rnd(o.id*97+3);
    if(o.t==='stairs'){const c=stairCalc(o),k=STAIR_KIND[o.kind]||STAIR_KIND.blokovi;for(let i=0;i<c.n;i++){const hh=(i+1)*c.R;const m=mat(k.col,{flatShading:true});m.color.offsetHSL(0,0,(ri()-0.5)*0.08);
        const st=new T.Mesh(new T.BoxGeometry(c.T+0.08,hh,o.W+(o.kind==='blokovi'?ri()*0.25:0)),m);st.position.set(i*c.T+c.T/2,hh/2,(ri()-0.5)*0.08);if(o.kind==='blokovi')st.rotation.y=(ri()-0.5)*0.06;st.castShadow=st.receiveShadow=true;g.add(st);
        if(o.kind==='blokovi'&&ri()>0.4){const mo=new T.Mesh(new T.SphereGeometry(0.12,6,4),mat(0x4f7a3a));mo.scale.set(1.6,0.35,1);mo.position.set(i*c.T+0.05,hh,(ri()-0.5)*o.W);g.add(mo);}}}
    else if(o.t==='path'){const n=Math.max(1,Math.round(o.L/0.75)),s2=o.L/n;for(let i=0;i<n;i++){const m=new T.Mesh(new T.BoxGeometry(s2-0.1,0.06,o.W-0.16+(ri()-0.5)*0.15),mat(0x8c8172));m.position.set(i*s2+s2/2,0.03,(ri()-0.5)*0.1);m.rotation.y=(ri()-0.5)*0.15;m.receiveShadow=true;g.add(m);}}
    else if(o.t==='block'){const m=new T.Mesh(new T.DodecahedronGeometry(0.5,0),mat(0xc9bfa6,{flatShading:true}));m.scale.set(o.w,0.7,o.h);m.position.y=0.25;m.castShadow=true;g.add(m);}
    else if(o.t==='tree'){const r=SP.tree[o.sp]||2,ht={'Grab':7,'Klen':9,'Breza':9,'Tisa':4,'Japanski javor':3,'Merala':4}[o.sp]||6;
      const tr=new T.Mesh(new T.CylinderGeometry(0.12,0.2,ht*0.55,6),mat(o.sp==='Breza'?0xe8e4dc:0x5b4a35));tr.position.y=ht*0.27;tr.castShadow=true;g.add(tr);
      const cm=mat(o.sp==='Tisa'?0x2f5a36:o.sp==='Japanski javor'?0xa8452e:0x5f8f45,{flatShading:true});const cn=o.sp==='Tisa'?new T.Mesh(new T.ConeGeometry(r,ht*0.85,8),cm):new T.Mesh(new T.IcosahedronGeometry(r,1),cm);
      cn.position.y=o.sp==='Tisa'?ht*0.5:ht*0.62;if(o.sp!=='Tisa')cn.scale.y=1.15;cn.castShadow=true;g.add(cn);}
    else if(o.t==='shrub'){const r=SP.shrub[o.sp]||0.7;const m=new T.Mesh(new T.IcosahedronGeometry(r,1),mat(o.sp==='Hortenzija'?0x6f8f5a:0x3f6e3f,{flatShading:true}));m.scale.y=0.8;m.position.y=r*0.7;m.castShadow=true;g.add(m);}
    else if(o.t==='bed'){const col=new T.Color(SP.bed[o.sp]||'#6f9a5b');const n=Math.max(3,Math.round(o.w*o.h*7));for(let i=0;i<n;i++){const m=new T.Mesh(new T.IcosahedronGeometry(0.22+ri()*0.12,0),mat(col.getHex(),{flatShading:true}));m.material.color.offsetHSL(0,0,(ri()-0.5)*0.1);m.scale.y=o.sp==='Paprati'?0.9:0.6;m.position.set((ri()-0.5)*o.w,0.15,(ri()-0.5)*o.h);m.castShadow=true;g.add(m);}}
    else{const lm=mat(0x333333,{emissive:night?0xffc36a:0,emissiveIntensity:night?2:0});const m=new T.Mesh(o.t==='light'?new T.BoxGeometry(0.18,0.12,0.12):new T.CylinderGeometry(0.05,0.05,0.45,8),lm);m.position.y=o.t==='light'?0.1:0.22;g.add(m);
      if(night){const k=window.Light?Math.min(2.5,Math.max(0.4,Light.watt(o)/LT[Light.type(o)].W)):1;const pl=new T.PointLight(0xffb85c,(o.t==='light'?2.2:1.1)*k,o.t==='light'?6:3.5,2);pl.position.set(o.t==='light'?0.4:0,o.t==='light'?0.3:0.45,0);g.add(pl);}}
    sc.add(g);});
  // šuma okolo
  const rf=rnd(5);for(let i=0;i<80;i++){const x=b.x0-25+rf()*(b.x1-b.x0+50),y=b.y0-10+rf()*(b.y1-b.y0+40);if(x>b.x0-1&&x<b.x1+1&&y<b.y1+1&&y>b.y0-1)continue;if(s.road&&y>s.road.y0-1&&y<s.road.y1+1)continue;
    const base=s.hill&&y>s.hill.y0?s.hill.h:(s.wall&&y<s.wall.yIn?L.R:0);const ht=6+rf()*9,g=new T.Group();g.position.copy(V(x,base,y));const tr=new T.Mesh(new T.CylinderGeometry(0.15,0.25,ht*0.6,5),mat(0x4a3b2b));tr.position.y=ht*0.3;g.add(tr);
    const con=rf()>0.55,cm=mat(con?0x2e4f30:0x5d7f3e,{flatShading:true});const c=con?new T.Mesh(new T.ConeGeometry(1.6+rf(),ht*0.75,7),cm):new T.Mesh(new T.IcosahedronGeometry(2+rf()*1.5,0),cm);c.position.y=con?ht*0.55:ht*0.72;g.add(c);sc.add(g);}
  return sc;
}
function presets(){const s=CP.site,b=bnds(),hb=houseBox(),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;const P={};
  (s.views||[]).forEach(v=>P[v.n]=v);
  if(!P['Ispred kuće'])P['Ispred kuće']={p:[hb.x+hb.w*0.5,hb.y-11],h:1.7,t:[hb.x+hb.w*0.5,hb.y+hb.h*0.5],th:1.2};
  if(!P['Ulaz']&&s.door)P['Ulaz']={p:[s.door.x-7,(s.door.y0+s.door.y1)/2-1],h:1.7,t:[s.door.x,(s.door.y0+s.door.y1)/2],th:0.8,lvl:'P'};
  P['Iz zraka']={p:[b.x0-8,b.y0-14],h:16,t:[cx,cy],th:0};P['Odozgo']={p:[cx,cy-0.5],h:Math.max(30,(b.x1-b.x0)*1.4),t:[cx,cy+0.5],th:0};return P;}
function setPreset(n){const p=presets()[n];if(!p)return;const L=levels();const bh=p.lvl==='R'?L.R:p.lvl==='P'?L.P:0;const pos=V(p.p[0],bh+p.h,p.p[1]),t=V(p.t[0],p.th||0,p.t[1]);
  R3.tgt.copy(t);R3.sph.setFromVector3(pos.clone().sub(t));R3.cam.position.copy(pos);R3.cam.lookAt(t);R3.dirty=true;}
function walkPts(){const s=CP.site,L=levels(),P=presets(),pts=[],E=1.65;const add=(x,y)=>pts.push(V(x,levelAt(x,y,L)+E,y));
  const u=P['Ulaz'];if(u)pts.push(V(u.p[0],(u.lvl==='R'?L.R:u.lvl==='P'?L.P:0)+E,u.p[1]));
  const st=CP.items.find(o=>o.t==='stairs');
  if(st){const a=(st.rot||0)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),base=itemBase(st,L),t=stairTop(st);pts.push(V(st.x-ux*1.3,base+E,st.y-uy*1.3));const tp=[t[0]+ux*0.6,t[1]+uy*0.6],inH=inPoly(tp[0],tp[1],s.house);pts.push(V(inH?t[0]:tp[0],base+(+st.H||1)+E,inH?t[1]:tp[1]));}
  const hb=houseBox();if(s.door){const dx=s.door.x-1.3,dy=(s.door.y0+s.door.y1)/2,l=pts[pts.length-1];if(!l||Math.hypot(l.x-dx,-l.z-dy)>1.5)add(dx,dy);}
  add(hb.x-0.8,hb.y-1.5);add(hb.x+hb.w*0.45,hb.y-1.9);
  if(s.terrace){const n=s.terrace.length,cx=s.terrace.reduce((a,p)=>a+p[0],0)/n,cy=s.terrace.reduce((a,p)=>a+p[1],0)/n;add(cx-1.5,cy-0.5);add(cx+1.2,cy+0.4);}else add(hb.x+hb.w+1.5,hb.y-1.2);
  if(!u&&!st){pts.length=0;const cx=hb.x+hb.w/2,cy=hb.y+hb.h/2,r=Math.max(hb.w,hb.h)*0.9;for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI*1.6;pts.push(V(cx+Math.cos(a)*r,E+0.8,cy+Math.sin(a)*r));}}
  return pts.filter((p,i,a)=>!i||p.distanceTo(a[i-1])>0.4);}
async function walk(){if(!R3||R3.walking)return;const pts=walkPts();if(pts.length<2){toast('Za šetnju treba barem ulaz ili stepenice.');return;}
  const cur=new T.CatmullRomCurve3(pts,false,'centripetal'),len=cur.getLength(),dur=Math.min(45,Math.max(14,len/1.1))*1000;
  const hb=houseBox(),F=V(hb.x+hb.w*0.35,1.1,hb.y-2.5);
  R3.walking=true;R3.video=null;panel3d();let rec=null;const ch=[];
  try{if(window.MediaRecorder&&R3.cv.captureStream){const mt=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));rec=new MediaRecorder(R3.cv.captureStream(30),mt?{mimeType:mt,videoBitsPerSecond:8e6}:{});rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data);};rec.start(500);}}catch(e){rec=null;}
  const t0=performance.now()+600;
  await new Promise(res=>{const step=()=>{if(!R3||!R3.walking)return res();let t=Math.max(0,(performance.now()-t0)/dur);if(t>1)t=1;const e=t*t*(3-2*t);
    const p=cur.getPointAt(e),d=cur.getTangentAt(Math.min(0.999,e)).setY(0).normalize();const q=p.clone().addScaledVector(d,3);q.y-=0.35;const w=Math.min(1,Math.max(0,(e-0.72)/0.22));if(w>0){const sw=w*w*(3-2*w);q.lerp(F,sw);}R3.cam.position.copy(p);R3.cam.lookAt(q);R3.renderer.render(R3.scene,R3.cam);
    if(t>=1)return setTimeout(res,900);requestAnimationFrame(step);};step();});
  if(rec){await new Promise(r=>{rec.onstop=r;rec.stop();});R3.video=new Blob(ch,{type:rec.mimeType||'video/webm'});}
  if(R3){R3.walking=false;applyCam();panel3d();if(R3.video)toast('Šetnja je gotova. „Spremi video” je ispod slike.',4000);}}
function real(){if(!R3)return;R3.renderer.render(R3.scene,R3.cam);aiRender(R3.cv);}
function applyCam(){R3.cam.position.copy(R3.tgt).add(new T.Vector3().setFromSpherical(R3.sph));R3.cam.lookAt(R3.tgt);R3.dirty=true;}
function resize(){if(!R3)return;const r=R3.stage.getBoundingClientRect();R3.renderer.setSize(r.width,r.height,false);R3.cam.aspect=r.width/Math.max(1,r.height);R3.cam.updateProjectionMatrix();R3.dirty=true;}
function open(stage,panel){
  if(R3)close();const svg=stage.querySelector('svg');svg.style.display='none';const zb=stage.querySelector('.zb');if(zb)zb.style.display='none';const hint=stage.querySelector('.hint');if(hint)hint.textContent='Jedan prst = okretanje · dva prsta = zoom i pomicanje';
  const cv=document.createElement('canvas');stage.appendChild(cv);const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  R3={renderer,cv,stage,panel,cam:new T.PerspectiveCamera(55,1,0.1,400),tgt:new T.Vector3(),sph:new T.Spherical(),on:true,dirty:true};R3.scene=build();resize();
  const P=presets();setPreset(P[CP.lv.view]?CP.lv.view:Object.keys(P)[0]);
  const ptr=new Map();let last=null,pin=null;const ray=new T.Raycaster(),ndc=new T.Vector2();
  const pick=e=>{const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,R3.cam);return ray;};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);last=[e.clientX,e.clientY];
    if(R3.move&&ptr.size===1){const rc=pick(e),h=rc.intersectObjects(R3.scene.children,true)[0];let g=h&&h.object;while(g&&g.userData.itemId==null)g=g.parent;
      if(g){Plan.push();const pl=new T.Plane(new T.Vector3(0,1,0),-g.position.y),q=new T.Vector3();rc.ray.intersectPlane(pl,q);R3.drag={g,pl,off:q?g.position.clone().sub(q):new T.Vector3()};if(R3.sel!==g.userData.itemId){R3.sel=g.userData.itemId;panel3d();}}}
    if(ptr.size===2)R3.drag=null;if(ptr.size===2){const [a,b]=[...ptr.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),r:R3.sph.radius,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};}});
  cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(R3.drag&&ptr.size===1){const q=new T.Vector3();if(pick(e).ray.intersectPlane(R3.drag.pl,q)){R3.drag.g.position.x=q.x+R3.drag.off.x;R3.drag.g.position.z=q.z+R3.drag.off.z;R3.dirty=true;}return;}
    if(ptr.size===2&&pin){const [a,b]=[...ptr.values()];R3.sph.radius=Math.min(150,Math.max(1.5,pin.r*pin.d/Math.hypot(a[0]-b[0],a[1]-b[1])));const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],dx=m[0]-pin.m[0],dy=m[1]-pin.m[1];pin.m=m;const s=R3.sph.radius/600;
      const right=new T.Vector3().setFromMatrixColumn(R3.cam.matrix,0),fwd=new T.Vector3().subVectors(R3.tgt,R3.cam.position).setY(0).normalize();R3.tgt.addScaledVector(right,-dx*s).addScaledVector(fwd,dy*s);applyCam();return;}
    if(ptr.size===1&&last){const dx=e.clientX-last[0],dy=e.clientY-last[1];last=[e.clientX,e.clientY];R3.sph.theta-=dx*0.006;R3.sph.phi=Math.min(1.53,Math.max(0.08,R3.sph.phi-dy*0.006));applyCam();}});
  const up=e=>{if(R3.drag){const g=R3.drag.g,o=CP.items.find(i=>i.id===g.userData.itemId);R3.drag=null;if(o){o.x=+g.position.x.toFixed(2);o.y=+(-g.position.z).toFixed(2);saveProject();R3.scene=build();R3.dirty=true;}}ptr.delete(e.pointerId);if(ptr.size<2)pin=null;if(ptr.size===1)last=[...ptr.values()][0];};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();R3.sph.radius=Math.min(150,Math.max(1.5,R3.sph.radius*(e.deltaY>0?1.1:0.9)));applyCam();},{passive:false});
  window.addEventListener('resize',resize);const loop=()=>{if(!R3||!R3.on)return;if(R3.dirty){R3.renderer.render(R3.scene,R3.cam);R3.dirty=false;}requestAnimationFrame(loop);};loop();panel3d();
}
function close(){if(!R3)return;const {stage}=R3;R3.on=false;R3.renderer.dispose();R3.cv.remove();R3=null;const svg=stage.querySelector('svg');if(svg)svg.style.display='';const zb=stage.querySelector('.zb');if(zb)zb.style.display='';
  const hint=stage.querySelector('.hint');if(hint)hint.textContent='Povuci predmet · prazno = pomicanje · dva prsta = zoom · mreža 1 m';Plan.render();}
function panel3d(){const p=R3.panel,s=CP.site,L=levels();
  p.innerHTML=`<h2>3D maketa</h2><div class="btns">${Object.keys(presets()).map(n=>`<button data-v="${esc(n)}"${CP.lv.view===n?' aria-pressed="true"':''}>${esc(n)}</button>`).join('')}</div>
   <div class="row" style="margin-top:8px"><button id="mv" aria-pressed="${!!R3.move}">Pomiči predmete</button>${(()=>{const o=R3.move&&R3.sel!=null?CP.items.find(i=>i.id===R3.sel):null;return o?`<span class="muted">${esc(NAME[o.t]||'')}</span><button id="r3l" aria-label="Zakreni ulijevo 15°">↺ 15°</button><button id="r3r" aria-label="Zakreni udesno 15°">↻ 15°</button><button id="s3m">− Manje</button><button id="s3p">+ Veće</button>`:'';})()}</div>
   ${R3.move?'<p class="muted" style="margin:6px 0 0">Povuci predmet prstom po terenu. Dva prsta = zoom. Isključi za okretanje pogleda.</p>':''}
   <div class="row" style="margin-top:8px"><button id="nt" aria-pressed="${!!CP.lv.night}">Noć</button>${AIon()&&!R3.walking?'<button class="pri" id="rl3">✨ Realistična slika</button>':''}<button class="pri" id="wk">${R3.walking?'■ Zaustavi':'▶ Šetnja'}</button>${R3.video&&!R3.walking?'<button id="wv">Spremi video</button>':''}<button id="bk">Natrag na tlocrt</button></div>
   ${s.wall?`<div class="f" style="margin-top:8px"><div><label for="k-wh">Visina kamenog zida (m)</label><input type="number" id="k-wh" step="0.1" value="${CP.lv.wallH}"></div><div><label>Parking niže od ulaza</label><div style="padding:9px 0"><b>${fmt(-L.P,2)} m</b></div></div></div>`:''}
   <p class="muted">Maketa u mjerama iz projekta (±0,5 m), prozori približno. Nije fotografija: služi za provjeru rasporeda i visina.</p>`;
  p.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{CP.lv.view=b.dataset.v;saveProject();setPreset(b.dataset.v);panel3d();});
  $('#mv').onclick=()=>{R3.move=!R3.move;R3.sel=null;const h=R3.stage.querySelector('.hint');if(h)h.textContent=R3.move?'Povuci predmet · dva prsta = zoom':'Jedan prst = okretanje · dva prsta = zoom i pomicanje';panel3d();};
  const rot3=d=>{const o=CP.items.find(i=>i.id===R3.sel);if(!o)return;Plan.push();o.rot=((((o.rot||0)+d)+540)%360)-180;saveProject();R3.scene=build();R3.dirty=true;};
  if($('#r3l')){$('#r3l').onclick=()=>rot3(15);$('#r3r').onclick=()=>rot3(-15);
    const sz3=k=>{const o=CP.items.find(i=>i.id===R3.sel);if(!o)return;Plan.push();scaleItem(o,k);saveProject();R3.scene=build();R3.dirty=true;};$('#s3m').onclick=()=>sz3(1/1.15);$('#s3p').onclick=()=>sz3(1.15);}
  $('#nt').onclick=()=>{CP.lv.night=!CP.lv.night;saveProject();R3.scene=build();R3.dirty=true;panel3d();};$('#bk').onclick=close;
  const wh=$('#k-wh');if(wh)wh.onchange=()=>{const v=parseFloat(String(wh.value).replace(',','.'));if(isFinite(v)){CP.lv.wallH=v;saveProject();R3.scene=build();R3.dirty=true;panel3d();}};
  if($('#rl3'))$('#rl3').onclick=real;
  $('#wk').onclick=()=>{if(R3.walking){R3.walking=false;return;}walk();};
  if($('#wv'))$('#wv').onclick=()=>shareOrSave(R3.video,(CP.name+'_setnja').replace(/\s+/g,'_')+(/mp4/.test(R3.video.type)?'.mp4':'.webm'),R3.video.type);}
window.V3={open,close,walk,real,active:()=>!!(R3&&R3.on),rebuild:()=>{if(R3&&R3.on){R3.scene=build();R3.dirty=true;}},snapshot:async(view,w,h)=>{/* za list: slika iz zadanog pogleda */
  const st=document.createElement('div');st.style.cssText=`position:fixed;left:-9999px;top:0;width:${w}px;height:${h}px`;document.body.appendChild(st);st.innerHTML='<svg></svg>';
  const cv=document.createElement('canvas');st.appendChild(cv);const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});renderer.setSize(w,h,false);renderer.shadowMap.enabled=true;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const keep=R3;R3={renderer,cv,stage:st,cam:new T.PerspectiveCamera(55,w/h,0.1,400),tgt:new T.Vector3(),sph:new T.Spherical()};R3.scene=build();setPreset(view);renderer.render(R3.scene,R3.cam);const url=cv.toDataURL('image/jpeg',0.88);renderer.dispose();st.remove();R3=keep;return url;}};
})();
