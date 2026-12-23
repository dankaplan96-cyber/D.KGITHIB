/* 0.50 — the city as a fantasy. On top of the districts as they were built:
   a painted sky (billowing clouds, a huge moon, aurora) baked once per district into a texture,
   floating islands with towers and waterfalls, tiled witch-hat roofs, domes and turrets on every
   building, soft puffy trees, crystals, glowing flowers and mushrooms, rune circles and a river of
   light down each avenue, paper lanterns and petals in the air. Everything is instanced or merged. */
(function(){
  'use strict';
  const PAL={ // sky: top, middle, horizon; cloud light, cloud shade; aurora; leaves; roofs; glow
    alley:{sky:[0x140f42,0x5b2c96,0xff86b4],cl:[0xffcfe0,0x6b3b98],au:0x4ff0e0,leaf:[0xff9cc8,0xffc4de,0xe878c0],roof:[0x3f4fb8,0x8a3fa8,0x2f7f9a],glow:0xff6ad0,flow:0xff5ab8},
    market:{sky:[0x1a1c5c,0xb2447e,0xffbe72],cl:[0xffe2b0,0xa04a80],au:0xff9a6a,leaf:[0xffa83a,0xffd25a,0xf0783a],roof:[0xd0562f,0xc8862a,0x9a3a5a],glow:0xffc04a,flow:0xffb03a},
    clock:{sky:[0x0a1548,0x2a5cc0,0xa8e8ff],cl:[0xf0fbff,0x4a78c8],au:0x7ad8ff,leaf:[0x5ad0b0,0x8af0c8,0x3aa8a0],roof:[0x2f5fc0,0x3a8ab8,0x5a4ac0],glow:0x7ae0ff,flow:0x5ad0ff},
    roof:{sky:[0x0c2454,0x2a8a9c,0xd6ffc4],cl:[0xfdfff0,0x4aa0a0],au:0xa8ff8a,leaf:[0xffa8d0,0xffd0e8,0xf488c0],roof:[0x2f9a6a,0x3a8a9a,0xc06a8a],glow:0xb8ff7a,flow:0x9aff8a},
    factory:{sky:[0x1a1030,0x86304a,0xffa050],cl:[0xffc89a,0x5a2a4a],au:0xff7a4a,leaf:[0xc86a3a,0xe89a4a,0xa84a3a],roof:[0x7a3a3a,0x5a4a6a,0xa85a2a],glow:0xff9a4a,flow:0xff8a3a},
    station:{sky:[0x100c3a,0x4a38b0,0xe0a8ff],cl:[0xf0dcff,0x5a48b0],au:0xb08aff,leaf:[0x9a7af0,0xc8a8ff,0x6a5ad0],roof:[0x5a3fb0,0x3f5ab8,0x8a4a9a],glow:0xc09aff,flow:0xb08aff},
    under:{sky:[0x04181e,0x0c4a50,0x2fc0a8],cl:null,au:0x5ff0d0,leaf:[0x2fd3ba,0x9a6ae8,0x2aa0e8],roof:[0x1f6a6a,0x3a4a8a,0x4a3a7a],glow:0x5affe0,flow:0x4affd8},
    reservoir:{sky:[0x240c5c,0xa03cc4,0xffb8f0],cl:[0xffe4fc,0x8a48c0],au:0x8af0ff,leaf:[0xd0a8ff,0xffb8f0,0xa8d8ff],roof:[0x8a4ac0,0xc05aa0,0x4a6ad0],glow:0xffa0ff,flow:0xff9af0} };
  const pal=id=>PAL[id]||PAL.clock, C=x=>new THREE.Color(x), lin=x=>C(x).convertSRGBToLinear();
  const hash=(a,b)=>{ const s=Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); };
  const F={root:null,t:0,mats:[]}; window.LM50F=F; F.PAL=PAL; const own=id=>(window.LM55&&LM55.own&&LM55.own(id))||null;

  /* ---------- merged, vertex-coloured geometry ---------- */
  function merge(items){ let n=0; const P=[]; items.forEach(([g,col,m,col2])=>{ const q=g.index?g.toNonIndexed():g.clone(); if(m) q.applyMatrix4(m); P.push([q,C(col),col2!=null?C(col2):null]); n+=q.attributes.position.count; });
    const p=new Float32Array(n*3), nr=new Float32Array(n*3), c=new Float32Array(n*3); let o=0; const t=new THREE.Color();
    P.forEach(([q,a,b])=>{ const pa=q.attributes.position.array, k=q.attributes.position.count; p.set(pa,o*3); nr.set(q.attributes.normal.array,o*3); let lo=1e9,hi=-1e9; if(b) for(let i=0;i<k;i++){ lo=Math.min(lo,pa[i*3+1]); hi=Math.max(hi,pa[i*3+1]); } for(let i=0;i<k;i++){ t.copy(a); if(b) t.lerp(b,(pa[i*3+1]-lo)/Math.max(hi-lo,.001)); c[(o+i)*3]=t.r; c[(o+i)*3+1]=t.g; c[(o+i)*3+2]=t.b; } o+=k; q.dispose(); });
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(nr,3)); g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; }
  const M=(x,y,z,sx,sy,sz,ry,rx,rz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx,sy??sx,sz??sx));
  function puffGeo(seed,lumps,flat,det){ // a cloud-like crown: soft lumps whose normals point away from the middle, so light rolls over it as one mass
    const it=[]; for(let i=0;i<lumps;i++){ const a=i*2.4+seed, h=i/lumps, r=i?.62:0, s=i?.52+.2*hash(i,seed):.86; it.push([new THREE.IcosahedronGeometry(1,det??2),0x8a8a8a,M(Math.cos(a)*r,(h-.35)*.75*flat,Math.sin(a)*r,s,s*.88,s),0xffffff]); }
    const g=merge(it), p=g.attributes.position.array, n=g.attributes.normal.array, v=new THREE.Vector3(), w=new THREE.Vector3(); let lo=1e9,hi=-1e9; for(let i=1;i<p.length;i+=3){ lo=Math.min(lo,p[i]); hi=Math.max(hi,p[i]); }
    for(let i=0;i<p.length;i+=3){ v.set(p[i],p[i+1]+.25,p[i+2]).normalize(); w.set(n[i],n[i+1],n[i+2]).lerp(v,.55).normalize(); n[i]=w.x; n[i+1]=w.y; n[i+2]=w.z; const k=.5+.5*(p[i+1]-lo)/(hi-lo); g.attributes.color.array[i]=k*.92+.05; g.attributes.color.array[i+1]=k; g.attributes.color.array[i+2]=k*.9+.1; } return g; }

  /* ---------- the painted sky ---------- */
  const SKYFS=`varying vec2 vUv; uniform vec3 a,b,c,cl,cs,au; uniform float clouds,seed,night;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    vec2 h2(vec2 p){ return vec2(h(p),h(p+17.3)); }
    float puff(vec2 p,float per){ vec2 i=floor(p),f=fract(p); float d=1.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 q=i+g; q.x=mod(q.x,per); vec2 o=h2(q+seed); vec2 r=g+o*.8-f; d=min(d,dot(r,r)); } return 1.0-sqrt(d); }
    float bill(vec2 p){ return puff(p*vec2(9.,6.),9.)*.46+puff(p*vec2(22.,15.)+3.,22.)*.28+puff(p*vec2(50.,35.)+7.,50.)*.17+puff(p*vec2(110.,78.)+1.,110.)*.09; }
    float vn(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float x0=mod(i.x,per),x1=mod(i.x+1.,per); return mix(mix(h(vec2(x0,i.y)),h(vec2(x1,i.y)),f.x),mix(h(vec2(x0,i.y+1.)),h(vec2(x1,i.y+1.)),f.x),f.y); }
    float cover(vec2 u){ float bank=.62-u.y*1.55+.34*(vn(vec2(u.x*5.,seed),5.)-.4); float wisps=(vn(vec2(u.x*7.,u.y*9.+seed),7.)-.62)*1.1-.1; return bill(u)-.62+max(bank*.62-.12,wisps); }
    void main(){ float y=vUv.y; float e=max(y-.06,0.)/.94; vec3 col=mix(c,b,smoothstep(0.,.34,e)); col=mix(col,a,smoothstep(.22,.85,e)); col+=c*.35*exp(-e*9.);
      vec2 u=vec2(vUv.x,e);
      float s=0.; for(int k=0;k<2;k++){ float n=k==0?170.:90.; vec2 g=vec2(u.x*n*2.,u.y*n*.8); vec2 id=floor(g); float r=h(id+3.); vec2 o=fract(g)-.5; if(r>.93) s+=smoothstep(.22*(r-.9)*10.,0.,length(o))*(k==0?.7:1.); } col+=night*s*smoothstep(.12,.5,e)*vec3(.9,.95,1.);
      // aurora: folded curtains
      for(int k=0;k<3;k++){ float fk=float(k); float w=.46+.1*fk+.07*sin(u.x*6.2832*(2.+fk)+fk*2.+seed)+.03*sin(u.x*6.2832*7.+fk); float d=u.y-w; float cur=smoothstep(-.012,.0,d)*exp(-max(d,0.)*(9.+3.*fk)); cur*=.45+.55*vn(vec2(u.x*64.,fk),64.); cur*=smoothstep(.2,.7,vn(vec2(u.x*4.+fk,3.+fk),4.)); col+=night*mix(au,b*1.4+.1,clamp(d*5.,0.,1.))*cur*.55; }
      // the great moon
      vec2 m=vec2((u.x-.25)*6.2832*cos(.4),(u.y-.27)*1.4708); m*=1.3; float md=length(m); vec3 mc=vec3(1.,.93,.80); col+=mc*(.22*exp(-md*3.6)+.3*exp(-max(md-.2,0.)*15.))*(1.-col*.6);
      if(md<.2){ float cr=0.; cr+=smoothstep(.055,.05,length(m-vec2(.05,.05)))+smoothstep(.04,.035,length(m-vec2(-.07,.02)))+smoothstep(.028,.023,length(m-vec2(.0,-.09)))+smoothstep(.03,.025,length(m-vec2(.1,-.05)))+smoothstep(.02,.015,length(m-vec2(-.04,.12))); vec3 mo=mix(mc,mix(mc,b,.42),min(cr,1.)*.55*night); mo=mix(mo,mix(b,c,.35),night*.82*smoothstep(-.02,.03,length(m-vec2(-.05,.045))-.185)); col=mix(mo,col,smoothstep(.197,.2,md)); }
      // billowing clouds, three flat tones like a painted background
      if(clouds>.5){ float d=cover(u); if(d>-.02){ float l=d-cover(u+vec2(-.007,.02)), l2=d-cover(u+vec2(-.018,.05)); float t=.5+l*4.2+l2*1.7; vec3 k=mix(cs,mix(cs,cl,.42),smoothstep(.36,.41,t)); k=mix(k,mix(cs,cl,.78),smoothstep(.5,.55,t)); k=mix(k,mix(cl,vec3(1.),.25),smoothstep(.66,.71,t)); k=mix(k,c,.55*exp(-u.y*8.)); k+=cl*.25*smoothstep(.06,.0,d); col=mix(col,k,smoothstep(0.,.012,d)*.96); } }
      gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(2.2)),1.); }`;
  const BAKE={};
  function bakeSky(id){ if(BAKE[id]) return BAKE[id].texture; for(const k of Object.keys(BAKE).slice(0,-1)){ BAKE[k].dispose(); delete BAKE[k]; } /* 8 MB each: keep only the last one and the new one */ const P=pal(id), R=W3.renderer, s=x=>{ const c=C(x); return new THREE.Vector3(c.r,c.g,c.b); }, small=Math.min(innerWidth,innerHeight)<500; const rt=new THREE.WebGLRenderTarget(2048,1024,{depthBuffer:false,minFilter:THREE.LinearFilter,generateMipmaps:false}); rt.texture.wrapS=THREE.RepeatWrapping;
    const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:s(P.sky[0])},b:{value:s(P.sky[1])},c:{value:s(P.sky[2])},cl:{value:s(P.cl?P.cl[0]:0)},cs:{value:s(P.cl?P.cl[1]:0)},au:{value:s(P.au)},clouds:{value:P.cl?1:0},seed:{value:Object.keys(PAL).indexOf(id)+1.5},night:{value:P.day?0:1}},vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',fragmentShader:SKYFS});
    const sc=new THREE.Scene(), q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m); q.frustumCulled=false; sc.add(q); const old=R.getRenderTarget(), tm=R.toneMapping; R.toneMapping=THREE.NoToneMapping; R.setRenderTarget(rt); R.render(sc,new THREE.Camera()); R.setRenderTarget(old); R.toneMapping=tm; m.dispose(); q.geometry.dispose(); BAKE[id]=rt; return rt.texture; }
  function dome(id,r){ const g=new THREE.SphereGeometry(r||150,40,20,0,Math.PI*2,0,Math.PI*.56), m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:bakeSky(id)},off:{value:0}},vertexShader:'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:'varying vec3 d; uniform sampler2D t; uniform float off; void main(){ vec3 n=normalize(d); float e=asin(clamp(n.y,-1.,1.))/1.5708; float u=atan(n.x,-n.z)/6.2832+.5; vec2 q=vec2(fract(u+.81+off)*1.0,clamp(e*.94+.06,0.,1.)); gl_FragColor=vec4(texture2D(t,q).rgb,1.); gl_FragColor=LinearTosRGB(gl_FragColor); }'});
    const o=new THREE.Mesh(g,m); o.name='Painted sky (0.50)'; o.renderOrder=-10; o.frustumCulled=false; return o; }

  /* ---------- floating islands ---------- */
  function islands(P){
    const it=[], glow=[], rock=0x6a5a8a, rockD=0x2c2450, L=P.leaf, seeds=[[-62,34,-70,1.35],[30,46,-98,1.7],[82,30,-44,1.1],[-92,42,10,1.5],[60,40,72,1.4],[-34,50,88,1.6]], puff=puffGeo(3,4,.9,1);
    seeds.forEach(([x,y,z,s],k)=>{ const B=M(x,y,z,s), add=(g,c,m,c2)=>it.push([g,c,B.clone().multiply(m),c2]);
      const cone=new THREE.ConeGeometry(9,15,11,5), p=cone.attributes.position; for(let i=0;i<p.count;i++){ const f=.82+.36*hash(Math.round(Math.atan2(p.getZ(i),p.getX(i))*3)+k,Math.round(p.getY(i)*2)); p.setX(i,p.getX(i)*f); p.setZ(i,p.getZ(i)*f); } cone.computeVertexNormals(); add(cone,rock,M(0,-7.6,0,1,-1,1).multiply(M(0,0,0,1,1,1)),rockD);
      add(new THREE.CylinderGeometry(9.4,8.4,1.5,14),0x3f9a6a,M(0,.2,0,1),0x9af0a0);
      for(let i=0;i<6;i++){ const a=i*1.05+k, r=5+2.4*hash(i,k); add(puff,L[i%3],M(Math.cos(a)*r,2.6+hash(k,i),Math.sin(a)*r,1.5+hash(i,k+2),1.6,1.6),C(L[i%3]).lerp(C(0xffffff),.35).getHex()); add(new THREE.CylinderGeometry(.18,.28,2.4,5),0x5a3a4a,M(Math.cos(a)*r,1.4,Math.sin(a)*r,1)); }
      const tower=(tx,tz,h,w,rc)=>{ add(new THREE.CylinderGeometry(w,w*1.18,h,10),0xb8a8c8,M(tx,h/2+.8,tz,1),0xf6ecf4); add(roofGeo('cone'),rc,M(tx,h+.8,tz,w*1.5,h*.62,w*1.5),C(rc).lerp(C(0xffffff),.3).getHex()); for(let q=0;q<5;q++) glow.push([new THREE.BoxGeometry(.5,.9,.5),0xffe08a,B.clone().multiply(M(tx+Math.cos(q*2.1)*w*.95,h*(.35+.12*q)+.8,tz+Math.sin(q*2.1)*w*.95,1))]); };
      tower(0,0,8+4*hash(k,1),1.7,P.roof[k%3]); tower(3,1.6,5.4,1.2,P.roof[(k+1)%3]); if(k%2) tower(-3.2,-1,6.4,1.1,P.roof[(k+2)%3]);
      const a=k*1.3; glow.push([new THREE.CylinderGeometry(.9,.25,13,8,1,true),0xa8f0ff,B.clone().multiply(M(Math.cos(a)*9,-6,Math.sin(a)*9,1)),0xffffff]); for(let q=0;q<4;q++) glow.push([new THREE.OctahedronGeometry(1,0),P.glow,B.clone().multiply(M(Math.cos(q*1.7+k)*5.4,-5.5-q*1.3,Math.sin(q*1.7+k)*4.6,.5,1.5,.5,0,.4*q,.3))]); });
    const g=new THREE.Group(), a=new THREE.Mesh(merge(it),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,fog:false,emissive:C(P.sky[1]),emissiveIntensity:.35})), b=new THREE.Mesh(merge(glow),new THREE.MeshBasicMaterial({vertexColors:true,fog:false})); [a,b].forEach(m=>{ m.frustumCulled=false; g.add(m); }); g.name='Floating islands'; return g; }

  /* ---------- roofs ---------- */
  const RG={};
  function roofGeo(kind){ if(RG[kind]) return RG[kind]; let g; const V=(x,y)=>new THREE.Vector2(x,y);
    if(kind==='hat') g=new THREE.LatheGeometry([V(1.06,-.05),V(1.1,0),V(.8,.13),V(.52,.34),V(.3,.6),V(.12,.86),V(.0,1)],4); // swept-in witch-hat roof on a square tower
    else if(kind==='dome') g=new THREE.LatheGeometry([V(.98,-.04),V(1,0),V(1.04,.16),V(.98,.36),V(.78,.58),V(.42,.76),V(.12,.86),V(.05,.96),V(0,1.12)],14);
    else g=new THREE.LatheGeometry([V(1.0,-.04),V(1.12,0),V(.72,.24),V(.4,.55),V(.14,.86),V(0,1)],12);
    if(kind==='hat'){ g.rotateY(Math.PI/4); const q=g.toNonIndexed(); q.computeVertexNormals(); g=q; } return RG[kind]=g; }
  function roofTex(){ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.fillStyle='#d8d8d8'; g.fillRect(0,0,256,256); for(let r=0;r<16;r++) for(let i=-1;i<17;i++){ const x=i*16+(r%2)*8, y=r*16, k=205+Math.floor(hash(i+1,r)*50); g.fillStyle=`rgb(${k},${k},${k})`; g.beginPath(); g.moveTo(x,y-2); g.lineTo(x+16,y-2); g.lineTo(x+16,y+9); g.quadraticCurveTo(x+8,y+20,x,y+9); g.fill(); g.strokeStyle='rgba(40,20,60,.5)'; g.lineWidth=2; g.stroke(); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(10,4); return t; }
  function buildings(){ // every building in the district: [x,z,w,d,top]
    const out=[], m=new THREE.Matrix4(), b=new THREE.Box3(), s=new THREE.Vector3(), p=new THREE.Vector3(), q=new THREE.Quaternion(); W3.scene.updateMatrixWorld(true);
    W3.scene.children.forEach(r=>{ if(r.name!=='Outer city (0.34)') return; const B=r.children[0]; if(B&&B.isInstancedMesh) for(let i=0;i<B.count;i++){ B.getMatrixAt(i,m); m.decompose(p,q,s); out.push([p.x,p.z,s.x,s.z,p.y+s.y/2,i]); } });
    const outer=out.length; W3.scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||!/Box|Extrude|Rounded/.test(o.geometry.type)||!o.visible) return; b.setFromObject(o); b.getSize(s); if(s.y<4||s.x<3||s.z<3||s.x>16||s.z>16||b.min.y>1.5) return; b.getCenter(p); if(out.some(t=>Math.abs(t[0]-p.x)<(t[2]+s.x)*.35&&Math.abs(t[1]-p.z)<(t[3]+s.z)*.35)) return; out.push([p.x,p.z,s.x,s.z,b.max.y,out.length+50]); });
    F.count=[outer,out.length-outer]; return out; }
  function roofs(P,list){
    const g=new THREE.Group(), O=new THREE.Object3D(), c=new THREE.Color(), hats=[],domes=[],cones=[],walls=[],tips=[], tm=k=>{ O.updateMatrix(); k.push([O.matrix.clone(),c.clone()]); };
    list.forEach(([x,z,w,d,top,i])=>{ const r=hash(i,3), col=P.roof[Math.floor(hash(i,7)*3)]; c.set(col).offsetHSL((hash(i,5)-.5)*.05,0,(hash(i,9)-.5)*.1); O.rotation.set(0,0,0); let H;
      if(r<.62||w/d>1.5||d/w>1.5){ H=3.6+4*hash(i,11); O.position.set(x,top+.15,z); O.scale.set((w+.9)*.707,H,(d+.9)*.707); tm(hats); }
      else { H=2.6+1.2*hash(i,11); const R=Math.min(w,d)*.47; O.position.set(x,top+.2,z); O.scale.set(R,H,R); tm(domes); }
      tips.push([x,top+H*(r<.62?1:1.1)+.35,z,.34+.1*hash(i,2)]);
      if(hash(i,13)<.55){ const sx=hash(i,17)<.5?-1:1, sz=hash(i,19)<.5?-1:1, h=2.2+3.4*hash(i,23), R=.85+.35*hash(i,29), tx=x+sx*w*.46, tz=z+sz*d*.46, by=top-3.4; O.position.set(tx,by+(h+3.4)/2,tz); O.scale.set(R,h+3.4,R); const k=c.clone(); c.set(0xe8d4c0).lerp(C(P.sky[2]),.18); tm(walls); c.copy(k).offsetHSL(.04,0,.05); O.position.set(tx,top+h,tz); O.scale.set(R*1.25,2.6+h*.35,R*1.25); tm(cones); tips.push([tx,top+h+2.6+h*.35+.3,tz,.26]); } });
    const mat=new THREE.MeshStandardMaterial({map:roofTex(),roughness:.8}), inst=(geo,m,k)=>{ if(!k.length) return; const o=new THREE.InstancedMesh(geo,m,k.length); k.forEach(([mx,cc],i)=>{ o.setMatrixAt(i,mx); o.setColorAt(i,cc); }); o.frustumCulled=false; g.add(o); return o; };
    inst(roofGeo('hat'),mat,hats); inst(roofGeo('dome'),mat,domes); inst(roofGeo('cone'),mat,cones); inst(new THREE.LatheGeometry([[0,-.5],[.35,-.42],[.95,-.22],[1.1,-.2],[1.1,-.16],[1,-.15],[1,.44],[1.12,.46],[1.12,.5],[0,.5]].map(([x,y])=>new THREE.Vector2(x,y)),12),new THREE.MeshStandardMaterial({roughness:.95}),walls);
    const t=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xffffff}),tips.length); tips.forEach(([x,y,z,s],i)=>{ O.position.set(x,y,z); O.scale.set(s*.6,s*1.25,s*.6); O.updateMatrix(); t.setMatrixAt(i,O.matrix); t.setColorAt(i,c.set(i%3?P.glow:0xfff0b0)); }); t.frustumCulled=false; g.add(t); return g; }

  /* ---------- trees, flowers, crystals ---------- */
  function trees(P){ // the crowns that were there, with soft shapes and the district's own blossom
    const soft=puffGeo(1,6,1,1), col=new THREE.Color(); F.trees=0; const m=new THREE.Matrix4(), p=new THREE.Vector3(), q=new THREE.Quaternion(), s=new THREE.Vector3();
    W3.scene.traverse(o=>{ if(!o.isMesh||!o.geometry||o.userData.f50) return; const g=o.geometry, pr=g.parameters; if(!/^(Icosahedron|Sphere|Dodecahedron)/.test(g.type)||!pr) return; const r=pr.radius||1;
      if(o.isInstancedMesh){ if(!o.count) return; o.getMatrixAt(0,m); m.decompose(p,q,s); if(r*s.x<.75||p.y<1.8||!o.material.isMeshStandardMaterial) return; if(r!==1){ const k=soft.clone(); k.scale(r,r,r); o.geometry=k; } else o.geometry=soft; o.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:C(P.leaf[2]).offsetHSL(0,.2,-.08),emissiveIntensity:.42}); for(let i=0;i<o.count;i++) o.setColorAt(i,col.set(P.leaf[i%3]).offsetHSL((hash(i,4)-.5)*.04,.05,0)); o.instanceColor.needsUpdate=true; o.userData.f50=1; F.trees+=o.count; }
      else if(o.material&&o.material.isMeshStandardMaterial&&r>=.5&&(!g.parameters.thetaLength||g.parameters.thetaLength>3)){ o.getWorldPosition(p); if(p.y<1.5||p.y>4) return; const c=o.material.color; if(c.g<c.r*1.12||c.g<c.b*1.08||o.material.emissiveIntensity>0&&o.material.emissive.getHex()) return; if(r<1){ o.visible=false; return; } const k=soft.clone(); k.scale(r,r*1.1,r); k.translate(0,.35,0); o.geometry=k; o.material=new THREE.MeshStandardMaterial({vertexColors:true,color:P.leaf[Math.floor(p.x*3+p.z)&1],roughness:1,emissive:C(P.leaf[2]).offsetHSL(0,.2,-.08),emissiveIntensity:.42}); o.userData.f50=1; F.trees++; } }); }
  const free=(x,z,m)=>!(W3.colliders||[]).some(c=>Math.abs(c.x-x)<c.hw+m&&Math.abs(c.z-z)<c.hd+m);
  function growth(P,id,list){
    const g=new THREE.Group(), O=new THREE.Object3D(), c=new THREE.Color(), under=id==='under', spots=[]; // along the foot of the walls, where nobody walks
    list.forEach(([x,z,w,d,t,i])=>{ if(Math.max(Math.abs(x),Math.abs(z))>54) return; for(let k=0;k<7;k++){ const s=Math.floor(hash(i,k+31)*4), u=hash(i,k+41)-.5, e=.35+.35*hash(i,k+51); spots.push(s<2?[x+u*w,z+(s?1:-1)*(d/2+e),hash(i,k)]:[x+(s===2?1:-1)*(w/2+e),z+u*d,hash(i,k)]); } });
    const wind={value:0}; F.mats.push(wind); const sway=m=>{ m.onBeforeCompile=sh=>{ sh.uniforms.lmT=wind; sh.vertexShader='uniform float lmT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat lmW=sin(lmT*1.7+instanceMatrix[3][0]*1.3+instanceMatrix[3][2]); transformed.x+=lmW*.09*position.y; transformed.z+=lmW*.05*position.y;\n#endif'); }; m.customProgramCacheKey=()=>'lm50sway'; return m; };
    const inst=(geo,m,l,f)=>{ if(!l.length) return; const o=new THREE.InstancedMesh(geo,m,l.length); l.forEach((s,i)=>{ O.rotation.set(0,s[2]*6.28,0); O.position.set(s[0],0,s[1]); const col=f(s,i); O.updateMatrix(); o.setMatrixAt(i,O.matrix); o.setColorAt(i,c.set(col)); }); o.frustumCulled=false; g.add(o); };
    const blades=[]; for(let i=0;i<7;i++){ const a=i*.9, t=new THREE.ConeGeometry(.05,.55+.25*hash(i,2),3); blades.push([t,0x4a5a50,M(Math.cos(a)*.13,.28,Math.sin(a)*.13,1,1,1,a,.28*Math.sin(a),-.28*Math.cos(a)),0xffffff]); }
    const grass=merge(blades), fl=[]; for(let i=0;i<4;i++){ const a=i*1.7, h=.34+.2*hash(i,5), x=Math.cos(a)*.16, z=Math.sin(a)*.16; fl.push([new THREE.CylinderGeometry(.012,.016,h,4),0x2f7a4a,M(x,h/2,z,1)]); for(let k=0;k<5;k++) fl.push([new THREE.OctahedronGeometry(.055,0),0xffffff,M(x+Math.cos(k*1.257)*.06,h,z+Math.sin(k*1.257)*.06,1.15,.5,1.15)]); fl.push([new THREE.OctahedronGeometry(.04,0),0xffd84a,M(x,h+.025,z,1)]); }
    const mu=[]; [[0,0,1],[.24,.1,.66],[-.16,.2,.5]].forEach(([x,z,s])=>{ mu.push([new THREE.CylinderGeometry(.05*s,.08*s,.42*s,7),0xf4ead8,M(x,.21*s,z,1)]); mu.push([new THREE.SphereGeometry(.23*s,12,6,0,6.284,0,1.65),0xbfbfbf,M(x,.38*s,z,1,.85,1),0xffffff]); });
    const cr=[]; [[0,0,0,0,1],[.24,.06,.25,-.45,.62],[-.2,.12,-.2,.5,.7],[.02,-.22,.5,.1,.5]].forEach(([x,z,rx,rz,s])=>{ cr.push([new THREE.CylinderGeometry(.0,.16*s,.34*s,6),0xffffff,M(x-rz*s*.75,1.0*s,z+rx*s*.75,1,1,1,0,rx,rz)]); cr.push([new THREE.CylinderGeometry(.16*s,.1*s,.85*s,6),0x8a8a9a,M(x-rz*s*.2,.42*s,z+rx*s*.2,1,1,1,0,rx,rz),0xffffff]); });
    const A=spots.filter((s,i)=>i%7<4), B=spots.filter((s,i)=>i%7===4||i%7===5), D=spots.filter((s,i)=>i%7===6);
    const std=e=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,emissive:C(P.glow),emissiveIntensity:e});
    if(!under) inst(grass,sway(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1})),A,(s,i)=>{ O.scale.setScalar(1+s[2]*.6); return i%2?0x58b070:0x3f9a7a; });
    inst(merge(fl),sway(std(.16)),B,(s,i)=>{ O.scale.setScalar(1.15+s[2]*.6); return [P.leaf[0],P.glow,0xffffff,P.leaf[1]][i%4]; });
    inst(merge(mu),std(.3),D.filter((s,i)=>i%2),(s,i)=>{ O.scale.setScalar(1+s[2]*(under?1.8:.8)); return [P.glow,P.au,P.leaf[2]][i%3]; });
    const cs=D.filter((s,i)=>i%2===0); inst(merge(cr),std(.42),cs,(s,i)=>{ O.scale.setScalar(.8+s[2]*(under?1.6:.7)); return [P.glow,P.au,P.flow][i%3]; });
    return g; }

  /* ---------- light on the ground and in the air ---------- */
  function runeTex(){ const S=512, c=document.createElement('canvas'); c.width=c.height=S; const g=c.getContext('2d'), ring=(r,w)=>{ g.lineWidth=w; g.beginPath(); g.arc(256,256,r,0,7); g.stroke(); }; g.strokeStyle=g.fillStyle='#fff'; g.shadowColor='#fff'; g.shadowBlur=9; ring(240,5); ring(222,2); ring(150,4); ring(60,3); g.lineWidth=3; for(let k=0;k<2;k++){ g.beginPath(); for(let i=0;i<=3;i++){ const a=i/3*6.2832+k*Math.PI/3-1.57; g[i?'lineTo':'moveTo'](256+Math.cos(a)*222,256+Math.sin(a)*222); } g.stroke(); }
    g.font='bold 40px serif'; g.textAlign='center'; g.textBaseline='middle'; 'אבגדהוזחטיכלמנסעפצקרשת'.split('').forEach((t,i,a)=>{ g.save(); g.translate(256,256); g.rotate(i/a.length*6.2832); g.fillText(t,0,-186); g.restore(); }); for(let i=0;i<12;i++){ const a=i/12*6.2832; g.beginPath(); g.arc(256+Math.cos(a)*105,256+Math.sin(a)*105,i%3?4:9,0,7); g.fill(); } return new THREE.CanvasTexture(c); }
  let RT=null; const VS='varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 p=modelViewMatrix*vec4(position,1.0); vD=-p.z; gl_Position=projectionMatrix*p; }';
  function flows(P,id){ const g=new THREE.Group(), T={value:0}, col=lin(P.flow), col2=lin(P.au); F.mats.push(T); // a stream of living paint in the gutter of each avenue
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:T,a:{value:col},b:{value:col2}},vertexShader:VS,fragmentShader:`varying vec2 vUv; varying float vD; uniform float t; uniform vec3 a,b;
      void main(){ float x=vUv.x-.5, y=vUv.y*46.; float w=.22*sin(y*.55+t*.35)+.1*sin(y*1.3-t*.5); float d=abs(x-w*.5); float core=smoothstep(.09,.0,d), soft=smoothstep(.34,.0,d); float dash=smoothstep(.35,1.,sin(y*1.1-t*2.4)*.5+.5); float br=smoothstep(.05,.0,abs(x+w*.42))*smoothstep(.7,1.,sin(y*.8+t*1.5)); vec3 c=mix(a,b,.5+.5*sin(y*.16+t*.2)); float f=smoothstep(0.,.06,vUv.y)*smoothstep(1.,.94,vUv.y)*smoothstep(60.,24.,vD); gl_FragColor=vec4(c*(core*(.35+.75*dash)+soft*.16+br*.7)*f,1.); }`});
    const it=[]; [[4.2,1],[-4.2,1]].forEach(([o])=>[-1,1].forEach(s=>{ const p=new THREE.PlaneGeometry(1.5,30); p.rotateX(-Math.PI/2); p.translate(o,.115,s*31); const q=new THREE.PlaneGeometry(1.5,30); q.rotateX(-Math.PI/2); q.rotateY(Math.PI/2); q.translate(s*31,.12,o); it.push(p,q); }));
    it.forEach(x=>{ const o=new THREE.Mesh(x,m); o.renderOrder=1; g.add(o); });
    RT=RT||runeTex(); const rm=new THREE.MeshBasicMaterial({map:RT,color:P.flow,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}); F.runes=[]; [[0,27],[0,-27],[27,0],[-27,0]].forEach(([x,z])=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(6.4,6.4),rm); p.rotation.x=-Math.PI/2; p.position.set(x,.13,z); p.renderOrder=1; g.add(p); F.runes.push(p); }); return g; }
  function air(P,id){ // petals (or motes) around the player, and lanterns over the roofs, moved on the GPU
    const g=new THREE.Group(), T={value:0}, ctr={value:new THREE.Vector3()}; F.mats.push(T); F.ctr=ctr; const N=130, base=new THREE.PlaneGeometry(.16,.11), geo=new THREE.InstancedBufferGeometry(); geo.index=base.index; geo.attributes.position=base.attributes.position; geo.attributes.uv=base.attributes.uv; const r=new Float32Array(N*4); for(let i=0;i<N*4;i++) r[i]=hash(i,77); geo.setAttribute('r',new THREE.InstancedBufferAttribute(r,4)); geo.instanceCount=N;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:T,c:ctr,a:{value:lin(P.leaf[1])},b:{value:lin(P.glow)}},vertexShader:`attribute vec4 r; uniform float t; uniform vec3 c; varying vec2 vUv; varying float vK; void main(){ vUv=uv; vK=step(.78,r.w); vec3 o=vec3((r.x-.5)*34.,mod(r.y*9.-t*(.35+r.z*.4)*(1.-vK*1.6),9.),(r.z-.5)*34.); o.x+=t*.5*(1.-vK)+sin(t*.8+r.w*20.)*.8; o.z+=cos(t*.6+r.x*20.)*.6; o.x=mod(o.x-c.x+17.,34.)-17.+c.x; o.z=mod(o.z-c.z+17.,34.)-17.+c.z; float a=t*(1.+r.x*2.)+r.y*20.; vec3 p=position*(.8+r.w); if(vK<.5){ p=vec3(p.x*cos(a)-p.y*sin(a)*.3,p.y*cos(a*.7)+p.x*sin(a)*.6,p.x*sin(a*.8)+p.y*.5); gl_Position=projectionMatrix*viewMatrix*vec4(o+p,1.); } else { vec4 q=viewMatrix*vec4(o,1.); q.xy+=position.xy*vec2(1.2,1.75)*(.7+.5*sin(t*2.+r.x*30.)); gl_Position=projectionMatrix*q; } }`,
      fragmentShader:'varying vec2 vUv; varying float vK; uniform vec3 a,b; void main(){ vec2 p=vUv-.5; float d=length(p); if(vK>.5){ float g=smoothstep(.5,.0,d); gl_FragColor=LinearTosRGB(vec4(b*1.4+g*.4,g*g)); } else { float e=length(vec2(p.x*(1.2+p.y),p.y*1.25)); if(e>.5) discard; gl_FragColor=LinearTosRGB(vec4(mix(a,vec3(1.),.25-p.x*.4),.92)); } }'});
    const pts=new THREE.Mesh(geo,m); pts.frustumCulled=false; g.add(pts);
    const W=own(id); if(id!=='under'&&!(W&&W.lanterns===false&&W3.mode==='explore')){ const L=46, lg=merge([[new THREE.CylinderGeometry(.3,.22,.62,8),0xff8a3a,M(0,0,0,1),0xffe08a],[new THREE.CylinderGeometry(.31,.31,.06,8),0x6a2a1a,M(0,.32,0,1)]]), lm=new THREE.MeshBasicMaterial({vertexColors:true,fog:false}); lm.onBeforeCompile=sh=>{ sh.uniforms.lmT=T; sh.vertexShader='uniform float lmT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.y+=sin(lmT*.4+instanceMatrix[3][0])*1.6; transformed.x+=sin(lmT*.23+instanceMatrix[3][2])*1.4;\n#endif'); }; lm.customProgramCacheKey=()=>'lm50lan';
      const o=new THREE.InstancedMesh(lg,lm,L), O=new THREE.Object3D(); for(let i=0;i<L;i++){ const a=i*2.4, d=14+46*hash(i,1); O.position.set(Math.cos(a)*d,13+18*hash(i,2),Math.sin(a)*d); O.scale.setScalar(.9+hash(i,3)*.8); O.updateMatrix(); o.setMatrixAt(i,O.matrix); } o.frustumCulled=false; g.add(o); }
    return g; }

  /* ---------- market stalls: a striped canopy on posts over crates of fruit ---------- */
  function stalls(P){ const cones=[]; W3.scene.traverse(o=>{ const q=o.geometry&&o.geometry.type==='ConeGeometry'&&o.geometry.parameters; if(q&&q.radialSegments===4&&q.radius===1.6&&q.height===1.8) cones.push(o); }); if(!cones.length) return;
    cones.forEach((o,n)=>{ const col=o.material.color.getHex(), it=[], N=16, white=0xfff6e6; for(let i=0;i<N;i++){ const g=new THREE.LatheGeometry([[0,1],[.25,.74],[.62,.4],[1,.14],[1.16,.06],[1.14,-.14]].map(([x,y])=>new THREE.Vector2(x,y)),1,i/N*6.2832,6.2832/N); it.push([g,i%2?col:white,M(0,1.35,0,1.75,1.15,1.35)]); it.push([new THREE.CircleGeometry(.23,8,Math.PI,Math.PI),i%2?col:white,M(Math.sin((i+.5)/N*6.2832)*2.0,1.2,Math.cos((i+.5)/N*6.2832)*1.54,1.7,1,1,(i+.5)/N*6.2832)]); }
      [[-1.3,-.8],[1.3,-.8],[-1.3,.8],[1.3,.8]].forEach(([x,z])=>it.push([new THREE.CylinderGeometry(.055,.07,2.9,6),0x7a4a34,M(x,0,z,1)])); it.push([new THREE.SphereGeometry(.13,8,6),0xffd45a,M(0,2.58,0,1)]);
      const fr=[0xff5a4a,0xffb02e,0x8ad84a,0xb05af0,0xff7ab0]; for(let b=0;b<3;b++){ const bx=-.95+b*.95; it.push([new THREE.BoxGeometry(.82,.24,.9),0x9a6238,M(bx,-.22,.15,1,1,1,0,.22)]); for(let k=0;k<11;k++) it.push([new THREE.IcosahedronGeometry(.135,1),fr[(b+n)%5],M(bx-.27+(k%4)*.18,-.03+(k>7?.14:0)-Math.floor(k%8/4)*.06,-.02+Math.floor(k%8/4)*.24+(k>7?.1:0),1)]); }
      o.geometry=merge(it); o.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}); o.rotation.set(0,0,0); o.castShadow=true; }); }

  /* ---------- the battle stage ---------- */
  function stage(id){ const S=W3.scene, P=pal(id), root=new THREE.Group(); F.mats=[]; root.name='Fantasy stage (0.50)'; root.add(dome(id,130)); S.traverse(o=>{ const u=o.material&&o.material.uniforms; if(u&&u.top&&u.bot) o.visible=false; if(o.isHemisphereLight){ o.color.lerp(C(P.sky[1]),.3); o.intensity*=1.2; } if(o.isPointLight) o.visible=false; });
    const O=own(id); if(id!=='under'&&!(O&&(O.indoor||O.islands===false))){ F.isl=islands(P); root.add(F.isl); } else F.isl=null; root.add(air(P,id)); if(S.fog) S.fog.color.copy(C(P.sky[1])).convertSRGBToLinear();
    RT=RT||runeTex(); const r=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshBasicMaterial({map:RT,color:P.flow,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending})); r.rotation.x=-Math.PI/2; r.position.y=.06; r.renderOrder=1; root.add(r); F.runes=[r];
    const it=[], cr=[]; for(let i=0;i<13;i++){ const a=i/13*6.2832+.2, d=11.5+2.5*hash(i,3), x=Math.cos(a)*d, z=Math.sin(a)*d; for(let k=0;k<4;k++){ const s=(.8+hash(i,k)*1.3)*(k?.6:1), rx=k?(hash(k,i)-.5)*1.1:0, rz=k?(hash(i,k+9)-.5)*1.1:0; cr.push([new THREE.CylinderGeometry(0,.3*s,.6*s,6),P.glow,M(x+k*.35-.5-rz*s*1.2,1.55*s,z+rx*s*1.2,1,1,1,0,rx,rz),0xffffff]); cr.push([new THREE.CylinderGeometry(.3*s,.2*s,1.3*s,6),C(P.glow).multiplyScalar(.45).getHex(),M(x+k*.35-.5-rz*s*.4,.6*s,z+rx*s*.4,1,1,1,0,rx,rz),P.glow]); } }
    root.add(new THREE.Mesh(merge(cr),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,emissive:C(P.glow),emissiveIntensity:.3}))); const rim=new THREE.DirectionalLight(P.glow,.55); rim.position.set(-6,6,-10); root.add(rim); S.add(root); F.root=root; F.id=id; F.dome=root.children[0]; root.stage=true; }

  /* ---------- putting it on a district ---------- */
  function dress(id){ if(!W3.scene||!W3.renderer||(F.root&&F.root.parent===W3.scene)) return; const S=W3.scene, P=pal(id), low=C(P.sky[2]).lerp(C(P.sky[1]),.45); F.mats=[]; F.t=0;
    const root=new THREE.Group(); root.name='Fantasy (0.50)'; const O=own(id), list=O?(O.feet||[]):buildings();
    S.traverse(o=>{ const u=o.material&&o.material.uniforms; if(u&&u.top&&u.bot) o.visible=false; if(o.name==='Distant city skyline') o.visible=false; if(o.isSprite&&o.scale.x===34) o.visible=false; });
    if(S.fog){ S.fog.color.copy(C(P.sky[1]).lerp(low,.35)).convertSRGBToLinear(); S.fog.near=30; S.fog.far=Math.max(S.fog.far,150); if(O&&O.fog){ S.fog.color.set(O.fog[0]).convertSRGBToLinear(); S.fog.near=O.fog[1]; S.fog.far=O.fog[2]; } }
    F.dome=dome(id); root.add(F.dome); F.isl=null; F.runes=null;
    if(O){ if(!O.indoor&&O.islands!==false){ F.isl=islands(P); root.add(F.isl); } if(list.length) root.add(growth(P,id,list)); root.add(air(P,id)); S.add(root); F.root=root; F.id=id; return; }
    if(id!=='under'){ F.isl=islands(P); root.add(F.isl); root.add(roofs(P,list)); }
    trees(P); stalls(P); root.add(growth(P,id,list),flows(P,id),air(P,id)); S.add(root); F.root=root; F.id=id; }
  function frame(dt){ if(W3.mode==='combat'&&W3.scene&&typeof CB!=='undefined'&&CB.opts&&!(F.root&&F.root.parent===W3.scene&&F.root.stage)&&F.epoch!==CB.epoch){ F.epoch=CB.epoch; try{ stage(CB.opts.scene||W3.current||'alley'); }catch(e){ console.warn('[LM50 stage]',e); } } if(!F.root||F.root.parent!==W3.scene) return; const still=!!(window.G&&G.settings&&G.settings.reduceMotion); F.t+=dt*(still?.15:1); F.mats.forEach(u=>u.value=F.t); if(F.dome) F.dome.material.uniforms.off.value=0; if(F.isl) F.isl.position.y=Math.sin(F.t*.25)*1.2; if(F.runes) F.runes.forEach((r,i)=>r.rotation.z=F.t*(i%2?.12:-.12)); if(F.ctr&&W3.camera) W3.mode==='combat'?F.ctr.value.set(0,0,0):F.ctr.value.copy(W3.player?W3.player.position:W3.camera.position); }
  function install(){ if(window.__LM50F__) return; if(!window.LM50L||!window.LM50M){ setTimeout(install,60); return; } window.__LM50F__=true;
    const safe=id=>{ try{ dress(id); }catch(e){ console.warn('[LM50 fantasy]',e); } };
    const raw=window.loadEnv3D; window.loadEnv3D=function(id){ const r=raw.apply(this,arguments); safe(id||W3.current); return r; };
    let last=performance.now(); const rw=window.renderWithPost; window.renderWithPost=function(){ const n=performance.now(); try{ frame(Math.min(.05,(n-last)/1000)); }catch(e){} last=n; return rw.apply(this,arguments); };
    if(W3.scene&&W3.current&&W3.mode==='explore') safe(W3.current); Object.assign(F,{dress,dome,pal,puffGeo,roofGeo,merge}); }
  const later=()=>setTimeout(install,300); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
