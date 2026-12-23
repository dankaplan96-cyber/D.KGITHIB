
/* ==== env3d.js ==== */
/* ============ OROLOGIA 3D — סביבות מחוזות ============ */
"use strict";

/* עזרי בנייה לסביבה */
function building(x,z,w,h,d,color,rot){
  const b=sbox(w,h,d,color); b.position.set(x,h/2,z); if(rot)b.rotation.y=rot;
  // רשום כמכשול להתנגשות
  if(W3.colliders){ W3.colliders.push({x, z, hw:w/2, hd:d/2}); }
  // גג משופע קל
  const roof=sbox(w+.4,.5,d+.4,0x000000); roof.material=mat(0x1a1410,{roughness:.9}); roof.position.y=h/2+.25; b.add(roof);
  // חלונות זוהרים
  const winMat=emat(PAL.gold,.9);
  for(let wy=1.5; wy<h-1; wy+=2.4){ for(let wx=-w/2+1; wx<w/2-.5; wx+=1.9){
    if(Math.random()>.35){ const win=new THREE.Mesh(new THREE.PlaneGeometry(.6,.85), winMat.clone());
      win.material.emissiveIntensity=.4+Math.random()*.7;
      win.position.set(wx, wy-h/2, d/2+.02); b.add(win);
      // מסגרת
      const fr=sbox(.7,.95,.05,PAL.brassD); fr.position.set(wx,wy-h/2,d/2+.005); b.add(fr);
    } } }
  return b;
}
function gear3D(x,y,z,r,color,spd){
  const g=new THREE.Group();
  const disc=cyl(r,r,.28,color||PAL.brassD,20); disc.rotation.x=Math.PI/2; g.add(disc);
  const hub=cyl(r*.35,r*.35,.34,PAL.brass,14); hub.rotation.x=Math.PI/2; g.add(hub);
  for(let i=0;i<10;i++){ const tooth=sbox(.24,.24,r*.5,color||PAL.brassD); const a=i/10*Math.PI*2; tooth.position.set(Math.cos(a)*r,Math.sin(a)*r,0); tooth.rotation.z=a; g.add(tooth); }
  g.position.set(x,y,z); g.userData.spin=true; g.userData.spinSpd=spd||(.3+Math.random()*.3); return g;
}
function tree3D(x,z,color){
  if(window.LM55&&LM55.ready()){ const k=Math.abs(Math.round(x*7+z*13))%3; return LM55.one(k===1?'treet':'tree',{x,z,ry:x*3+z,s:.8+.1*k,pal:LM55.foliage()}); }
  const g=new THREE.Group();
  const trunk=cyl(.18,.3,1.7,0x6a4526,10); trunk.position.y=.85; g.add(trunk);
  for(let i=0;i<3;i++){ const leaf=sph(1.1-i*.28,color||PAL.grass,10); leaf.scale.y=.85; leaf.position.y=1.7+i*.55; g.add(leaf); }
  g.position.set(x,0,z); g.rotation.y=Math.random()*6; return g;
}
function lamp3D(x,z,color){
  if(window.LM55&&LM55.ready()){ const g=LM55.one('lamp',{x,z,ry:x>0?Math.PI:0}), l=new THREE.PointLight(color||PAL.gold,.7,14); l.position.set(.86,3.2,0); g.add(l); return g; }
  const g=new THREE.Group();
  const pole=cyl(.07,.12,3,PAL.iron,10); pole.position.y=1.5; g.add(pole);
  const arm=cyl(.05,.05,.5,PAL.iron,8); arm.rotation.z=Math.PI/2; arm.position.set(.25,3,0); g.add(arm);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.28,14,14), emat(color||PAL.gold,1.4)); bulb.position.set(.5,3,0); g.add(bulb);
  const glass=new THREE.Mesh(new THREE.SphereGeometry(.35,12,12), new THREE.MeshStandardMaterial({color:color||PAL.gold,transparent:true,opacity:.25})); glass.position.set(.5,3,0); g.add(glass);
  const light=new THREE.PointLight(color||PAL.gold, .7, 14); light.position.set(.5,3,0); g.add(light);
  g.position.set(x,0,z); return g;
}
/* שער עיר — סמן יציאה למפה, מובחן וזוהר: שני עמודי פליז, קשת, פנסים, ופס-רצפה מנחה */
function buildCityGate(){
  if(window.LM55&&LM55.ready()) return LM55.gate();
  const g=new THREE.Group();
  const c=(typeof PAL!=="undefined"&&PAL.cyan)?PAL.cyan:0x3ad2c6;
  // עמודים
  [-1.4,1.4].forEach(px=>{
    const post=cyl(.16,.22,3.4,PAL.copper,10); post.position.set(px,1.7,0); g.add(post);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(.24,12,12), emat(c,1.2)); cap.position.set(px,3.5,0); g.add(cap);
  });
  // קשת עליונה
  const arch=box(3.2,.28,.34,PAL.copper); arch.position.set(0,3.35,0); g.add(arch);
  // שלט תלוי מתחת לקשת
  const sign=box(1.7,.55,.08,0x1c1712); sign.position.set(0,2.75,0); g.add(sign);
  const signGlow=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.38), emat(c,.9));
  signGlow.position.set(0,2.75,.06); g.add(signGlow);
  // אור נקודתי בציאן
  const light=new THREE.PointLight(c,.8,12); light.position.set(0,3,0); g.add(light);
  // פס-רצפה זוהר שמוביל אל השער (מכיוון מרכז הסצנה)
  const strip=new THREE.Mesh(new THREE.PlaneGeometry(.9,5.5),
    new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:.16, side:THREE.DoubleSide}));
  strip.rotation.x=-Math.PI/2; strip.position.set(-2.2,.05,0); strip.rotation.z=Math.PI/2; g.add(strip);
  return g;
}
/* פח אשפה ירושלמי — משטח ההדבקה של עיניים. withEye=true: העין כבר מצוירת עליו */
function binMesh3D(withEye){
  if(window.LM55&&LM55.ready()){ const g=LM55.one('bin'); if(withEye) g.add(LM55.one('eye',{y:.68,z:.52,rx:-.1,s:.62,shadow:false})); return g; }
  const g=new THREE.Group();
  const body=box(1.15,1.0,0.85,0x2e6b46); body.position.y=.55; g.add(body); // ירוק עירייה
  const lid=box(1.2,.1,.9,0x1f4a30); lid.position.set(0,1.08,-.04); lid.rotation.x=-.12; g.add(lid);
  [-0.42,0.42].forEach(wx=>{ const wheel=cyl(.11,.11,.1,0x151515,10); wheel.rotation.z=Math.PI/2; wheel.position.set(wx,.11,.3); g.add(wheel); });
  const rust=box(.3,.18,.02,0x6b4a2e); rust.position.set(.3,.4,.44); g.add(rust); // כתם חלודה
  if(withEye){ // העין של אורי — לבן, קשתית, ניצוץ
    const white=new THREE.Mesh(new THREE.CircleGeometry(.3,20), emat(0xf5f0e6,.5)); white.scale.y=.62; white.position.set(0,.62,.44); g.add(white);
    const iris=new THREE.Mesh(new THREE.CircleGeometry(.13,16), new THREE.MeshBasicMaterial({color:0x1a2a4a})); iris.position.set(0,.62,.45); g.add(iris);
    const spark=new THREE.Mesh(new THREE.CircleGeometry(.035,8), emat(0xffffff,1.2)); spark.position.set(.05,.67,.46); g.add(spark);
  }
  return g;
}
/* עמוד רחוב עם ארון חשמל — משטח המראות. withMirror=true: דיסקו-מראה כבר תלויה */
function poleMesh3D(withMirror){
  if(window.LM55&&LM55.ready()){ const g=LM55.one('pole'); if(withMirror){ const d=LM55.one('disco',{x:.05,y:2.62,z:.33,s:.95}); g.add(d); } return g; }
  const g=new THREE.Group();
  const pole=cyl(.08,.11,3.2,PAL.iron,10); pole.position.y=1.6; g.add(pole);
  const jbox=box(.42,.6,.24,0x7a7d80); jbox.position.set(0,1.25,.14); g.add(jbox); // ארון חשמל אפור
  const vent=box(.3,.04,.02,0x55585b); vent.position.set(0,1.42,.27); g.add(vent);
  if(withMirror){ // כדור-דיסקו קטן — מחווה לפרויקט של אורי
    const disco=new THREE.Mesh(new THREE.SphereGeometry(.2,14,14),
      new THREE.MeshStandardMaterial({color:0xdfe7ee, metalness:.95, roughness:.15, emissive:0x8899aa, emissiveIntensity:.25}));
    disco.position.set(0,2.55,.18); g.add(disco);
    const wire=cyl(.015,.015,.35,0x333333,6); wire.position.set(0,2.82,.18); g.add(wire);
  }
  return g;
}
function muralWall3D(x,z,rot,painted,color){
  const g=new THREE.Group();
  const wall=sbox(4.4,4.4,.5, painted?0x3a2c20:0x4a4a52); wall.position.y=2.2; g.add(wall);
  const frame=sbox(4.6,4.6,.35,PAL.brassD); frame.position.set(0,2.2,-.1); g.add(frame);
  if(painted){
    const art=new THREE.Mesh(new THREE.PlaneGeometry(3.8,3.8), new THREE.MeshStandardMaterial({color:color||PAL.pink, emissive:new THREE.Color(color||PAL.pink), emissiveIntensity:.25}));
    art.position.set(0,2.2,.27); g.add(art);
    for(let i=0;i<8;i++){ const blob=new THREE.Mesh(new THREE.CircleGeometry(.3+Math.random()*.35,8), new THREE.MeshBasicMaterial({color:[PAL.pink,PAL.cyan,PAL.gold,PAL.lime,PAL.purple][i%5]}));
      blob.position.set((Math.random()-.5)*3, 2.2+(Math.random()-.5)*3, .29); g.add(blob); }
  } else {
    // סימני סיד/דהייה
    const drip=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6), new THREE.MeshBasicMaterial({color:0x777, transparent:true, opacity:.4}));
    drip.position.set(0,2.2,.27); g.add(drip);
  }
  g.position.set(x,0,z); if(rot)g.rotation.y=rot; return g;
}

