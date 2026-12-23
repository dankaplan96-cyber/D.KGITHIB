
/* ==== world3d.js ==== */
/* ============ OROLOGIA 3D — עולם תלת-ממדי ============ */
"use strict";

const W3 = {
  renderer:null, scene:null, camera:null, clock:null,
  player:null, playerVel:{x:0,z:0}, keys:{}, joy:{x:0,z:0},
  interactables:[], npcs:[], camYaw:0, camDist:8.5, camHeight:6,
  raf:null, current:null, ready:false, mixers:[], t:0,
  onArrive:null, particles:[], mode:"explore",
  walkTarget:null, walkInteract:null, ray:null, ground:null, colliders:[],
};

/* ---------- פלטת צבעים ---------- */
const PAL = {
  brass:0xd8a84e, brassD:0x9a6f2e, copper:0xc07545, iron:0x40342a,
  pink:0xff5cad, cyan:0x45dccf, gold:0xffd670, lime:0xa6e86a, red:0xff7a7a,
  paper:0xf3e8cf, ink:0x1a1410, ground:0x2f241a, grass:0x357a44,
  sky1:0x2a1f33, sky2:0x4a2338, purple:0xbb98ff, grey:0x9298a0,
};

/* ---------- בוני גיאומטריה מלוטשים ---------- */
function mat(color, opts){
  const o=Object.assign({color, roughness:.7, metalness:.18, flatShading:false}, opts||{});
  return new THREE.MeshStandardMaterial(o);
}
function emat(color, intensity){ // חומר זוהר
  return new THREE.MeshStandardMaterial({color, emissive:new THREE.Color(color), emissiveIntensity:intensity||.8, roughness:.4, metalness:.1});
}
// קופסה מעוגלת (beveled) — נראית הרבה יותר יפה מקוביה חדה
function rbox(w,h,d,color,r,mopts){
  r = r ?? Math.min(w,h,d)*0.12;
  let geo;
  try{ geo=new THREE.BoxGeometry(w,h,d,2,2,2); }catch(e){ geo=new THREE.BoxGeometry(w,h,d); }
  const m=new THREE.Mesh(roundedBoxGeo(w,h,d,r,3), mat(color,mopts));
  m.castShadow=true; m.receiveShadow=true; return m;
}
// גיאומטריית קופסה מעוגלת ידנית (r128 ללא RoundedBoxGeometry)
function roundedBoxGeo(w,h,d,r,seg){
  r=Math.min(r, w/2, h/2, d/2);
  const shape=new THREE.Shape();
  const eps=1e-4; const x=-w/2, y=-h/2;
  shape.absarc(x+r, y+r, r-eps, Math.PI, Math.PI*1.5);
  shape.absarc(x+w-r, y+r, r-eps, Math.PI*1.5, 0);
  shape.absarc(x+w-r, y+h-r, r-eps, 0, Math.PI*0.5);
  shape.absarc(x+r, y+h-r, r-eps, Math.PI*0.5, Math.PI);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d-r*2, bevelEnabled:true, bevelThickness:r, bevelSize:r, bevelSegments:seg||3, curveSegments:seg||3});
  geo.translate(0,0,-(d-r*2)/2 - r);
  geo.computeVertexNormals();
  return geo;
}
function box(w,h,d,color,mopts){ return rbox(w,h,d,color,undefined,mopts); }
function sbox(w,h,d,color,mopts){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat(color,mopts)); m.castShadow=true; m.receiveShadow=true; return m; } // חד (לבניינים)
function cyl(rt,rb,h,color,seg){ const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||16), mat(color)); m.castShadow=true; return m; }
function sph(r,color,seg){ const m=new THREE.Mesh(new THREE.SphereGeometry(r,seg||16,seg||14), mat(color)); m.castShadow=true; return m; }
function cone(r,h,color,seg){ const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg||14), mat(color)); m.castShadow=true; return m; }
function group(...meshes){ const g=new THREE.Group(); meshes.forEach(m=>g.add(m)); return g; }

/* ---------- בונה דמות מלוטש ---------- */
function buildChar(spec){
  const g=new THREE.Group();
  const s=spec||{};
  const skin=s.skin??0xf0c8a0, shirt=s.shirt??PAL.pink, pants=s.pants??PAL.iron, hair=s.hair??0x2a1c14, accent=s.accent??PAL.gold;
  const scl=s.tall?1.05:(s.small?0.78:0.9);

  // רגליים מעוגלות
  const legL=box(.26,.72,.28,pants,.1), legR=box(.26,.72,.28,pants,.1);
  legL.position.set(-.18,.38,0); legR.position.set(.18,.38,0);
  legL.name="legL"; legR.name="legR";
  // נעליים
  const shoeL=box(.3,.18,.42,accent,.08), shoeR=shoeL.clone();
  shoeL.position.set(-.18,.09,.06); shoeR.position.set(.18,.09,.06);
  // גוף (טורסו מעט משופע)
  const torso=box(.68,.82,.44,shirt,.14); torso.position.y=1.14;
  // כתמי צבע על החולצה (לאמן)
  if(s.painter){
    [[PAL.pink,-.2,.2],[PAL.cyan,.15,-.1],[PAL.gold,.05,.25]].forEach(([c,x,y])=>{
      const blob=new THREE.Mesh(new THREE.CircleGeometry(.08,8), new THREE.MeshBasicMaterial({color:c}));
      blob.position.set(x,1.1+y,.23); torso.parent&&0; g.add(blob);
    });
  }
  const belt=box(.72,.14,.46,accent,.05); belt.position.y=.8;
  // ידיים
  const armL=box(.19,.66,.22,shirt,.08), armR=box(.19,.66,.22,shirt,.08);
  armL.position.set(-.46,1.2,0); armR.position.set(.46,1.2,0);
  armL.name="armL"; armR.name="armR";
  // כפות ידיים
  const handL=sph(.11,skin,10), handR=sph(.11,skin,10);
  handL.position.set(-.46,.86,0); handR.position.set(.46,.86,0);
  handL.name="handL"; handR.name="handR";
  // ראש מעוגל
  const head=box(.48,.5,.5,skin,.16); head.position.y=1.82;
  // עיניים
  const eyeMat=new THREE.MeshBasicMaterial({color:0x2a1a14});
  const eL=new THREE.Mesh(new THREE.SphereGeometry(.05,8,8),eyeMat), eR=eL.clone();
  eL.position.set(-.12,1.84,.26); eR.position.set(.12,1.84,.26);
  g.add(legL,legR,shoeL,shoeR,torso,belt,armL,armR,handL,handR,head,eL,eR);

  if(s.cat){
    const furColor = s.fur ?? (s.hair||0x3a3a42);
    // צובע את כל הגוף בפרווה (במקום עור/חולצה רגילים)
    torso.material=mat(furColor); head.material=mat(furColor);
    armL.material=mat(furColor); armR.material=mat(furColor);
    legL.material=mat(furColor); legR.material=mat(furColor);
    handL.material=mat(furColor); handR.material=mat(furColor);
    // אוזני חתול גדולות
    const e1=cone(.17,.36,furColor,10), e2=cone(.17,.36,furColor,10);
    e1.position.set(-.17,2.18,0); e2.position.set(.17,2.18,0);
    const innerColor=0xffb0c0;
    const i1=cone(.09,.2,innerColor,8), i2=cone(.09,.2,innerColor,8);
    i1.position.set(-.17,2.16,.04); i2.position.set(.17,2.16,.04);
    // חוטם
    const snout=box(.22,.16,.14,furColor,.06); snout.position.set(0,1.76,.26);
    const nose=new THREE.Mesh(new THREE.SphereGeometry(.05,8,8), new THREE.MeshBasicMaterial({color:0xff88aa})); nose.position.set(0,1.78,.34);
    // זנב מפורק ומעוגל
    const tail=cyl(.08,.13,.9,furColor,10); tail.position.set(0,1,-.38); tail.rotation.x=.8; tail.name="tail";
    const tailTip=sph(.1,s.accent||PAL.gold,8); tailTip.position.set(0,1.55,-.72);
    // עיניים זוהרות גדולות
    const geye=emat(s.accent||PAL.gold,1.3);
    const ge1=new THREE.Mesh(new THREE.SphereGeometry(.1,10,10),geye), ge2=ge1.clone();
    ge1.position.set(-.13,1.87,.26); ge2.position.set(.13,1.87,.26);
    eL.visible=false; eR.visible=false;
    // אישונים
    const pup=new THREE.MeshBasicMaterial({color:0x1a1a1a});
    const p1=new THREE.Mesh(new THREE.SphereGeometry(.04,6,6),pup), p2=p1.clone();
    p1.position.set(-.13,1.87,.34); p2.position.set(.13,1.87,.34);
    // שפמים
    const wMat=new THREE.LineBasicMaterial({color:0xffffff});
    for(let side of [-1,1]){ for(let wy of [-.02,.04]){
      const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(side*.14,1.76+wy,.3), new THREE.Vector3(side*.42,1.78+wy,.28)]);
      g.add(new THREE.Line(geo,wMat));
    }}
    g.add(e1,e2,i1,i2,snout,nose,tail,tailTip,ge1,ge2,p1,p2);
  } else if(s.robot){
    const ant=cyl(.03,.04,.42,PAL.brass,8); ant.position.set(0,2.28,0);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.1,12,12), emat(accent,1.5)); bulb.position.set(0,2.52,0);
    const panel=box(.42,.32,.08,PAL.brassD,.04); panel.position.set(0,1.2,.24);
    const dial=new THREE.Mesh(new THREE.CircleGeometry(.1,12), emat(PAL.gold,.6)); dial.position.set(0,1.2,.29);
    g.add(ant,bulb,panel,dial);
  } else {
    const hairM=box(.52,.26,.54,hair,.14); hairM.position.y=2.04;
    // פוני
    const bang=box(.5,.1,.12,hair,.04); bang.position.set(0,1.96,.24);
    g.add(hairM,bang);
    // זקן (רון)
    if(s.beard){ const beard=box(.44,.24,.16,hair,.08); beard.position.set(0,1.62,.22); g.add(beard);
      const stache=box(.3,.06,.1,hair,.03); stache.position.set(0,1.74,.26); g.add(stache); }
    // משקפיים (אסף)
    if(s.glasses){ const gm=new THREE.MeshStandardMaterial({color:0x222222, metalness:.4, roughness:.4});
      const lL=new THREE.Mesh(new THREE.TorusGeometry(.1,.02,8,16), gm); lL.position.set(-.15,1.86,.28);
      const lR=new THREE.Mesh(new THREE.TorusGeometry(.1,.02,8,16), gm); lR.position.set(.15,1.86,.28);
      const bridge=box(.1,.02,.02,0x222222,0); bridge.position.set(0,1.86,.28);
      g.add(lL,lR,bridge); }
  }
  g.traverse(o=>{ if(o.isMesh){o.castShadow=true;} });
  // Local pivot rig; attach preserves the original rest pose and shared accessories.
  g.updateMatrixWorld(true);
  function pivot(part,y,attachments){
    const joint=new THREE.Group();joint.position.set(part.position.x,y,part.position.z);g.add(joint);g.updateMatrixWorld(true);
    joint.attach(part);for(const item of attachments)joint.attach(item);return joint;
  }
  const hipL=pivot(legL,.74,[shoeL]),hipR=pivot(legR,.74,[shoeR]);
  const shoulderL=pivot(armL,1.52,[handL]),shoulderR=pivot(armR,1.52,[handR]);
  g.updateMatrixWorld(true);
  for(const item of [...g.children]){
    if(item!==head&&item!==shoulderL&&item!==shoulderR&&item.position.y>1.55)head.attach(item);
  }
  g.userData.parts={legL:hipL,legR:hipR,armL:shoulderL,armR:shoulderR,head,torso,handL,handR};
  g.scale.setScalar(scl);
  if(NPR.outlines) addOutlines(g, 0.045);
  return g;
}

