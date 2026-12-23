/* Battle presentation uses event hooks. No MutationObservers. */

const BattlePresentation={snapshot:null,action:'',layoutPending:false};
// Shared presentation scheduler. Multiple UI events coalesce into one layout pass.
function scheduleBattleLayout(){
 if(BattlePresentation.layoutPending)return;
 BattlePresentation.layoutPending=true;
 requestAnimationFrame(()=>{
  BattlePresentation.layoutPending=false;
  resizeBattleViewport();
 });
}
function battleLater(fn,ms,pause=true){
  const epoch=CB.epoch,state=G;
  function fire(){
    if(epoch!==CB.epoch||state!==G)return;
    if(pause && (document.hidden || CB.phase==='intro' ||
       !document.getElementById('modal').classList.contains('hidden') ||
       !document.getElementById('dialog-layer').classList.contains('hidden'))){setTimeout(fire,120);return;}
    fn();
  }
  return setTimeout(fire,Math.max(0,ms));
}
function battleSnapshot(){return {hp:{...G.hp},foes:CB.foes.map(f=>f.hpNow),und:CB.understanding,pig:G.pigment,anx:G.anxiety};}
function battleBeat(title,detail,kind){
  const host=document.getElementById('battle-beat');if(!host)return;
  host.dataset.kind=kind||'choice';
  document.getElementById('beat-title').textContent=title;
  document.getElementById('beat-detail').textContent=detail||'';
}
function beginTurnBeat(u){
  BattlePresentation.snapshot=battleSnapshot();BattlePresentation.action='';
  if(u.type==='ally')battleBeat(CHARS[u.id].name,'','choice');
  else battleBeat(CB.foes[u.i].name+' · מתכונן',foeIntent(CB.foes[u.i])?.label||'פעולת אויב','enemy');
  directorRender();
}
function finishTurnBeat(){
  const before=BattlePresentation.snapshot,lines=[];
  if(before){
    CB.foes.forEach((f,i)=>{const n=Math.round((before.foes[i]??f.hpNow)-f.hpNow);if(n>0)lines.push(f.name+': '+n+' נזק'+(!f.alive?' · הובס':''));});
    CB.allies.forEach(a=>{const n=Math.round((G.hp[a.id]||0)-(before.hp[a.id]||0));if(n)lines.push(CHARS[a.id].name+': '+(n>0?'ריפוי +':'')+n);});
    const u=Math.round(CB.understanding-before.und);if(u>0)lines.push('הבנה +'+u+'%');
    const p=Math.round(G.pigment-before.pig);if(p)lines.push('פיגמנט '+(p>0?'+':'')+p);
    const a=Math.round(G.anxiety-before.anx);if(a)lines.push('חרדה '+(a>0?'+':'')+a);
  }
  battleBeat(BattlePresentation.action||'תוצאת הפעולה',lines.join(' · ')||'הפעולה הושלמה. התור הבא מיד.','result');
  directorRender();
}
function presentBattleOpening(){
  CB.phase='intro';CB.activeAlly=null;lockInput(true);
  battleLater(()=>{
    const old=document.getElementById('battle-intro');if(old)old.remove();
    const intro=document.createElement('div');intro.id='battle-intro';intro.setAttribute('role','dialog');intro.setAttribute('aria-modal','true');intro.setAttribute('aria-label','פתיחת הקרב');document.getElementById('combat-stage').inert=true;document.getElementById('combat-hud')?.setAttribute('inert','');
    const b=CB.boss; const place=SCENES[CB.opts.scene||G.scene]?.name||'העיר';
    intro.innerHTML='<div class="intro-sheet"><div class="intro-kicker">'+esc(place)+' / '+(b?'עימות מרכזי':'מפגש בדרך')+'</div><div class="intro-rule"></div><h1>'+esc(b?.name||'העיר עומדת בדרך')+'</h1><p>'+esc(b?.intro||'אורי עוצר. מולו עוד קולות שמבקשים שיוותר. אפשר לפעול אחרת.')+'</p><div class="intro-tactics"><span><b>התקפה</b> פוגעת ובונה כוח</span><span><b>הגנה</b> נותנת מרווח לנשימה</span><span><b>דיבור</b> מחפש דרך נוספת</span></div><button id="battle-intro-start" class="menu-btn primary">מתחילים</button><small>התורות יתחילו רק כשתהיה מוכן</small></div>';
    document.getElementById('combat-screen').appendChild(intro);
    const epoch=CB.epoch;let started=false;
    document.getElementById('battle-intro-start').addEventListener('click',()=>{
      if(started||epoch!==CB.epoch)return;started=true;intro.remove();document.getElementById('combat-stage').inert=false;document.getElementById('combat-hud')?.removeAttribute('inert');
      G.flags.__combat_tut=true;CB.phase='starting';nextTurn(true);
    });
    document.getElementById('battle-intro-start').focus();
    directorRender();
  },0,false);
}
function directorRender(){
  const name=document.getElementById('bd-name');if(!name||!G||!CB.foes.length)return;
  name.textContent=CB.boss?.name||'עימות בעיר';
  document.getElementById('bd-round').textContent='סיבוב '+((CB.roundNum||0)+1);
  const stage=CB.phase==='choice'?0:CB.phase==='result'?2:1;
  document.querySelectorAll('#bd-phases span').forEach((n,i)=>n.classList.toggle('active',i===stage));
  const phase={intro:'מוכנים?',choice:'בחירת פעולה',enemy:'פעולת אויב',action:'הפעולה מתבצעת',result:'תוצאה',victory:'ניצחון',defeat:'התאוששות'}[CB.phase]||'קרב';
  document.getElementById('bd-state').textContent=phase;
  prepareBattleControls23();scheduleBattleLayout();
}
function resizeBattleViewport(){
 if(typeof CombatFullscreen==='undefined')return;
 CombatFullscreen.layout();
}


