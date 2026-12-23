
/* Responsive composition. No DOM observers or additional animation loops. */
// Fit all eight bounding-box corners in camera space, with a reserved margin for status cards.
function battleCameraFit20(min,max,aspect,fov){
 const target={x:(min.x+max.x)/2,y:(min.y+max.y)/2,z:(min.z+max.z)/2};
 const tilt=.28,cos=1/Math.sqrt(1+tilt*tilt),sin=tilt*cos;
 const ty=Math.tan(fov*Math.PI/360)*.70,tx=ty*aspect;
 let distance=5;
 for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
  const dx=x-target.x,dy=y-target.y,dz=z-target.z;
  const up=dy*cos-dz*sin,depth=dy*sin+dz*cos;
  distance=Math.max(distance,depth+Math.abs(dx)/tx,depth+Math.abs(up)/ty);
 }
 return {target,distance,eye:{x:target.x,y:target.y+distance*sin,z:target.z+distance*cos}};
}
function frameBattleParty(){
 if(!W3.camera||W3.mode!=='combat')return;
 const allies=Object.values(CB3.allyMeshes),foes=CB3.foeMeshes,portrait=W3.camera.aspect<1;
 // Opposing sides stay distinct even in a one-on-one fight.
 const place=(list,side)=>list.forEach((m,i)=>{
  const row=i-(list.length-1)/2;
  // Opposing formations: open central lane, stagger allies in depth, face the enemy.
  // 0.50: a tighter stage on a phone, so the actors fill the screen; a wide boss keeps its distance
  const wide=portrait&&m.userData.battleHeight>3?.75:0;
  m.position.x=side*(portrait?2.45+wide:3.4)+row*.55;
  m.position.z=row*(portrait?2.05:2.8);
  m.rotation.y=side>0?-Math.PI/2:Math.PI/2;
 });
 place(allies,1);place(foes,-1);
 const bounds=new THREE.Box3();[...allies,...foes].forEach(m=>{if(m.visible)bounds.expandByObject(m);});
 if(bounds.isEmpty())return;
 const fit=battleCameraFit20(bounds.min,bounds.max,W3.camera.aspect,W3.camera.fov);
 BattlePresentation.cameraFit20=fit;BattlePresentation.cameraDistance=fit.eye.z;
 W3.camera.position.set(fit.eye.x,fit.eye.y,fit.eye.z);
 W3.camera.lookAt(fit.target.x,fit.target.y,fit.target.z);
}

