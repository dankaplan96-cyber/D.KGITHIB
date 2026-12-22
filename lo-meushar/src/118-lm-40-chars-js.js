
/* 0.40 — characters rebuilt in a Final Fantasy X spirit.
   - Realistic proportions (~7 heads tall) on a full skeleton: hips → knees → ankles,
     shoulders → elbows → hands, neck → head. Same rig names as before (legL/legR/armL/armR/
     head/torso/handL/handR), so every existing animation keeps working.
   - Painted faces (eyes with iris, highlight and lids, brows, mouth) that blink; shaped hair per
     character (Uri: Tidus-like spikes; long hair, ponytail, bob, bun, beard...); layered outfits
     (open hoodie with paint stains, flannel over tee, vests, uniforms, belts, straps, gloves,
     boots/sneakers). The cats get real cat heads, muzzles, collars with bells and a jointed tail.
   - Each bone's parts are merged into one vertex-coloured mesh: detailed but cheap to draw.
   - Secondary animation on top of the game's own: knees and elbows bend with the stride, feet
     stay flat, hips counter-rotate the shoulders, hair and tails follow the motion, blinking,
     and in battle a ready stance (bent knees, wider feet) with Uri's giant paintbrush. */
(function(){
  'use strict';
  if(typeof THREE==='undefined') return;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const darker=(c,k)=>C(c).multiplyScalar(k||.7).getHex();
  const lighter=(c,k)=>C(c).lerp(C(0xffffff),k||.3).getHex();

  /* ---------- merge many small parts into one vertex-coloured mesh per bone ---------- */
  const MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.02});
  const MAT_SHINY=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.25});
  // 0.44: a soft cool fresnel rim on every character so silhouettes read against any background
  [MAT,MAT_SHINY].forEach(m=>{ m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','float lmRim=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);\ngl_FragColor.rgb+=vec3(.55,.62,.82)*pow(lmRim,3.0)*.3;\n#include <dithering_fragment>'); }; m.customProgramCacheKey=()=>'lm44rim'; });
  class Kit{
    constructor(){ this.items=[]; }
    add(geo,color,pos,rot,scl){ const m=new THREE.Matrix4().compose(pos||V(0,0,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0]))),scl||V(1,1,1)); this.items.push([geo,C(color),m]); return this; }
    mesh(mat){
      let n=0; const parts=this.items.map(([g,c,m])=>{ const q=(g.index?g.toNonIndexed():g.clone()); q.applyMatrix4(m); n+=q.attributes.position.count; return [q,c]; });
      const P=new Float32Array(n*3),N=new Float32Array(n*3),Co=new Float32Array(n*3); let o=0;
      parts.forEach(([q,c])=>{ const p=q.attributes.position.array, nn=q.attributes.normal.array; P.set(p,o*3); N.set(nn,o*3); for(let i=0;i<q.attributes.position.count;i++){ const ao=.74+.26*(nn[i*3+1]*.5+.5); Co[(o+i)*3]=c.r*ao; Co[(o+i)*3+1]=c.g*ao; Co[(o+i)*3+2]=c.b*ao; } o+=q.attributes.position.count; q.dispose(); });
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(N,3)); geo.setAttribute('color',new THREE.BufferAttribute(Co,3));
      geo.computeBoundingSphere(); const me=new THREE.Mesh(geo,mat||MAT); me.castShadow=true; return me;
    }
  }
  // shared geometry pieces
  const G={
    sph:new THREE.SphereGeometry(1,16,12), sphLo:new THREE.SphereGeometry(1,10,8),
    cyl:(rt,rb,h,s)=>new THREE.CylinderGeometry(rt,rb,h,s||12),
    box:new THREE.BoxGeometry(1,1,1),
    cone:(r,h,s)=>new THREE.ConeGeometry(r,h,s||7),
  };
  // muscled limb: tapers from r0 (top) to r1 (bottom) with a belly at 'at' (0 bottom..1 top); spans y -len..0
  const limb=(r0,r1,len,bulge,at)=>{ const pts=[[0,-len]]; for(let i=0;i<=10;i++){ const t=i/10, r=(r1+(r0-r1)*t)*(1+bulge*Math.exp(-Math.pow((t-at)/.24,2))); pts.push([r,-len+len*t]); } pts.push([0,0]); return new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),14); };
  const lathe=(pts,start,len,seg)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),seg||18,start||0,len||Math.PI*2);

  /* ---------- painted faces ---------- */
  const FACE={};
  function faceTex(key,draw){ if(FACE[key]) return FACE[key]; const c=document.createElement('canvas'); c.width=c.height=256; draw(c.getContext('2d')); const t=new THREE.CanvasTexture(c); t.anisotropy=4; FACE[key]=t; return t; }
  function humanFace(o,closed){
    return faceTex(['h',o.eye,o.brow,o.lip,closed?1:0,o.lash?1:0].join('|'),g=>{
      const ey=120, ex=43;
      // brows
      g.strokeStyle='#'+C(o.brow).getHexString(); g.lineCap='round'; g.lineWidth=7;
      [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(128+s*(ex-22),ey-30+(s>0?0:0)); g.quadraticCurveTo(128+s*ex,ey-40,128+s*(ex+24),ey-30); g.stroke(); });
      [-1,1].forEach(s=>{ const cx=128+s*ex;
        if(closed){ g.strokeStyle='#2a1a14'; g.lineWidth=5; g.beginPath(); g.moveTo(cx-20,ey+2); g.quadraticCurveTo(cx,ey+9,cx+20,ey+2); g.stroke(); return; }
        // sclera (almond)
        const sh=g.createRadialGradient(cx,ey-10,4,cx,ey-10,34); sh.addColorStop(0,'rgba(120,60,60,.22)'); sh.addColorStop(1,'rgba(120,60,60,0)'); g.fillStyle=sh; g.beginPath(); g.ellipse(cx,ey-8,34,22,0,0,Math.PI*2); g.fill();
        g.strokeStyle='rgba(90,45,35,.4)'; g.lineWidth=2.5; g.beginPath(); g.moveTo(cx-22,ey-14); g.quadraticCurveTo(cx,ey-30,cx+24,ey-13); g.stroke();
        g.fillStyle='#fbf7f2'; g.beginPath(); g.moveTo(cx-26,ey+1); g.quadraticCurveTo(cx,ey-23,cx+26,ey); g.quadraticCurveTo(cx,ey+19,cx-26,ey+1); g.fill();
        g.save(); g.clip();
        const ir=g.createRadialGradient(cx,ey,2,cx,ey,13.5); ir.addColorStop(0,'#'+C(lighter(o.eye,.35)).getHexString()); ir.addColorStop(1,'#'+C(darker(o.eye,.6)).getHexString());
        g.fillStyle=ir; g.beginPath(); g.arc(cx,ey,15.5,0,Math.PI*2); g.fill();
        g.strokeStyle='#'+C(darker(o.eye,.45)).getHexString(); g.lineWidth=2; g.stroke();
        g.fillStyle='#120c0a'; g.beginPath(); g.arc(cx,ey,6,0,Math.PI*2); g.fill();
        g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(cx-30,ey-24,60,9);
        g.fillStyle='rgba(255,255,255,.95)'; g.beginPath(); g.arc(cx-4.5,ey-5,3.2,0,Math.PI*2); g.fill();
        g.fillStyle='rgba(255,255,255,.6)'; g.beginPath(); g.arc(cx+5,ey+5,1.6,0,Math.PI*2); g.fill();
        g.restore();
        // upper lid / lashes
        g.strokeStyle='#1d1210'; g.lineWidth=o.lash?7.5:6; g.beginPath(); g.moveTo(cx-28,ey+2); g.quadraticCurveTo(cx,ey-25,cx+27,ey-1); g.stroke();
        g.lineWidth=2.5; [-.6,0,.6].forEach(k=>{ const lx=cx+s*(14+k*7); g.beginPath(); g.moveTo(lx,ey-15+Math.abs(k)*3); g.lineTo(lx+s*4,ey-21+Math.abs(k)*3); g.stroke(); });
        if(o.lash){ g.beginPath(); g.moveTo(cx+s*20,ey-3); g.lineTo(cx+s*28,ey-8); g.stroke(); }
        g.strokeStyle='rgba(60,30,20,.45)'; g.lineWidth=2.2; g.beginPath(); g.moveTo(cx-20,ey+9); g.quadraticCurveTo(cx,ey+17,cx+20,ey+9); g.stroke();
      });
      // nose shadow and mouth
      g.strokeStyle='rgba(90,50,35,.35)'; g.lineWidth=3; g.beginPath(); g.moveTo(132,138); g.quadraticCurveTo(136,156,126,160); g.stroke();
      g.fillStyle='rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(129,150,4,9,0,0,Math.PI*2); g.fill();
      g.strokeStyle='#'+C(o.lip).getHexString(); g.lineWidth=4; g.beginPath(); g.moveTo(112,190); g.quadraticCurveTo(128,197,146,189); g.stroke();
      g.fillStyle='rgba(150,70,70,.18)'; g.beginPath(); g.ellipse(129,199,11,4,0,0,Math.PI*2); g.fill();
      g.fillStyle='rgba(230,120,110,.16)'; [-1,1].forEach(s=>{ g.beginPath(); g.ellipse(128+s*58,165,16,9,0,0,Math.PI*2); g.fill(); });
    });
  }
  function catFace(o,closed){
    return faceTex(['c',o.eye,closed?1:0].join('|'),g=>{
      const ey=112, ex=50;
      [-1,1].forEach(s=>{ const cx=128+s*ex;
        if(closed){ g.strokeStyle='#111'; g.lineWidth=6; g.beginPath(); g.moveTo(cx-22,ey); g.quadraticCurveTo(cx,ey+10,cx+22,ey); g.stroke(); return; }
        g.fillStyle='#111'; g.beginPath(); g.ellipse(cx,ey,26,22,0,0,Math.PI*2); g.fill();
        const ir=g.createRadialGradient(cx,ey,3,cx,ey,22); ir.addColorStop(0,'#'+C(lighter(o.eye,.5)).getHexString()); ir.addColorStop(1,'#'+C(o.eye).getHexString());
        g.fillStyle=ir; g.beginPath(); g.ellipse(cx,ey,23,19,0,0,Math.PI*2); g.fill();
        g.fillStyle='#0a0a0a'; g.beginPath(); g.ellipse(cx,ey,4.5,16,0,0,Math.PI*2); g.fill();
        g.fillStyle='#fff'; g.beginPath(); g.arc(cx-8,ey-7,4,0,Math.PI*2); g.fill();
      });
    });
  }

  /* ---------- who wears what ---------- */
  const LOOK={
    eilam:{hair:'spiky',top:'hoodie',eye:0x3f8a6a,gloves:0x231f2b,bag:true,splat:true,feet:'sneaker',tee:0xff4fa3},
    dan:{hair:'short',top:'flannel',eye:0x6a4426,feet:'boot',tee:0xe8e2d6},
    andy:{hair:'side',top:'cardigan',eye:0x4a5a7a,feet:'shoe'},
    nora:{hair:'pony',top:'vest',eye:0x4f8f7f,feet:'boot',lash:true,gloves:0x5a4030},
    miko:{hair:'bob',top:'tee',eye:0x4a8a5a,feet:'sneaker',lash:true},
    adi:{hair:'long',top:'jacket',eye:0x6a4426,feet:'boot',lash:true},
    ariela:{hair:'long',top:'jacket',eye:0x4a3a2a,feet:'shoe',lash:true},
    chen:{hair:'bob',top:'tee',eye:0x3a2a1a,feet:'sneaker',lash:true},
    shosh:{hair:'bun',top:'apron',eye:0x5a3a20,feet:'shoe',lash:true},
    rafi:{hair:'messy',top:'vest',eye:0x3a4a6a,feet:'boot'},
    shirley:{hair:'long',top:'cardigan',eye:0x4a6a4a,feet:'shoe',lash:true},
    hanan:{hair:'bald',top:'jacket',eye:0x5a4a3a,feet:'boot'},
    piris:{hair:'bun',top:'cardigan',eye:0x6a6a7a,feet:'shoe',lash:true},
    inspector:{hair:'slick',top:'uniform',eye:0x4a4a4a,feet:'boot',cap:true},
  };
  function lookFor(s){
    if(s.id&&LOOK[s.id]) return LOOK[s.id];
    for(const k in LOOK){ const t=(typeof CHAR_SPECS!=='undefined')&&CHAR_SPECS[k]; if(t&&t.shirt===s.shirt&&t.skin===s.skin) return LOOK[k]; }
    if(s.glasses) return {hair:'side',top:'jacket',eye:0x4a4a4a,feet:'shoe'};
    const h=Math.abs(Math.round((s.shirt||0)*7+(s.hair||0)))%5;
    return {hair:['short','messy','long','bob','side'][h],top:['tee','jacket','vest','tee','cardigan'][h],eye:0x5a4030,feet:['sneaker','shoe','boot'][h%3],lash:h===2||h===3};
  }

  /* ---------- the builder ---------- */
  let oldBuild=null;
  function build(spec){
    const s=spec||{};
    if(s.robot&&oldBuild) return oldBuild(spec);
    const cat=!!s.cat, L=cat?{}:(s.look||lookFor(s));
    const skin=s.skin??0xf0c8a0, shirt=s.shirt??0xff4fa3, pants=s.pants??0x3a3a44, hair=s.hair??0x2a1c14, accent=s.accent??0xffb36b;
    const fur=cat?(s.fur??hair):0, top=cat?fur:shirt, tee=L.tee??lighter(shirt,.55);
    const g=new THREE.Group(); g.userData.ffx=true;
    // ---- legs (hip → knee → ankle)
    function leg(side){
      const hip=new THREE.Group(); hip.position.set(side*(cat?.1:.095),cat?.72:.98,0);
      const tl=cat?.32:.45, sl=cat?.27:.42, col=cat?fur:pants;
      const th=new Kit().add(limb(cat?.085:.08,cat?.07:.058,tl,cat?.08:.12,.62),col,V(0,0,0)).add(G.sph,col,V(0,0,0),null,V(.082,.06,.082));
      if(L.top==='uniform') th.add(G.box,darker(pants,.8),V(side*.07,-tl*.5,0),null,V(.012,tl*.9,.03));
      hip.add(th.mesh());
      const knee=new THREE.Group(); knee.position.y=-tl; hip.add(knee);
      const sh=new Kit().add(limb(cat?.068:.058,cat?.05:.042,sl,cat?.1:.18,.72),col,V(0,0,0)).add(G.sph,col,V(0,0,0),null,V(.06,.06,.06));
      if(L.feet==='boot') sh.add(G.cyl(.058,.056,.18),darker(accent===0?0x3a2a20:0x3a2a20,1),V(0,-sl+.09,0));
      knee.add(sh.mesh());
      const ankle=new THREE.Group(); ankle.position.y=-sl; knee.add(ankle);
      const ft=new Kit();
      if(cat){ ft.add(G.sph,lighter(fur,.15),V(0,-.03,.05),null,V(.07,.05,.1)); }
      else if(L.feet==='sneaker'){ ft.add(G.sph,0xf2f0ec,V(0,-.045,.05),null,V(.065,.05,.13)).add(G.box,0xe8e4de,V(0,-.085,.05),null,V(.12,.02,.25)).add(G.box,accent,V(side*.064,-.05,.05),null,V(.006,.03,.12)); }
      else if(L.feet==='boot'){ ft.add(G.sph,0x3a2a20,V(0,-.045,.045),null,V(.065,.055,.12)).add(G.box,0x1e1612,V(0,-.088,.045),null,V(.12,.02,.23)); }
      else { ft.add(G.sph,0x2a2a30,V(0,-.05,.045),null,V(.06,.045,.12)).add(G.box,0x15151a,V(0,-.088,.045),null,V(.11,.015,.22)); }
      ankle.add(ft.mesh(cat?MAT:MAT_SHINY));
      return {hip,knee,ankle};
    }
    const LL=leg(-1), LR=leg(1);
    // ---- pelvis
    const pel=new Kit().add(G.sph,cat?fur:pants,V(0,0,0),null,cat?V(.19,.15,.15):V(.165,.11,.115));
    if(!cat){ pel.add(G.cyl(.158,.158,.05,16),L.top==='uniform'?0x1e1e24:0x3a2a1e,V(0,.06,0)).add(G.box,0xc9a24a,V(0,.06,.155),null,V(.05,.035,.012)); }
    const pelvis=pel.mesh(); pelvis.position.y=cat?.8:1.0; g.add(pelvis);
    // ---- torso (group at the old torso height so saved offsets stay valid)
    const torso=new THREE.Group(); torso.position.y=1.14;
    const tk=new Kit();
    if(cat){
      tk.add(lathe([[0,-.36],[.16,-.33],[.2,-.18],[.19,0],[.16,.14],[.07,.22],[0,.24]]),fur,V(0,0,0),null,V(1,1,.85));
      tk.add(G.sph,lighter(fur,.45),V(0,-.06,.12),null,V(.1,.16,.07)); // chest tuft
      tk.add(new THREE.TorusGeometry(.085,.02,8,16),accent,V(0,.2,0),[Math.PI/2,0,0]);
      tk.add(G.sphLo,0xe8c14a,V(0,.15,.09),null,V(.03,.03,.03));
    } else {
      const chest=[[0,-.2],[.13,-.19],[.135,-.1],[.158,.04],[.19,.17],[.2,.26],[.16,.32],[.07,.355],[0,.36]];
      tk.add(lathe(chest),tee,V(0,0,0),null,V(1,1,.68));
      const open=(L.top==='hoodie'||L.top==='jacket'||L.top==='flannel'||L.top==='cardigan');
      if(open){ const jc=L.top==='flannel'?shirt:L.top==='cardigan'?shirt:shirt;
        tk.add(lathe(chest.map(([x,y])=>[x?x+.018:0,y]),.42,Math.PI*2-.84),jc,V(0,0,0),null,V(1,1,.7));
        // lapels / zip edges
        [-1,1].forEach(sd=>tk.add(G.box,darker(jc,.8),V(sd*.055,.07,.118),[0,0,sd*-.12],V(.018,.42,.02)));
        if(L.top==='flannel'){ [-1,1].forEach(sd=>{ tk.add(G.box,darker(shirt,.7),V(sd*.09,.15,.125),null,V(.07,.06,.012)); tk.add(G.box,darker(shirt,.55),V(sd*.09,.18,.13),null,V(.075,.012,.012)); }); }
        if(L.top==='hoodie'){ tk.add(new THREE.TorusGeometry(.1,.04,8,16,Math.PI),shirt,V(0,.3,-.02),[-Math.PI/2.2,0,0]); tk.add(G.sph,darker(shirt,.85),V(0,.25,-.12),null,V(.11,.08,.05)); }
        else tk.add(new THREE.TorusGeometry(.085,.025,6,14),darker(jc,.85),V(0,.33,0),[Math.PI/2,0,0]);
      } else if(L.top==='vest'){ tk.add(lathe(chest.map(([x,y])=>[x?x+.016:0,y]),.5,Math.PI*2-1.0),darker(shirt,.75),V(0,0,0),null,V(1,1,.7));
        for(const sd of [-1,1]) tk.add(G.box,darker(shirt,.55),V(sd*.11,-.05,.12),null,V(.06,.07,.02));
      } else if(L.top==='uniform'){ tk.add(lathe(chest.map(([x,y])=>[x?x+.016:0,y])),shirt,V(0,0,0),null,V(1,1,.7));
        for(let k=0;k<4;k++) tk.add(G.sphLo,0xc9a24a,V(0,-.12+k*.11,.13),null,V(.012,.012,.008));
        tk.add(G.box,0xc9a24a,V(.1,.2,.12),null,V(.06,.02,.01)); tk.add(new THREE.TorusGeometry(.085,.03,6,14),darker(shirt,.8),V(0,.33,0),[Math.PI/2,0,0]);
      } else if(L.top==='apron'){ tk.add(G.box,0xf2ede2,V(0,-.03,.11),null,V(.24,.36,.02)); tk.add(G.box,0xf2ede2,V(0,.22,.115),null,V(.14,.12,.02)); }
      if(L.splat){ [[0xff4fa3,-.08,.12],[0x6ee7ff,.09,-.05],[0xffd23f,.03,.2],[0xff4fa3,.11,.14],[0x6ee7ff,-.1,-.12]].forEach(([c,x,y])=>tk.add(G.sphLo,c,V(x,y,.135),null,V(.022+Math.abs(x)*.08,.018,.008))); }
      if(L.bag){ tk.add(G.box,0x3a2a22,V(0,.06,.125),[0,0,.95],V(.03,.55,.02)); tk.add(G.box,0x3a2a22,V(0,.06,-.12),[0,0,-.95],V(.03,.55,.02)); }
      tk.add(G.cyl(.06,.068,.12),skin,V(0,.37,0));
    }
    const torsoMesh=tk.mesh(); torso.add(torsoMesh); g.add(torso);
    if(L.bag){ const bag=new Kit().add(G.box,0x4a3426,V(0,0,0),null,V(.16,.18,.08)).add(G.box,0x5c4230,V(0,.06,.042),null,V(.165,.08,.01)).add(G.cyl(.02,.02,.1),0xff4fa3,V(.04,.1,0)).add(G.cyl(.02,.02,.1),0x6ee7ff,V(-.02,.11,0));
      const bm=bag.mesh(); bm.position.set(.19,.98,.02); g.add(bm); g.userData.bag=bm; }
    // ---- arms (shoulder → elbow → hand)
    function arm(side){
      const sh=new THREE.Group(); sh.position.set(side*(cat?.2:.205),cat?1.3:1.45,0);
      const ul=cat?.24:.29, fl=cat?.22:.26;
      const sleeve=cat?fur:(L.top==='tee'||L.top==='apron'||L.top==='vest')?tee:shirt;
      const ua=new Kit().add(G.sph,sleeve,V(0,0,0),null,V(cat?.07:.06,cat?.07:.062,cat?.07:.058)).add(limb(cat?.06:.056,cat?.05:.045,ul,cat?.06:.13,.55),(L.top==='tee'||L.top==='apron')&&!cat?skin:sleeve,V(0,0,0));
      if(L.top==='tee'||L.top==='apron') ua.add(G.cyl(.062,.06,.1),tee,V(0,-.05,0));
      sh.add(ua.mesh());
      const el=new THREE.Group(); el.position.y=-ul; sh.add(el);
      const rolled=L.top==='hoodie'||L.top==='flannel'||L.top==='tee'||L.top==='apron'||L.top==='vest';
      const fa=new Kit().add(G.sph,rolled&&!cat?skin:sleeve,V(0,0,0),null,V(.047,.047,.047)).add(limb(cat?.05:.045,cat?.045:.034,fl,cat?.05:.12,.78),rolled&&!cat?skin:sleeve,V(0,0,0));
      if(rolled&&!cat&&L.top!=='tee'&&L.top!=='apron'&&L.top!=='vest') fa.add(G.cyl(.054,.052,.06),shirt,V(0,-.02,0));
      el.add(fa.mesh());
      const hand=new THREE.Group(); hand.position.y=-fl; el.add(hand);
      const hc=cat?lighter(fur,.15):(L.gloves??skin);
      const hk=new Kit().add(G.sph,hc,V(0,-.045,0),null,cat?V(.05,.05,.05):V(.038,.055,.024));
      if(!cat){ [-1.5,-.5,.5,1.5].forEach(k=>hk.add(G.sph,hc,V(k*.017,-.092,.006),null,V(.011,.026,.013))); hk.add(G.sph,L.gloves?skin:hc,V(0,-.1,.004),null,V(.026,.022,.016)).add(G.sph,hc,V(side*-.03,-.04,.015),[0,0,side*.5],V(.012,.03,.012)); }
      hand.add(hk.mesh());
      return {sh,el,hand};
    }
    const AL=arm(-1), AR=arm(1); g.add(AL.sh,AR.sh,LL.hip,LR.hip);
    // ---- head
    const head=new THREE.Group(); head.position.y=cat?1.6:1.69; g.add(head);
    const hk=new Kit(); const skull=cat?V(.17,.15,.155):V(.118,.132,.124);
    let face=null, faceOpen, faceShut;
    if(cat){
      hk.add(G.sph,fur,V(0,0,0),null,skull);
      hk.add(G.sph,lighter(fur,.5),V(0,-.05,.12),null,V(.075,.055,.05));
      hk.add(G.sphLo,0xff8faa,V(0,-.02,.165),null,V(.022,.016,.014));
      [-1,1].forEach(sd=>{ hk.add(G.cone(.065,.15,4),fur,V(sd*.1,.15,-.01),[0,Math.PI/4,sd*-.3]); hk.add(G.cone(.035,.09,4),0xffb0c0,V(sd*.1,.14,.015),[0,Math.PI/4,sd*-.3]); });
      faceOpen=catFace({eye:accent}); faceShut=catFace({eye:accent},true);
    } else {
      hk.add(G.sph,skin,V(0,0,0),null,skull);
      hk.add(G.sph,skin,V(0,-.075,.022),null,V(.085,.07,.09));                 // jaw / chin
      hk.add(G.cone(.018,.05,6),darker(skin,.95),V(0,-.012,.128),[Math.PI/2,0,0]); // nose
      [-1,1].forEach(sd=>hk.add(G.sph,skin,V(sd*.118,-.01,0),null,V(.016,.032,.024)));
      hk.add(G.cyl(.06,.062,.05),skin,V(0,-.14,-.01));
      faceOpen=humanFace({eye:L.eye||0x5a4030,brow:darker(hair,.9),lip:0xb06a5a,lash:L.lash}); faceShut=humanFace({eye:L.eye||0x5a4030,brow:darker(hair,.9),lip:0xb06a5a,lash:L.lash},true);
      if(s.beard){ hk.add(G.sph,hair,V(0,-.085,.03),null,V(.092,.068,.095)); hk.add(G.box,hair,V(0,-.052,.122),null,V(.07,.014,.012)); }
      if(s.glasses){ const gc=0x1a1a1a; [-1,1].forEach(sd=>hk.add(new THREE.TorusGeometry(.03,.006,6,14),gc,V(sd*.044,.012,.13))); hk.add(G.box,gc,V(0,.014,.132),null,V(.03,.006,.006)); [-1,1].forEach(sd=>hk.add(G.box,gc,V(sd*.11,.014,.06),null,V(.005,.005,.13))); }
    }
    const headMesh=hk.mesh(); head.add(headMesh);
    // face decal: a slice of sphere hugging the front of the skull
    const fGeo=new THREE.SphereGeometry(1,20,16,Math.PI/2-.78,1.56,.95,1.15);
    face=new THREE.Mesh(fGeo,new THREE.MeshStandardMaterial({map:faceOpen,transparent:true,roughness:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    face.scale.copy(skull).multiplyScalar(1.012); face.renderOrder=2; head.add(face);
    // hair
    const hr=new Kit(), style=cat?null:L.hair, hl=lighter(hair,.12);
    if(style&&style!=='bald'){
      // crown down to the forehead, and a back/sides shell that leaves the face open
      hr.add(new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI*.3),hair,V(0,.004,0),null,V(skull.x*1.07,skull.y*1.07,skull.z*1.08));
      hr.add(new THREE.SphereGeometry(1,16,10,Math.PI-.55,Math.PI+1.1,0,Math.PI*.6),hair,V(0,.004,-.004),null,V(skull.x*1.07,skull.y*1.07,skull.z*1.08));
      if(style==='spiky'){ // Tidus-like: spikes fanning back and up, swept bangs
        const sp=[[-.07,.1,.02,-.5,.3],[.05,.12,.0,-.6,-.2],[0,.13,-.05,-.9,0],[-.1,.06,-.06,-1.1,.7],[.1,.06,-.06,-1.1,-.7],[-.04,.08,-.1,-1.5,.3],[.05,.08,-.1,-1.5,-.3],[0,.04,-.13,-1.9,0],[-.11,0,-.03,-1.2,1.2],[.11,0,-.03,-1.2,-1.2]];
        sp.forEach(([x,y,z,rx,rz],i)=>hr.add(G.cone(.042,.15+(i%3)*.03,5),i%2?hair:hl,V(x,y,z),[rx,0,rz]));
        for(let i=0;i<9;i++){ const a=-1.2+i*.3; hr.add(G.cone(.03,.11+(i%2)*.03,5),i%2?hl:hair,V(Math.sin(a)*.1,.07-Math.abs(a)*.03,-.03-Math.cos(a)*.07),[-1.2-Math.abs(a)*.2,0,-a*.9]); }
        [[-.06,.06,.11,.5,.35],[.0,.07,.12,.65,0],[.06,.06,.11,.5,-.4],[-.1,.02,.08,.3,.8]].forEach(([x,y,z,rx,rz])=>hr.add(G.cone(.035,.12,5),hair,V(x,y,z),[Math.PI-rx,0,rz]));
      } else if(style==='short'||style==='slick'){ hr.add(G.sph,hair,V(0,.05,.03),null,V(.12,.06,.11)); if(style==='slick') hr.add(G.sph,hl,V(0,.07,-.02),null,V(.1,.05,.12)); }
      else if(style==='side'){ hr.add(G.sph,hair,V(-.03,.06,.05),[0,0,.3],V(.12,.05,.1)); }
      else if(style==='messy'){ for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; hr.add(G.cone(.04,.09,5),i%2?hair:hl,V(Math.cos(a)*.08,.1,Math.sin(a)*.08),[Math.sin(a)*.6,0,-Math.cos(a)*.6]); } }
      else if(style==='long'){ hr.add(G.box,hair,V(0,-.1,-.08),[.1,0,0],V(.23,.32,.07)); [-1,1].forEach(sd=>hr.add(G.box,hair,V(sd*.11,-.07,.01),[0,0,sd*.05],V(.04,.26,.12))); hr.add(G.sph,hair,V(0,.06,.07),null,V(.11,.045,.07)); }
      else if(style==='bob'){ hr.add(G.sph,hair,V(0,-.03,-.01),null,V(.14,.12,.14)); hr.add(G.box,hair,V(0,.04,.1),null,V(.2,.05,.04)); }
      else if(style==='pony'){ hr.add(G.sph,hair,V(0,.05,.06),null,V(.11,.05,.08)); hr.add(G.cyl(.04,.015,.3),hair,V(0,-.04,-.17),[.5,0,0]); hr.add(G.sphLo,accent,V(0,.06,-.13),null,V(.03,.03,.03)); }
      else if(style==='bun'){ hr.add(G.sph,hair,V(0,.12,-.08),null,V(.065,.065,.065)); }
    }
    if(L.cap){ hr.add(G.cyl(.13,.13,.07,16),shirt,V(0,.12,0)); hr.add(G.box,0x1a1a1a,V(0,.09,.12),[-.2,0,0],V(.18,.012,.1)); hr.add(G.box,0xc9a24a,V(0,.13,.13),null,V(.04,.03,.005)); }
    let hairMesh=null; if(hr.items.length){ hairMesh=hr.mesh(); const hg=new THREE.Group(); hg.add(hairMesh); head.add(hg); hairMesh=hg; }
    if(cat){ const wm=new THREE.LineBasicMaterial({color:0xf4f4f4}); [-1,1].forEach(sd=>[-.012,.012].forEach(wy=>head.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(sd*.05,-.045+wy,.15),V(sd*.22,-.035+wy*2,.12)]),wm)))); }
    // tail (cats): jointed chain
    let tail=null;
    if(cat){ tail=[]; let parent=g, py=.85, pz=-.16; for(let i=0;i<5;i++){ const j=new THREE.Group(); j.position.set(0,i?.13:py,i?0:pz); j.rotation.x=i?-.18:-.9; parent.add(j);
        const seg=new THREE.Mesh(new THREE.CylinderGeometry(.045-i*.005,.05-i*.005,.14,8),new THREE.MeshStandardMaterial({color:i===4?accent:fur,roughness:.8})); seg.position.y=.065; j.add(seg); tail.push(j); parent=j; } }
    // the hero's weapon (shown in battle): a giant paintbrush
    let weapon=null;
    if(L.splat){ const wk=new Kit().add(G.cyl(.022,.026,.9),0x6a4a2e,V(0,-.25,0)).add(G.cyl(.03,.03,.06),0xc0c4c8,V(0,.22,0)).add(G.cyl(.05,.025,.14),0x2a2026,V(0,.31,0)).add(G.sph,0xff4fa3,V(0,.4,0),null,V(.05,.07,.05));
      weapon=wk.mesh(MAT_SHINY); weapon.rotation.x=Math.PI/2.3; weapon.position.set(0,-.08,.04); weapon.visible=false; AR.hand.add(weapon); }
    // ---- outlines + rig
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
    // FFX-style: soft shading, no ink outline on characters (the old outline also cut a line across the chin)
    if(false&&typeof NPR!=='undefined'&&NPR.outlines&&typeof addOutlines==='function'){ addOutlines(g,0.035); if(face&&face.userData._outline){ face.userData._outline.visible=false; } g.traverse(o=>{ if(o.userData&&o.userData._isOutline&&(o.parent===head||o.parent===hairMesh)&&o.geometry===fGeo) o.visible=false; }); }
    g.userData.parts={legL:LL.hip,legR:LR.hip,armL:AL.sh,armR:AR.sh,head,torso,handL:AL.hand,handR:AR.hand,
      kneeL:LL.knee,kneeR:LR.knee,ankleL:LL.ankle,ankleR:LR.ankle,elbowL:AL.el,elbowR:AR.el,pelvis,hair:hairMesh,tail};
    g.userData.ffx={face,faceOpen,faceShut,blinkAt:1+Math.random()*3,blinkEnd:0,weapon,last:null,hairLag:0,cat};
    g.scale.setScalar(s.tall?1.05:(s.small?.8:(cat?.74:.92)));
    if(cat) g.userData.battleHeight=1.65;
    RIGS.add(g);
    return g;
  }

  /* ---------- secondary animation for every new rig ---------- */
  const RIGS=new Set(); const tmp=new THREE.Vector3();
  let T=0, lastNow=performance.now();
  function inScene(o){ let p=o; while(p){ if(p.isScene) return true; p=p.parent; } return false; }
  function animate(){
    const now=performance.now(), dt=Math.min(.05,(now-lastNow)/1000); lastNow=now; T+=dt;
    const combat=typeof W3!=='undefined'&&W3.mode==='combat';
    const allies=combat&&typeof CB3!=='undefined'?new Set(Object.values(CB3.allyMeshes||{})):null;
    RIGS.forEach(g=>{
      if(!g.parent&&!inScene(g)){ if(g.userData._orphan>120) RIGS.delete(g); g.userData._orphan=(g.userData._orphan||0)+1; return; }
      g.userData._orphan=0;
      if(!g.visible) return;
      const p=g.userData.parts, F=g.userData.ffx; if(!p||!F) return;
      // stride-driven joints
      const stance=allies&&allies.has(g)?1:0;
      const lL=p.legL.rotation.x, lR=p.legR.rotation.x;
      p.kneeL.rotation.x=.05+Math.max(0,lL)*1.5+Math.max(0,-lL)*.25+stance*.32;
      p.kneeR.rotation.x=.05+Math.max(0,lR)*1.5+Math.max(0,-lR)*.25+stance*.32;
      p.ankleL.rotation.x=-(lL+p.kneeL.rotation.x)*.75; p.ankleR.rotation.x=-(lR+p.kneeR.rotation.x)*.75;
      if(stance){ p.legL.rotation.z+=(-.09-p.legL.rotation.z)*.2; p.legR.rotation.z+=(.09-p.legR.rotation.z)*.2; p.pelvis.position.y=(F.cat?.8:1.0)-.05; }
      else { p.legL.rotation.z*=.8; p.legR.rotation.z*=.8; p.pelvis.position.y=(F.cat?.8:1.0)-Math.abs(lL-lR)*.025; }
      const aL=p.armL.rotation.x, aR=p.armR.rotation.x;
      p.elbowL.rotation.x=-(.14+Math.max(0,-aL)*.55+stance*.5);
      p.elbowR.rotation.x=-(.14+Math.max(0,-aR)*.55+stance*.6);
      // hips counter-rotate the stride
      p.pelvis.rotation.y=(lL-lR)*.14; p.torso.rotation.y=-(lL-lR)*.1;
      // hair and tail follow motion
      g.getWorldPosition(tmp); const last=F.last; F.last=tmp.clone();
      const sp=last?Math.min(8,tmp.distanceTo(last)/Math.max(dt,.001)):0;
      F.hairLag+=(Math.min(.35,sp*.05)-F.hairLag)*Math.min(1,dt*6);
      if(p.hair){ p.hair.rotation.x=F.hairLag*.4+Math.sin(T*1.7+g.id)*.025; p.hair.rotation.z=Math.sin(T*1.3+g.id)*.02; }
      if(p.tail) p.tail.forEach((j,i)=>{ j.rotation.z=Math.sin(T*2.2+i*.7+g.id)*.22*(1+F.hairLag); j.rotation.x=(i?-.18:-.9)+Math.sin(T*1.4+i)*.06; });
      // blink
      if(F.face){ if(T>F.blinkAt){ F.face.material.map=F.faceShut; F.blinkEnd=T+.12; F.blinkAt=T+2.2+Math.random()*3.5; } else if(F.blinkEnd&&T>F.blinkEnd){ F.face.material.map=F.faceOpen; F.blinkEnd=0; } }
      // weapon only in battle
      if(F.weapon) F.weapon.visible=combat;
    });
    if(window.LM50M) LM50M.pose(RIGS);
    if(window.LM50&&LM50.cloth) LM50.cloth(RIGS,dt);
  }
  function install(){
    if(window.__LM40__||typeof window.buildChar!=='function') return; window.__LM40__=true;
    oldBuild=window.buildChar;
    if(typeof CHAR_SPECS!=='undefined') for(const k in CHAR_SPECS){ try{ CHAR_SPECS[k].id=CHAR_SPECS[k].id||k; }catch(e){} }
    window.buildChar=function(spec){ try{ return build(spec); }catch(e){ console.warn('[LM 0.40 chars]',e); return oldBuild(spec); } };
    if(typeof window.renderWithPost==='function'){ const rw=window.renderWithPost; window.renderWithPost=function(){ try{ animate(); }catch(e){ if(!RIGS._err){ RIGS._err=1; console.warn('[LM 0.40 anim]',e); } } return rw.apply(this,arguments); }; }
    // FFX-style turn camera: each party member's turn opens with a short close-up on them
    if(typeof window.beginTurnBeat==='function'){ const bt=window.beginTurnBeat; window.beginTurnBeat=function(u){ const r=bt.apply(this,arguments);
      try{ const D=window.LM_FF7&&LM_FF7.DIR, m=u&&u.type==='ally'&&typeof CB3!=='undefined'&&CB3.allyMeshes&&CB3.allyMeshes[u.id];
        const still=(window.G&&G.settings&&G.settings.reduceMotion)||matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(D&&m&&!still){ const v=new THREE.Vector3(); m.getWorldPosition(v); v.y+=1.25; D.focus={point:v,amt:.55,dur:1.3,t0:performance.now()/1000}; } }catch(e){}
      return r; }; }
    // a scene built before this ran: swap the hero to the new look
    try{ if(typeof W3!=='undefined'&&W3.player&&W3.scene&&!W3.player.userData.ffx&&W3.mode==='explore'){ const o=W3.player, n=window.buildChar(CHAR_SPECS.eilam); n.position.copy(o.position); n.rotation.copy(o.rotation); o.parent.add(n); o.parent.remove(o); W3.player=n; } }catch(e){}
  }
  window.LM40={build:s=>build(s),rigs:RIGS,LOOK,Kit,G,MAT,MAT_SHINY,lathe,V,faceTex};
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
