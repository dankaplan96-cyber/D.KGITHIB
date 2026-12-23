/* 0.52 — you are not alone any more: whoever is in the party walks with you. They keep to your trail, each on a
   side, speed up when you do and look round when you stop. And a conversation is filmed like one: the camera goes
   to whoever is speaking, cuts back for the answer, and comes home when it is over. */
(function(){
  'use strict';
  const PI=Math.PI, clamp=(v,a,b)=>v<a?a:v>b?b:v, wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)), V=()=>new THREE.Vector3();
  const film=()=>document.body.classList.contains('lm35-op')||document.body.classList.contains('lm-cinematic-active');
  // two people cannot stand on one spot, nor on the place where you arrive
  try{ const at=(s,o)=>{ if(typeof HOT3D!=='undefined'&&HOT3D[s]) for(const k in o) if(HOT3D[s][k]) HOT3D[s][k]=o[k]; }; at('market',{hanan:[2.3,9.2],piris:[4.9,9.6],mirrorspot4:[8.2,-5]}); at('alley',{ariela:[5.6,8],daniel:[2.7,2],liron:[-3,.8]}); }catch(e){}
  /* ---------- the party ---------- */
  const FO={m:{},trail:[],scene:null,cd:0,ids:[]}; let t1,t2;
  function shadow(){ const m=new THREE.Mesh(new THREE.CircleGeometry(.42,20),new THREE.MeshBasicMaterial({color:0x0a0618,transparent:true,opacity:.28,depthWrite:false})); m.rotation.x=-PI/2; m.position.y=.045; m.raycast=()=>{}; return m; }
  function want(){ if(typeof G==='undefined'||!G||!Array.isArray(G.party)) return []; const act=(G.activeParty||[]).concat(G.party); return [...new Set(act)].filter(id=>id!=='eilam'&&id!=='yechiel'&&CHAR_SPECS[id]).slice(0,2); }
  const mine=g=>{ for(const k in FO.m) if(FO.m[k].g===g) return true; return false; };
  // someone who already stands in this place as part of the story is not copied
  function census(){ const here=new Set(); (W3.interactables||[]).forEach(it=>{ if(!it.group||!it.group.visible) return; if(it.hotspotId&&CHAR_SPECS[it.hotspotId]) here.add(it.hotspotId); if(it.kind==='talk') it.group.traverse(o=>{ if(o.userData.who&&o.userData.cast50) here.add(o.userData.who); }); }); (W3.npcs||[]).forEach(n=>{ if(n&&n.visible!==false&&n.userData&&n.userData.who&&!mine(n)) here.add(n.userData.who); }); FO.ids=[...new Set(want().concat(FO.guest||[]))].filter(id=>!here.has(id)); }
  /* 0.56 - whoever speaks is there. Ron talks at the wall before he joins you: he used to be a voice while the camera stayed on Uri. */
  const CREW=['dan','pablo','latifa'];
  function invite(steps){ const l=[...new Set(steps.map(q=>q&&q.s))].filter(q=>{ if(!CREW.includes(q)||!CHAR_SPECS[q]) return false; const b=body(q); if(!b) return true; if(want().includes(q)||b!==(FO.m[q]&&FO.m[q].g)) return false; const P=W3.player.position; if(Math.hypot(P.x-b.position.x,P.z-b.position.z)<3.2) return false; FO.m[q].on=false; return true; }); if(!l.length) return; FO.guest=[...new Set((FO.guest||[]).concat(l))]; FO.gx=W3.player.position.x; FO.gz=W3.player.position.z; census(); party(.001); }
  // and afterwards stays where they stood until you are off
  const isGuest=id=>!!FO.guest&&FO.guest.includes(id)&&!want().includes(id);
  function leave(){ if(!FO.guest||!FO.guest.length||DC.on) return; const P=W3.player.position, n0=FO.guest.length; FO.guest=FO.guest.filter(id=>{ const g=FO.m[id]&&FO.m[id].g; if(!g||want().includes(id)) return false; const d=Math.hypot(P.x-g.position.x,P.z-g.position.z); if(d>16) return false; if(d<4) return true; t1.set(g.position.x,1,g.position.z).project(W3.camera); return t1.z<1&&Math.abs(t1.x)<1.25; }); if(FO.guest.length!==n0) FO.cd=0; }
  function drop(id){ const f=FO.m[id]; if(f&&f.g.parent) f.g.parent.remove(f.g); if(f) f.on=false; }
  function spot(i,o){ // a place on the trail, a step to the side of it
    const P=W3.player.position, T=FO.trail, D=1.05+.95*i; let left=D, ax=P.x, az=P.z, dx=Math.sin(W3.player.rotation.y), dz=Math.cos(W3.player.rotation.y); o.x=ax; o.z=az;
    for(let k=T.length-1;k>=0;k--){ const q=T[k], l=Math.hypot(ax-q.x,az-q.z); if(l<1e-4) continue; dx=(ax-q.x)/l; dz=(az-q.z)/l; if(l>=left){ o.x=ax-dx*left; o.z=az-dz*left; left=0; break; } left-=l; ax=q.x; az=q.z; o.x=ax; o.z=az; }
    if(left>0){ const x=o.x-dx*left, z=o.z-dz*left; if(!blocked(x,z)){ o.x=x; o.z=z; } }
    const s=i%2?1:-1, w=1.2; for(const e of [w,w*.5]){ const x=o.x+dz*s*e, z=o.z-dx*s*e; if(!blocked(x,z)){ o.x=x; o.z=z; break; } } o.dx=dx; o.dz=dz; return o; }
  const S={x:0,z:0};
  function party(dt){
    if(!W3.player||!W3.scene||W3.mode!=='explore'||film()){ for(const k in FO.m) FO.m[k].g.visible=false; return; }
    const P=W3.player.position; if(FO.scene!==W3.scene||FO.cur!==W3.current){ FO.scene=W3.scene; FO.cur=W3.current; FO.trail.length=0; FO.cd=0; if(!DC.on) FO.guest=[]; for(const k in FO.m) FO.m[k].on=false; }
    const T=FO.trail, L=T[T.length-1], step=L?Math.hypot(P.x-L.x,P.z-L.z):9; if(step>6) T.length=0; if(step>.28){ T.push({x:P.x,z:P.z}); if(T.length>40) T.shift(); }
    leave(); if((FO.cd-=dt)<=0){ FO.cd=.8; FO.solid=(W3.interactables||[]).filter(it=>it.group&&it.group.visible&&Math.hypot(it.x-P.x,it.z-P.z)<14&&rigIn(it.group)); census(); for(const k in FO.m) if(!FO.ids.includes(k)) drop(k); }
    (FO.solid||[]).forEach(it=>{ const a=P.x-it.x, b=P.z-it.z, q=Math.hypot(a,b); if(q<.78){ const ux=q>.01?a/q:0, uz=q>.01?b/q:1, e=(.78-q)*Math.min(1,dt*14), x=P.x+ux*e, z=P.z+uz*e; if(!blocked(x,z)){ P.x=x; P.z=z; } } }); // people are solid
    const pv=FO.lp?Math.min(12,Math.hypot(P.x-FO.lp.x,P.z-FO.lp.z)/Math.max(dt,.004)):0; FO.lp={x:P.x,z:P.z}; FO.pv=(FO.pv||0)+(pv-(FO.pv||0))*Math.min(1,dt*8); FO.still=FO.pv<.25?(FO.still||0)+dt:0;
    FO.ids.forEach((id,i)=>{ let f=FO.m[id]; if(!f){ const g=window.buildChar(CHAR_SPECS[id]); g.name='LM52 party'; g.userData.who=id; g.traverse(o=>{ o.castShadow=false; }); g.add(shadow()); f=FO.m[id]={g,v:0,on:false}; }
      const g=f.g; spot(i,S); if(g.parent!==W3.scene) W3.scene.add(g); if(!f.on||!isGuest(id)&&Math.hypot(g.position.x-S.x,g.position.z-S.z)>12){ f.on=true; f.v=0; g.position.set(S.x,P.y,S.z); g.rotation.set(0,W3.player.rotation.y,0); }
      const talk=DC.on, dx=S.x-g.position.x, dz=S.z-g.position.z, d=Math.hypot(dx,dz); let go=talk||isGuest(id)?0:d>(f.v>.1?.12:.55)?Math.min(d*3.4,Math.max(1.6,FO.pv*1.35+1.2)):0; f.v+=(go-f.v)*Math.min(1,dt*(go>f.v?7:10)); if(f.v<.05) f.v=0;
      if(f.v>0&&d>.02){ const m=Math.min(d,f.v*dt), nx=g.position.x+dx/d*m, nz=g.position.z+dz/d*m, X=g.position.x, Z=g.position.z; if(!blocked(nx,nz)||blocked(X,Z)){ g.position.x=nx; g.position.z=nz; } else if(!blocked(nx,Z)) g.position.x=nx; else if(!blocked(X,nz)) g.position.z=nz; else if(d>3) f.on=false; }
      // give way: to you, and to each other
      const push=(x,z,r)=>{ const a=g.position.x-x, b=g.position.z-z, q=Math.hypot(a,b); if(q<r&&q>.001){ const e=(r-q)*Math.min(1,dt*9), nx=g.position.x+a/q*e, nz=g.position.z+b/q*e; if(!blocked(nx,nz)){ g.position.x=nx; g.position.z=nz; } } }; push(P.x,P.z,.85); FO.ids.forEach(o=>{ const h=FO.m[o]; if(h&&h!==f&&h.on) push(h.g.position.x,h.g.position.z,.8); });
      g.position.y=P.y; let yaw=g.rotation.y; if(f.v>.35&&d>.05) yaw=Math.atan2(dx,dz); else if(talk){ const q=DC.subG&&DC.subG!==g&&DC.sub?DC.sub:P; yaw=Math.atan2(q.x-g.position.x,q.z-g.position.z); } else if(FO.still>1.1) yaw=i%2?Math.atan2(P.x-g.position.x,P.z-g.position.z):W3.player.rotation.y+.35; g.rotation.y+=wrapA(yaw-g.rotation.y)*Math.min(1,dt*(f.v>.35?9:4));
      const c=W3.camera.position; let vis=Math.hypot(c.x-g.position.x,c.z-g.position.z)>1.9; if(DC.w>.02&&DC.eye&&DC.subG!==g){ // nobody stands in the shot
        const ex=DC.eye.x, ez=DC.eye.z, lx=DC.look.x-ex, lz=DC.look.z-ez, ll=lx*lx+lz*lz, k=clamp(((g.position.x-ex)*lx+(g.position.z-ez)*lz)/ll,0,1); if(k<.95&&Math.hypot(ex+lx*k-g.position.x,ez+lz*k-g.position.z)<.62) vis=false; } g.visible=vis; });
  }

  /* ---------- the conversation camera ---------- */
  const DC={w:0,on:false,eye:null,look:null,key:null,side:1,q:null,base:null,home:[]};
  const live=()=>typeof Dlg!=='undefined'&&Dlg.steps&&document.body.classList.contains('dialog-open')&&W3.mode==='explore'&&W3.player&&!film();
  function rigIn(o){ let r=null; o.traverse(n=>{ if(!r&&n.userData&&n.userData.cast50) r=n; }); return r; }
  function body(sp){ if(sp==='eilam') return W3.player; if(!sp||sp==='n') return null; const P=W3.player.position; if(FO.m[sp]&&FO.m[sp].on&&FO.m[sp].g.parent&&FO.ids.includes(sp)) return FO.m[sp].g; let best=null, bd=9;
    (W3.interactables||[]).forEach(it=>{ if(!it.group||!it.group.visible) return; const d=Math.hypot(it.x-P.x,it.z-P.z); if(d>8) return; const r=rigIn(it.group); if(!r) return; if(it.hotspotId===sp||r.userData.who===sp){ if(d<bd){ bd=d; best=r; } } }); if(best) return best; if(typeof BOSSES!=='undefined'&&BOSSES[sp]){ const F=W3.scene.getObjectByName('lm37-foes'); if(F) F.children.forEach(g=>{ if(g.isMesh||!g.visible||!g.userData.f37||!(g.userData.battleHeight>0)) return; g.getWorldPosition(t1); const d=Math.hypot(t1.x-P.x,t1.z-P.z); if(d<bd){ bd=d; best=g; } }); if(best) return best; }
    (W3.npcs||[]).forEach(n=>{ if(n&&n.visible&&n.userData&&n.userData.who===sp){ const d=Math.hypot(n.position.x-P.x,n.position.z-P.z); if(d<bd){ bd=d; best=n; } } }); if(!best&&/^lm[45]5_/.test(sp)) best=beside(/B$/.test(sp)?1:0); return best; }
  const big=g=>g&&g.userData.f37&&!g.userData.parts?clamp((g.userData.battleHeight||1.9)/1.75,1,2.6):1;
  function headOf(g,o){ const h=g.userData.parts&&g.userData.parts.head||g.userData.focus50; if(h) h.getWorldPosition(o); else { g.getWorldPosition(o); o.y+=1.6; } o.y+=.16*(g.scale.y||1); return o; }
  const ray={r:null}; function clear(a,b){ if(!ray.r) ray.r=new THREE.Raycaster(); const L=typeof LM_CAM!=='undefined'&&LM_CAM.meshes; if(!L) return 1; t1.copy(b).sub(a); const len=t1.length(); ray.r.set(a,t1.normalize()); ray.r.far=len+.25; const h=ray.r.intersectObjects(L,false).find(x=>{ let q=x.object; while(q){ if(!q.visible||q.userData.cast50) return false; q=q.parent; } return true; }); return h?clamp((h.distance-.25)/len,0,1):1; }
  let A,B,E,K;
  const inWorld=g=>{ let q=g; while(q){ if(q===W3.scene) return true; q=q.parent; } return false; };
  // nobody was named: if the nearest thing you could talk to is a person, it is them
  function beside(k){ const P=W3.player.position; let b=null, bd=2.9; (W3.interactables||[]).forEach(it=>{ if(!it.group||!it.group.visible) return; const d=Math.hypot(it.x-P.x,it.z-P.z); if(d<bd){ bd=d; b=it; } }); return b?(k?null:rigIn(b.group))||(window.LM55S&&LM55S.near?LM55S.near(b.x,b.z,1.9,k):null):null; }
  // their column of light goes out while you talk
  function glowOf(g,on){ if(on){ (DC.dark||[]).forEach(o=>{ o.visible=true; }); DC.dark=[]; return; } glowOf(null,true); (W3.interactables||[]).forEach(it=>{ if(it.group&&g&&rigIn(it.group)===g) [it.beam,it.marker,it.ringBase].forEach(o=>{ if(o&&o.visible){ o.visible=false; DC.dark.push(o); } }); }); }
  // where the camera belongs for this line, from where the two of them stand right now
  function place(sub,oth,wide,s){ headOf(sub,A); if(oth) headOf(oth,B); else { const y=sub.rotation.y; B.set(A.x+Math.sin(y)*1.8,A.y,A.z+Math.cos(y)*1.8); } let dx=A.x-B.x, dz=A.z-B.z, l=Math.hypot(dx,dz); if(l<.05){ dx=0; dz=-1; l=1; } dx/=l; dz/=l;
    const f=sub===DC.mate||!DC.mate?1:-1, ux=dx*f, uz=dz*f, nx=uz*s, nz=-ux*s; // one side of the line between them, kept for the whole talk
    if(wide){ const mx=(A.x+B.x)/2, mz=(A.z+B.z)/2, r=Math.max(3.9,l*1.9), q=.6; K.set(mx,Math.min(A.y,B.y)-.6,mz); E.set(mx+(nx*Math.sin(q)-ux*Math.cos(q))*r,K.y+1.15,mz+(nz*Math.sin(q)-uz*Math.cos(q))*r); t2.set(mx,K.y+.4,mz); }
    else { const z=big(sub), w=oth&&big(oth)>1.2, bk=w?.95:2.15, sd=w?2.05:.95; // facing a giant there is no room between the two: from the side then
      K.set(A.x,A.y-.5*z,A.z); E.set(A.x-(dx*bk-nx*sd)*z,A.y+.02,A.z-(dz*bk-nz*sd)*z); t2.copy(A); } }
  // is there somebody where the lens would be?
  function crowded(sub,oth){ const L=window.LM55S&&LM55S.cand?LM55S.cand():[]; for(const c of L){ if(c.k!=='body'||c.o===sub||c.o===oth&&big(oth)<=1.2||!c.o.visible) continue; c.o.getWorldPosition(t1); if(Math.hypot(t1.x-E.x,t1.z-E.z)<Math.max(c.r,.34)+.35&&E.y<t1.y+c.h+.2) return true; } return false; }
  function shoot(dt){ const D=Dlg, st=D.steps[D.i]; if(!st) return; let sp=st.ch?DC.sp||'n':st.s||'n'; const key=D.i+'|'+(st.s||'ch');
    if(!DC.on||DC.steps!==D.steps){ DC.on=true; DC.steps=D.steps; DC.side=0; DC.mate=null; DC.sub52=null; invite(D.steps); for(let k=0;k<D.steps.length&&!DC.mate;k++){ const q=D.steps[k].s; if(q&&q!=='n'&&q!=='eilam') DC.mate=body(q); } if(!DC.mate) DC.mate=beside(); glowOf(DC.mate,false); }
    if(DC.mate&&!inWorld(DC.mate)){ // the street was rebuilt while they talked: the same person, a new body
      const old=DC.mate, nu=(old.userData.who&&body(old.userData.who))||beside(); if(nu){ nu.rotation.y=old.rotation.y; if(DC.subG===old) DC.subG=nu; if(DC.oth===old) DC.oth=nu; if(DC.home[0]===old) DC.home[0]=nu; DC.mate=nu; glowOf(nu,false); } }
    if(key!==DC.key){ DC.key=key; if(sp!=='n'&&sp!=='eilam'){ const b=body(sp); if(b) DC.mate=b; else sp=''; }
      let sub=null, wide=false; if(sp==='eilam') sub=W3.player; else if(sp==='n'){ wide=!!DC.mate; if(wide) sub=DC.mate; } else if(sp) sub=DC.mate;
      if(sub){ DC.sp=sp; const oth=sub===W3.player?DC.mate:W3.player; let sides=[DC.side]; if(!DC.side){ headOf(W3.player,A); if(DC.mate) headOf(DC.mate,B); else B.set(A.x+Math.sin(sub.rotation.y),A.y,A.z+Math.cos(sub.rotation.y)); const c=W3.camera.position, q=((c.x-A.x)*(B.z-A.z)-(c.z-A.z)*(B.x-A.x))*(DC.mate?1:-1)>=0?1:-1; sides=[q,-q]; }
        let ok=false; const try1=(s,free)=>{ place(sub,oth,wide,s); const k=clear(t2,E); if(k<.62) return false; if(free){ let q=k; K.copy(E); for(;q>.5;q-=.1){ E.lerpVectors(t2,K,q); if(!crowded(sub,oth)) break; } if(q<=.5) return false; DC.k=q; } else DC.k=k; DC.side=s; return true; };
        for(const s of (sides.length>1?sides:[sides[0],-sides[0]])) if(try1(s,true)){ ok=true; break; } if(!ok) for(const s of sides) if(try1(s,false)){ ok=true; break; }
        if(ok){ DC.go=true; DC.t=0; DC.subG=sub; DC.oth=oth; DC.wide=wide; DC.fresh=true; } else DC.go=false; } } // a voice from elsewhere, or the narrator alone: the picture stays as it was
    if(DC.go&&DC.subG){ place(DC.subG,DC.oth,DC.wide,DC.side); E.lerpVectors(t2,E,DC.k); const k=DC.fresh?1:1-Math.exp(-dt*7); DC.fresh=false; DC.eye.lerp(E,k); DC.look.lerp(K,k); DC.sub={x:A.x,z:A.z}; } }
  function face(g,x,z,dt,k){ if(!g||g.userData.lm45sit) return; g.getWorldPosition(t1); let y=Math.atan2(x-t1.x,z-t1.z), q=g.parent, off=0; while(q&&q!==W3.scene){ off+=q.rotation.y; q=q.parent; } g.rotation.y+=wrapA(y-off-g.rotation.y)*Math.min(1,dt*(k||6)); }
  function camera(dt){ const c=W3.camera; if(live()) shoot(dt); else { if(DC.on) glowOf(null,true); DC.on=false; DC.go=false; DC.key=null; DC.steps=null; }
    const on=DC.on&&DC.go; if(DC.on&&DC.mate&&W3.player){ if(!DC.home.length||DC.home[0]!==DC.mate) DC.home=[DC.mate,DC.mate.rotation.y]; const P=W3.player.position; DC.mate.getWorldPosition(t2); const mx=t2.x, mz=t2.z; if(!mine(DC.mate)&&!DC.mate.userData.lm45sit) face(DC.mate,P.x,P.z,dt); face(W3.player,mx,mz,dt); }
    else if(!DC.on&&DC.home.length){ const [g,y]=DC.home; if(!mine(g)&&!g.userData.lm45sit){ g.rotation.y+=wrapA(y-g.rotation.y)*Math.min(1,dt*3); if(Math.abs(wrapA(y-g.rotation.y))<.02) DC.home=[]; } else DC.home=[]; }
    const s=dt/.55; DC.w=clamp(DC.w+(on?s:-s),0,1); DC.base.copy(c.position); if(DC.w<=0) return; DC.t+=dt; const k=DC.w*DC.w*(3-2*DC.w);
    if(on){ if(!DC.c0){ DC.c0=V(); DC.l0=V(); } DC.c0.copy(DC.eye); DC.l0.copy(DC.look); DC.c0.lerp(DC.l0,Math.min(.1,DC.t*.012)); } // a slow push in
    DC.q.copy(c.quaternion); E.copy(DC.c0); c.position.copy(E); c.lookAt(DC.l0); DC.q2.copy(c.quaternion); c.position.lerpVectors(DC.base,E,k); c.quaternion.copy(DC.q).slerp(DC.q2,k); }

  function install(){
    if(window.LM52W) return; if(!(window.LM50M&&window.LM52FILM&&typeof CHAR_SPECS!=='undefined'&&typeof window.updateCamera==='function'&&window.__LM35__)){ setTimeout(install,80); return; }
    t1=V(); t2=V(); A=V(); B=V(); E=V(); K=V(); DC.eye=V(); DC.look=V(); DC.base=V(); DC.q=new THREE.Quaternion(); DC.q2=new THREE.Quaternion();
    const uc=window.updateCamera; let last=0; window.updateCamera=function(dt){ const n=performance.now(), d=clamp((n-last)/1000,.001,.05); last=n; const c=W3.camera, own=DC.w>0&&W3.mode==='explore'; if(own&&c) c.position.copy(DC.base); const r=uc.apply(this,arguments);
      try{ if(c&&W3.mode==='explore'&&!film()) camera(d); else DC.w=0; }catch(e){ DC.w=0; DC.go=false; if(!DC.err){ DC.err=1; console.warn('[LM52 talk]',e); } } try{ party(d); }catch(e){ if(!FO.err){ FO.err=1; console.warn('[LM52 party]',e); } } return r; };
    window.LM52W={FO,DC,body}; }
  const later=()=>setTimeout(install,300); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
