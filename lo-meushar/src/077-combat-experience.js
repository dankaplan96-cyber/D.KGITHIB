
/* Combat presentation and navigation. Uses the existing render loop and original actions. */
const CombatUX23={keyboard:false,targetIndex:null};
const CombatMotion23=new Map();
// One motion owner; no action timers, extra render loops, or gameplay writes.
function restoreCombatPose23(mesh,a){
 mesh.position.set(a.x,a.y,a.z);mesh.rotation.copy(a.rotation);
 a.parts.forEach(o=>{o.part.rotation.copy(o.rotation);o.part.position.copy(o.position);});
 syncCombatOutlines23(a);
}
function syncCombatOutlines23(a){
 a.outlines.forEach(o=>{o.outline.position.copy(o.part.position);o.outline.quaternion.copy(o.part.quaternion);o.outline.scale.copy(o.part.scale).multiply(o.ratio);});
}
function combatStrike23(a){
 if(!a.target||!W3.scene||LivingFX.reduced())return;
 const pos=a.target.position,color=a.enemy?0xff886f:a.cat?0xffc66b:0x65ddd1;
 // Layered brush/claw streaks and a brief impact core, all owned by LivingFX.
 const origin=new THREE.Vector3(pos.x,pos.y+1.3,pos.z);
 const count=a.cat?3:2;
 for(let i=0;i<count;i++){
  const arc=new THREE.Mesh(new THREE.RingGeometry(.55+i*.12,.67+i*.12,24,1,-1,2.7),new THREE.MeshBasicMaterial({color:i===0?0xfff7df:color,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide}));
  arc.position.copy(origin);if(W3.camera)arc.quaternion.copy(W3.camera.quaternion);
  arc.rotateZ(a.cat?-.5:(i===0?-.7:1.7));
  if(a.cat){arc.position.x+=(i-1)*.18;arc.position.y+=(i-1)*.12;}
  const angle=arc.quaternion.clone();
  LivingFX.add(arc,.38+i*.06,(f,t)=>{f.node.scale.setScalar(.65+t*1.6);f.node.quaternion.copy(angle);f.node.rotateZ(t*.65);f.node.material.opacity=.95*(1-t)*(1-t);});
 }
 const flash=new THREE.Mesh(new THREE.CircleGeometry(.3,16),new THREE.MeshBasicMaterial({color:0xfff6dd,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));
 flash.position.copy(origin);if(W3.camera)flash.quaternion.copy(W3.camera.quaternion);
 LivingFX.add(flash,.18,(f,t)=>{f.node.scale.setScalar(1+t*2);f.node.material.opacity=.9*(1-t)*(1-t);});
 LivingFX.ring(pos.x,pos.y+.15,pos.z,color);
 burst3D(pos.x,pos.y+1.3,pos.z,color,20);
}
function queueCombatMotion23(mesh,kind,target,options={}){
 if(!mesh||W3.mode!=='combat'||LivingFX.reduced())return;
 const old=CombatMotion23.get(mesh);
 // Several legacy entry points report the same attack. Never restart its motion.
 if(old&&old.epoch===CB.epoch&&old.kind===kind&&(kind!=='attack'||old.target===target))return;
 if(old)restoreCombatPose23(mesh,old);
 const dx=target?target.position.x-mesh.position.x:0,dz=target?target.position.z-mesh.position.z:0;
 const length=Math.hypot(dx,dz)||1;
 // Reserve mesh silhouettes along the attack lane, including oversized boss props.
 let clearance=length-2;
 if(target){
   const from=new THREE.Box3().setFromObject(mesh),to=new THREE.Box3().setFromObject(target);
   if(!from.isEmpty()&&!to.isEmpty()){
     const axis=new THREE.Vector3(dx/length,0,dz/length);
     const extent=box=>{const size=box.getSize(new THREE.Vector3());return (Math.abs(axis.x)*size.x+Math.abs(axis.z)*size.z)*.5;};
     clearance=to.getCenter(new THREE.Vector3()).sub(from.getCenter(new THREE.Vector3())).dot(axis)-extent(from)-extent(to)-.3;
   }
 }
 const reach=Math.min(3.8,Math.max(0,clearance));
 const p=mesh.userData.parts||{},parts=Object.values(p).filter((v,i,all)=>v&&all.indexOf(v)===i).map(part=>({part,rotation:part.rotation.clone(),position:part.position.clone()}));
 const outlines=parts.filter(o=>o.part.userData._outline).map(o=>({part:o.part,outline:o.part.userData._outline,ratio:o.part.userData._outline.scale.clone().divide(o.part.scale)}));
 const incoming=kind==='hit'&&Array.from(CombatMotion23.values()).find(a=>a.kind==='attack'&&a.target===mesh);
 CombatMotion23.set(mesh,{kind,target,duration:options.duration||(kind==='attack'?.82:kind==='guard'?.65:.34),enemy:!!options.enemy,epoch:CB.epoch,time:0,delay:incoming?Math.max(0,incoming.duration*.4-incoming.time):0,x:mesh.position.x,y:mesh.position.y,z:mesh.position.z,rotation:mesh.rotation.clone(),parts,outlines,p,cat:mesh===CB3.allyMeshes.pablo||mesh===CB3.allyMeshes.latifa,dx:dx/length*reach,dz:dz/length*reach,impact:false});
}
function updateCombatMotion23(dt){
 const step=Math.min(Math.max(Number.isFinite(dt)?dt:0,0),.05);
 for(const [mesh,a] of CombatMotion23){
  const paused=document.hidden||['modal','dialog-layer'].some(id=>{const n=document.getElementById(id);return n&&!n.classList.contains('hidden');});
  if(paused&&a.epoch===CB.epoch&&W3.mode==='combat'&&!LivingFX.reduced())continue;
  a.time+=step/Math.max(.35,typeof battlePace==='function'?battlePace():1);const age=a.time-a.delay,duration=a.duration;
  if(a.epoch!==CB.epoch||W3.mode!=='combat'||LivingFX.reduced()||age>=duration){
   restoreCombatPose23(mesh,a);CombatMotion23.delete(mesh);continue;
  }
  if(age<0)continue;
  const t=age/duration;
  if(a.kind==='attack'){
   // Anticipate, approach, strike, then recover to the exact saved formation.
   const smooth=v=>v*v*(3-2*v);
   const travel=t<.16?-.06*Math.sin(t/.16*Math.PI):t<.40?smooth((t-.16)/.24):t<.52?1:1-smooth((t-.52)/.48);
   mesh.position.x=a.x+a.dx*travel;mesh.position.z=a.z+a.dz*travel;
   mesh.position.y=a.y+Math.sin(Math.max(0,Math.min(1,(t-.16)/.55))*Math.PI)*(a.cat?.48:.12);
   const swing=t<.3?-t/.3*.65:t<.48?-.65+(t-.3)/.18*2.05:1.4*(1-(t-.48)/.52);
   const part=(name)=>a.parts.find(o=>o.part===a.p[name]);
   const arm=part('armR'),other=part('armL'),body=part('torso');
   if(arm)arm.part.rotation.x=arm.rotation.x-swing;
   if(other)other.part.rotation.x=other.rotation.x+(a.cat?-swing*.8:swing*.4);
   if(body)body.part.rotation.y=body.rotation.y+swing*.18;
   if(!a.impact&&t>=.40){a.impact=true;combatStrike23(a);}
  }else if(a.kind==='guard'){
   const lift=Math.sin(t*Math.PI);
   for(const o of a.parts){if(o.part===a.p.armL||o.part===a.p.armR)o.part.rotation.x=o.rotation.x-lift*.9;}
  }else{
   mesh.position.x=a.x+Math.sin(t*Math.PI*4)*.22*(1-t);
   mesh.rotation.z=a.rotation.z+Math.sin(t*Math.PI)*.08;
  }
  syncCombatOutlines23(a);
 }
}
// Multi-foe cards occupy disjoint slots; indices retain the existing target identity.
function combatLabelSlots23(points,w,h,top,bottom){
 if(points.length<2)return null;
 const gap=12,height=48,cols=Math.min(points.length,Math.max(1,Math.floor((w-24+gap)/124)));
 const width=Math.min(174,(w-24-gap*(cols-1))/cols),rows=Math.ceil(points.length/cols);
 // Keep target controls in the upper HUD band, independent of model projection.
 const start=top+8;
 return points.map((p,i)=>{const row=Math.floor(i/cols),n=Math.min(cols,points.length-row*cols);
  return {index:p.index,x:(w-(n*width+(n-1)*gap))/2+(i%cols)*(width+gap)+width/2,y:start+row*(height+gap)+height,width,height};});
}
// Reads the already computed/visibility-filtered information; never rolls enemy intent.
function battleIntelMarkup23(){
 const cards=Array.from(document.querySelectorAll('#enemy-zone .enemy-card:not(.dead)'));
 const objective=document.getElementById('battle-objective');
 const mission=CB.objective&&(CB.objective.type!=='defeatAll'||CB.objective.description)&&objective?'<section><h3>מטרת הקרב</h3><div>'+esc(objective.textContent)+'</div></section>':'';
 return '<h2>מידע על האויבים</h2>'+mission+cards.map(card=>{
  const i=Number(card.dataset.i),f=CB.foes[i];if(!f)return '';
  return '<section><h3>'+esc((i+1)+' · '+f.name)+'</h3><div dir="ltr">'+Math.max(0,Math.ceil(f.hpNow))+'/'+f.hp+'</div>'+(card.dataset.intel||'')+'</section>';
 }).join('')+'<h2>יומן הקרב</h2>';
}
function battleChoices23(){
 const visible=n=>!n.disabled&&!n.closest('.hidden')&&n.getClientRects().length>0;
 if(CB.awaitTarget)return Array.from(document.querySelectorAll('#enemy-zone .targetable,#target-cancel')).filter(visible);
 const sub=document.getElementById('sub-menu');
 return Array.from(document.querySelectorAll(sub&&!sub.classList.contains('hidden')?'#sub-menu button':'#combat-menu button,#combat-menu summary')).filter(visible);
}
function prepareBattleControls23(){
 document.querySelectorAll('#enemy-zone .enemy-card').forEach(card=>{
  const selectable=card.classList.contains('targetable');
  card.setAttribute('role',selectable?'button':'group');card.tabIndex=selectable?0:-1;
  const foe=CB.foes[Number(card.dataset.i)];
  if(foe)card.setAttribute('aria-label',foe.name+' · '+Math.max(0,Math.ceil(foe.hpNow))+' חיים'+(selectable?' · בחירת מטרה':''));
 });
 const screen=document.getElementById('combat-screen');if(screen)screen.dataset.phase=CB.phase||'idle';
}
function handleBattleKey23(e){
 if(!document.body.classList.contains('in-combat')||CB.ended||CB.phase!=='choice')return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.target?.closest('input,textarea,select,[contenteditable="true"]'))return;
 for(const id of ['modal','dialog-layer','menu-screen']){
  const n=document.getElementById(id);if(n&&!n.classList.contains('hidden'))return;
 }
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' ','Escape'].includes(e.key))return;
 const choices=battleChoices23();if(!choices.length)return;
 CombatUX23.keyboard=true;
 const focused=document.activeElement;let index=choices.indexOf(focused);
 if(e.key==='Escape'){
  e.preventDefault();e.stopImmediatePropagation();
  if(CB.awaitTarget)cancelTarget();
  else if(!document.getElementById('sub-menu').classList.contains('hidden')){
   const back=(document.querySelector('#sub-menu .b25-back')||document.querySelector('#sub-menu button:last-child'));if(back)back.click();
  }else{
   const more=document.querySelector('#combat-menu details[open]');if(more){more.open=false;more.querySelector('summary').focus();}
  }
  return;
 }
 if(e.key.startsWith('Arrow')){
  e.preventDefault();e.stopImmediatePropagation();
  const delta=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;
  index=index<0?0:(index+delta+choices.length)%choices.length;choices[index].focus();
 }else if(index<0){e.preventDefault();e.stopImmediatePropagation();choices[0].focus();}
 else if(focused.matches('.enemy-card')){e.preventDefault();e.stopImmediatePropagation();focused.click();}
 // Native buttons keep their native Enter/Space activation; no duplicate synthetic clicks.
}
document.addEventListener('keydown',handleBattleKey23,true);
document.addEventListener('focusin',e=>{
 const card=e.target.closest?.('#enemy-zone .targetable');
 CombatUX23.targetIndex=card?Number(card.dataset.i):null;
},true);
document.addEventListener('pointerover',e=>{
 const card=e.target.closest?.('#enemy-zone .targetable');if(card)CombatUX23.targetIndex=Number(card.dataset.i);
},true);
document.addEventListener('pointerout',e=>{
 const card=e.target.closest?.('#enemy-zone .targetable');
 if(card&&!card.contains(e.relatedTarget)){
  const focused=document.activeElement?.closest?.('#enemy-zone .targetable');CombatUX23.targetIndex=focused?Number(focused.dataset.i):null;
 }
},true);