/* ---------- NPR: קווי מתאר (inverted hull) — נותן מראה של אמנות/סקיצה ---------- */
const NPR = { outlines:true, outlineColor:0x140f16 };
function addOutlines(group, thickness){
  const th = thickness||0.04;
  const toAdd=[];
  group.traverse(o=>{
    if(!o.isMesh || o.userData._outline || o.userData._isOutline) return;
    // רק על מסות מוצקות בגודל סביר (לא קווים/חלקיקים/זכוכית שקופה)
    if(!o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) return;
    const m=o.material;
    if(m && m.transparent && m.opacity<0.9) return; // דלג על שקופים
    toAdd.push(o);
  });
  toAdd.forEach(o=>{
    try{
      const outMat=new THREE.MeshBasicMaterial({color:NPR.outlineColor, side:THREE.BackSide});
      const outline=new THREE.Mesh(o.geometry, outMat);
      outline.userData._isOutline=true;
      // מרחיב מעט את הקו לאורך הנורמלים באמצעות סקייל קל
      outline.scale.multiplyScalar(1+th);
      outline.position.copy(o.position);
      outline.rotation.copy(o.rotation);
      outline.quaternion.copy(o.quaternion);
      outline.renderOrder=-1;
      o.userData._outline=outline;
      if(o.parent) o.parent.add(outline); else group.add(outline);
    }catch(e){}
  });
}

const CHAR_SPECS = {
  eilam:{skin:0xe8b98a, shirt:0x2e2a3a, pants:0x3a2c20, hair:0x1a120c, accent:PAL.pink, painter:true},
  pablo:{cat:true, fur:0x5a5a52, hair:0x5a5a52, skin:0x555, accent:PAL.gold, shirt:0x4a4a52},
  latifa:{cat:true, fur:0x1a1a22, hair:0x14141a, accent:PAL.purple, shirt:0x28242e},
  nora:{skin:0xe0b088, shirt:0x2a6a62, pants:0x1f4a44, hair:0x6a4a2a, accent:PAL.cyan},
  miko:{skin:0xf0d0b0, shirt:0x8fd15a, pants:0x5a4a86, hair:0x2f2648, accent:PAL.lime, small:true},
  yechiel:{robot:true, shirt:0x9a7f4e, pants:0x7a5a2a, accent:PAL.brass, tall:true},
  dan:{skin:0xd9a978, shirt:0x8a3a3a, pants:0x2a2a30, hair:0x2a1a12, accent:0xff6b6b, beard:true},
  andy:{skin:0xe0b890, shirt:0x3a5a6a, pants:0x2a3a44, hair:0x3a3a3a, accent:0x7fb3d5, glasses:true},
  adi:{skin:0xe6c098, shirt:0xd98a3a, pants:0x6a4a2a, hair:0x4a2a1a, accent:0xf4a259},
  ariela:{skin:0xe8c8a8, shirt:0xc05a7a, pants:0x5a2a3a, hair:0x2a1a1a, accent:0xe07a9c},
  chen:{skin:0xe8c0a0, shirt:0xd96a8a, pants:0x6a3a4a, hair:0x3a2020, accent:0xff8fa3},
  shosh:{skin:0xe0b890, shirt:0xd9a03a, pants:0x6a5020, hair:0x5a3a2a, accent:0xffb54a},
  rafi:{skin:0xdca878, shirt:0x4a8ab0, pants:0x2a4a5a, hair:0x2a2018, accent:0x7ac0e0},
  shirley:{skin:0xe4c0a0, shirt:0x6a9a6a, pants:0x3a5a3a, hair:0x3a2a1a, accent:0xa0c4a0},
  hanan:{skin:0xd8b088, shirt:0x9a8a6a, pants:0x5a4a3a, hair:0x6a6a6a, accent:0xb0a080, beard:true},
  piris:{skin:0xe8d0b8, shirt:0xc0b0a0, pants:0x8a7a6a, hair:0xe8e8e8, accent:0xd4c4a8, small:true},
  inspector:{skin:0xc8c0b0, shirt:0x8a9aa8, pants:0x5a6a78, hair:0x4a4a4a, accent:0x8a9aa8, glasses:true},
};