/* Street set made from original procedural geometry and a cached painted stone texture. */
function dressBattleArena(){
 const g=new THREE.Group();g.name='Battle street 21';
 const standard=(color)=>new THREE.MeshStandardMaterial({color,roughness:.92});
 const stone=standard(0x817765),dark=standard(0x253844),wood=standard(0x384c55),brass=standard(0xa18c61);
 if(!BattlePresentation.paving21){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');
  ctx.fillStyle='#303943';ctx.fillRect(0,0,512,512);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   const v=60+((row*17+col*13+91)%24);ctx.fillStyle=`rgb(${v+8},${v+10},${v+12})`;
   ctx.fillRect(col*128+(row%2)*64+2,row*64+2,123,59);
   ctx.fillStyle='#ffffff0c';ctx.fillRect(col*128+(row%2)*64+3,row*64+3,121,2);
  }
  const texture=new THREE.CanvasTexture(c);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(7,7);texture.encoding=THREE.sRGBEncoding;
  BattlePresentation.paving21=texture;
 }
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.MeshStandardMaterial({map:BattlePresentation.paving21,roughness:.86,color:0x9aa9b2}));
 floor.rotation.x=-Math.PI/2;floor.position.y=.045;floor.receiveShadow=true;g.add(floor);
 function block(w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material||stone);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
 // Recessed windows, masonry courses and shop fronts give the backdrop a human scale.
 block(36,10,.8,0,5,-9.5,stone);
 for(let row=0;row<12;row++){
  block(36,.018,.025,0,row*.8+.12,-9.075,dark);
  for(let col=0;col<18;col++)block(.018,.76,.026,-17+col*2+(row%2),row*.8+.52,-9.07,dark);
 }
 for(const x of [-13,-7,0,7,13]){
  block(2.8,3.1,.16,x,5.2,-9,dark);
  block(3.1,.18,.42,x,3.6,-8.92,stone);
  for(const side of [-1,1]){
   block(1.18,2.8,.2,x+side*.66,5.2,-8.8,wood);
   for(let slat=0;slat<10;slat++)block(1.06,.05,.06,x+side*.66,4+slat*.25,-8.66,brass);
  }
 }
 for(const x of [-10,9]){
  block(3.2,3.35,.18,x,1.72,-9,dark);
  for(let row=0;row<14;row++)block(3,.11,.13,x,.2+row*.23,-8.82,wood);
  block(3.7,.22,1.3,x,3.6,-8.55,brass);
 }
 // Eye mural, an original motif from Ilam's street art.
 const white=new THREE.MeshBasicMaterial({color:0xece3c6}),ink=new THREE.MeshBasicMaterial({color:0x172438});
 for(const x of [-1.0,1.0]){
  const eye=new THREE.Mesh(new THREE.CircleGeometry(.74,32),white);eye.scale.y=.48;eye.position.set(x,2.1,-9.035);g.add(eye);
  const pupil=new THREE.Mesh(new THREE.CircleGeometry(.25,24),ink);pupil.position.set(x+.10,2.1,-9.015);g.add(pupil);
 }
 // Side walls extend beyond camera edges; the battlefield remains an open street.
 block(.8,8,18,-18,4,-.5,stone);block(.8,8,18,18,4,-.5,stone);
 for(const x of [-6,6]){
  block(.10,3.8,.10,x,1.9,-6.4,dark);
  block(.6,.72,.5,x,3.7,-6.4,new THREE.MeshBasicMaterial({color:0xffd7a0}));
  block(.8,.1,.7,x,4.1,-6.4,dark);
  const lamp=new THREE.PointLight(0xffc485,.85,15,2);lamp.position.set(x,3.7,-6.1);g.add(lamp);
 }
 // Stable contact shadows remain under the actors without adding an animation loop.
 [...Object.values(CB3.allyMeshes),...CB3.foeMeshes].forEach(m=>{
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.65,24),new THREE.MeshBasicMaterial({color:0x07101b,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=(.07-m.position.y)/m.scale.y;m.add(shadow);
 });
 W3.scene.add(g);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.66,.72,48),new THREE.MeshBasicMaterial({color:0xe8ca84,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));
 ring.rotation.x=-Math.PI/2;ring.position.y=.10;W3.scene.add(ring);BattlePresentation.activeRing=ring;
 const targetRing=ring.clone();targetRing.material=ring.material.clone();targetRing.material.color.setHex(0x8ff3e1);
 targetRing.visible=false;W3.scene.add(targetRing);BattlePresentation.targetRing23=targetRing;
}
function polishBattleActors21(){
 const cloth=new THREE.MeshStandardMaterial({color:0x263d52,roughness:.9});
 Object.entries(CB3.allyMeshes).forEach(([id,m])=>{
  const parts=m.userData.parts;if(!parts)return;
  parts.armL.rotation.z=-.17;parts.armR.rotation.z=.23;
  if(m.userData.ffx) return; // 0.41: the new models carry their own bag, strap and brush
  parts.legL.rotation.z=-.045;parts.legR.rotation.z=.045;
  if(id==='eilam'){
   const strap=new THREE.Mesh(new THREE.BoxGeometry(.09,.85,.055),cloth);strap.position.set(0,1.13,.26);strap.rotation.z=-.55;m.add(strap);
   const bag=new THREE.Mesh(new THREE.BoxGeometry(.32,.37,.25),cloth);bag.position.set(-.38,.80,.1);bag.rotation.z=-.1;m.add(bag);
   const brush=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.6,8),new THREE.MeshStandardMaterial({color:0xb59c68}));brush.position.set(.48,.94,.17);brush.rotation.z=-.18;m.add(brush);
   const tip=new THREE.Mesh(new THREE.CylinderGeometry(.05,.025,.13,8),new THREE.MeshStandardMaterial({color:0xd97da2}));tip.position.set(.53,1.26,.17);m.add(tip);
  }
 });
 if(CB.boss?.id==='malbin'){
  const m=CB3.foeMeshes[0];if(!m||m.userData.lm41sid)return;
  // Drips and a dark label break up the bucket silhouette without changing its identity.
  const dark=new THREE.MeshStandardMaterial({color:0x3c4651,roughness:.85});
  const label=new THREE.Mesh(new THREE.BoxGeometry(.73,.35,.03),dark);label.position.set(0,1.13,.805);m.add(label);
  const paint=new THREE.MeshStandardMaterial({color:0xb6b5b0,roughness:.96});
  for(let i=0;i<7;i++){
   const a=-1.1+i*.35,h=.18+(i%3)*.12;
   const drip=new THREE.Mesh(new THREE.CylinderGeometry(.024,.035,h,6),paint);drip.position.set(Math.sin(a)*.79,1.69-h/2,Math.cos(a)*.79);m.add(drip);
  }
 }
}

const lm15Animate=W3.animateCombat3D;
W3.animateCombat3D=function(dt){
  lm15Animate(dt);updateCombatMotion23(dt);if(typeof CombatFullscreen!=='undefined')CombatFullscreen.frame(dt);
  if(W3.mode!=='combat')return;
  const ring=BattlePresentation.activeRing,m=CB3.allyMeshes[CB.activeAlly];
  if(ring){ring.visible=!!m&&CB.phase==='choice';if(m){ring.position.x=m.position.x;ring.position.z=m.position.z;}}
  const targetRing=BattlePresentation.targetRing23,target=CB3.foeMeshes[CombatUX23.targetIndex];
  if(targetRing){targetRing.visible=!!CB.awaitTarget&&CombatUX23.targetIndex!==null&&!!target&&target.visible;if(targetRing.visible){targetRing.position.x=target.position.x;targetRing.position.z=target.position.z;}}

};
