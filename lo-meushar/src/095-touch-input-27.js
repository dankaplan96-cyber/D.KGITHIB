
/* One contact produces one destination. Swipes, long presses and multitouch cancel it. */
function bindTouchDestination27(surface,onTap,onDrag){
 // One gesture owner: tap walks, horizontal drag turns, cancellation never taps.
 let contact=null;
 const clear=()=>{contact=null;};
 const start=(id,x,y)=>{contact={id,x,y,lastX:x,time:Date.now(),cancelled:false,dragging:false};};
 const move=(id,x,y)=>{
  if(!contact||contact.id!==id||contact.cancelled)return;
  const dx=x-contact.x,dy=y-contact.y;
  if(!contact.dragging&&Math.hypot(dx,dy)>12){
   if(typeof onDrag==='function'&&Math.abs(dx)>Math.abs(dy)){
    contact.dragging=true;contact.lastX=x; // Absorb touch slop without a camera jump.
   }else{contact.cancelled=true;return;}
  }
  if(contact.dragging){const delta=x-contact.lastX;contact.lastX=x;onDrag(delta);}
 };
 const end=(id,x,y)=>{
  if(!contact||contact.id!==id)return;
  const valid=!contact.cancelled&&!contact.dragging&&Date.now()-contact.time<600&&Math.hypot(x-contact.x,y-contact.y)<=12;
  clear();if(valid)onTap(x,y);
 };
 if(typeof window.PointerEvent==='function'){
  surface.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
   if(contact||e.isPrimary===false){if(contact)contact.cancelled=true;return;}
   start(e.pointerId,e.clientX,e.clientY);
   try{surface.setPointerCapture?.(e.pointerId);}catch(e){clear();}
  });
  surface.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY));
  surface.addEventListener('pointerup',e=>end(e.pointerId,e.clientX,e.clientY));
  surface.addEventListener('pointercancel',clear);
  surface.addEventListener('lostpointercapture',clear);
 }else{
  surface.addEventListener('touchstart',e=>{
   if(e.touches.length!==1||contact){if(contact)contact.cancelled=true;return;}
   const t=e.touches[0];start(t.identifier,t.clientX,t.clientY);
  },{passive:true});
  surface.addEventListener('touchmove',e=>{
   if(e.touches.length!==1){if(contact)contact.cancelled=true;return;}
   const t=e.touches[0];move(t.identifier,t.clientX,t.clientY);
   if(e.cancelable)e.preventDefault();
  },{passive:false});
  surface.addEventListener('touchend',e=>{
   if(e.cancelable)e.preventDefault();
   for(const t of Array.from(e.changedTouches))end(t.identifier,t.clientX,t.clientY);
  },{passive:false});
  surface.addEventListener('touchcancel',clear);
 }
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
}
(function installMobileBrowserGuards27(){
 const app=document.getElementById('app');if(!app)return;
 const editable=e=>e.target.closest?.('input,textarea,select,[contenteditable="true"]');
 app.addEventListener('contextmenu',e=>{if(!editable(e))e.preventDefault();});
 app.addEventListener('dragstart',e=>{if(!editable(e))e.preventDefault();});
 // Keep ordinary one-finger scrolling in menus; cancel only multi-touch zoom.
 app.addEventListener('touchstart',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault();},{passive:false});
 app.addEventListener('gesturestart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
 const resize=()=>{
  if(typeof resize3D==='function')resize3D();
  if(typeof syncPhoneHud26==='function')syncPhoneHud26();
  if(typeof scheduleBattleLayout==='function')scheduleBattleLayout();
 };
 window.addEventListener('orientationchange',resize);
 if(window.screen?.orientation?.addEventListener)window.screen.orientation.addEventListener('change',resize);
 LM_ON_VVRESIZE(resize);
})();
