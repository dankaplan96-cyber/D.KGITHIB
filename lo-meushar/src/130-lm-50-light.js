/* 0.50 — night light. One moon that casts shadows, one sky/ground fill, one coloured rim from
   behind. The point lights that every lamp, crystal and hotspot carried (12 and more per
   district, each paid for by every pixel) are switched off; lamps now throw a painted pool on
   the pavement and a halo around the bulb, in two draw calls for the whole district. */
(function(){
  'use strict';
  const MOOD={ // key colour/intensity, fill sky/ground/intensity, rim
    alley:{key:[0xaebcff,1.25],fill:[0x6a74c8,0x4a2c28,.95],rim:[0xff5fae,.9],pool:0xffb060},
    market:{key:[0xffd9a0,1.5],fill:[0x9a78b8,0x6a3f20,.95],rim:[0xffb347,.9],pool:0xffc060},
    clock:{key:[0xc4d6ff,1.5],fill:[0x6f8fd0,0x2c3040,1],rim:[0x7fb0ff,1],pool:0xffd9a0},
    roof:{key:[0xe6ffd8,1.4],fill:[0x5fb0a0,0x2c4a2c,.95],rim:[0xb6ff8a,.7],pool:0xffd070},
    factory:{key:[0xd6dcec,1.3],fill:[0x7a84a0,0x3a2c26,.9],rim:[0xff8a4a,.9],pool:0xff9a50},
    station:{key:[0xd8ccff,1.35],fill:[0x7a70c0,0x342c40,.95],rim:[0xb08cff,1],pool:0xffd0a0},
    under:{key:[0x9fe8e0,.95],fill:[0x2f7a80,0x14221f,1],rim:[0x5ff0e0,1],pool:0x7ff0e0},
    reservoir:{key:[0xffc8f0,1.25],fill:[0x8a5ad0,0x3a1c48,1],rim:[0xff7ad0,1],pool:0xffb0e8} };
  const DEF={key:[0xdfe4f2,1.35],fill:[0x7a88b0,0x3a3028,.95],rim:[0xffb080,.7],pool:0xffc080};
  let rig=null, T=0;
  function radial(stops){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), r=g.createRadialGradient(64,64,0,64,64,64); stops.forEach(([o,a])=>r.addColorStop(o,'rgba(255,255,255,'+a+')')); g.fillStyle=r; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); }
  const poolTex=radial([[0,.95],[.25,.6],[.6,.18],[1,0]]), haloTex=radial([[0,1],[.12,.55],[.4,.14],[1,0]]);

  function lampSpots(){ // every bulb in the district, whichever version of the game put it there
    const out=[], v=new THREE.Vector3(), m=new THREE.Matrix4(); W3.scene.updateMatrixWorld(true);
    W3.scene.traverse(o=>{ if(o.userData.lamps) o.userData.lamps.forEach(p=>out.push(p));
      if(o.isPointLight&&!o.userData.lm50){ o.visible=false; if(o.parent&&o.parent.isGroup&&o.parent!==W3.scene){ o.getWorldPosition(v); if(v.y>1.5&&v.y<6) out.push([v.x,v.y,v.z,o.color.clone()]); } }
      if(o.isInstancedMesh&&o.geometry.type==='SphereGeometry'&&o.parent&&/0\.34/.test(o.parent.name||'')) for(let i=0;i<o.count;i++){ o.getMatrixAt(i,m); v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if(v.y>3) out.push([v.x,v.y,v.z,null]); } });
    return out; }

  function apply(id){
    if(typeof W3==='undefined'||!W3.scene) return; const M=MOOD[id]||DEF, S=W3.scene;
    const spots=lampSpots(); let key=null;
    S.traverse(o=>{ if(!o.isLight||o.userData.lm50||o.isPointLight) return; if(o.isDirectionalLight&&o.castShadow&&!key){ key=o; return; } o.visible=false; });
    if(!key){ key=new THREE.DirectionalLight(0xffffff,1); S.add(key); }
    key.userData.lm50=true; key.color.set(M.key[0]); key.intensity=M.key[1]*1.25;
    const g=new THREE.Group(); g.name='Night light (0.50)'; S.add(g); rig=g;
    const hemi=new THREE.HemisphereLight(M.fill[0],M.fill[1],M.fill[2]*1.12), rim=new THREE.DirectionalLight(M.rim[0],M.rim[1]); rim.position.set(-8,7,-13); [hemi,rim].forEach(l=>l.userData.lm50=true); g.add(hemi,rim);
    const warm=new THREE.Color(M.pool), n=spots.length;
    if(n){ const pg=new THREE.PlaneGeometry(1,1); pg.rotateX(-Math.PI/2);
      const mk=(tex,op)=>new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
      const pools=new THREE.InstancedMesh(pg,mk(poolTex,window.LM55&&LM55.own&&LM55.own(id)?(LM55.own(id).indoor?.3:.42):.75),n), O=new THREE.Object3D(), c=new THREE.Color(), pts=new Float32Array(n*3), pc=new Float32Array(n*3);
      spots.forEach(([x,y,z,col],i)=>{ c.copy(warm); if(col) c.lerp(col,.45); O.position.set(x,.07+i%7*.002,z); O.scale.setScalar(8.5); O.updateMatrix(); pools.setMatrixAt(i,O.matrix); pools.setColorAt(i,c); pts.set([x,y,z],i*3); pc.set([c.r,c.g,c.b],i*3); });
      pools.frustumCulled=false; pools.renderOrder=1; g.add(pools);
      const hg=new THREE.BufferGeometry(); hg.setAttribute('position',new THREE.BufferAttribute(pts,3)); hg.setAttribute('color',new THREE.BufferAttribute(pc,3));
      const halos=new THREE.Points(hg,new THREE.PointsMaterial({map:haloTex,size:4.2,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})); halos.frustumCulled=false; g.add(halos); }
    // stars and a moon
    const own=window.LM55&&LM55.own&&LM55.own(id); if(id!=='under'&&!(own&&(own.indoor||own.day))){ const N=240, a=new Float32Array(N*3); for(let i=0;i<N;i++){ const th=i*2.39996, h=.18+((i*0.618)%1)*.8, r=Math.sqrt(1-h*h); a.set([Math.cos(th)*r*105,h*105,Math.sin(th)*r*105],i*3); }
      const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(a,3)); const st=new THREE.Points(sg,new THREE.PointsMaterial({map:haloTex,color:0xdfe6ff,size:1.5,transparent:true,opacity:.75,depthWrite:false,fog:false})); st.frustumCulled=false; g.add(st);
      const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:radial([[0,1],[.2,1],[.23,.35],[.5,.1],[1,0]]),color:0xfff2d8,transparent:true,depthWrite:false,fog:false})); moon.position.set(-38,46,-84); moon.scale.setScalar(34); g.add(moon); }
    if(W3.renderer){ W3.renderer.toneMappingExposure=1.02; if(W3.renderer.shadowMap) W3.renderer.shadowMap.needsUpdate=true; }
  }
  function install(){
    if(window.__LM50L__) return; window.__LM50L__=true;
    const raw=window.loadEnv3D; window.loadEnv3D=function(id){ const r=raw.apply(this,arguments); try{ apply(id||W3.current); }catch(e){ console.warn('[LM50 light]',e); } return r; };
    // hotspots are rebuilt mid-play and bring their own point lights with them
    const rb=window.buildScene3DInteractables; if(rb) window.buildScene3DInteractables=function(){ const r=rb.apply(this,arguments); try{ (W3.interactables||[]).forEach(i=>{ if(i.light) i.light.visible=false; }); }catch(e){} return r; };
    try{ if(W3.scene&&W3.current&&W3.mode==='explore') apply(W3.current); }catch(e){ console.warn('[LM50 light]',e); }
    window.LM50L={apply,MOOD};
  }
  const later=()=>setTimeout(()=>setTimeout(()=>setTimeout(install,120),0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
