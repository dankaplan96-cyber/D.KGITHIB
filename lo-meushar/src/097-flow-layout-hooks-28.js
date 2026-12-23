
/* Structural layout only: move existing nodes, preserving every listener and state. */
(function installFlowLayout28(){
 const get=id=>document.getElementById(id),stage=get('combat-stage'),arena=get('battle-arena'),world=get('world3d-screen');
 if(!stage||!arena||!world)return;
 const enemy=get('enemy-side'),beat=get('battle-beat');
 const worldNodes=['hud3d','objective-banner','move-hint','scene-caption3d','act-cluster'].map(get).filter(Boolean);
 const origins=Array.from(world.children).filter(n=>worldNodes.includes(n)).map(n=>({node:n,parent:n.parentNode,next:n.nextSibling}));
 const shell=document.createElement('div');shell.id='world-layout28';
 const top=document.createElement('div');top.id='world-top28';
 const bottom=document.createElement('div');bottom.id='world-bottom28';shell.appendChild(top);shell.appendChild(bottom);world.appendChild(shell);
 let mobile=false;
 function layout(){
  const next=isPhoneLayout26();if(next===mobile)return;mobile=next;
  if(next){
   /* Battle nodes are owned by combat-hud. */
   
   for(const node of worldNodes)(['scene-caption3d','act-cluster'].includes(node.id)?bottom:top).appendChild(node);
  }else{
   
   
   // Reverse order restores original anchors even when two moved nodes were adjacent.
   for(const item of origins.slice().reverse())item.parent.insertBefore(item.node,item.next?.parentNode===item.parent?item.next:null);
  }
  if(typeof W3!=='undefined')W3._battleViewport=null;
  if(typeof scheduleBattleLayout==='function')scheduleBattleLayout();
 }
 stage.addEventListener('scroll',()=>{if(typeof scheduleBattleLayout==='function')scheduleBattleLayout();},{passive:true});
 LM_ON_RESIZE(layout);layout();
 if(document.fonts?.ready)document.fonts.ready.then(()=>{if(typeof scheduleBattleLayout==='function')scheduleBattleLayout();});
})();