/* ---------- בוני בוסים תלת-ממדיים ---------- */
function buildBoss(id){
  const g=new THREE.Group();
  switch(id){
    case "malbin": {
      // דלי צבע מהופך כגוף — קריא מכל זווית
      const body=cyl(.85,.7,1.6,0xe8e8e8,20); body.position.y=1.0;
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.85,.09,10,24), mat(0xd0d0d0)); rim.rotation.x=Math.PI/2; rim.position.y=1.8; 
      const handle=new THREE.Mesh(new THREE.TorusGeometry(.7,.06,8,20,Math.PI), mat(PAL.iron)); handle.position.y=1.85; handle.rotation.x=Math.PI/2;
      // פנים חלקות (לוח סיד)
      const face=new THREE.Mesh(new THREE.PlaneGeometry(.9,.7), new THREE.MeshStandardMaterial({color:0xf4f4f4})); face.position.set(0,1.15,.72);
      // רולר סיד על זרוע קצרה (צמוד לגוף, לא צף)
      const arm=box(.22,.22,.9,PAL.iron,.1); arm.position.set(0,1.3,.9); arm.rotation.x=Math.PI/2.4;
      const roller=cyl(.32,.32,.8,PAL.grey,14); roller.rotation.z=Math.PI/2; roller.position.set(0,1.75,1.25);
      // רגליים קטנות
      const legL=box(.2,.5,.2,PAL.iron); legL.position.set(-.35,.15,0);
      const legR=legL.clone(); legR.position.x=.35;
      g.add(body,rim,handle,face,arm,roller,legL,legR);
      break; }
    case "birdking": {
      const body=box(1.8,1.8,2.4,PAL.copper,.4); body.position.y=2.1;
      const chest=new THREE.Mesh(new THREE.SphereGeometry(.5,16,16), mat(PAL.brassD)); chest.position.set(0,2.1,1.1); body.add(chest);
      const head=box(.9,.9,1,PAL.brassD,.25); head.position.set(0,3.1,1.2);
      const eyeL=new THREE.Mesh(new THREE.SphereGeometry(.12,10,10),emat(PAL.gold,1.3)); eyeL.position.set(-.25,3.2,1.7);
      const eyeR=eyeL.clone(); eyeR.position.x=.25;
      const beak=cone(.32,.8,PAL.gold,10); beak.rotation.x=Math.PI/2; beak.position.set(0,3,2);
      const wingL=box(.18,2,2.6,PAL.brass,.15); wingL.position.set(-1.6,2.4,0); wingL.rotation.z=.45; wingL.name="wingL";
      const wingR=wingL.clone(); wingR.position.x=1.6; wingR.rotation.z=-.45; wingR.name="wingR";
      // נוצות
      for(let i=0;i<3;i++){ const fL=box(.1,.5,1.2,PAL.copper,.05); fL.position.set(-1.6-i*.15,1.8+i*.4,-.6); fL.rotation.z=.5; wingL.add(fL); }
      const cage=new THREE.Mesh(new THREE.TorusGeometry(.42,.07,8,14), mat(PAL.iron)); cage.position.set(0,2.1,1.4);
      g.add(body,head,eyeL,eyeR,beak,wingL,wingR,cage);
      g.userData.wings={wingL,wingR};
      break; }
    case "judge": {
      const body=cyl(.55,1,3.2,PAL.brassD,16); body.position.y=1.9;
      const collar=cyl(.9,.7,.4,PAL.brass,16); collar.position.y=3.3;
      const maskCol=new THREE.Group();
      const mc=[0xe8e8e8,0xd0d0d0,PAL.paper,0xc8b890];
      for(let i=0;i<4;i++){ const m=box(.75,.85,.14,mc[i],.1); m.position.set(0,3.7,.42); m.rotation.y=i*Math.PI/2;
        // עיניים על המסכה
        const e=new THREE.Mesh(new THREE.PlaneGeometry(.5,.08),new THREE.MeshBasicMaterial({color:0x1a1a1a})); e.position.set(0,.1,.08); m.add(e);
        maskCol.add(m); }
      const hammer=box(.45,.45,1.4,PAL.iron,.12); hammer.position.set(1.3,2.6,0);
      const handle=cyl(.08,.08,1,PAL.brassD,8); handle.rotation.z=Math.PI/2; handle.position.set(.7,2.6,0);
      g.add(body,collar,maskCol,hammer,handle); g.userData.masks=maskCol;
      break; }
    case "mother": {
      const body=box(2.6,2.4,1.8,0xe0cba8,.3); body.position.y=1.9;
      const face=box(1.1,.9,.15,PAL.paper,.2); face.position.set(0,2.6,.95);
      // חיוך פורצלן
      const smile=new THREE.Mesh(new THREE.TorusGeometry(.25,.04,8,12,Math.PI), new THREE.MeshBasicMaterial({color:0xc08080})); smile.position.set(0,2.4,1.02); smile.rotation.z=Math.PI; face.add(smile);
      const eL=new THREE.Mesh(new THREE.CircleGeometry(.08,10),new THREE.MeshBasicMaterial({color:0x604040})); eL.position.set(-.22,2.72,1.03); eL.rotation.x=0;
      const eR=eL.clone(); eR.position.x=.22;
      for(let i=0;i<4;i++){ const pipe=cyl(.14,.14,1.6,0x7a5a3a,10); pipe.position.set(-1.6+i*1.05, .9, 1); pipe.rotation.x=.35; g.add(pipe);
        const steam=new THREE.Mesh(new THREE.SphereGeometry(.2,8,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3})); steam.position.set(-1.6+i*1.05,1.9,1.5); g.add(steam); }
      const armL=box(.34,1.7,.34,0xd0b090,.12); armL.position.set(-1.6,1.8,.5); armL.rotation.z=.55;
      const armR=armL.clone(); armR.position.x=1.6; armR.rotation.z=-.55;
      g.add(body,face,eL,eR,armL,armR);
      break; }
    case "leech": {
      const body=new THREE.Mesh(new THREE.SphereGeometry(1.2,20,18), new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:.65,emissive:new THREE.Color(0x88ccff),emissiveIntensity:.6,roughness:.2})); body.position.y=2.1;
      const core=new THREE.Mesh(new THREE.SphereGeometry(.4,12,12),emat(0xffffff,1.5)); core.position.y=2.1;
      for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const t=cyl(.06,.14,1.6,0xaaddff,10); t.position.set(Math.cos(a)*.7,1.1,Math.sin(a)*.7); t.rotation.x=.6; t.rotation.y=a; g.add(t); }
      g.add(body,core);
      break; }
    case "train": {
      const body=box(1.5,1.5,3.4,PAL.iron,.2); body.position.y=1.5;
      const cab=box(1.3,1.1,1.3,PAL.brassD,.2); cab.position.set(0,2.5,-.9);
      const win=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),emat(0x334455,.5)); win.position.set(0,2.6,-.25); cab.add(win);
      const funnel=cyl(.32,.42,.9,0x2a2a2a,12); funnel.position.set(0,2.7,1.3);
      const light=new THREE.Mesh(new THREE.SphereGeometry(.2,12,12),emat(PAL.gold,1.4)); light.position.set(0,1.5,1.75);
      const w1=cyl(.55,.55,.25,0x1a1a1a,16); w1.rotation.z=Math.PI/2; w1.position.set(.8,.55,1.1);
      const w2=w1.clone(); w2.position.z=-1.1; const w3=w1.clone(); w3.position.set(-.8,.55,1.1); const w4=w1.clone(); w4.position.set(-.8,.55,-1.1);
      g.add(body,cab,funnel,light,w1,w2,w3,w4);
      break; }
    case "parade": {
      for(let i=0;i<3;i++){ const p=buildChar({shirt:[PAL.pink,PAL.gold,PAL.cyan][i], accent:PAL.brass, hair:0x3a3a3a}); p.position.set((i-1)*1.8,0,0); p.scale.setScalar(.95);
        const mask=box(.45,.5,.12,PAL.paper,.08); mask.position.set(0,1.85,.28);
        const smile=new THREE.Mesh(new THREE.TorusGeometry(.12,.02,6,10,Math.PI),new THREE.MeshBasicMaterial({color:0xcc6688})); smile.position.set(0,-.05,.07); smile.rotation.z=Math.PI; mask.add(smile);
        p.add(mask);
        // כובע ליצן
        const hat=cone(.25,.5,[PAL.pink,PAL.gold,PAL.cyan][i],10); hat.position.y=2.3; p.add(hat);
        g.add(p); }
      break; }
    case "luna": {
      const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(1.4,1), new THREE.MeshStandardMaterial({color:0xffffff, metalness:.95, roughness:.08, flatShading:true, emissive:new THREE.Color(0x444466), emissiveIntensity:.3}));
      ball.position.y=2.6; g.add(ball); g.userData.ball=ball;
      // מוט ובסיס
      const pole=cyl(.1,.14,2,PAL.iron,10); pole.position.y=.9; g.add(pole);
      const base=cyl(.5,.6,.3,PAL.brassD,12); base.position.y=.15; g.add(base);
      const cap=sph(.2,PAL.brass,10); cap.position.y=1.85; g.add(cap);
      [PAL.pink,PAL.cyan,PAL.gold,PAL.lime].forEach((c,i)=>{ const l=new THREE.PointLight(c,.6,10); const a=i/4*Math.PI*2; l.position.set(Math.cos(a)*2,2.6,Math.sin(a)*2); g.add(l); });
      break; }
    case "shadow": {
      const s=buildChar({skin:0x8a8f94, shirt:0x2a2a30, pants:0x22222a, hair:0x14141a, accent:0x444, painter:true});
      s.scale.setScalar(1.05);
      s.traverse(o=>{ if(o.isMesh && o.material && o.material.color){ o.material=o.material.clone(); o.material.color.multiplyScalar(.55); if(o.material.emissive) o.material.emissiveIntensity=0; } });
      // הילה אפורה
      const aura=new THREE.Mesh(new THREE.SphereGeometry(1.5,16,16), new THREE.MeshBasicMaterial({color:0x333340,transparent:true,opacity:.15,side:THREE.BackSide})); aura.position.y=1.4; s.add(aura);
      // מברשת/להב
      const brush=cyl(.05,.08,1.6,0x222,8); brush.position.set(.6,1,.3); brush.rotation.z=.3; s.add(brush);
      g.add(s);
      break; }
    default: { const b=box(1.6,2.2,1.6,PAL.brassD,.2); b.position.y=1.1; g.add(b); }
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  return g;
}

/* ---------- אתחול מנוע 3D ---------- */
function init3D(){
  const canvas=document.getElementById("game3d");
  W3.renderer=new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:"high-performance"});
  W3.renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  W3.renderer.shadowMap.enabled=true; W3.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  // ליטוש צבע ותאורה
  if(THREE.ACESFilmicToneMapping!==undefined){ W3.renderer.toneMapping=THREE.ACESFilmicToneMapping; W3.renderer.toneMappingExposure=1.15; }
  if(THREE.sRGBEncoding!==undefined){ W3.renderer.outputEncoding=THREE.sRGBEncoding; }
  W3.scene=new THREE.Scene();
  W3.camera=new THREE.PerspectiveCamera(52, 1, .1, 220);
  W3.clock=new THREE.Clock();
  resize3D();
  LM_ON_RESIZE(resize3D);
  bindControls();
  W3.ready=true;
}
function resize3D(){
  if(!W3.renderer) return;
  if(W3.mode==='combat' && typeof scheduleBattleLayout==='function'){
    W3._battleViewport=null;scheduleBattleLayout();return;
  }
  const w=window.innerWidth, h=Math.round(window.visualViewport?.height||window.innerHeight);
  W3.renderer.setSize(w,h); W3.camera.aspect=w/h; W3.camera.updateProjectionMatrix();
  if(typeof resizePostFX==="function") resizePostFX();
}

