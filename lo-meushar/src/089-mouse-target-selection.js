
/* Click the visible 3D opponent, or use its existing target card. */
function battlePointerTarget24(x,y){
 if(W3.mode!=='combat'||!W3.camera||!W3.renderer||!CB.awaitTarget||CB.ended||CB.phase!=='choice')return null;
 const rect=W3.renderer.domElement.getBoundingClientRect();
 if(!rect.width||!rect.height||x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return null;
 const ray=new THREE.Raycaster();ray.setFromCamera({x:(x-rect.left)/rect.width*2-1,y:1-(y-rect.top)/rect.height*2},W3.camera);
 let nearest=Infinity,index=null;
 CB.foes.forEach((foe,i)=>{
  if(!foe.alive||!foe._mesh?.visible)return;
  const hit=ray.intersectObject(foe._mesh,true)[0];
  if(hit&&hit.distance<nearest){nearest=hit.distance;index=i;}
 });
 return index;
}
document.addEventListener('click',e=>{
 if(e.button!==0||!document.body.classList.contains('in-combat'))return;
 if(e.target.closest?.('button,a,input,textarea,select,summary,#combat-bottom-ui,#enemy-side,#turn-queue,#battle-intro,#modal,#dialog-layer,#menu-screen'))return;
 const index=battlePointerTarget24(e.clientX,e.clientY);
 if(index===null)return;
 e.preventDefault();e.stopImmediatePropagation();pickTarget(index);
},true);

