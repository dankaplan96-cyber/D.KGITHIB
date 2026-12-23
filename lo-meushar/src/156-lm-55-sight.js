/* 0.55 — nobody stands inside a wall, and nothing stands between you and Uri.
   Every hotspot that has a body is moved to the nearest place with room for it; enemies, passers-by and the party keep
   that distance when they walk. The camera knows the walls: with one right behind you it climbs and looks down instead
   of sinking into the plaster. And whoever or whatever still comes between the camera and the hero - an enemy, a
   neighbour, a tree, a kiosk - turns to glass until it has passed. */
(function(){
  'use strict';
  const S={}; window.LM55S=S; const cl=(v,a,b)=>v<a?a:v>b?b:v, hyp=Math.hypot, now=()=>performance.now();
  const cols=()=>(typeof W3!=='undefined'&&W3.colliders)||[];

  /* ---------- room to stand ---------- */
  S.hit=(x,z,m,skip)=>{ for(const c of cols()) if(Math.abs(c.x-x)<c.hw+m&&Math.abs(c.z-z)<c.hd+m&&!(skip&&skip(c))) return c; return null; };
  function bounds(){ let b=null; try{ b=typeof exploreBounds16==='function'&&exploreBounds16(); }catch(e){} return b||{x:50,z:50}; }
  S.free=function(x,z,m,skip,near){ const B=bounds(), ok=(a,b)=>Math.abs(a)<=B.x-Math.min(m,.6)&&Math.abs(b)<=B.z-Math.min(m,.6)&&!S.hit(a,b,m,skip)&&!(near&&near.some(p=>hyp(p[0]-a,p[1]-b)<1.35)); if(ok(x,z)) return [x,z];
    for(let r=.25;r<14;r+=.25){ let best=null; for(let i=0;i<24;i++){ const t=i/24*6.2832, a=x+Math.cos(t)*r, b=z+Math.sin(t)*r; if(ok(a,b)){ const s=hyp(a,b-3); if(!best||s<best[2]) best=[a,b,s]; } } if(best) return [best[0],best[1]]; } return [x,z]; };
  const ORIG={}, PATROL=/^patrol_|^ch4_patrol|^pdf_corner|^referral|^holdmusic|^doubt|^daydream|training/;
  // before the hotspots are built: does each one fit where the map puts it?
  function settle(id){ const map=typeof HOT3D!=='undefined'&&HOT3D[id], sc=typeof SCENES!=='undefined'&&SCENES[id]; if(!map||!sc) return; const o=ORIG[id]||(ORIG[id]={}), own=c=>c.f37||c.h55; const all=(sc.hotspots||[]).map(h=>typeof h==='function'?null:h).filter(Boolean);
    all.forEach(h=>{ if(map[h.id]&&!o[h.id]) o[h.id]=map[h.id].slice(); });
    const order=all.filter(h=>o[h.id]&&h.id!=='wall'); const done=[]; order.forEach(h=>{ const p=o[h.id]; if(h.kind==='mural'||h.kind==='use'){ done.push(p); return; }
      const m=h.kind==='fight'?(PATROL.test(h.id)?1.85:1.35):h.kind==='talk'?.62:h.kind==='shop'?1.1:h.kind==='exit'?(h.id==='exit_map'&&!(window.LM55&&LM55.own&&LM55.own(id))?1.55:0):/^(eye|mirror)spot/.test(h.id)?.7:.3; if(!m){ done.push(p); return; }
      const others=order.filter(q=>q!==h).map(q=>o[q.id]); let q=S.free(p[0],p[1],m,own,null); if(q[0]!==p[0]||q[1]!==p[1]) q=S.free(p[0],p[1],m,own,others); map[h.id]=[+q[0].toFixed(2),+q[1].toFixed(2)]; done.push(q); }); }
  S.settle=settle;
  /* a bin, a bench, a crystal: what looks solid is solid. Small things that nobody gave a collider get one here, a little smaller than they look */
  const HARD=/^(bin|bag|bench|crystals|pillar|books|board|bucket|ladder|booth|mail|table|cafe|crates|cart|kiosk|sofa|bed|desk|filing|shelf|stacks|roll|scrap|hydrant|press|ticket|stamp|easel|horn|eraser|hay|planter|candle|mirrorc|cab|car|scooter|tractor|clockp|cypress|dud|disco)$/, POST=/^(lamp|flamp|pole|tree|treeb|treet|stop|arrows|mush)$/, EXTRA={market:[[-6,3,1,.7],[-2,3,1,.7],[2,3,1,.7],[6,3,1,.7]],baryohai:[[0,-18.6,2.3,.7]]}; let hk='';
  function solidify(){ const id=W3.current, L=window.LM55&&LM55.INST||[], k=[W3.scene.uuid,L.length,cols().length?1:0,(W3.interactables||[]).length,(W3.interactables||[])[0]&&W3.interactables[0].group.uuid].join(); if(k===hk) return; hk=k; const C0=cols(); for(let i=C0.length-1;i>=0;i--) if(C0[i].h55) C0.splice(i,1);
    // nothing grows in front of a wall that is waiting for a painting
    const mu=(W3.interactables||[]).find(q=>q.kind==='mural'); if(mu){ const inF=(x,z)=>Math.abs(x-mu.x)<2.9&&z>mu.z+.2&&z<mu.z+4.2, Z=new THREE.Matrix4().makeScale(0,0,0), v=new THREE.Vector3(), gone=[]; W3.scene.updateMatrixWorld(true); W3.scene.traverse(o=>{ if(!o.userData.thing||o.isMesh) return; for(let q=o.parent;q;q=q.parent) if((W3.interactables||[]).some(i=>i.group===q)) return; o.getWorldPosition(v); if(inF(v.x,v.z)) gone.push(o); }); gone.forEach(o=>o.parent&&o.parent.remove(o));
      for(let i=L.length-1;i>=0;i--){ const I=L[i]; if(!inF(I.c.x,I.c.z)||I.m.elements[13]>2.4) continue; (I.lo?I.hi.concat(I.lo):I.hi).forEach(im=>{ im.setMatrixAt(I.i,Z); im.instanceMatrix.needsUpdate=true; }); L.splice(i,1); for(let j=C0.length-1;j>=0;j--) if(C0[j].hw<1&&C0[j].hd<1&&hyp(C0[j].x-I.m.elements[12],C0[j].z-I.m.elements[14])<.3) C0.splice(j,1); } }
    const box=new THREE.Box3(), pt=(W3.interactables||[]), put=(n,geo,m,it)=>{ const post=POST.test(n); if(!post&&!HARD.test(n)) return; if(!geo.boundingBox) geo.computeBoundingBox(); box.copy(geo.boundingBox).applyMatrix4(m); if(box.min.y>1.2||box.max.y<.4) return; const x=post?m.elements[12]:(box.min.x+box.max.x)/2, z=post?m.elements[14]:(box.min.z+box.max.z)/2, hw=post?.22:cl((box.max.x-box.min.x)/2*.82-.12,.18,1.8), hd=post?.22:cl((box.max.z-box.min.z)/2*.82-.12,.18,1.8);
      // a crystal that grew where a gang is waiting gives up its place
      if(!it&&pt.some(q=>q.kind==='fight'&&!q.boss&&Math.abs(q.x-x)<hw+1.05&&Math.abs(q.z-z)<hd+1.05)){ (S.cleared=S.cleared||[]).push([id,n,+x.toFixed(1),+z.toFixed(1)]); return true; }
      if(S.hit(x,z,.05)) return; if(!it&&pt.some(q=>q.kind==='talk'&&Math.abs(q.x-x)<hw+.5&&Math.abs(q.z-z)<hd+.5)) return; C0.push({x,z,hw,hd,h55:true,w55:true}); };
    (EXTRA[id]||[]).forEach(([x,z,hw,hd])=>C0.push({x,z,hw,hd,h55:true,w55:true})); const Z0=new THREE.Matrix4().makeScale(0,0,0); L.slice().forEach(I=>{ let r=I.root; while(r&&r!==W3.scene) r=r.parent; if(!r||!put(I.n,I.geo,I.m,false)) return; (I.lo?I.hi.concat(I.lo):I.hi).forEach(im=>{ im.setMatrixAt(I.i,Z0); im.instanceMatrix.needsUpdate=true; }); L.splice(L.indexOf(I),1); }); const away=[];
    W3.scene.updateMatrixWorld(true); const its=new Set(pt.map(q=>q.group)); W3.scene.traverse(o=>{ if(!o.userData.thing||o.isMesh||!o.visible) return; let own=false; for(let q=o.parent;q;q=q.parent) if(its.has(q)) own=true; const me=o.children.find(q=>q.isMesh); if(me&&put(o.userData.thing,me.geometry,me.matrixWorld,own)) away.push(o); }); away.forEach(o=>o.parent&&o.parent.remove(o));
    const H=W3.player&&W3.player.position; if(H&&typeof blocked==='function'&&blocked(H.x,H.z)){ const q=S.free(H.x,H.z,.55); H.x=q[0]; H.z=q[1]; } }
  S.solidify=solidify;
  // somebody on a fixed line past a parked car or a lamp: how far to the side
  S.side=function(x,z,vertical){ const L=1.7, bad=k=>{ const a=vertical?x+k:x, b=vertical?z:z+k; return [-L,-L/2,0,L/2,L].some(d=>S.hit(a+(vertical?0:d),b+(vertical?d:0),.5)); }; if(!bad(0)) return 0; const v=vertical?x:z, s0=v>0?-1:1; for(let k=.25;k<4.2;k+=.25){ if(!bad(s0*k)) return s0*k; if(!bad(-s0*k)) return -s0*k; } return 0; };
  // and anyone who ended up inside something anyway walks out of it
  let ot=0; function pushOut(dt){ if((ot-=dt)>0) return; ot=.4; (W3.npcs||[]).forEach(g=>{ if(!g||!g.parent||g.parent!==W3.scene||!g.visible||g.userData.lm45sit||g.userData.vehicle||g.position.y<-.05||g.position.y>.6) return; const c=S.hit(g.position.x,g.position.z,.1,k=>k.hw<1.1&&k.hd<1.1&&hyp(k.x-g.position.x,k.z-g.position.z)<.8); if(!c) return; const q=S.free(g.position.x,g.position.z,.45); g.position.x=q[0]; g.position.z=q[1]; }); }

  /* ---------- the walls the camera knows ---------- */
  const tall=c=>c.tall||(!c.w55&&!c.l45&&!c.w36&&c.hw>2.3&&c.hd>2.3)||(!c.w55&&!c.l45&&c.f37&&!c.f37boss);
  // how far along a->b until the first tall block (1: all the way)
  S.slab=function(ax,az,bx,bz,m){ let best=1; const dx=bx-ax, dz=bz-az; for(const c of cols()){ if(!tall(c)) continue; if(hyp(c.x-ax,c.z-az)>c.hw+c.hd+14) continue; let t0=0, t1=1, ok=true; for(const [p,d,lo,hi] of [[ax,dx,c.x-c.hw-m,c.x+c.hw+m],[az,dz,c.z-c.hd-m,c.z+c.hd+m]]){ if(Math.abs(d)<1e-6){ if(p<lo||p>hi){ ok=false; break; } continue; } let a=(lo-p)/d, b=(hi-p)/d; if(a>b) [a,b]=[b,a]; t0=Math.max(t0,a); t1=Math.min(t1,b); if(t0>t1){ ok=false; break; } } if(ok&&t0<best) best=t0; }
    const P=window.LM55&&LM55.PLACE&&LM55.PLACE[W3.current], B=P&&P.indoor&&P.B; if(B){ for(const [p,d,w] of [[ax,dx,(P.wx||B.x)+.35],[az,dz,(P.wz||B.z)+.35]]){ if(p+d>w) best=Math.min(best,Math.max(0,(w-p)/d)); if(p+d<-w) best=Math.min(best,Math.max(0,(-w-p)/d)); } } if(P&&P.round&&hyp(bx,bz)>P.round){ let k=1; while(k>.05&&hyp(ax+dx*k,az+dz*k)>P.round) k-=.05; best=Math.min(best,k); } return best; };
  const person=o=>{ for(let q=o;q&&q!==W3.scene;q=q.parent) if(q.isSkinnedMesh||(q.userData&&(q.userData.parts||q.userData.cast50||q.userData.f37||q.userData.who||q.userData.thing))||/lm37-foes|LM52 party/.test(q.name||'')) return true; return false; };
  let raws=null, stamp='', SOFT=[]; // SOFT: a stall, a statue - things that can turn to glass; the rest really is a wall
  function walls(){ const k=W3.scene.uuid+W3.scene.children.length; if(k===stamp&&LM_CAM.meshes) return; stamp=k; LM_CAM.stamp=W3.scene.children.length; LM_CAM.meshes=[]; SOFT=[]; W3.scene.updateMatrixWorld(true); W3.scene.traverse(o=>{ if(!o.isMesh||!o.visible||o.isSkinnedMesh) return; const m=o.material; if(!m||m.transparent||m.opacity<1||m.side===THREE.BackSide||W3.player.getObjectById(o.id)||person(o)||!o.geometry||!o.geometry.attributes.position) return; if(!o.isInstancedMesh&&o.geometry.type!=='PlaneGeometry'){ const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); const s=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis(); if(s<3.3){ if(s>.25) SOFT.push({k:'mesh',o,g,s}); return; } } LM_CAM.meshes.push(o); }); }
  const a=new THREE.Vector3(), b=new THREE.Vector3(), d=new THREE.Vector3(); let R=null; S.lift=0;
  function clearance(px,pz,yaw,raw,rawY){ if(typeof THREE==='undefined'||!W3||!W3.scene||!W3.player) return {reach:raw,camY:rawY,lift:0}; try{ walls(); if(!R) R=new THREE.Raycaster(); const sx=Math.sin(yaw), cz=Math.cos(yaw), r=Math.max(.7,raw*S.slab(px,pz,px+sx*raw,pz+cz*raw,.4)-(0)); const L=cl((raw*.7-r)/(raw*.36),0,1), top=5.1, y=rawY+(top-rawY)*L;
      a.set(px,1.45,pz); b.set(px+sx*r,y,pz+cz*r); d.copy(b).sub(a); const full=d.length(); d.divideScalar(full); R.camera=W3.camera; R.set(a,d); R.far=full; const h=R.intersectObjects(LM_CAM.meshes,false)[0]; if(!h) return {reach:r,camY:y,lift:L}; const f=cl((h.distance-.45)/full,.12,1), ry=1.45+(y-1.45)*f; return {reach:r*f,camY:ry,lift:Math.max(L,cl((raw*.6-r*f)/(raw*.4),0,1))*cl((ry-2)/1.5,0,1)}; }catch(e){ return {reach:raw,camY:rawY,lift:0}; } }
  // easing from one good place to another must not pass through a corner
  S.hold=function(p,px,pz){ const f=S.slab(px,pz,p.x,p.z,.18); if(f<1){ p.x=px+(p.x-px)*f; p.z=pz+(p.z-pz)*f; } };
  // standing still with your back to a wall: the camera drifts round to the open side
  S.swing=function(px,pz,yaw){ const at=q=>S.slab(px,pz,px+Math.sin(q)*6.8,pz+Math.cos(q)*6.8,.4), h=at(yaw); let best=0, bv=h+.22; for(const q of [.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.75,-1.75,2.1,-2.1]){ const v=at(yaw+q)-Math.abs(q)*.05; if(v>bv){ bv=v; best=q; } } return best?Math.sign(best)*(h<.3?1.7:.85):0; };

  /* ---------- glass ---------- */
  const POOL=new WeakMap(), GH=new Map(); let cand=[], ct=0, tt=0; const LOW=.15;
  function take(m){ const p=POOL.get(m); if(p&&p.length) return p.pop(); const u=m.userData; m.userData={}; let c; try{ c=m.clone(); } finally{ m.userData=u; } c.onBeforeCompile=m.onBeforeCompile; c.customProgramCacheKey=m.customProgramCacheKey; c.userData={shared:true}; c.transparent=true; c.depthWrite=true; return c; }
  const give=(m,c)=>{ let p=POOL.get(m); if(!p) POOL.set(m,p=[]); p.push(c); };
  // glass is drawn last: it still writes depth (so an arm does not shine through a chest), and whatever is drawn after it - a face is a transparent
  // decal on the head - would vanish behind it. Its own face goes on top of it and fades with it.
  const FRONT=40, isFace=m=>m.transparent&&m.map&&m.depthWrite===false&&m.polygonOffset;
  function dress(rec,root){ root.traverse(o=>{ if(!o.isMesh||!o.material||Array.isArray(o.material)||o.material.isShaderMaterial) return; const m=o.material; if(m.transparent){ if(isFace(m)) (rec.f=rec.f||[]).push([o,o.renderOrder,m,m.opacity]); else return; o.renderOrder=FRONT+1; return; } const c=take(m); o.material=c; rec.l.push([o,m,c,o.renderOrder]); o.renderOrder=FRONT; }); }
  function glass(key,make){ let r=GH.get(key); if(!r){ r={l:[],a:1,on:true,key}; make(r); GH.set(key,r); } r.on=true; return r; }
  function undo(r){ r.l.forEach(([o,m,c,n])=>{ if(o.material===c) o.material=m; o.renderOrder=n; give(m,c); }); (r.f||[]).forEach(([o,n,m,q])=>{ o.renderOrder=n; m.opacity=q; }); if(r.back) r.back(); GH.delete(r.key); }
  // one tree out of an instanced forest steps out of the row
  function lone(r,I){ const Z=new THREE.Matrix4().makeScale(0,0,0), all=I.lo?I.hi.concat(I.lo):I.hi, g=new THREE.Group(); all.forEach(im=>{ im.setMatrixAt(I.i,Z); im.instanceMatrix.needsUpdate=true; }); I.hi.forEach(im=>{ const me=new THREE.Mesh(im.geometry,im.material); me.frustumCulled=false; me.matrixAutoUpdate=false; me.matrix.copy(I.m); me.raycast=()=>{}; me.userData.thing=I.n; g.add(me); }); I.root.add(g); g.updateMatrixWorld(true); dress(r,g); if(I.tint) r.l.forEach(q=>{ if(q[2].color){ q.t=q[2].color.clone(); q[2].color.multiply(I.tint); } });
    r.back=()=>{ r.l.forEach(q=>{ if(q.t) q[2].color.copy(q.t); }); all.forEach(im=>{ im.setMatrixAt(I.i,I.m); im.instanceMatrix.needsUpdate=true; }); if(g.parent) g.parent.remove(g); }; }
  const bx=new THREE.Box3(), b2=new THREE.Box3();
  function dims(o){ const u=o.userData; if(u.occ55) return u.occ55; bx.makeEmpty(); o.updateMatrixWorld(true); o.traverse(q=>{ if(!q.isMesh||!q.geometry||!q.material||q.material.transparent||q.isInstancedMesh) return; const g=q.geometry; if(!g.boundingBox) g.computeBoundingBox(); b2.copy(g.boundingBox).applyMatrix4(q.matrixWorld); bx.union(b2); }); if(bx.isEmpty()) return u.occ55={r:.4,h:1.8}; o.getWorldPosition(a); return u.occ55={r:cl(Math.max(bx.max.x-bx.min.x,bx.max.z-bx.min.z)*.38,.34,2),h:cl(bx.max.y-a.y+.35,1,5)}; }
  const inScene=o=>{ let q=o; while(q.parent) q=q.parent; return q===W3.scene; };
  function gather(px,pz){ cand=[]; const far=16, seen=new Set([W3.player]), body=o=>{ if(!o||seen.has(o)) return; seen.add(o); o.getWorldPosition(a); if(hyp(a.x-px,a.z-pz)<far) cand.push({k:'body',o,...dims(o)}); }, thing=o=>{ if(seen.has(o)) return; seen.add(o); o.getWorldPosition(a); if(hyp(a.x-px,a.z-pz)<far) cand.push({k:'thing',o}); };
    if(W3.mode==='combat'){ if(typeof CB3!=='undefined') [...(CB3.foeMeshes||[]),...Object.values(CB3.allyMeshes||{})].forEach(m=>{ if(m&&m.visible) body(m); }); return; }
    (W3.interactables||[]).forEach(it=>{ if(it.marker&&it.marker.visible&&hyp(it.x-px,it.z-pz)<far) cand.push({k:'mark',o:it.marker}); });
    const dig=o=>{ if(!o.visible||o.isLight||o.isSprite||o===W3.player) return; const u=o.userData; if(o.name==='lm37-foes'){ o.children.forEach(k=>{ if(!k.isMesh) body(k); }); return; } if(u.cast50||u.parts||u.f37){ body(o); return; } if(u.thing&&!o.isMesh){ thing(o); return; } for(let i=0;i<o.children.length;i++) dig(o.children[i]); }; W3.scene.children.forEach(dig);
    SOFT.forEach(c=>{ if(!c.o.visible) return; c.o.getWorldPosition(a); if(hyp(a.x-px,a.z-pz)<far&&!seen.has(c.o)) cand.push(c); });
    if(window.LM55&&LM55.INST) for(let i=LM55.INST.length-1;i>=0;i--){ const I=LM55.INST[i]; if(I.i===0&&I.seen&&!inScene(I.root)){ let n=i; while(n<LM55.INST.length&&LM55.INST[n].set===I.set) n++; LM55.INST.splice(i,n-i); continue; } I.seen=true; if(hyp(I.c.x-px,I.c.z-pz)<far+I.r&&I.root.visible) cand.push({k:'inst',I}); } }
  const C=new THREE.Vector3(), P=new THREE.Vector3(), D=new THREE.Vector3(), M=new THREE.Matrix4(), ry=new THREE.Ray(), A1=new THREE.Vector3(), B1=new THREE.Vector3(), C1=new THREE.Vector3(), hitv=new THREE.Vector3();
  function tri(geo,mat,from,to){ M.copy(mat); if(Math.abs(M.determinant())<1e-9) return false; M.invert(); A1.copy(from).applyMatrix4(M); B1.copy(to).applyMatrix4(M); const len=D.copy(B1).sub(A1).length(); ry.origin.copy(A1); ry.direction.copy(D).divideScalar(len); if(geo.boundingBox&&!ry.intersectBox(geo.boundingBox,hitv)) return false; const o=A1.clone(), p=geo.attributes.position, ix=geo.index; const n=ix?ix.count:p.count; for(let i=0;i<n;i+=3){ const u=ix?ix.getX(i):i, v=ix?ix.getX(i+1):i+1, w=ix?ix.getX(i+2):i+2; A1.set(p.getX(u),p.getY(u),p.getZ(u)); B1.set(p.getX(v),p.getY(v),p.getZ(v)); C1.set(p.getX(w),p.getY(w),p.getZ(w)); if(ry.intersectTriangle(A1,B1,C1,false,hitv)&&hitv.distanceTo(o)<len*.94) return true; } return false; }
  const HS=[1.0,1.5,.45];
  // does this body cover the one at (px,py,pz), seen from the camera?
  function cover(o,r,h,px,py,pz,gap){ o.getWorldPosition(a); const dx=px-C.x, dz=pz-C.z, l2=dx*dx+dz*dz, l=Math.sqrt(l2); if(hyp(a.x-C.x,a.z-C.z)<r+.75&&C.y<a.y+h+.5) return 15; if(l<.01) return 0; const t=((a.x-C.x)*dx+(a.z-C.z)*dz)/l2; if(t<=0||t*l>l-gap) return 0; const q=hyp(C.x+dx*t-a.x,C.z+dz*t-a.z); if(q>r+.12) return 0; let m=0; HS.forEach((e,i)=>{ const y=C.y+(py+e-C.y)*t; if(y<a.y+h&&y>a.y-.2) m|=1<<i; }); return m; }
  const covers=(...q)=>{ const m=cover(...q); return !!(m&8)||(m&1)+(m>>1&1)+(m>>2&1)>=2; };
  // what is in front of head, chest and knees? if two of the three are covered - by one thing or by several - all of them turn to glass
  function look(px,py,pz,skip){ let all=0; const hits=[], add=(m,f)=>{ if(m){ all|=m&7; hits.push([m,f]); } }; cand.forEach(c=>{ if(c.k==='body'){ if(skip&&skip.includes(c.o)||!c.o.visible) return; add(cover(c.o,c.r,c.h,px,py,pz,.42),()=>glass(c.o,r=>dress(r,c.o))); return; }
      if(c.k==='mark'){ c.o.getWorldPosition(a); const l=C.distanceTo(P.set(px,py+1.1,pz)), t=((a.x-C.x)*(P.x-C.x)+(a.y-C.y)*(P.y-C.y)+(a.z-C.z)*(P.z-C.z))/(l*l); if(a.distanceTo(C)<2.2||(t>0&&t<.95&&hyp(C.x+(P.x-C.x)*t-a.x,C.y+(P.y-C.y)*t-a.y,C.z+(P.z-C.z)*t-a.z)<.62)) glass(c.o,r=>dress(r,c.o)); return; }
      if(c.k==='mesh'){ if(c.o.visible&&inScene(c.o)) add(sight(c.o.geometry,c.o.matrixWorld,px,py,pz),()=>glass(c.o,r=>dress(r,c.o))); return; }
      if(c.k==='thing'){ const me=c.o.children.find(q=>q.isMesh); if(me&&inScene(c.o)) add(sight(me.geometry,me.matrixWorld,px,py,pz),()=>glass(c.o,r=>dress(r,c.o))); return; }
      const I=c.I; add(sight(I.geo,I.m,px,py,pz,I),()=>glass(I,r=>lone(r,I))); });
    const n=(all&1)+(all>>1&1)+(all>>2&1); hits.forEach(([m,f])=>{ if(n>=2||m&8) f(); }); }
  function sight(geo,mat,px,py,pz,I){ if(I){ if(hyp(C.x-I.c.x,C.y-I.c.y,C.z-I.c.z)<I.r*.9+.15) return 8; // the lens is inside the crown of a tree, or against a lamp
      const dx=px-C.x, dz=pz-C.z, t=cl(((I.c.x-C.x)*dx+(I.c.z-C.z)*dz)/(dx*dx+dz*dz+1e-6),0,1); if(hyp(C.x+dx*t-I.c.x,C.z+dz*t-I.c.z)>I.r) return 0; } let m=0; HS.forEach((e,i)=>{ P.set(px,py+e,pz); if(tri(geo,mat,C,P)) m|=1<<i; }); return m; }
  S.glass=GH; S.covers=covers; S.cand=()=>cand;
  const film=()=>document.body.classList.contains('lm35-op');
  function frame(dt){ if(typeof W3==='undefined'||!W3.scene||!W3.camera) return; const ex=W3.mode==='explore', co=W3.mode==='combat'; if((!ex&&!co)||(ex&&!W3.player)||film()){ if(GH.size) [...GH.values()].forEach(undo); return; }
    if(ex) pushOut(dt); W3.camera.getWorldPosition(C); const H=ex?W3.player.position:null; const tn=now(); if(tn>ct||S.sc!==W3.scene){ ct=tn+450; S.sc=W3.scene; if(ex) solidify(); gather(ex?H.x:0,ex?H.z:0); }
    if((tt-=dt)<=0){ tt=.09; GH.forEach(r=>r.on=false); if(ex){ const DC=window.LM52W&&LM52W.DC; if(DC&&DC.w>.4&&DC.subG){ DC.subG.getWorldPosition(b); look(b.x,b.y,b.z,[DC.subG,DC.oth,DC.wide?W3.player:null]); } else look(H.x,H.y,H.z,null); }
      else { const act=typeof CB!=='undefined'&&CB.activeAlly, am=(typeof CB3!=='undefined'&&CB3.allyMeshes)||{}, me=am[act&&act.id||act], T=window.LM56&&LM56.was&&LM56.foe(), tg=T&&T._mesh; const all=cand.filter(c=>c.k==='body'&&c.o.visible); all.forEach(c=>{ all.forEach(q=>{ if(q===c||c.o===tg||c.o===me&&q.r<1.3) return; q.o.getWorldPosition(b); const bx0=b.x, by=b.y, bz=b.z; if(covers(c.o,c.r*.72,c.h,bx0,by,bz,.5)&&(q.o===me||q.o===tg||c.r>q.r*1.35)) glass(c.o,r=>dress(r,c.o)); }); }); } }
    if(ex){ // a bubble over somebody nearer the lens must not sit on the hero's face
      const cam=W3.camera, q=cam.position.distanceTo(H); b.set(H.x,H.y+1.25,H.z).project(cam); const hx=b.x, hy=b.y, s=1/(q*Math.tan(cam.fov*Math.PI/360)); (W3.interactables||[]).forEach(it=>{ const sp=it.lm45bubble; if(!sp||!sp.visible) return; sp.getWorldPosition(a); const d=a.distanceTo(cam.position); let f=1; if(d<q-.35&&d<14){ a.project(cam); const k=1/(d*Math.tan(cam.fov*Math.PI/360)); if(Math.abs(a.y-hy)<1.1*s+.3*k&&Math.abs(a.x-hx)*cam.aspect<.45*s+.36*k) f=.12; } it.bub55=(it.bub55==null?1:it.bub55)+(f-(it.bub55==null?1:it.bub55))*(1-Math.exp(-dt*10)); sp.material.opacity=it.bub55; }); }
    GH.forEach(r=>{ const low=co?.38:LOW; r.a+=((r.on?low:1)-r.a)*(1-Math.exp(-dt*(r.on?11:7))); if(!r.on&&r.a>.96){ undo(r); return; } r.l.forEach(q=>{ q[2].opacity=r.a; }); (r.f||[]).forEach(([o,n,m,q])=>{ m.opacity=q*r.a; }); }); }
  S.frame=frame;
  // who is standing at this spot? (street folk are bodies of their own; the point you press is only a bubble beside them)
  S.near=function(x,z,r,k){ const l=[]; W3.scene.traverse(o=>{ if(!o.userData||!o.userData.cast50||!o.visible||o===W3.player||W3.player.getObjectById(o.id)) return; for(let q=o.parent;q;q=q.parent) if(q.name==='lm37-foes'||q.name==='LM52 party') return; o.getWorldPosition(a); const d=hyp(a.x-x,a.z-z); if(d<r) l.push([d,o]); }); l.sort((p,q)=>p[0]-q[0]); const e=l[k||0]||l[0]; return e?e[1]:null; };

  function install(){ if(S.on) return; if(!(window.LM52W&&window.__LM55P__&&window.__LM50F__&&typeof window.lmCameraClearance==='function')){ setTimeout(install,80); return; } S.on=true;
    raws=window.lmCameraClearance; window.lmCameraClearance=clearance;
    const rb=window.buildScene3DInteractables; window.buildScene3DInteractables=function(id){ try{ settle(id||W3.current); }catch(e){ console.warn('[LM55 settle]',e); } const r=rb.apply(this,arguments); ct=0; return r; };
    let last=now(); const rw=window.renderWithPost; window.renderWithPost=function(){ const n=now(); try{ frame(Math.min(.05,(n-last)/1000)); }catch(e){ if(!S.err){ S.err=1; console.warn('[LM55 sight]',e); } } last=n; return rw.apply(this,arguments); };
    try{ if(W3.mode==='explore'&&W3.current&&typeof rebuildSceneInteractables==='function') rebuildSceneInteractables(); }catch(e){} }
  const later=()=>setTimeout(install,500); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