/* ---------- טעינת סביבת מחוז ---------- */
function loadEnv3D(sceneId){
  LM_DISPOSE_SCENE(W3.scene, (function(){var k=[];try{if(typeof W3!=='undefined'&&W3){if(W3._targetMark)k.push(W3._targetMark);}}catch(e){}return k})());
  W3.interactables=[]; W3.npcs=[]; W3.mixers=[]; W3.particles=[]; W3.colliders=[];
  const cfg=ENV3D[sceneId]||ENV3D.alley;
  const colorMul = clamp((G?.colorLevel||20)/60, .35, 1.35);

  // כיפת שמיים עם גרדיאנט
  const skyGeo=new THREE.SphereGeometry(120,24,16);
  const skyMat=new THREE.ShaderMaterial({
    side:THREE.BackSide,
    uniforms:{ top:{value:new THREE.Color(cfg.sky)}, bot:{value:new THREE.Color(cfg.fog)}, off:{value:12} },
    vertexShader:`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 vP; uniform vec3 top; uniform vec3 bot; uniform float off;
      void main(){ float h=normalize(vP).y; float t=clamp((h+0.15)*1.3,0.0,1.0); gl_FragColor=vec4(mix(bot,top,t),1.0);}`
  });
  W3.scene.add(new THREE.Mesh(skyGeo,skyMat));
  W3.scene.fog=new THREE.Fog(cfg.fog, 22, 75);

  // תאורה: אור-חם / צל-קר (מראה NPR עם עומק)
  // מילוי קר עדין (הצללים מקבלים גוון קריר)
  const coolFill = new THREE.Color(cfg.sky).lerp(new THREE.Color(0x5a7fb0), .5);
  const amb=new THREE.AmbientLight(coolFill, .38*colorMul + .22); W3.scene.add(amb);
  const hemi=new THREE.HemisphereLight(cfg.sky, cfg.ground, .5); W3.scene.add(hemi);
  // שמש חמה (מפתח)
  const warmSun = new THREE.Color(cfg.sun||0xffe0b0).lerp(new THREE.Color(0xffcf8a), .35);
  const sun=new THREE.DirectionalLight(warmSun, 1.25*colorMul);
  sun.position.set(10,20,8); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-36; sun.shadow.camera.right=36; sun.shadow.camera.top=36; sun.shadow.camera.bottom=-36;
  sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.08; sun.shadow.radius=5;
  W3.scene.add(sun);
  // אור אקסנט צבעוני (rim) מאחור — חזק יותר לקצוות זוהרים
  const rim=new THREE.DirectionalLight(cfg.accent||PAL.pink, .7); rim.position.set(-8,7,-13); W3.scene.add(rim);
  const pl=new THREE.PointLight(cfg.accent||PAL.pink, .7, 45); pl.position.set(0,9,2); W3.scene.add(pl);

  // רצפה עם הבלטות עדינות
  const groundGeo=new THREE.PlaneGeometry(90,90,28,28);
  const pos=groundGeo.attributes.position;
  for(let i=0;i<pos.count;i++){ pos.setZ(i, (Math.sin(pos.getX(i)*.35)+Math.cos(pos.getY(i)*.35))*.1); }
  groundGeo.computeVertexNormals();
  const gmat=mat(cfg.ground,{roughness:.95, metalness:.05});
  const ground=new THREE.Mesh(groundGeo, gmat);
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; ground.name="ground"; W3.scene.add(ground);
  W3.ground=ground;
  // טבעת ויניה כהה מסביב (עומק)
  const vig=new THREE.Mesh(new THREE.RingGeometry(30,60,32), new THREE.MeshBasicMaterial({color:cfg.fog, transparent:true, opacity:.6, side:THREE.DoubleSide}));
  vig.rotation.x=-Math.PI/2; vig.position.y=.02; W3.scene.add(vig);

  cfg.build(W3.scene);
  addAmbientParticles(cfg.accent);

  // שחקן
  W3.player=buildChar(CHAR_SPECS.eilam);
  W3.player.position.set(0,0,7);
  W3.scene.add(W3.player);
  // צל רך מתחת לשחקן (blob)
  const blob=new THREE.Mesh(new THREE.CircleGeometry(.6,16), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.28}));
  blob.rotation.x=-Math.PI/2; blob.position.y=.03; W3.player.add(blob);
  W3.playerVel={x:0,z:0};
  W3.current=sceneId;
  // מקם את המצלמה מיד מאחורי הדמות (בלי דריפט)
  W3.camera.position.set(W3.player.position.x, W3.camHeight, W3.player.position.z+W3.camDist);
  W3.camera.lookAt(W3.player.position.x, 1.4, W3.player.position.z-4);
}

const DROP3D={};
function paintDrop3D(r){ if(DROP3D[r]) return DROP3D[r]; const P=[[0,-1],[.38,-.93],[.72,-.68],[.88,-.3],[.84,.05],[.62,.42],[.36,.82],[.16,1.24],[.05,1.55],[0,1.7]]; const g=new THREE.LatheGeometry(P.map(([x,y])=>new THREE.Vector2(x*r,y*r)),14); g.userData.shared=true; return DROP3D[r]=g; }
function addInteractable(scene, x,z, icon, label, color, run, opts){
  opts=opts||{};
  const g=new THREE.Group();
  const dim=!!opts.dim; // נקודה שהמשימה בה הושלמה: בלי זוהר-משימה
  // עמוד אור זוהר
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.5,opts.tall?4.5:2.8,10,1,true),
    new THREE.MeshBasicMaterial({color:dim?0x8a8a8a:(color||PAL.gold), transparent:true, opacity:dim?.05:.22, side:THREE.DoubleSide, depthWrite:false})); // the light must not hide the face behind it
  beam.position.y=(opts.tall?2.3:1.4);
  // בסיס זוהר בקרקע
  const ringGeo=new THREE.RingGeometry(.5,.75,20);
  const ringBase=new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({color:dim?0x8a8a8a:(color||PAL.gold), transparent:true, opacity:dim?.14:.55, side:THREE.DoubleSide, depthWrite:false}));
  ringBase.rotation.x=-Math.PI/2; ringBase.position.y=.05;
  // אבן סיון מרחפת
  const marker=new THREE.Mesh(paintDrop3D(dim?.17:.27), dim?new THREE.MeshStandardMaterial({color:0x9a9a9a}):emat(color||PAL.gold,1.1));
  marker.position.y=(opts.tall?4.4:2.9);
  g.add(beam,ringBase,marker);
  // אור נקודתי עדין — רק לנקודות פעילות
  let light=null;
  if(!dim){ light=new THREE.PointLight(color||PAL.gold, .5, 9); light.position.y=(opts.tall?3.6:3.2); g.add(light); }
  if(opts.mesh) g.add(opts.mesh);
  g.position.set(x,0,z);
  scene.add(g);
  const it={group:g, marker, ringBase, beam, light, x, z, icon, label, color:color||PAL.gold, run, radius:opts.radius||2.8, fight:opts.fight, tall:opts.tall, dim, hotspotId:opts.hotspotId||null, kind:opts.kind||null, hid:opts.hid||opts.hotspotId||null, beacon:null};
  W3.interactables.push(it);
  return g;
}

function addAmbientParticles(color){
  const geo=new THREE.BufferGeometry();
  const n=90, arr=new Float32Array(n*3), spd=new Float32Array(n);
  for(let i=0;i<n;i++){ arr[i*3]=(Math.random()-.5)*60; arr[i*3+1]=Math.random()*16+.5; arr[i*3+2]=(Math.random()-.5)*60; spd[i]=.2+Math.random()*.5; }
  geo.setAttribute("position", new THREE.BufferAttribute(arr,3));
  // מרקם עגול רך לחלקיק
  let tex=null;
  try{
    const cv=document.createElement("canvas"); cv.width=cv.height=32;
    const cx=cv.getContext("2d");
    if(cx && cx.createRadialGradient){
      const grd=cx.createRadialGradient(16,16,0,16,16,16);
      grd.addColorStop(0,"rgba(255,255,255,1)"); grd.addColorStop(1,"rgba(255,255,255,0)");
      cx.fillStyle=grd; cx.fillRect(0,0,32,32);
      tex=new THREE.CanvasTexture(cv);
    }
  }catch(e){}
  const mopts={color:color||PAL.gold, size:.5, transparent:true, opacity:.55, depthWrite:false, blending:THREE.AdditiveBlending};
  if(tex) mopts.map=tex;
  const m=new THREE.PointsMaterial(mopts);
  const pts=new THREE.Points(geo,m); pts.userData.spd=spd; pts.userData.base=arr.slice();
  W3.scene.add(pts); W3.particles.push(pts);
}

/* ============================================================
   BEACON — עמוד אור זוהר מעל היעד הנוכחי (טכניקת "מגדלור")
   מושך את השחקן פיזית אל הצעד הבא בסיפור
   ============================================================ */
function clearBeacons(){
  W3.interactables.forEach(it=>{
    if(it.beacon){ it.group.remove(it.beacon); it.beacon=null; }
  });
  if(W3._exitArrow && W3.scene){ /* חץ יציאה מטופל בנפרד */ }
}
function makeBeacon(){
  const grp=new THREE.Group();
  // עמוד אור גבוה זוהר
  const pillar=new THREE.Mesh(
    new THREE.CylinderGeometry(.3,.7,14,12,1,true),
    new THREE.MeshBasicMaterial({color:0xffe27a, transparent:true, opacity:.045, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending}));
  pillar.position.y=7;
  // חץ מרחף כלפי מטה
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.3,.75,6), new THREE.MeshBasicMaterial({color:0xffe27a}));
  arrow.rotation.x=Math.PI; arrow.position.y=4.2; arrow.userData.base=4.2;
  grp.add(pillar, arrow);
  grp.userData.arrow=arrow;
  return grp;
}
function updateBeacon(){
  if(typeof W3==="undefined" || !W3.scene) return;
  clearBeacons();
  const obj = (typeof G!=="undefined" && G._objective) ? G._objective : (typeof getCurrentObjective==="function"?getCurrentObjective():null);
  if(!obj) return;
  // אם היעד באותה סצנה — האר את הנקודה
  if(obj.scene===G.scene && obj.hotspot){
    const it=W3.interactables.find(i=>i.hotspotId===obj.hotspot);
    if(it){ const b=makeBeacon(); it.group.add(b); it.beacon=b; return; }
  }
  // אם היעד בסצנה אחרת — האר את יציאת המפה
  if(obj.scene && obj.scene!==G.scene){
    const exit=W3.interactables.find(i=>i.hotspotId==="exit_map");
    if(exit){ const b=makeBeacon(); exit.group.add(b); exit.beacon=b; }
  }
}

/* ---------- אבחון ---------- */
const DBG = { on:false, lines:[] };
function dbg(msg){
  if(!DBG.on) return;
  DBG.lines.unshift(msg);
  DBG.lines=DBG.lines.slice(0,8);
  const el=document.getElementById("dbg-panel");
  if(el){ el.textContent=DBG.lines.join("\n"); }
}
function toggleDbg(){
  DBG.on=!DBG.on;
  const el=document.getElementById("dbg-panel");
  if(el) el.classList.toggle("on", DBG.on);
  dbg("אבחון פעיל. THREE="+(typeof THREE!=="undefined")+" mode="+W3.mode);
}

