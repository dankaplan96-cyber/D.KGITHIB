
/* Fullscreen presentation only. No game state/save fields or new render loops. */
var CombatFullscreen=(function(){
 const get=id=>document.getElementById(id);
 const screen=get('combat-screen'),stage=get('combat-stage'),canvas=get('game3d');
 if(!screen||!stage||!canvas||typeof W3==='undefined')return {layout(){},frame(){},commands(){}};
 const setData=(node,key,value)=>{value=String(value);if(node.dataset[key]!==value)node.dataset[key]=value};
 const setStyle=(node,key,value)=>{if(node.style[key]!==value)node.style[key]=value};
 const originalParent=canvas.parentNode,originalNext=canvas.nextSibling;
 const hud=document.createElement('div');hud.id='combat-hud';
 // Retain original elements and their event handlers while changing ownership.
 Array.from(stage.children).forEach(n=>hud.appendChild(n));screen.appendChild(hud);
 ['enemy-side','battle-beat'].forEach(id=>{const n=get(id);if(n)hud.appendChild(n)});
 const top=document.createElement('header');top.id='combat-top';hud.appendChild(top);
 ['turn-queue','bd-round','log-toggle','boss-extra'].forEach(id=>{const n=get(id);if(n)top.appendChild(n)});
 // Keep legacy text writers alive inside the already-hidden director, not behind the top HUD.
 const legacy=get('battle-director-ui');
 if(legacy)['battle-objective','turn-banner'].forEach(id=>{const n=get(id);if(n)legacy.appendChild(n)});
 if(!get('turn-queue')){const n=document.createElement('div');n.id='turn-queue';top.prepend(n)}
 const sheet=document.createElement('div');sheet.id='combat-sheet';
 sheet.innerHTML='<button type="button" class="sheet-dismiss" aria-label="סגירת חלונית"></button><section class="sheet-panel" role="dialog" aria-modal="true" aria-label="אפשרויות הקרב"><button type="button" class="sheet-handle" aria-label="סגירת חלונית">סגירה</button><div id="combat-extra-options" class="hidden"></div></section>';
 hud.appendChild(sheet);const panel=sheet.querySelector('.sheet-panel');
 panel.appendChild(get('sub-menu'));panel.appendChild(get('boss-parts'));
 get('commands-panel').appendChild(get('target-prompt'));
 // Log and its close control must not inherit a hidden legacy panel.
 hud.appendChild(get('combat-log'));if(get('phone-log-close'))hud.appendChild(get('phone-log-close'));
 const more=document.createElement('button');more.id='combat-more';more.type='button';more.textContent='עוד';more.classList.add('hidden');
 get('commands-panel').appendChild(more);
 const extras=get('combat-extra-options');let extraButtons=[],explicitSheet=false,focusBefore=null;
 let mounted=false,cameraSaved=null,canvasStyle='',viewport='',beatTime=0,lastBeat='',lastKind='',geometry=new WeakMap(),formationBounds=null;
 let metrics={width:0,height:0,top:0,bottom:0,frames:0,seconds:0};
 const paths={
  gem:'M6 3h12l3 6-9 12-9-12ZM3 9h18M9 3 7.5 9 12 21M15 3l1.5 6L12 21',
  tree:'M12 3 6 12h3.5L6 17h12l-3.5-5H18ZM12 17v4',
  map:'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2ZM9 4v14M15 6v14',
  menu:'M4 7h16M4 12h16M4 17h16',
  help:'M9.2 9a3 3 0 1 1 4 2.9c-.9.4-1.2 1-1.2 2M12 17.5h.01',
  talk:'M4 4h16v12H9l-5 4V4Z',attack:'m5 19 14-14M12 5h7v7M4 15l5 5',
  defend:'M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z',
  log:'M6 3h12v18H6ZM9 8h6M9 12h6M9 16h4',
  create:'M4 20 9 18 20 7 17 4 6 15ZM14 7l3 3',art:'M4 20 9 18 20 7 17 4 6 15ZM14 7l3 3',
  status:'M12 3 21 12 12 21 3 12ZM12 8v5M12 16h.01',spark:'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200Z',back:'M9 6 15 12 9 18',heart:'M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 20 9.500C20 15 12 20 12 20Z',
  person:'M8 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0M5 21v-3a7 7 0 0 1 14 0v3'
 };
 function icon(key,label){
  const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('class','combat-icon');
  if(label){n.setAttribute('role','img');n.setAttribute('aria-label',label)}else n.setAttribute('aria-hidden','true');
  const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',paths[key]||paths.status);n.appendChild(p);return n;
 }
 const emoji=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu;
 function polish(root){
  if(!root||typeof document.createTreeWalker!=='function')return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const changes=[];let n;
  while((n=walker.nextNode())){if(n.parentElement?.closest('svg,script,style'))continue;emoji.lastIndex=0;if(emoji.test(n.nodeValue||''))changes.push(n)}
  changes.forEach(node=>{
   const t=node.nodeValue,fragment=document.createDocumentFragment();let pos=0;emoji.lastIndex=0;
   for(const m of t.matchAll(emoji)){
    fragment.appendChild(document.createTextNode(t.slice(pos,m.index)));
    const e=m[0],key=/💬|💭/.test(e)?'talk':/⚔|🗡/.test(e)?'attack':/🛡/.test(e)?'defend':/📜|📖/.test(e)?'log':/🎨|🖌/.test(e)?'art':/💎/.test(e)?'gem':/🌳|🌲/.test(e)?'tree':/🗺/.test(e)?'map':/☰/.test(e)?'menu':/❔|❓/.test(e)?'help':/↩/.test(e)?'back':/❤|💛|💗/.test(e)?'heart':/💫|😴|🔻|⬆|😰|🎭|⚠/.test(e)?'status':'spark';
    const labels={'💫':'הלום','😴':'ישן','🔻':'מוחלש','🛡️':'מגן','⬆️':'חיזוק','❓':'לא ידוע','😰':'חרדה','🎭':'מסכה'};
    fragment.appendChild(icon(key,labels[e]||'מצב'));pos=m.index+e.length;
   }
   fragment.appendChild(document.createTextNode(t.slice(pos)));node.replaceWith(fragment);
  });
 }
 function closeSheet(){
  explicitSheet=false;get('sub-menu').classList.add('hidden');extras.classList.add('hidden');
  setData(sheet,'open','false');if(focusBefore?.isConnected)focusBefore.focus();
 }
 sheet.querySelector('.sheet-dismiss').addEventListener('click',closeSheet);
 sheet.querySelector('.sheet-handle').addEventListener('click',closeSheet);
 let swipe=null;const handle=sheet.querySelector('.sheet-handle');
 handle.addEventListener('pointerdown',e=>{swipe={id:e.pointerId,x:e.clientX,y:e.clientY};handle.setPointerCapture?.(e.pointerId)});
 handle.addEventListener('pointerup',e=>{if(swipe&&swipe.id===e.pointerId&&e.clientY-swipe.y>55&&Math.abs(e.clientX-swipe.x)<45)closeSheet();swipe=null});
 handle.addEventListener('pointercancel',()=>{swipe=null});
 more.addEventListener('click',()=>{
  focusBefore=more;explicitSheet=true;get('sub-menu').classList.add('hidden');extras.classList.remove('hidden');extras.replaceChildren(...extraButtons);
  setData(sheet,'open','true');polish(sheet);handle.focus();
 });
 extras.addEventListener('click',e=>{if(e.target.closest('button')){explicitSheet=false;extras.classList.add('hidden')}});
 sheet.addEventListener('click',()=>{if(typeof scheduleBattleLayout==='function')scheduleBattleLayout()});
 screen.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.dataset.open==='true'){e.stopPropagation();closeSheet()}});
 function commands(buttons){extraButtons=buttons;buttons.forEach(b=>b.remove());closeSheet();more.classList.toggle('hidden',!buttons.length&&!get('boss-parts').children.length)}
 function mount(){
  if(mounted)return;
  mounted=true;viewport='';geometry=new WeakMap();formationBounds=null;
  if(W3.camera&&!cameraSaved)cameraSaved={position:W3.camera.position.clone(),quaternion:W3.camera.quaternion.clone(),fov:W3.camera.fov,near:W3.camera.near,far:W3.camera.far};
  canvasStyle=canvas.getAttribute('style')||'';stage.appendChild(canvas);
  for(const p of ['display','width','height','position','inset','top','left','right','bottom','transform'])canvas.style.removeProperty(p);
  if(W3.renderer?.setPixelRatio)W3.renderer.setPixelRatio(Math.min(W3.renderer.getPixelRatio?.()||window.devicePixelRatio||1,2));
 }
 function unmount(){
  if(!mounted)return;mounted=false;formationBounds=null;closeSheet();
  if(originalNext?.parentNode===originalParent)originalParent.insertBefore(canvas,originalNext);else originalParent.appendChild(canvas);
  if(cameraSaved&&W3.camera){W3.camera.position.copy(cameraSaved.position);W3.camera.quaternion.copy(cameraSaved.quaternion);W3.camera.fov=cameraSaved.fov;W3.camera.near=cameraSaved.near;W3.camera.far=cameraSaved.far;W3.camera.updateProjectionMatrix()}
  canvas.setAttribute('style',canvasStyle);cameraSaved=null;viewport='';
 }
 function fitCamera(){
  if(!W3.camera||typeof THREE==='undefined'||typeof CB3==='undefined')return;
  const actors=[...Object.values(CB3.allyMeshes||{}),...(CB3.foeMeshes||[])].filter(m=>m.visible);
  if(!actors.length)return;
  // Fit the existing formations from the party's side; NEVER reposition any model.
  // Cache the opening formation: lunges and defeated actors must not reframe the camera.
  if(!formationBounds){formationBounds=new THREE.Box3();actors.forEach(m=>formationBounds.expandByObject(m))}
  const bounds=formationBounds;
  const center=bounds.getCenter(new THREE.Vector3());
  // View across the combat axis: project opposing rows apart without moving actors.
  const eyeDir=new THREE.Vector3(.12,.42,1).normalize();
  const right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),eyeDir).normalize();
  const up=new THREE.Vector3().crossVectors(eyeDir,right).normalize();
  const tan=Math.tan(W3.camera.fov*Math.PI/360),aspect=W3.camera.aspect;
  const freeTop=Math.min(.3,metrics.top/metrics.height+.08),freeBottom=Math.min(.43,metrics.bottom/metrics.height+.04);
  const vertical=Math.max(.25,1-freeTop-freeBottom);
  const offset=(freeBottom-freeTop);let distance=3;
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
   const d=new THREE.Vector3(x,y,z).sub(center),depth=d.dot(eyeDir);
   distance=Math.max(distance,depth+Math.abs(d.dot(right))/(tan*aspect*.84),depth+Math.abs(d.dot(up))/(tan*vertical*.92));
  }
  distance*=1.10; // Extra breathing room around the fitted combat formation.
  const target=center.clone().addScaledVector(up,-distance*tan*offset);
  const eye=target.clone().addScaledVector(eyeDir,distance);
  W3.camera.position.copy(eye);W3.camera.lookAt(target);W3.camera.updateMatrixWorld(true);
  if(typeof BattlePresentation!=='undefined')BattlePresentation.cameraFit20={eye,target,distance};
 }
 function frame(dt){
  if(!mounted||!W3.camera||typeof THREE==='undefined')return;
  if(Number.isFinite(dt)){metrics.frames++;metrics.seconds+=dt;beatTime=Math.max(0,beatTime-dt)}
  const beat=get('battle-beat');if(beat)setData(beat,'visible',beatTime>0);
  W3.camera.updateMatrixWorld(true);
  const zone=get('enemy-zone'),cards=Array.from(zone.children).filter(c=>!c.classList.contains('dead')),w=metrics.width,h=metrics.height;if(!w||!h)return;
  setData(zone,'multiple',cards.length>1);const projected=[];
  for(const card of cards){
   const index=Number(card.dataset.i),mesh=CB3.foeMeshes[index];if(!mesh){setStyle(card,'visibility','hidden');continue}
   let height=geometry.get(mesh);if(height===undefined){const box=new THREE.Box3().setFromObject(mesh);height=box.max.y-mesh.getWorldPosition(new THREE.Vector3()).y;geometry.set(mesh,height)}
   const p=mesh.getWorldPosition(new THREE.Vector3());p.y+=height+.25;p.project(W3.camera);
   setStyle(card,'visibility',(p.z<-1||p.z>1)?'hidden':'visible');
   projected.push({card,index,x:(p.x*.5+.5)*w,y:(-p.y*.5+.5)*h});
   const title=card.querySelector('.ec-top');if(title)setData(title,'targetNumber',index+1);
   card.setAttribute('aria-label',(index+1)+' · '+(CB.foes[index]?.name||'')+' · בחירת מטרה');
   if(cards.length<2)setStyle(card,'width','');
   const half=Math.min(174,w*.32)/2;
   setStyle(card,'left',Math.round(Math.max(half+12,Math.min(w-half-12,(p.x*.5+.5)*w)))+'px');
   setStyle(card,'top',Math.round(Math.max(metrics.top+55,Math.min(h-metrics.bottom-8,(-p.y*.5+.5)*h)))+'px');
  }
  const slots=combatLabelSlots23(projected,w,h,metrics.top,metrics.bottom);
  setStyle(screen,'--combat-beat-top',slots?(Math.max(...slots.map(s=>s.y))+8)+'px':'');
  if(slots)slots.forEach((slot,i)=>{const card=projected[i].card;setStyle(card,'width',slot.width+'px');setStyle(card,'left',slot.x+'px');setStyle(card,'top',slot.y+'px');});
 }
 function layout(){
  if(screen.classList.contains('hidden')){unmount();return}
  if(W3.mode==='combat'&&W3.renderer)mount();
  setData(screen,'renderMode',mounted?'3d':'fallback');
  const rect=screen.getBoundingClientRect();if(!rect.width||!rect.height)return;
  const log=get('combat-log');
  if(log&&log.classList.contains('expanded')){
   let intel=get('combat-intel');
   if(!intel){intel=document.createElement('div');intel.id='combat-intel';log.prepend(intel)}
   const content=battleIntelMarkup23();if(intel.dataset.content!==content){intel.dataset.content=content;intel.innerHTML=content;polish(intel)}
  }
  const subOpen=!get('sub-menu').classList.contains('hidden');
  if(subOpen){if(sheet.dataset.open!=='true')focusBefore=document.activeElement;extras.classList.add('hidden');explicitSheet=false}
  setData(sheet,'open',subOpen||explicitSheet);setData(sheet,'mode',subOpen?'abilities':'more');
  setData(screen,'reducedMotion',!!(typeof G!=='undefined'&&G.settings?.reduceMotion));
  // Clear only legacy inline layout declarations, retaining resource fill percentages.
  get('boss-extra').querySelectorAll('[style]').forEach(n=>{for(const p of ['width','margin','margin-top','text-align'])if(!n.matches('i'))n.style.removeProperty(p)});
  get('combat-menu').querySelectorAll('[data-core]').forEach(b=>{
   if(b.dataset.svgReady)return;b.dataset.svgReady='true';
   const label=document.createElement('span');label.textContent={talk:'דיבור',attack:'התקפה',defend:'מגן',create:'יצירה'}[b.dataset.core]||b.textContent;
   // one line under every command: what it does, or who it is aimed at
   const sub=document.createElement('small');sub.className='c56';sub.textContent={talk:'לשכנע',attack:'פגיעה',defend:'חוסם מכה',create:'יכולות'}[b.dataset.core]||'';
   b.replaceChildren(icon(b.dataset.core),label,sub);window.LM56&&LM56.dress&&LM56.dress();
  });
  get('turn-queue').querySelectorAll('.tq-item').forEach(n=>{const name=n.querySelector('span');if(name)name.classList.add('tq-name');const b=n.querySelector('b');if(b&&n.classList.contains('now')&&b.textContent!=='1')b.textContent='1'});
  more.classList.toggle('hidden',!extraButtons.length&&!get('boss-parts').children.length);
  polish(hud);polish(get('battle-intro'));
  const text=get('beat-title')?.textContent||'',kind=get('battle-beat')?.dataset.kind||'';
  if(text!==lastBeat||kind!==lastKind){lastBeat=text;lastKind=kind;beatTime=kind==='choice'?0:1.8}
  if(!mounted){const cards=Array.from(get('enemy-zone').children);cards.forEach((card,i)=>{setStyle(card,'left',((i+1)*rect.width/(cards.length+1))+'px');setStyle(card,'top',(rect.height*.48)+'px');setStyle(card,'visibility','visible')})}
  metrics.width=rect.width;metrics.height=rect.height;metrics.top=top.getBoundingClientRect().height;metrics.bottom=get('combat-bottom-ui').getBoundingClientRect().height;
  const key=[rect.width,rect.height,metrics.top,metrics.bottom].join(':');
  if(mounted&&key!==viewport){viewport=key;W3.renderer.setSize(Math.round(rect.width),Math.round(rect.height),false);W3.camera.aspect=rect.width/rect.height;W3.camera.updateProjectionMatrix();fitCamera()}
  frame(0);
 }
 // ResizeObserver watches geometry only, writes via the already-coalesced scheduler.
 if(typeof ResizeObserver==='function'){
  const ro=new ResizeObserver(()=>{if(typeof scheduleBattleLayout==='function')scheduleBattleLayout()});
  ro.observe(screen);ro.observe(top);ro.observe(get('combat-bottom-ui'));
 }
 if(typeof titleScreen==='function'){const rawTitle=titleScreen;titleScreen=function(){unmount();return rawTitle.apply(this,arguments)}}
 // Restore camera/canvas BEFORE exploration rebuilds its own scene and camera.
 if(typeof enterCombat3D==='function'){
  const rawCombat=enterCombat3D;enterCombat3D=function(){
   if(W3.camera)cameraSaved={position:W3.camera.position.clone(),quaternion:W3.camera.quaternion.clone(),fov:W3.camera.fov,near:W3.camera.near,far:W3.camera.far};
   const r=rawCombat.apply(this,arguments);
      if(typeof frameBattleParty==='function')frameBattleParty();
      /* [fix] tablet: nothing else triggers the first layout pass when combat opens,
         leaving renderMode unset and the canvas in its explore parent. */
      layout();
      return r;
  };
 }
 if(typeof enterScene==='function'){
  const raw=enterScene;enterScene=function(){unmount();return raw.apply(this,arguments)};
 }
 return {layout,frame,commands,fitCamera,unmount,metrics,icon,polish};
})();