(function(){
 const stage=document.getElementById('combat-stage');
 stage.insertAdjacentHTML('afterbegin','<header id="battle-director-ui"><div class="bd-heading"><span class="bd-sigil">✦</span><div><small id="bd-state">קרב</small><h2 id="bd-name"></h2></div><span id="bd-round"></span></div><div id="bd-phases"><span>בחירה</span><i>‹</i><span>פעולה</span><i>‹</i><span>תוצאה</span></div></header>');
 document.getElementById('battle-arena').insertAdjacentHTML('beforeend','<div id="battle-beat" aria-live="polite"><strong id="beat-title"></strong><span id="beat-detail"></span></div>');
 document.documentElement.style.setProperty('--battle-art','url("'+LM_ARENA_ART+'")');
 // Timeline contains only the known remainder of THIS round, not a false repeated prediction.
 renderTurnQueue=function(){
   let bar=document.getElementById('turn-queue');
   if(!bar){bar=document.createElement('div');bar.id='turn-queue';stage.appendChild(bar);}
   const upcoming=CB.turnOrder.slice(CB.turnIdx).filter(u=>u.type==='ally'?CB.allies.some(a=>a.id===u.id&&a.alive):CB.foes[u.i]?.alive);
   bar.innerHTML='<span class="tq-label">סדר התורות</span>'+upcoming.slice(0,5).map((u,i)=>{
     const ally=u.type==='ally',name=ally?CHARS[u.id].name:CB.foes[u.i].name;
     return '<span class="tq-item '+(ally?'ally':'foe')+(i===0?' now':'')+'"><b>'+(i===0?'עכשיו':i+1)+'</b><span>'+esc(name)+'</span></span>';
   }).join('')+'<span class="tq-end">'+(upcoming.length>5?'עוד '+(upcoming.length-5)+' תורות':'סוף הסיבוב')+'</span>';
 };
 const rawRender=renderCombat;
 renderCombat=function(){const r=rawRender.apply(this,arguments);directorRender();return r;};
 showActionBanner=function(actor,a){
   if(!a)return;BattlePresentation.action=actor+' · '+(a.name||'פעולה');
   battleBeat(BattlePresentation.action,a.desc||'','action');directorRender();
 };
 // Commit a selected attack exactly once, after a readable anticipation beat.
 function staged(name,label){
   const raw=window[name];if(typeof raw!=='function')return;
   window[name]=function(id,...args){
     if(CB.ended||CB.phase!=='choice'||CB.activeAlly!==id||CB._actionPending)return;
     CB._actionPending=true;CB.phase='action';lockInput(true);
     const a=name==='execAbility'?args[0]:{name:label,desc:'',icon:''};
     showActionBanner(CHARS[id].name,a);
      const epoch=CB.epoch;
      const wait=window.LM50B?LM50B.strike(name,id,args,Math.round((G.settings.reduceMotion?180:460)*battlePace())):Math.round(460*battlePace());
      if(name!=='doDefend'&&typeof W3!=='undefined'&&W3.mode==='combat'){
        const actor=CB3.allyMeshes[id],ab=name==='execAbility'?args[0]:null,foe=(name==='doBasicAtk'?args[0]:args[1]&&args[1].hpNow!=null?args[1]:null)?._mesh||CB3.foeMeshes.find(m=>m&&m.visible);
        const hostile=!ab||ab.kind==='atk',ally=ab&&args[1]&&args[1].id&&CB3.allyMeshes[args[1].id];
        if(actor)queueCombatMotion23(actor,hostile?'attack':'cast',hostile?foe:null,{contact:wait/1000,targets:hostile?[]:ab.target==='aa'?Object.values(CB3.allyMeshes):ally?[ally]:/e/.test(ab.target||'')&&ab.target!=='self'?[foe]:[]});
      }
      battleLater(()=>{
       if(epoch!==CB.epoch)return;CB._actionPending=false;
       raw.call(this,id,...args);
       if(CB.activeAlly===id&&!CB.ended){CB.phase='choice';lockInput(false);directorRender();}
     },wait);
   };
 }
 staged('doBasicAtk','התקפה');staged('execAbility','יצירה');staged('doDefend','הגנה');
 const originalVictory=victory;
 victory=function(){if(CB._resultShown)return;CB.phase='victory';directorRender();return originalVictory.apply(this,arguments);};
 const originalDefeat=defeat;
 defeat=function(){CB.phase='defeat';directorRender();return originalDefeat.apply(this,arguments);};
 const originalTitle=titleScreen;
 titleScreen=function(){CB.epoch=(CB.epoch||0)+1;CB.phase='idle';lockInput(false);document.getElementById('battle-intro')?.remove();document.getElementById('combat-stage').inert=false;document.getElementById('combat-hud')?.removeAttribute('inert');return originalTitle.apply(this,arguments);};
 // Blocking only gameplay controls; modal actions and accessibility controls remain available.
 document.addEventListener('click',e=>{
   if(!document.body.classList.contains('in-combat'))return;
   if(e.target.closest('#combat-menu,#sub-menu,#enemy-zone,#boss-parts')&&CB.phase!=='choice'){
     e.preventDefault();e.stopImmediatePropagation();
   }
 },true);
 const rawArena=enterCombat3D;
 enterCombat3D=function(){
   const r=rawArena.apply(this,arguments);
   // Keep scenery in world space; a flat photograph behind the floor exposed hard edges.
   W3.scene.fog=new THREE.Fog(0x152330,20,65);
   W3.renderer.toneMappingExposure=1.12;
   const models=[...Object.values(CB3.allyMeshes),...CB3.foeMeshes];
   models.forEach(m=>{
    const box=new THREE.Box3().setFromObject(m),height=box.max.y-box.min.y;
    const target=m.userData.battleHeight||(CB3.foeMeshes.includes(m)?3.1:2.6); // 0.41: small creatures and cats keep their size
    if(height>.01)m.scale.multiplyScalar(target/height);
    const grounded=new THREE.Box3().setFromObject(m);m.position.y-=grounded.min.y;
    m.userData.groundY=m.position.y;
   });
   W3.scene.children.forEach(o=>{
    if(o.material?.uniforms?.top&&o.material?.uniforms?.bot){o.material.uniforms.top.value.setHex(0x101a2b);o.material.uniforms.bot.value.setHex(0x253a48);}
    if(o.isAmbientLight)o.intensity=.38;
    if(o.isDirectionalLight)o.intensity=.8;
    if(o.isPointLight)o.intensity=Math.min(o.intensity,.65);
    if(o.geometry?.type==='CircleGeometry'){
     o.scale.setScalar(4);o.material=o.material.clone();o.material.color.setHex(0x34414a);
    }
    if(o.geometry?.type==='TorusGeometry')o.visible=false;
   });
   const cool=new THREE.DirectionalLight(0x9bd7df,.55);cool.position.set(-5,6,-7);W3.scene.add(cool);
   dressBattleArena();polishBattleActors21();
   W3._battleViewport=null;requestAnimationFrame(resizeBattleViewport);return r;
 };
 W3.animateCombat3D=function(dt){
   if(W3.mode!=='combat')return;syncCombat3D();
   const still=G.settings.reduceMotion;
   // Stable framing: action effects animate actors without another camera overriding the fit.
   const fit=BattlePresentation.cameraFit20;
   if(fit){W3.camera.position.set(fit.eye.x,fit.eye.y,fit.eye.z);W3.camera.lookAt(fit.target.x,fit.target.y,fit.target.z);}
   CB3.foeMeshes.forEach(m=>{if(!still&&m.userData.masks)m.userData.masks.rotation.y+=dt*.18;if(!still&&m.userData.ball)m.userData.ball.rotation.y+=dt*.3;});
 };
 const oldResize=resize3D;
 const oldEnter=enterScene;
 enterScene=function(){const r=oldEnter.apply(this,arguments);W3._battleViewport=null;oldResize();return r;};
 resize3D=function(){W3._battleViewport=null;if(document.body.classList.contains('in-combat'))resizeBattleViewport();else oldResize();};
 LM_ON_RESIZE(()=>{W3._battleViewport=null;resizeBattleViewport();});
 // Result screen is the only place awarding XP/continuation is acknowledged.
 showVictoryScreen=function(peace,xp,summary,done){
   const who=(CB.allies||[]).filter(a=>a.alive).slice(0,3).map(a=>{let u='';try{u=window.LM50B&&LM50B.portrait(a.id)||''}catch(e){}return '<i class="m51-face" style="background-image:url('+u+')"></i>'}).join('');
   modal(peace?'הגעתם להבנה':CB.foes&&CB.foes.length&&CB.foes.every(f=>f.peace)?'נגמר בשלום':'ניצחתם','<div class="m51-win"><div class="faces">'+who+'</div><div class="xp">+'+xp+'<small>ניסיון</small></div>'+(summary.length?'<ul>'+summary.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'')+'</div>',[{t:'להמשיך',primary:true,fn:done}]);
 };
})();