/* ---------- שליטה ---------- */
function bindControls(){
  W3.ray=new THREE.Raycaster();
  // מקלדת — על document (עובד תמיד, לא תלוי פוקוס)
  document.addEventListener("keydown", e=>{
    const k=e.key.toLowerCase();
    W3.keys[k]=true;
    if(["arrowup","arrowdown","arrowleft","arrowright"].includes(k) && W3.mode==="explore") e.preventDefault();
    if((k===" "||k==="e"||k==="enter") && canControl()){ e.preventDefault(); tryInteract(); }
    if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) W3.walkTarget=null;
  });
  document.addEventListener("keyup", e=>{ W3.keys[e.key.toLowerCase()]=false; });

  const canvas=document.getElementById("game3d");
  function worldClick(clientX, clientY){
    if(!canControl()){ return; }
    const r=canvas.getBoundingClientRect();
    const nx=((clientX-r.left)/r.width)*2-1, ny=-((clientY-r.top)/r.height)*2+1;
    W3.ray.setFromCamera({x:nx,y:ny}, W3.camera);
    // נקודות אינטראקציה
    let hitInteract=null, bestD=1e9;
    W3.interactables.forEach(it=>{
      if(!it.group) return;
      const hits=W3.ray.intersectObject(it.group, true);
      if(hits.length && hits[0].distance<bestD){ bestD=hits[0].distance; hitInteract=it; }
    });
    if(hitInteract){ walkTo(hitInteract.x, hitInteract.z, hitInteract); return; }
    // קרקע
    if(W3.ground){
      const g=W3.ray.intersectObject(W3.ground);
      if(g.length){ const p=g[0].point; walkTo(clamp(p.x,-60,60), clamp(p.z,-60,60), null); return; }
    }
    // גיבוי: אם ה-ray לא פגע בקרקע, חשב הטלה למישור y=0
    const ro=W3.ray.ray;
    if(ro.direction.y!==0){ const t=-ro.origin.y/ro.direction.y; if(t>0){ const px=ro.origin.x+ro.direction.x*t, pz=ro.origin.z+ro.direction.z*t; walkTo(clamp(px,-60,60), clamp(pz,-60,60), null); } }
  }
  // גם click רגיל (הכי אמין) וגם pointer לניידים
  let downX=0,downY=0,downT=0,moved=false;
  // סיבוב מצלמה בעכבר: קליק ימני + גרירה => סיבוב 360°
  let rotating=false, rotLastX=0;
  // מבטל תפריט קליק-ימני בכל העולם (לא רק על הקנבס) — כשמשחקים בעולם התלת-ממדי
  const blockCtx=e=>{ if(W3.mode==="explore" || W3.mode==="combat"){ e.preventDefault(); return false; } };
  canvas.addEventListener("contextmenu", blockCtx);
  window.addEventListener("contextmenu", blockCtx);
  // גרירה ברמת document כדי שהסיבוב ימשיך גם אם העכבר יוצא מהקנבס
  const onRotMove=e=>{
    if(!rotating) return;
    const dx=e.clientX-rotLastX; rotLastX=e.clientX;
    W3.autoCameraHoldUntil=Date.now()+2500;
    W3.camYaw = (W3.camYaw||0) - dx*0.008; // רגישות סיבוב
  };
  const onRotUp=e=>{
    if(rotating){ rotating=false; document.removeEventListener("pointermove",onRotMove); document.removeEventListener("pointerup",onRotUp); }
  };
  // Mobile inspection uses the existing yaw and follow delay; movement stays unchanged.
  const turnTouchCamera=dx=>{
    if(W3.mode!=="explore"||typeof canControl!=="function"||!canControl())return;
    W3.autoCameraHoldUntil=Date.now()+2500;
    W3.camYaw=(W3.camYaw||0)-dx*0.008;
  };
  bindTouchDestination27(canvas,worldClick,turnTouchCamera);
  canvas.addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch"||e.pointerType==="pen")return;
    if(e.button===2){ // קליק ימני — התחל סיבוב
      rotating=true; rotLastX=e.clientX;
      document.addEventListener("pointermove",onRotMove);
      document.addEventListener("pointerup",onRotUp);
      e.preventDefault(); return;
    }
    downX=e.clientX; downY=e.clientY; downT=Date.now(); moved=false; dbg("👆 מגע על המסך");
  });
  canvas.addEventListener("pointermove",e=>{
    if(e.pointerType==="touch"||e.pointerType==="pen")return;
    if(rotating) return;
    if(Math.hypot(e.clientX-downX,e.clientY-downY)>12) moved=true;
  });
  canvas.addEventListener("pointerup",e=>{
    if(e.pointerType==="touch"||e.pointerType==="pen")return;
    if(e.button===2 || rotating){ return; }
    if(!moved && Date.now()-downT<600){ dbg("👆 שחרור - הליכה"); worldClick(e.clientX, e.clientY); }
  });
  canvas.addEventListener("pointercancel",()=>{ rotating=false; });
  // fallback click (במקרה ש-pointer events לא נתמכים)
  canvas.addEventListener("click",e=>{ if(e.__handled) return; /* נטפל רק אם pointerup לא טיפל */ });

  // D-Pad
  function dpadBtn(id,kx,kz){ const b=document.getElementById(id); if(!b){ return; } // חצים הוסרו — שליטה במגע/מקלדת
    const set=(v)=>{ W3.dpad=W3.dpad||{x:0,z:0}; if(kx!==0)W3.dpad.x=v?kx:0; if(kz!==0)W3.dpad.z=v?kz:0; if(v)W3.walkTarget=null; if(v&&typeof noteActivity==="function")noteActivity(); };
    b.addEventListener("pointerdown",e=>{e.preventDefault();set(1);});
    b.addEventListener("pointerup",e=>{e.preventDefault();set(0);});
    b.addEventListener("pointerleave",()=>set(0));
    b.addEventListener("pointercancel",()=>set(0));
    b.addEventListener("mousedown",e=>{e.preventDefault();set(1);});
    b.addEventListener("mouseup",()=>set(0));
    b.addEventListener("mouseleave",()=>set(0));
  }
  // חצי תנועה על המסך הוסרו — התנועה במגע (לחיצה על הרצפה) ובמקלדת (WASD/חצים)

  const actBtn=document.getElementById("act-btn");
  if(actBtn){
    let lastFire=0;
    const fire=e=>{ if(e){e.preventDefault(); e.stopPropagation();}
      dbg("🔘 כפתור פעולה נלחץ ("+(e?e.type:"?")+")");
      const now=Date.now(); if(now-lastFire<400){ dbg("(דחייה - לחיצה כפולה)"); return; } lastFire=now;
      tryInteract(); };
    actBtn.addEventListener("pointerdown",fire);
    actBtn.addEventListener("click",fire);
    dbg("✓ כפתור פעולה חובר");
  } else { dbg("✗ כפתור פעולה לא נמצא!"); }
}
// מחשב את נקודת האינטראקציה הקרובה ביותר עכשיו (לא תלוי בלולאה)
function computeNearest(){
  if(!W3.player) return null;
  let best=1e9, res=null;
  W3.interactables.forEach(it=>{
    const d=Math.hypot(it.x-W3.player.position.x, it.z-W3.player.position.z);
    if(d<(it.radius||2.8) && d<best){ best=d; res=it; }
  });
  return res;
}
function canControl(){
  // v0.12.9: הליכה מותרת גם בזמן דיאלוג לא-קרבי (בעיר).
  // הדיאלוג נשאר פתוח; רק תפריט/מפה/קרב חוסמים תנועה.
  const dlgOpen = !document.getElementById("dialog-layer").classList.contains("hidden");
  const combatDlg = document.body.classList.contains("in-combat");
  return W3.mode==="explore"
    && !document.body.classList.contains('lm-cinematic-active')
    && document.getElementById('modal').classList.contains('hidden')
    && (!dlgOpen || (!combatDlg && document.body.classList.contains("lm-walk-in-dialog")))
    && document.getElementById("menu-screen").classList.contains("hidden")
    && document.getElementById("map-screen").classList.contains("hidden")
    && document.getElementById("combat-screen").classList.contains("hidden");
}
// Compact alley: one boundary shared by movement, destinations and scenery.
function alleyBounds16(){return {x:20,z:18};}
function exploreBounds16(){
 return W3.mode==='explore'&&W3.current==='alley'?alleyBounds16():null;
}
function walkTo(x,z,interact){
  const bounds=exploreBounds16();
  if(bounds){x=clamp(x,-bounds.x+.2,bounds.x-.2);z=clamp(z,-bounds.z+.2,bounds.z-.2);}
  W3.walkTarget={x,z};
  W3.walkInteract=interact;
  if(W3.scene){
    if(W3._targetMark){ W3.scene.remove(W3._targetMark); }
    const ring=new THREE.Mesh(new THREE.RingGeometry(.3,.5,20), new THREE.MeshBasicMaterial({color:interact?PAL.pink:PAL.cyan, transparent:true, opacity:.9, side:THREE.DoubleSide}));
    ring.rotation.x=-Math.PI/2; ring.position.set(x,.08,z);
    ring.userData.born=W3.t2||0;
    W3.scene.add(ring); W3._targetMark=ring;
  }
}