/* ---------- הגדרות סביבה למחוז ---------- */
const ENV3D = {
  alley:{ sky:0x3a2838, fog:0x2a1f33, ground:0x2b2119, accent:PAL.pink, sun:0xffb0d0,
    build(s){
      s.add(building(-9,-4,7,12,7,0x33261c));
      s.add(building(9,-6,7,14,7,0x2b2019));
      s.add(building(-11,8,6,8,6,0x3d2c1f, .3));
      s.add(building(11,6,6,10,6,0x33261c, -.3));
      s.add(lamp3D(-4,2,PAL.pink)); s.add(lamp3D(5,-2,PAL.cyan));
      s.add(gear3D(9,9,-6,1.5)); s.add(gear3D(-9,11,-4,1.1));
      // עיניים מצוירות על ארונות חשמל
      for(let i=0;i<3;i++){ const box2=box(1,1.4,.6,PAL.iron); box2.position.set(-8+i*.2-6, .7, 4+i*3);
        const eye=new THREE.Mesh(new THREE.CircleGeometry(.35,12), new THREE.MeshBasicMaterial({color:PAL.paper}));
        eye.position.set(0,.2,.32); const pupil=new THREE.Mesh(new THREE.CircleGeometry(.15,10), new THREE.MeshBasicMaterial({color:PAL.pink})); pupil.position.set(0,.2,.34);
        box2.add(eye,pupil); s.add(box2); }
    }},
  market:{ sky:0x6b3d17, fog:0x3a2410, ground:0x453120, accent:PAL.gold, sun:0xffd88a,
    build(s){
      s.add(building(-11,-6,8,10,8,0x4a321f)); s.add(building(11,-4,9,11,9,0x453120));
      // אוהלים
      for(let i=0;i<4;i++){ const tent=cone(1.6,1.8,[PAL.pink,PAL.cyan,PAL.gold,PAL.lime][i],4);
        tent.position.set(-6+i*4, 1.4, 3); tent.rotation.y=.3; s.add(tent);
        const stall=box(2.2,1,1.6,0x5a3a1a); stall.position.set(-6+i*4,.5,3); s.add(stall); }
      s.add(lamp3D(-8,6,PAL.gold)); s.add(lamp3D(8,6,PAL.gold));
      // בלונים
      for(let i=0;i<5;i++){ const bl=sph(.4,[PAL.pink,PAL.cyan,PAL.lime][i%3]); bl.position.set(-8+i*4,5+Math.random()*2,-4); bl.material=new THREE.MeshBasicMaterial({color:bl.material.color}); s.add(bl); }
    }},
  clock:{ sky:0x31405c, fog:0x1c2233, ground:0x2b3142, accent:0x8fb7ff, sun:0xbcd4ff,
    build(s){
      s.add(building(-10,-6,7,12,7,0x2b3142)); s.add(building(10,-4,7,11,7,0x2b3142));
      // מגדל השעון
      const tower=building(0,-10,6,20,6,0x333a4e); s.add(tower);
      const clockFace=new THREE.Mesh(new THREE.CircleGeometry(2,16), new THREE.MeshBasicMaterial({color:PAL.paper}));
      clockFace.position.set(0,14,-7); s.add(clockFace);
      const hand=box(.15,1.6,.1,PAL.ink); hand.position.set(0,14.4,-6.9); s.add(hand);
      s.add(gear3D(-8,10,-5,1.6)); s.add(gear3D(8,12,-6,1.3)); s.add(gear3D(0,6,-9,1));
      s.add(lamp3D(-5,3,0x8fb7ff)); s.add(lamp3D(5,3,0x8fb7ff));
    }},
  roof:{ sky:0x1f5648, fog:0x12303a, ground:0x1a3826, accent:PAL.lime, sun:0xd7ffb0,
    build(s){
      s.add(building(-12,-8,8,6,8,0x24422f)); s.add(building(12,-8,8,7,8,0x20402c));
      for(let i=0;i<8;i++) s.add(tree3D(-10+Math.random()*20, -8+Math.random()*16, [PAL.grass,0x3a7d4c,0x2f6d3c][i%3]));
      // ספינת אוויר שבורה
      const hull=box(4,1.4,1.6,PAL.copper); hull.position.set(6,1.5,-4); hull.rotation.z=.2; s.add(hull);
      const balloon=sph(2,0x8a4a3a,8); balloon.position.set(6,4.5,-4); balloon.scale.y=1.4; s.add(balloon);
      // פרחים
      for(let i=0;i<12;i++){ const f=sph(.2,[PAL.pink,PAL.gold,PAL.cyan][i%3]); f.position.set(-12+Math.random()*24,.3,-8+Math.random()*16); f.material=new THREE.MeshBasicMaterial({color:f.material.color}); s.add(f); }
    }},
  factory:{ sky:0x3c3a44, fog:0x23222a, ground:0x33313a, accent:PAL.grey, sun:0xcfd4de,
    build(s){
      s.add(building(-12,-6,10,11,8,0x33313a)); s.add(building(0,-10,9,14,7,0x2d2b34)); s.add(building(12,-6,10,10,8,0x33313a));
      // ארובות
      for(let i=0;i<3;i++){ const ch=cyl(.8,1,6,0x222); ch.position.set(-8+i*8,3,-10); s.add(ch);
        const smoke=sph(1.2,0x666,6); smoke.position.set(-8+i*8,7,-10); smoke.material.transparent=true; smoke.material.opacity=.4; s.add(smoke); }
      s.add(gear3D(-9,9,-5,1.4)); s.add(gear3D(9,10,-6,1.2));
    }},
  station:{ sky:0x3a2f52, fog:0x1a1f36, ground:0x2b2742, accent:PAL.purple, sun:0xe2d4ff,
    build(s){
      s.add(building(-13,-6,7,9,7,0x2b2742)); s.add(building(13,-6,7,9,7,0x2b2742));
      // רציף + פסי רכבת
      const platform=box(20,.1,4,0x3a3555,.02); platform.position.set(0,.03,-2); s.add(platform);
      for(let i=-9;i<10;i+=1.5){ const rail=box(.1,.15,4,PAL.iron); rail.position.set(i,.02,-6); s.add(rail); }
      s.add(box(24,.1,.3,PAL.brass).translateY(.07).translateZ(-5)); 
      const r2=box(24,.1,.3,PAL.brass); r2.position.set(0,.07,-7); s.add(r2);
      // רכבת רחוקה
      const train=box(3,2,6,PAL.iron); train.position.set(-12,1.5,-6); s.add(train);
      s.add(lamp3D(-6,0,PAL.purple)); s.add(lamp3D(6,0,PAL.purple));
    }},
  under:{ sky:0x15242b, fog:0x0d1418, ground:0x162026, accent:PAL.cyan, sun:0x7ff0e6,
    build(s){
      s.add(building(-11,-6,7,9,7,0x16262c)); s.add(building(11,-8,8,10,8,0x132228));
      // עמודים עתיקים
      const L5=window.LM55&&LM55.ready()?LM55:null;
      if(L5) for(let i=0;i<4;i++){ s.add(L5.one('pillar',{x:-9+i*6,z:-8,s:1.9+.5*(i%2),ry:i,pal:{PAPER:0x7ab8b4,TRIM:0x5ff0e0}})); }
      else for(let i=0;i<4;i++){ const col=cyl(.6,.7,7,0x1a2a30); col.position.set(-9+i*6,3.5,-8); s.add(col);
        const cap=box(1.6,.6,1.6,0x22343a); cap.position.set(-9+i*6,7,-8); s.add(cap); }
      // גבישים זוהרים
      for(let i=0;i<10;i++){ const cr=L5?L5.one('crystals',{s:.8+Math.random()*.8,ry:i,pal:{GLOW2:[0x5ff0e0,0x7affc8,0x6ab8ff][i%3]}}):new THREE.Mesh(new THREE.OctahedronGeometry(.4+Math.random()*.4,0), new THREE.MeshBasicMaterial({color:PAL.cyan, transparent:true, opacity:.8}));
        cr.position.set((i%2?1:-1)*(8+Math.random()*5),L5?0:.5+Math.random(),-9+i*1.9); s.add(cr);
        const gl=new THREE.PointLight(PAL.cyan,.4,6); gl.position.copy(cr.position); gl.position.y=1; s.add(gl); }
    }},
  reservoir:{ sky:0x4d2a5e, fog:0x241a3d, ground:0x1c1430, accent:PAL.pink, sun:0xffc7e5,
    build(s){
      // מרחב סוריאליסטי — פיסות מרחפות
      if(window.LM55&&LM55.ready()) LM55.drift(s); // furniture that forgot which way is down
      else for(let i=0;i<8;i++){ const chunk=box(2+Math.random()*2,.5,2+Math.random()*2,[0x3a2c20,PAL.brassD,0x4d2a5e][i%3]);
        chunk.position.set((Math.random()-.5)*24, 1+Math.random()*6, (Math.random()-.5)*24); chunk.rotation.set(Math.random()*.3,Math.random(),Math.random()*.3); s.add(chunk); }
      // מראות מרחפות
      if(!(window.LM55&&LM55.ready())) for(let i=0;i<5;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2), new THREE.MeshStandardMaterial({color:0xffffff,metalness:.8,roughness:.2}));
        m.position.set((Math.random()-.5)*20,2+Math.random()*4,(Math.random()-.5)*20); m.rotation.y=Math.random()*6; s.add(m); }
      const orb=sph(2,PAL.pink,10); orb.position.set(0,6,-10); orb.material=new THREE.MeshBasicMaterial({color:PAL.pink,transparent:true,opacity:.4}); s.add(orb);
    }},
  /* ════ פרק 2 — חמישה אזורים חדשים ════ */
  cityhall_low:{ sky:0x2a3540, fog:0x1c2530, ground:0x22282e, accent:0x9db4c0, sun:0xbfd0da,
    build(s){
      // מסדרון בירוקרטי: קירות אפורים בקצוות, פלורסנט קר, מכונות מספרים, חותמות אדומות
      s.add(building(-10,-4,6,11,9,0x2e3944));
      s.add(building(10,-4,6,11,9,0x2e3944));
      s.add(building(-10,7,6,10,7,0x28323c,.2));
      s.add(building(10,7,6,10,7,0x28323c,-.2));
      s.add(lamp3D(-6,0,0xd8e4ea)); s.add(lamp3D(6,0,0xd8e4ea)); s.add(lamp3D(0,8,0xd8e4ea));
      s.add(gear3D(-8,7,-4,1.3,0x9db4c0)); s.add(gear3D(8,9,-5,1.0,0x8a93a6));
      for(let i=0;i<3;i++){ const st=box(.5,.5,.5,0xb03a3a); st.position.set(-8+i*.3-1,.25,5+i*2.2); s.add(st); }
      for(let i=0;i<4;i++){ const pile=box(.7,.15+i*.12,.5,0xe8e4d8); pile.position.set(8-i*.2,.3,3+i*2); s.add(pile); }
    }},
  trash_archive:{ sky:0x3a2338, fog:0x1a1626, ground:0x241f18, accent:0x7fbf8e, sun:0x8fd0a0,
    build(s){
      s.add(building(-11,-5,6,9,6,0x2b2436));
      s.add(building(11,-5,6,10,6,0x251f30));
      s.add(building(-11,7,5,7,5,0x332a3e,.3));
      s.add(lamp3D(-7,3,0xffcaa0)); s.add(lamp3D(7,2,0xffcaa0)); s.add(lamp3D(0,-8,0xffb080));
      if(typeof binMesh3D==="function"){
        const b1=binMesh3D(true); b1.position.set(-9,0,-2); s.add(b1);
        const b2=binMesh3D(true); b2.position.set(9,0,-3); s.add(b2);
        const b3=binMesh3D(false); b3.position.set(-8,0,6); s.add(b3);
      }
    }},
  baryohai:{ sky:0x4a3a28, fog:0x2d2620, ground:0x2e2618, accent:0xc9a86b, sun:0xe8c88a,
    build(s){
      s.add(building(0,-8,10,16,8,0x3d3226));
      s.add(building(-11,4,6,9,6,0x332a20,.2));
      s.add(building(11,4,6,9,6,0x332a20,-.2));
      s.add(lamp3D(-6,2,0xe8c88a)); s.add(lamp3D(6,2,0xe8c88a));
      for(let i=0;i<4;i++){ const mb=box(.4,.5,.3,0x7a5a3a); mb.position.set(-2+i*.5,.7,-5); s.add(mb); }
      const jb=box(.6,1.0,.4,0x7a7d80); jb.position.set(-8,.5,5); s.add(jb);
      s.add(gear3D(0,15,-8,1.2,0xc9a86b,.2));
    }},
  printshop:{ sky:0x1f3a44, fog:0x182430, ground:0x1c2226, accent:0x8fd3ff, sun:0xa0dcf0,
    build(s){
      s.add(building(-10,-5,6,11,7,0x243038));
      s.add(building(10,-5,6,12,7,0x1f2a32));
      s.add(lamp3D(-6,2,0x8fd3ff)); s.add(lamp3D(6,-2,0x8fd3ff)); s.add(lamp3D(0,7,0xa0dcf0));
      s.add(gear3D(-8,6,-4,1.4,0x8fd3ff,.5)); s.add(gear3D(8,7,-5,1.2,0x6fb3df,.6));
      for(let i=0;i<5;i++){ const paper=box(.8,.6+i*.08,.6,0xf0ede4); paper.position.set(-8+i*.15,.4,4+i*1.8); s.add(paper); }
      [0xff5cad,0x45dccf,0xffd670,0x222222].forEach((c,i)=>{ const roll=cyl(.2,.2,.5,c,10); roll.rotation.z=Math.PI/2; roll.position.set(7,.5,2+i*1.4); s.add(roll); });
    }},
  fredroom:{ sky:0x38334a, fog:0x232030, ground:0x26232f, accent:0x8a93a6, sun:0x9a93b0,
    build(s){
      s.add(building(-11,-4,5,8,5,0x2e2a3c,.15));
      s.add(building(11,-4,5,8,5,0x2e2a3c,-.15));
      const soft=new THREE.PointLight(0xb0a8c0,.7,20); soft.position.set(0,5,0); s.add(soft);
      s.add(lamp3D(-7,3,0x9a93b0));
      for(let i=0;i<3;i++){ const fr=box(1.2,1.5,.08,0x3a3550); fr.position.set(-8,2,-2+i*3); s.add(fr); }
      const cloth=box(1.0,1.8,.2,0x4a4560); cloth.position.set(8,1.2,-1); s.add(cloth);
    }},

  /* ── פרק 2: קומה מינוס 106 — מסדרון בירוקרטי ── */
  cityhall_low:{ sky:0x2a3540, fog:0x1c2530, ground:0x22282e, accent:0x9db4c0, sun:0xd8e4ee,
    build(s){
      // קירות מסדרון בשני הצדדים (קולידרים בקצוות בלבד)
      s.add(building(-10,-2,4,9,16,0x2e3944));
      s.add(building(10,-2,4,9,16,0x28323c));
      s.add(building(0,-11,14,10,4,0x2b333d));
      // מנורות פלורסנט
      for(let z=-8; z<=6; z+=3.5){ const fl=box(2.4,.12,.5,0xf2f5e0); fl.position.set(0,4.2,z);
        const gl=new THREE.PointLight(0xeaf2ff,.35,10); gl.position.set(0,4,z); s.add(fl,gl); }
      // מכונות מספרים + חותמות אדומות
      s.add(gear3D(-8,3,-6,1.1,0x7a7d80)); s.add(gear3D(8,3,-4,1.3,0x7a7d80));
      for(let i=0;i<4;i++){ const stamp=box(.5,.5,.5,0x8a2b2b); stamp.position.set(-7.5+i*5,.5,7); s.add(stamp); }
      // ערימות טפסים
      for(let i=0;i<5;i++){ const p=box(.6,.05+Math.random()*.4,.8,0xd8d2c0); p.position.set(-6+i*3,.3,-8); s.add(p); }
    }},
  /* ── פרק 2: ארכיון הפחים — סמטת לילה ── */
  trash_archive:{ sky:0x3a2338, fog:0x1a1626, ground:0x241f18, accent:0x7fbf8e, sun:0x9fe0b0,
    build(s){
      s.add(building(-11,-5,6,9,6,0x2b2436));
      s.add(building(11,-6,6,11,6,0x251f30));
      s.add(building(-11,8,5,7,5,0x332a3e,.3));
      // פחים ירושלמיים כפרופס (משתמש ב-binMesh3D אם קיים)
      if(typeof binMesh3D==="function"){
        [[-7,6],[6,7],[9,-2],[-9,-1]].forEach((p,i)=>{ const b=binMesh3D(i%2===0); b.position.set(p[0],0,p[1]); s.add(b); });
      }
      s.add(lamp3D(-4,3,0xffd7a0)); s.add(lamp3D(6,-3,0x7fbf8e));
      s.add(gear3D(-10,10,-5,1.0));
    }},
  /* ── פרק 2: בר יוחאי 3 — בניין מגורים ── */
  baryohai:{ sky:0x4a3a28, fog:0x2d2620, ground:0x2e2618, accent:0xc9a86b, sun:0xffe0a8,
    build(s){
      s.add(building(-9,-3,8,14,7,0x3d3226));   // הבניין הגדול
      s.add(building(10,-4,6,9,6,0x332a20,-.2));
      // תיבות דואר
      for(let i=0;i<4;i++){ const mb=box(.5,.7,.3,0x6b5a3a); mb.position.set(-2+i*1.2,.9,4.5); s.add(mb); }
      // גרם מדרגות (בלוק) בצד
      const st=box(2,.4,4,0x4a3d2c); st.position.set(-8,.2,5); s.add(st);
      const st2=box(2,.8,3,0x4a3d2c); st2.position.set(-8,.6,4); s.add(st2);
      s.add(lamp3D(4,2,0xffe0a8)); s.add(gear3D(9,11,-3,1.1));
    }},
  /* ── פרק 2: בית הדפוס — רצפת ייצור ── */
  printshop:{ sky:0x1f3a44, fog:0x182430, ground:0x1c2226, accent:0x8fd3ff, sun:0xbfe8ff,
    build(s){
      s.add(building(-11,-4,6,9,7,0x243038));
      s.add(building(11,-5,6,10,7,0x1f2a32));
      s.add(building(0,-11,12,9,4,0x212c34));
      // מכונות דפוס (גלגלים + תיבות)
      s.add(gear3D(-7,2.5,-5,1.4,0x8fd3ff)); s.add(gear3D(7,2.5,-4,1.4,0x8fd3ff));
      for(let i=0;i<3;i++){ const pr=box(2,1.6,1.2,0x3a4650); pr.position.set(-6+i*6,.8,-6); s.add(pr); }
      // ערימות נייר לבן
      for(let i=0;i<5;i++){ const pa=box(.8,.5+Math.random()*.5,1,0xf0f0f0); pa.position.set(-7+i*3.2,.4,7); s.add(pa); }
      // גלילי דיו בציאן
      [[-9,3],[9,4]].forEach(p=>{ const ink=cyl(.3,.3,1.2,0x2a8fb0,12); ink.position.set(p[0],.6,p[1]); s.add(ink); });
      s.add(lamp3D(-4,2,0x8fd3ff));
    }},
  /* ── פרק 2: החדר של אפר — פנימי, בטוח, מינימלי ── */
  fredroom:{ sky:0x38334a, fog:0x232030, ground:0x26232f, accent:0x8a93a6, sun:0xb0b4c4,
    build(s){
      // חדר קטן: ארבעה קירות דקים (קולידרים בקצוות)
      s.add(building(-9,0,3,7,12,0x2e2a3c));
      s.add(building(9,0,3,7,12,0x2e2a3c));
      s.add(building(0,-10,12,7,3,0x2e2a3c));
      // מסגרות ריקות על הקירות (משפטים)
      for(let i=0;i<4;i++){ const fr=box(1.2,1.6,.1,0x3a3550); fr.position.set(-6+i*4,2.4,-8.6); s.add(fr); }
      // מראה מכוסה (בלוק עם בד)
      const mir=box(1.2,2.2,.2,0x4a4560); mir.position.set(6,1.4,-2); s.add(mir);
      const cloth=box(1.4,2.4,.05,0xd8d2e0); cloth.position.set(6,1.4,-1.85); cloth.material.opacity=.85; cloth.material.transparent=true; s.add(cloth);
      // אור רך יחיד
      const soft=new THREE.PointLight(0xb0b4c4,.5,16); soft.position.set(0,4,0); s.add(soft);
      // עין אחת קטנה זוהרת על הקיר (הנשארת)
      const eye=new THREE.Mesh(new THREE.CircleGeometry(.3,16), emat(0xf5f0e6,.6)); eye.position.set(-2,2.4,-8.5); s.add(eye);
      const pup=new THREE.Mesh(new THREE.CircleGeometry(.12,12), new THREE.MeshBasicMaterial({color:0x1a2a4a})); pup.position.set(-2,2.4,-8.44); s.add(pup);
    }},

  /* ── פרק 3: מחלקת "זה לא אצלנו" — דלפקים אינסופיים ── */
  notmydept:{ sky:0x2c3540, fog:0x20262e, ground:0x1e242a, accent:0x9db4c0, sun:0xc8d4de,
    build(s){
      s.add(building(-10,-2,4,10,16,0x2a333d));
      s.add(building(10,-2,4,10,16,0x242c34));
      s.add(building(0,-11,14,11,4,0x28313b));
      // שורת דלפקים שנמשכת אחורה (אשליית אינסוף)
      for(let z=-8; z<=4; z+=2.2){ const d=box(3,1,.8,0x3a4650); d.position.set(0,.5,z);
        const glow=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.3), emat(0x9db4c0,.5)); glow.position.set(0,.9,z+.42); s.add(d,glow); }
      // חצי הפניה מרחפים
      for(let i=0;i<3;i++){ const arr=box(.6,.6,.1,0x7a8a95); arr.position.set(-7+i*7,2.5,-4+i); arr.rotation.z=Math.PI/4; s.add(arr); }
      // מנורות פלורסנט קרות
      for(let z=-6; z<=2; z+=4){ const fl=box(2,.1,.4,0xe0eaf0); fl.position.set(0,4.3,z);
        const gl=new THREE.PointLight(0xd0e0ea,.3,10); gl.position.set(0,4,z); s.add(fl,gl); }
      s.add(gear3D(-8,3,-5,1.0,0x7a8a95)); s.add(gear3D(8,3,-4,1.0,0x7a8a95));
    }},
  /* ── פרק 3: הגשר אל הדמיון — חצי עיר חצי חלום ── */
  bridge:{ sky:0x4a3a5c, fog:0x2a2438, ground:0x241f30, accent:0x8fb0c0, sun:0xc0b0d8,
    build(s){
      // מבנה הגשר: פס מרכזי + מעקות
      const deck=box(4,.4,18,0x3a3448); deck.position.set(0,0,0); s.add(deck);
      for(let z=-8; z<=8; z+=2){ const railL=cyl(.06,.06,1.2,PAL.iron,8); railL.position.set(-2,.6,z);
        const railR=cyl(.06,.06,1.2,PAL.iron,8); railR.position.set(2,.6,z); s.add(railL,railR); }
      // צד עיר (ימין, z חיובי): בניין אמיתי
      s.add(building(8,8,5,9,5,0x33261c));
      // צד דמיון (שמאל, z שלילי): צורות רכות זוהרות
      for(let i=0;i<5;i++){ const orb=new THREE.Mesh(new THREE.SphereGeometry(.5+Math.random()*.5,12,12), emat([PAL.pink,PAL.cyan,PAL.purple,PAL.gold][i%4], .6));
        orb.position.set(-7+Math.random()*3, 1.5+Math.random()*3, -6-i*1.5); s.add(orb); }
      // ערפל באמצע (חלקיקים סטטיים)
      for(let i=0;i<8;i++){ const f=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5), new THREE.MeshBasicMaterial({color:0x8fb0c0, transparent:true, opacity:.12, side:THREE.DoubleSide}));
        f.position.set((Math.random()-.5)*4, 1+Math.random()*2, (Math.random()-.5)*6); s.add(f); }
      s.add(lamp3D(0,7,0x8fb0c0));
      const soft=new THREE.PointLight(0xc0b0d8,.5,20); soft.position.set(0,5,0); s.add(soft);
    }},
};