let nearest=null;
function updatePlayer(dt){
  if(!W3.player) return;
  const bounds=exploreBounds16();
  // Recover positions from older sessions outside the new playable district.
  if(bounds&&(Math.abs(W3.player.position.x)>bounds.x||Math.abs(W3.player.position.z)>bounds.z)){
    W3.player.position.x=clamp(W3.player.position.x,-bounds.x+.2,bounds.x-.2);
    W3.player.position.z=clamp(W3.player.position.z,-bounds.z+.2,bounds.z-.2);
    if(blocked(W3.player.position.x,W3.player.position.z)){W3.player.position.x=0;W3.player.position.z=7;}
    W3.walkTarget=null;W3.walkInteract=null;
  }
  let ix=0, iz=0;
  // מקלדת — ישיר: למעלה=קדימה (‑Z), למטה=אחורה (+Z), שמאל=‑X, ימין=+X
  if(W3.keys["w"]||W3.keys["arrowup"]) iz-=1;
  if(W3.keys["s"]||W3.keys["arrowdown"]) iz+=1;
  if(W3.keys["a"]||W3.keys["arrowleft"]) ix-=1;
  if(W3.keys["d"]||W3.keys["arrowright"]) ix+=1;
  if(W3.dpad){ ix+=W3.dpad.x; iz+=W3.dpad.z; }
  ix+=W3.joy.x; iz+=W3.joy.z;

  let usingManual = (Math.abs(ix)+Math.abs(iz))>0.05;
  let wx=0, wz=0;

  if(usingManual){
    W3.walkTarget=null;
    const mag=Math.hypot(ix,iz); if(mag>1){ ix/=mag; iz/=mag; }
    // תנועה יחסית למצלמה: אחרי שמסובבים מצלמה, ↑ תמיד זז "קדימה במסך" ולא לפי צירי העולם.
    // ix = ימין/שמאל במסך, iz = למטה/למעלה במקלדת; לכן קדימה הוא -iz.
    const yaw=W3.camYaw||0;
    const forwardX=-Math.sin(yaw), forwardZ=-Math.cos(yaw);
    const rightX=Math.cos(yaw), rightZ=-Math.sin(yaw);
    const forwardAmount=-iz;
    wx=rightX*ix + forwardX*forwardAmount;
    wz=rightZ*ix + forwardZ*forwardAmount;
    const wmag=Math.hypot(wx,wz); if(wmag>1){ wx/=wmag; wz/=wmag; }
  } else if(W3.walkTarget){
    const dx=W3.walkTarget.x-W3.player.position.x, dz=W3.walkTarget.z-W3.player.position.z;
    const dist=Math.hypot(dx,dz);
    if(dist<0.4){
      const it=W3.walkInteract;
      W3.walkTarget=null; W3.walkInteract=null;
      if(it){ setTimeout(()=>{ if(canControl()){ SFX.click(); it.run(); } }, 60); }
    } else {
      wx=dx/dist; wz=dz/dist;
    }
  }

  /* 0.51: the body has weight. It gathers speed and brakes instead of switching on and off; the
     stick decides between a stroll and a run, and a tapped destination is reached at a walk. */
  const vel=W3.vel||(W3.vel={x:0,z:0}), top=6.8;
  let want=Math.min(1,Math.hypot(wx,wz)); if(want>.02){ const n=Math.hypot(wx,wz); wx/=n; wz/=n; }
  if(W3.walkTarget&&!usingManual) want=Math.min(1,(1.1+Math.hypot(W3.walkTarget.x-W3.player.position.x,W3.walkTarget.z-W3.player.position.z)*2.6)/top);
  else if(usingManual) want=want<.55?want*.62:.34+(want-.55)/.45*.66;
  { const tx=want>.02?wx*top*want:0, tz=want>.02?wz*top*want:0, gain=want>.02?7.5:11, k=1-Math.exp(-gain*Math.min(.05,dt)); vel.x+=(tx-vel.x)*k; vel.z+=(tz-vel.z)*k; }
  if(want<=.02&&Math.hypot(vel.x,vel.z)<.12){ vel.x=0; vel.z=0; }
  const moving=(Math.abs(vel.x)+Math.abs(vel.z))>0.02;
  if(moving){
    if(want<=.02){ const n=Math.hypot(vel.x,vel.z); wx=vel.x/n; wz=vel.z/n; }
    // תנועה עם בדיקת התנגשות בכל ציר בנפרד (מאפשר החלקה לאורך קיר)
    const nx=W3.player.position.x+vel.x*dt;
    const nz=W3.player.position.z+vel.z*dt;
    if(!blocked(nx, W3.player.position.z)) W3.player.position.x=clamp(nx,-60,60); else vel.x*=.5;
    if(!blocked(W3.player.position.x, nz)) W3.player.position.z=clamp(nz,-60,60); else vel.z*=.5;
    // כיוון פנים לכיוון התנועה
    const targetRot=Math.atan2(wx,wz);
    let d=targetRot-W3.player.rotation.y; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI;
    if(want>.02) W3.player.rotation.y += d*Math.min(1,dt*(Math.abs(d)>2?9:12));
    W3.t+=dt*11;
    // Visible gait is updated from measured movement by lmIdleLife.
  }

  // מציאת אינטראקציה קרובה
  nearest=null; let best=1e9;
  W3.interactables.forEach(it=>{
    const d=Math.hypot(it.x-W3.player.position.x, it.z-W3.player.position.z);
    if(d<it.radius && d<best){ best=d; nearest=it; }
  });
  const hint=document.getElementById("act-hint"), btn=document.getElementById("act-btn");
  if(btn){
    if(nearest){ btn.classList.remove("dim");
      // אייקון + פועל לפי סוג האינטראקציה
      let k=nearest.kind;
      const nid=nearest.hid||nearest.id||"";
      if(nid.indexOf("eyespot")===0){ k="eye"; }
      else if(nid.indexOf("mirrorspot")===0){ k="mirror"; }
      const kindIcon={talk:"💬", ex:"🔍", fight:"⚔️", exit:"🗺️", art:"🎨", mural:"🎨", eye:"👁️", mirror:"🪞", shop:"🛒"}[k] || nearest.icon;
      const kindVerb={talk:"לדבר:", ex:"להסתכל:", fight:"לקרב:", exit:"למפה:", art:"לצייר:", mural:"לצייר:", eye:"להדביק עין:", mirror:"לתלות מראה:", shop:"לקנות:"}[k] || "";
      actIcon57(btn,kindIcon);
      if(hint){ hint.textContent=(kindVerb?kindVerb+" ":"")+String(nearest.label).replace(/\s*\((קרב|בוס)\)\s*$/,""); hint.classList.add("show"); } }
    else { btn.classList.add("dim"); actIcon57(btn,"👣"); if(hint) hint.classList.remove("show"); }
  }
}
// the picture on the action button: written only when it changes, drawn by our own hand when there is a drawing
function actIcon57(btn,e){ const i=btn.querySelector(".ic"); if(!i||i.dataset.k===e) return; i.dataset.k=e; const d=window.LM57I&&LM57I.of(e); if(d) i.innerHTML=d; else i.textContent=e; }
// בדיקת התנגשות מול מכשולים (קירות/בניינים)
function blocked(x,z){
  const bounds=exploreBounds16();
  if(bounds&&(Math.abs(x)>bounds.x||Math.abs(z)>bounds.z))return true;
  for(const c of W3.colliders){
    if(x > c.x-c.hw-0.5 && x < c.x+c.hw+0.5 && z > c.z-c.hd-0.5 && z < c.z+c.hd+0.5) return true;
  }
  return false;
}
function tryInteract(){
  if(!canControl())return;
  if(typeof noteActivity==="function") noteActivity();
  const target = nearest || computeNearest();
  dbg("לחיצת פעולה. יעד="+(target?target.label:"אין")+" canControl="+canControl());
  if(target && target.run){
    try{ SFX.click(); }catch(e){}
    try{ dbg("מפעיל: "+target.label); target.run(); dbg("run OK"); }catch(e){ dbg("שגיאה: "+e.message); console.error("interact run error:", e); }
  } else {
    dbg("אין יעד קרוב. מיקום=("+(W3.player?W3.player.position.x.toFixed(1)+","+W3.player.position.z.toFixed(1):"?")+")");
  }
}


/* --- camera clearance -------------------------------------------------
   The player can legally walk anywhere in [-34,34] not blocked by a
   collider (see updatePlayer). In every one of the 17 districts, dozens
   of reachable spots put a wall between the player and the follow
   camera - nothing here ever checked for that, so from inside the wall
   you saw its back face and it looked like it had vanished.

   Shortening only the horizontal boom while still aiming for the full
   camY height turns the sightline nearly vertical once the boom is very
   short, which then clips overhangs and rooftop ledges near the hero
   that the original, shallower sightline never touched. So the height
   target is pulled down in the same proportion as the boom: at full
   reach the camera sits at the normal follow height; pinned all the way
   in, it settles near eye level instead of looking straight up through
   a ledge. Returns {reach, camY} - both feed updateCamera's easing. */
var LM_CAM={meshes:null,stamp:-1,ray:null,a:null,b:null,dir:null};
function lmCameraClearance(px,pz,yaw,rawReach,rawCamY){
  var eye=1.4;
  try{
    if(typeof THREE==='undefined'||!W3||!W3.scene||!W3.player) return {reach:rawReach,camY:rawCamY};
    if(LM_CAM.stamp!==W3.scene.children.length||!LM_CAM.meshes){
      LM_CAM.meshes=[]; LM_CAM.stamp=W3.scene.children.length;
      W3.scene.traverse(function(o){
        if(!o.isMesh||!o.visible) return;
        if(W3.player.getObjectById(o.id)) return;      // never the hero's own body
        var m=o.material;
        if(m&&(m.transparent||m.opacity<1||m.side===THREE.BackSide)) return; // glow rings, outlines, markers
        LM_CAM.meshes.push(o);
      });
    }
    if(!LM_CAM.meshes.length) return {reach:rawReach,camY:rawCamY};
    if(!LM_CAM.ray){ LM_CAM.ray=new THREE.Raycaster(); LM_CAM.a=new THREE.Vector3(); LM_CAM.b=new THREE.Vector3(); LM_CAM.dir=new THREE.Vector3(); }
    var r=rawReach;
    for(var iter=0; iter<4; iter++){
      var f=r/rawReach;                 // same fraction drives both distance and height
      var y=eye+(rawCamY-eye)*f;
      LM_CAM.a.set(px,eye,pz);
      LM_CAM.b.set(px+Math.sin(yaw)*r, y, pz+Math.cos(yaw)*r);
      LM_CAM.dir.copy(LM_CAM.b).sub(LM_CAM.a);
      var full=LM_CAM.dir.length();
      if(full<0.01) return {reach:r,camY:y};
      LM_CAM.dir.divideScalar(full);
      LM_CAM.ray.camera=W3.camera;
      LM_CAM.ray.set(LM_CAM.a,LM_CAM.dir);
      LM_CAM.ray.far=full;
      var hits=LM_CAM.ray.intersectObjects(LM_CAM.meshes,false);
      if(!hits.length) return {reach:r,camY:y};
      var usable=Math.max(0, hits[0].distance-0.45);
      var next=r*Math.max(0,usable/full);
      if(next>=r-0.02){ r=Math.max(0.6,next); break; }   // no more progress; stop rather than loop
      r=Math.max(0.6, next);
    }
    var ff=r/rawReach;
    return {reach:r, camY:eye+(rawCamY-eye)*ff};
  }catch(e){ return {reach:rawReach,camY:rawCamY}; }
}

function updateCamera(dt){
  if(!W3.player||!W3.camera||W3.mode!=='explore')return;
  dt=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));
  const px=W3.player.position.x, pz=W3.player.position.z;
  // Follow tap-to-walk from behind, through the existing camera update only.
  // Screen-relative joystick/keyboard steering keeps its reference frame stable.
  const keys=W3.keys||{},joy=W3.joy||{},pad=W3.dpad||{};
  const steering=Object.values(keys).some(Boolean)||Math.abs(joy.x||0)+Math.abs(joy.z||0)+Math.abs(pad.x||0)+Math.abs(pad.z||0)>.02;
  const still=typeof LivingFX!=='undefined'&&LivingFX.reduced();
  if(W3.mode==='explore'&&W3.walkTarget&&!steering&&!still&&Date.now()>(W3.autoCameraHoldUntil||0)&&typeof canControl==='function'&&canControl()){
    const dx=W3.walkTarget.x-px,dz=W3.walkTarget.z-pz;
    if(Math.hypot(dx,dz)>1){
      const desired=Math.atan2(-dx,-dz),current=W3.camYaw||0;
      const delta=Math.atan2(Math.sin(desired-current),Math.cos(desired-current));
      const step=Math.min(.05,Math.max(0,dt));
      W3.camYaw=current+Math.max(-step*.85,Math.min(step*.85,delta*(1-Math.exp(-2*step))));
    }
  }
  // 0.51: running sideways, the camera drifts round behind you, so you see where you are going.
  if(steering&&!still&&Date.now()>(W3.autoCameraHoldUntil||0)&&Math.abs(joy.x||0)>.3) W3.camYaw=(W3.camYaw||0)-Math.sign(joy.x)*(Math.abs(joy.x)-.3)*1.15*dt;
  const yaw=W3.camYaw||0;
  // המצלמה מקיפה את השחקן לפי הזווית (קליק ימני + גרירה מסובב)
  // Mobile framing belongs to this camera update; stored camera distances stay unchanged.
  const phone=typeof matchMedia==='function' && matchMedia('(max-width:1024px), (max-width:1366px) and (pointer:coarse)').matches;
  const explore=W3.mode==='explore';
  const aspect=Math.max(.2,W3.camera.aspect||1);
  if(explore){
    if(W3.camera.userData.exploreBaseFov===undefined)W3.camera.userData.exploreBaseFov=W3.camera.fov;
    const base=W3.camera.userData.exploreBaseFov;
    const horizontal=2*Math.atan(Math.tan(base*Math.PI/360)*(16/9));
    const fov=phone?Math.min(60,2*Math.atan(Math.tan(horizontal/2)/aspect)*180/Math.PI):base;
    if(Math.abs(W3.camera.fov-fov)>.01){W3.camera.fov=fov;W3.camera.updateProjectionMatrix();}
  }
  const scale=phone&&explore?.8:1; // 0.50: the hero was under 8% of the screen height on a phone
  const rawCamY=W3.camHeight*(phone&&explore?.62:1);
  const eyes=window.LM55S&&LM55S.on?LM55S:null;
  if(eyes&&!steering&&!still&&(W3.camLift||0)>.35&&Date.now()>(W3.autoCameraHoldUntil||0)) W3.camYaw=yaw+eyes.swing(px,pz,yaw)*dt; // a wall right behind you: drift round to the open side
  const cl=lmCameraClearance(px,pz,yaw,W3.camDist*scale,rawCamY);
  const cx=px + Math.sin(yaw)*cl.reach;
  const cz=pz + Math.cos(yaw)*cl.reach;
  const k=1-Math.exp(-dt*6); // Consistent follow smoothing across frame rates.
  W3.camera.position.x += (cx-W3.camera.position.x)*k;
  W3.camera.position.z += (cz-W3.camera.position.z)*k;
  W3.camera.position.y += (cl.camY-W3.camera.position.y)*k;
  if(eyes) eyes.hold(W3.camera.position,px,pz);
  const lift=W3.camLift=(W3.camLift||0)+((cl.lift||0)-(W3.camLift||0))*Math.min(1,k*1.8), ahead=4*(1-lift)+.1*lift;
  // מביט אל נקודה מעט לפני השחקן, בכיוון ההפוך לזווית
  W3.camera.lookAt(px - Math.sin(yaw)*ahead, 1.4-.35*lift, pz - Math.cos(yaw)*ahead);
}

/* ---------- לולאת רינדור ---------- */
/* ============================================================
   POST-FX — עיבוד תמונה שנותן זהות ויזואלית "אינדי 2026"
   bloom עדין על אזורים בהירים + ויניה + גרעין פילם + דירוג צבע
   מיושם בליבת Three בלבד (בלי EffectComposer) — עמיד ל-r128
   ============================================================ */
const POST = { on:true, ready:false };
function initPostFX(){
  if(POST.ready || !W3.renderer) return;
  try{
    const w=window.innerWidth, h=window.innerHeight;
    // רינדור מטרות
    POST.rtScene=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    // מטרות זוהר בחצי רזולוציה
    POST.rtBrightA=new THREE.WebGLRenderTarget(w/2,h/2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    POST.rtBrightB=new THREE.WebGLRenderTarget(w/2,h/2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    POST.scene=new THREE.Scene();
    POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const quad=new THREE.PlaneGeometry(2,2);
    // 1) חילוץ אזורים בהירים
    POST.brightMat=new THREE.ShaderMaterial({
      uniforms:{ tDiffuse:{value:null}, threshold:{value:0.62} },
      vertexShader:POST_VS,
      fragmentShader:`uniform sampler2D tDiffuse; uniform float threshold; varying vec2 vUv;
        void main(){ vec4 c=texture2D(tDiffuse,vUv); float l=dot(c.rgb,vec3(.299,.587,.114));
          float k=smoothstep(threshold,threshold+0.25,l); gl_FragColor=vec4(c.rgb*k,1.0); }`
    });
    // 2) טשטוש (blur) לגאוסיאן בשני צירים
    POST.blurMat=new THREE.ShaderMaterial({
      uniforms:{ tDiffuse:{value:null}, dir:{value:new THREE.Vector2(1,0)}, res:{value:new THREE.Vector2(w/2,h/2)} },
      vertexShader:POST_VS,
      fragmentShader:`uniform sampler2D tDiffuse; uniform vec2 dir; uniform vec2 res; varying vec2 vUv;
        void main(){ vec2 px=dir/res; vec4 sum=vec4(0.0);
          sum+=texture2D(tDiffuse,vUv)*0.227;
          sum+=texture2D(tDiffuse,vUv+px*1.3846)*0.316;
          sum+=texture2D(tDiffuse,vUv-px*1.3846)*0.316;
          sum+=texture2D(tDiffuse,vUv+px*3.2308)*0.070;
          sum+=texture2D(tDiffuse,vUv-px*3.2308)*0.070;
          gl_FragColor=sum; }`
    });
    // 3) הרכבה סופית: תמונה + זוהר + ויניה + גרעין + דירוג + פוסטריזציה עדינה
    POST.compMat=new THREE.ShaderMaterial({
      uniforms:{
        tDiffuse:{value:null}, tBloom:{value:null}, time:{value:0},
        bloomStr:{value:0.7}, grain:{value:0.055}, vignette:{value:0.9},
        warm:{value:0.06}, posterize:{value:18.0}
      },
      vertexShader:POST_VS,
      fragmentShader:`
        uniform sampler2D tDiffuse; uniform sampler2D tBloom; uniform float time;
        uniform float bloomStr; uniform float grain; uniform float vignette; uniform float warm; uniform float posterize;
        varying vec2 vUv;
        float rand(vec2 co){ return fract(sin(dot(co.xy,vec2(12.9898,78.233)))*43758.5453); }
        void main(){
          vec3 col=texture2D(tDiffuse,vUv).rgb;
          vec3 bloom=texture2D(tBloom,vUv).rgb;
          col+=bloom*bloomStr;
          // דירוג צבע חמים-קריר עדין (highlights חמים, shadows קרירים)
          float l=dot(col,vec3(.299,.587,.114));
          col.r+=warm*(l);
          col.b+=warm*0.6*(1.0-l);
          // פוסטריזציה עדינה (מראה מצויר/סקיצה)
          col=floor(col*posterize)/posterize;
          // ויניה
          vec2 uv=vUv-0.5; float vig=1.0-dot(uv,uv)*vignette;
          col*=clamp(vig,0.0,1.0);
          // גרעין פילם
          float g=(rand(vUv+fract(time))-0.5)*grain;
          col+=g;
          gl_FragColor=vec4(col,1.0);
        }`
    });
    POST.quadMesh=new THREE.Mesh(quad, POST.compMat);
    POST.scene.add(POST.quadMesh);
    POST.ready=true;
  }catch(e){ console.error("initPostFX failed, falling back to direct render:", e); POST.on=false; }
}
const POST_VS=`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`;
function resizePostFX(){
  if(!POST.ready) return;
  const w=window.innerWidth,h=window.innerHeight;
  POST.rtScene.setSize(w,h);
  POST.rtBrightA.setSize(w/2,h/2); POST.rtBrightB.setSize(w/2,h/2);
  if(POST.blurMat) POST.blurMat.uniforms.res.value.set(w/2,h/2);
}
function renderWithPost(){
  const r=W3.renderer;
  // fallback אם אין תמיכה מלאה ברינדור-מטרות (למשל בבדיקות)
  if(!POST.on || typeof r.setRenderTarget!=="function"){ r.render(W3.scene,W3.camera); return; }
  if(!POST.ready){ initPostFX(); if(!POST.ready){ r.render(W3.scene,W3.camera); return; } }
  // 1) סצנה -> rtScene
  r.setRenderTarget(POST.rtScene); r.clear(); r.render(W3.scene,W3.camera);
  // 2) חילוץ בהירים -> rtBrightA
  POST.brightMat.uniforms.tDiffuse.value=POST.rtScene.texture;
  POST.quadMesh.material=POST.brightMat; r.setRenderTarget(POST.rtBrightA); r.clear(); r.render(POST.scene,POST.cam);
  // 3) blur אופקי A->B, אנכי B->A
  POST.blurMat.uniforms.tDiffuse.value=POST.rtBrightA.texture; POST.blurMat.uniforms.dir.value.set(1,0);
  POST.quadMesh.material=POST.blurMat; r.setRenderTarget(POST.rtBrightB); r.clear(); r.render(POST.scene,POST.cam);
  POST.blurMat.uniforms.tDiffuse.value=POST.rtBrightB.texture; POST.blurMat.uniforms.dir.value.set(0,1);
  r.setRenderTarget(POST.rtBrightA); r.clear(); r.render(POST.scene,POST.cam);
  // 4) הרכבה סופית -> מסך
  POST.compMat.uniforms.tDiffuse.value=POST.rtScene.texture;
  POST.compMat.uniforms.tBloom.value=POST.rtBrightA.texture;
  POST.compMat.uniforms.time.value=(W3.t2||0);
  POST.quadMesh.material=POST.compMat; r.setRenderTarget(null); r.clear(); r.render(POST.scene,POST.cam);
}

function animate3D(){
  W3.raf=requestAnimationFrame(animate3D);
  try{
    const dt=Math.min(W3.clock.getDelta(), .05);
    W3.t2=(W3.t2||0)+dt;
    if(W3.mode==="explore"){
      updatePlayer(dt);
      updateCamera(dt);
    }
    animate3DBody(dt);
    renderWithPost();
  }catch(e){
    if(!W3._loggedErr){ W3._loggedErr=true; console.error("animate3D error (loop continues):", e); }
  }
}
/* [feature] Idle life: actors that carry userData.parts on the root (player, party,
   combat actors) were skipped by the interactable-only idle pass below. */
// World pose owner. WeakMap state is visual-only and never enters a saved game.
const WorldPoseState=new WeakMap();
function lmIdleLife(dt){
  if(typeof W3==='undefined'||W3.mode!=='explore'||!W3.scene)return;
  const step=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));
  const still=typeof LivingFX!=='undefined'&&LivingFX.reduced();
  const actors=new Set();
  if(W3.player)actors.add(W3.player);
  for(const it of W3.interactables||[])if(it.group){
    for(const child of it.group.children)if(child.userData&&child.userData.parts)actors.add(child);
  }
  for(const n of W3.npcs||[])if(n)actors.add(n.group||n);
  let index=0;
  for(const actor of actors){
    const p=actor.userData&&actor.userData.parts;if(!p)continue;
    let state=WorldPoseState.get(actor);
    if(!state){state={x:actor.position.x,z:actor.position.z,phase:0,time:index*1.37,blend:0,torsoZ:p.torso.rotation.z,headY:p.head.rotation.y};WorldPoseState.set(actor,state);}
    index++;
    const travel=Math.hypot(actor.position.x-state.x,actor.position.z-state.z);
    state.x=actor.position.x;state.z=actor.position.z;state.time+=step;
    const moving=travel>.001&&travel<2;
    state.blend+=(Number(moving&&!still)-state.blend)*(1-Math.exp(-14*step));
    if(moving)state.phase+=travel*1.5;
    const gait=still?0:Math.sin(state.phase)*.62*state.blend;
    const breath=still?0:Math.sin(state.time*1.9)*.028*(1-state.blend);
    p.legL.rotation.x=gait;p.legR.rotation.x=-gait;
    const arm=still?0:Math.sin(state.time*1.4)*.055*(1-state.blend);
    p.armL.rotation.x=-gait*.75+arm;p.armR.rotation.x=gait*.75-arm;
    p.torso.scale.y=1+breath;
    p.torso.rotation.z=state.torsoZ+(still?0:Math.sin(state.time*.95)*.018*(1-state.blend));
    p.head.rotation.y=state.headY+(still?0:Math.sin(state.time*.7)*.065*(1-state.blend));
    // Animate joints only: world positions, hotspots and collisions remain unchanged.
  }
}
// World guidance only: retain all hotspots and picking geometry; soften side lights on phones.
function worldGuidanceStrength(it,phone){
  if(!phone||W3.mode!=='explore'||!W3.player)return 1;
  if(it.beacon)return 1;
  const distance=Math.hypot(it.x-W3.player.position.x,it.z-W3.player.position.z);
  return distance<(it.radius||2.8)?0.5:0.12;
}
// NPC facing is visual-only: rotate the actor, never its hotspot parent.
const WorldFacing16=new WeakMap();
const WorldFacingPoint16=new THREE.Vector3();
const WorldFacingTarget16=new THREE.Vector3();
function faceNearbyActors16(dt){
 if(W3.mode!=='explore'||!W3.player||!W3.scene)return;
 const step=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));
 const still=typeof LivingFX!=='undefined'&&LivingFX.reduced();
 W3.player.getWorldPosition(WorldFacingPoint16);
 const actors=new Set();
 for(const it of W3.interactables||[]){
   if(!it.group)continue;
   for(const actor of it.group.children)if(actor!==W3.player&&actor.userData&&actor.userData.parts)actors.add(actor);
 }
 for(const actor of actors){
   let state=WorldFacing16.get(actor);
   if(!state){state={home:actor.rotation.y,engaged:false};WorldFacing16.set(actor,state);}
   actor.getWorldPosition(WorldFacingTarget16);
   const distance=Math.hypot(WorldFacingTarget16.x-WorldFacingPoint16.x,WorldFacingTarget16.z-WorldFacingPoint16.z);
   state.engaged=distance<(state.engaged?7:6);
   let yaw=state.home;
   if(state.engaged&&distance>.2){
     WorldFacingTarget16.copy(WorldFacingPoint16);
     if(actor.parent)actor.parent.worldToLocal(WorldFacingTarget16);
     yaw=Math.atan2(WorldFacingTarget16.x-actor.position.x,WorldFacingTarget16.z-actor.position.z);
   }
   const delta=Math.atan2(Math.sin(yaw-actor.rotation.y),Math.cos(yaw-actor.rotation.y));
   actor.rotation.y+=delta*(still?1:1-Math.exp(-5*step));
 }
}
function animate3DBody(dt){
  if(typeof LivingFX!=="undefined")LivingFX.update(dt);
  lmIdleLife(dt);
  faceNearbyActors16(dt);
  // ריחוף וסיבוב סמנים + פעימת זוהר
  const phoneGuidance=typeof matchMedia==='function'&&matchMedia('(max-width:1024px), (pointer:coarse)').matches;
  W3.interactables.forEach((it,i)=>{
    // Actor poses are handled once by lmIdleLife above.
    if(!it.marker) return;
    it.marker.position.y=(it.tall?4.4:2.9)+Math.sin(W3.t2*2+i)*.2;
    it.marker.rotation.y+=dt*1.4;
    const pulse=.8+Math.sin(W3.t2*3+i)*.25;
    if(it.marker.material && it.marker.material.emissiveIntensity!==undefined) it.marker.material.emissiveIntensity=pulse;
    const guidance=worldGuidanceStrength(it,phoneGuidance);
    if(it.ringBase && it.ringBase.material) it.ringBase.material.opacity=(.4+Math.sin(W3.t2*3+i)*.2)*guidance;
    if(it.beam&&it.beam.material)it.beam.material.opacity=(it.dim?.05:.22)*guidance;
    if(it.light)it.light.intensity=.5*guidance;
    // ביקון יעד — חץ מרחף
    if(it.beacon && it.beacon.userData.arrow){
      const ar=it.beacon.userData.arrow;
      ar.position.y=ar.userData.base+Math.sin(W3.t2*3)*.4;
      ar.rotation.y+=dt*1.5;
    }
  });
  W3.particles.forEach(p=>{
    p.rotation.y+=dt*(typeof LivingFX!=="undefined"&&LivingFX.reduced()?0:.04);
    const pos=p.geometry.attributes.position, spd=p.userData.spd;
    if(pos&&spd){ for(let i=0;i<pos.count;i++){ let y=pos.getY(i)+spd[i]*dt; if(y>16) y=.5; pos.setY(i,y);} pos.needsUpdate=true; }
  });
  // סמן יעד הליכה
  if(W3._targetMark){
    if(!W3.walkTarget){ W3.scene.remove(W3._targetMark); W3._targetMark=null; }
    else { const s=1+((W3.t2-W3._targetMark.userData.born)%.8)*1.5; W3._targetMark.scale.setScalar(s); W3._targetMark.material.opacity=.9-((W3.t2-W3._targetMark.userData.born)%.8)*.8; }
  }
  W3.scene.traverse(o=>{ if(o.userData&&o.userData.spin) o.rotation.z+=dt*(o.userData.spinSpd||.4); });
  if(W3.animateCombat3D) W3.animateCombat3D(dt);
}
function start3DLoop(){ if(!W3.raf){ W3.clock.getDelta(); animate3D(); } }
function stop3DLoop(){ if(W3.raf){ cancelAnimationFrame(W3.raf); W3.raf=null; } }

