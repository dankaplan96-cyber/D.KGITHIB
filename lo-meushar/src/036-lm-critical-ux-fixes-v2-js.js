
/* תיקון בעיות שזוהו בצילומי המסך: נקודות לא ברורות, עין שלא נפתחת, דיבור בקרב, UI קרב */
(function(){
  'use strict';
  if(window.__LM_CRITICAL_UX_FIXES_V2__) return;
  window.__LM_CRITICAL_UX_FIXES_V2__=true;
  const safe=(fn)=>{try{return fn();}catch(e){console.warn('[critical ux fixes]',e);}};
  const E=(id)=>document.getElementById(id);
  const esc=(v)=>String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* 1) תוויות מעל נקודות בעולם — כדי שלא יהיו יהלומים מסתוריים */
  function classifyInteraction(it){
    const hid=(it && (it.hid||it.hotspotId||'')) || '';
    let k=it && it.kind;
    if(hid.indexOf('eyespot')===0) k='eye';
    else if(hid.indexOf('mirrorspot')===0) k='mirror';
    const map={talk:'דבר עם', ex:'חקור', fight:'קרב', exit:'מפה', shop:'חנות', mural:'ציור', art:'אומנות', eye:'הדבק עין', mirror:'הצב מראה'};
    const icon={talk:'💬', ex:'🔍', fight:'⚔️', exit:'🗺️', shop:'🛒', mural:'🎨', art:'🎨', eye:'👁️', mirror:'🪞'}[k] || (it&&it.icon) || '✨';
    return {k, icon, verb:map[k]||'פעולה'};
  }
  function roundRect(ctx,x,y,w,h,r){
    ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }
  function makeLabelSprite(text, color){
    if(typeof THREE==='undefined') return null;
    const cv=document.createElement('canvas'), ctx=cv.getContext('2d'); if(!ctx) return null;
    const padX=18, padY=10;
    ctx.font='700 26px Heebo, Arial, sans-serif';
    const w=Math.min(520, Math.max(180, Math.ceil(ctx.measureText(text).width)+padX*2));
    const h=58; cv.width=w; cv.height=h;
    ctx.font='700 26px Heebo, Arial, sans-serif'; ctx.direction='rtl'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='rgba(14,10,8,.86)'; roundRect(ctx,2,2,w-4,h-4,22); ctx.fill();
    ctx.strokeStyle=color||'rgba(255,209,102,.85)'; ctx.lineWidth=3; roundRect(ctx,2,2,w-4,h-4,22); ctx.stroke();
    ctx.fillStyle='#f0e4c9'; ctx.fillText(text,w/2,h/2+1);
    const tex=new THREE.CanvasTexture(cv); tex.needsUpdate=true;
    const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false});
    const sp=new THREE.Sprite(mat); sp.scale.set(w/92,h/92,1); sp.renderOrder=999; sp.visible=false; return sp;
  }
  function attachLabel(it){
    if(!it || !it.group || it.labelSprite || typeof THREE==='undefined') return;
    const c=classifyInteraction(it);
    const text=(c.icon+' '+c.verb+(it.label?': '+it.label:''));
    const sp=makeLabelSprite(text, (it.color && '#'+new THREE.Color(it.color).getHexString()) || 'rgba(255,209,102,.85)');
    if(!sp) return;
    sp.position.y=it.tall?5.35:3.65;
    it.group.add(sp); it.labelSprite=sp; it._lmLabelText=text;
  }
  if(typeof addInteractable==='function'){
    const rawAddInteractable=addInteractable;
    addInteractable=function(){
      const g=rawAddInteractable.apply(this, arguments);
      safe(()=>{ if(typeof W3!=='undefined' && W3.interactables && W3.interactables.length) attachLabel(W3.interactables[W3.interactables.length-1]); });
      return g;
    };
  }
  function updateInteractionLabels(){
    if(typeof W3==='undefined' || !W3 || !W3.player || !W3.interactables) return;
    const phone=typeof matchMedia==='function'&&matchMedia('(max-width:1024px), (pointer:coarse)').matches;
    const nearestNow=typeof computeNearest==='function'?computeNearest():null;
    W3.interactables.forEach(it=>{
      if(!it.labelSprite) attachLabel(it);
      const sp=it.labelSprite;if(!sp)return;
      const d=Math.hypot(it.x-W3.player.position.x,it.z-W3.player.position.z);
      sp.visible=W3.mode==='explore'&&!it.dim&&it===nearestNow&&d<(it.radius||2.8);
      if(!sp.visible)return;
      sp.material.opacity=1;
      if(phone&&W3.camera){
        const canvas=W3.renderer&&W3.renderer.domElement;
        const rect=canvas?canvas.getBoundingClientRect():null;
        if(rect&&rect.height>0){
          const pos=sp.getWorldPosition(new THREE.Vector3()).applyMatrix4(W3.camera.matrixWorldInverse);
          const units=2*Math.max(.1,-pos.z)*Math.tan(W3.camera.fov*Math.PI/360)/rect.height;
          const img=sp.material.map&&sp.material.map.image;
          const ratio=img&&img.height?img.width/img.height:4;
          const height=Math.min(28,rect.width*.58/ratio);
          sp.scale.set(height*ratio*units,height*units,1);
        }
      }
    });
  }
  if(typeof animate3DBody==='function'){
    const rawAnimate3DBody=animate3DBody;
    animate3DBody=function(dt){ const r=rawAnimate3DBody.apply(this, arguments); safe(updateInteractionLabels); return r; };
  }
  document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>safe(updateInteractionLabels),250));

  /* 2) הדבקת עין — ודא שהמיני־גיים עולה מעל ה־3D ושהשחקן מקבל פידבק */
  if(typeof placeEye==='function'){
    const rawPlaceEye=placeEye;
    placeEye=function(label, spotId){
      if(typeof toast==='function') toast('👁️','מתחילים הדבקת עין: '+(label||'נקודת אומנות'));
      const r=rawPlaceEye.apply(this, arguments);
      setTimeout(()=>{
        const cs=E('canvas-screen');
        if(cs && !cs.classList.contains('hidden')){
          cs.style.zIndex='95';
          cs.style.position='fixed';
          if(typeof dbg==='function') dbg('מיני־גיים עין פתוח מעל העולם');
        }
      },30);
      return r;
    };
  }

  /* 3) דיבור בקרב — לא כפתור סתמי: פותח משפטי דיבור אמיתיים */
  function getBoss(){ return (typeof CB!=='undefined' && CB && CB.boss) ? CB.boss : null; }
  function getMech(){ return (typeof CB!=='undefined' && CB) ? CB.uniqueBossMech : null; }
  function log(msg){ if(typeof clog==='function') clog(msg); }
  function mechAfterTalk(){
    const m=getMech(); if(!m) return;
    if(m.id==='malbin'){
      m.exposed=1; m.eraseMeter=Math.max(0,(m.eraseMeter||0)-1);
      log("<span class='emo'>🪣 הרולר נעצר. עכשיו ההתקפה הבאה משמעותית יותר.</span>");
      if(typeof setBattleObjective==='function') setBattleObjective('🪣 סיד — מוחק הצבע מהסס — אפשר להתקיף, להגן או להמשיך לדבר');
    } else if(m.id==='uniform'){
      if(m.locked && typeof clearLock==='function') clearLock('דיבור מול הבירוקרטיה');
      else log("<span class='emo'>🏛️ הדיבור מערער את הנוהל, גם אם עוד לא ננעלה פקודה.</span>");
    } else if(m.id==='kibbutz_group'){
      m.approval=Math.max(0,(m.approval||0)-18);
      log(`<span class='emo'>👥 הצורך באישור יורד ל־${m.approval}/100.</span>`);
      if(typeof setBattleObjective==='function') setBattleObjective('👥 צורך באישור יורד דרך דיבור ו־DBT');
    }
    if(typeof renderMechanicStrip==='function') renderMechanicStrip();
  }
  function showTalkChoicesV2(actorId){
    const b=getBoss(); if(!b) return;
    const items=[];
    const talks=(b.talks&&b.talks.length)?b.talks:[
      {t:'"מה אתה באמת מנסה להגן עליו?"', und:14, reply:'משהו בו מהסס. לא תשובה מלאה, אבל סדק קטן.'},
      {t:'"אני לא חייב לענות כמו שאתה מצפה."', und:12, reply:'המרחב נרגע קצת. לא ניצחון, אבל שליטה חזרה לידיים.'}
    ];
    talks.forEach(tk=>{
      const need=tk.req||0; const dis=need && (CB.understanding||0)<need;
      items.push({label:'💬 '+esc(tk.t), right:dis?`דרוש ${need}% הבנה`:`+${tk.und||12} הבנה`, disabled:!!dis,
        fn:()=>{
          log(`💬 <span class='emo'>${esc(tk.t)}</span>`);
          if(tk.reply) log(`<span class='emo'>${esc(tk.reply)}</span>`);
          const g=Math.max(8, Math.round((tk.und||12) * (typeof hasSkill==='function' && hasSkill('r2')?1.5:1)));
          if(typeof gainUnd==='function') gainUnd(g);
          if(typeof addAnx==='function') addAnx(-5);
          mechAfterTalk();
          if(typeof renderCombat==='function') renderCombat();
          if(typeof endAllyAction==='function') endAllyAction();
        }});
    });
    if(b.questions){
      items.push({label:'⚖️ להתמודד עם האישום הבא', right:'שאלת אמת', fn:()=>{ if(typeof judgeQuestion==='function'){ const q=b.questions[(CB.questionIdx||0)%b.questions.length]; judgeQuestion(q); } }});
    }
    const canResolve=(CB.understanding||0)>=100 || (typeof allPartsFixed==='function' && allPartsFixed());
    items.push({label:'🕊️ '+(canResolve?'לפתור בדרך רגשית':'לפתור בדרך רגשית'), right:canResolve?'זמין':'דרוש 100% הבנה', disabled:!canResolve, fn:()=>{ if(typeof resolveBossPeace==='function') resolveBossPeace(); }});
    // Keep navigation outside the paginated choices; preserve the actor on return.
    if(typeof subMenu==='function') subMenu(items,()=>showCommands(actorId));
  }
  if(typeof doTalk==='function'){
    const previousDoTalk=doTalk;
    doTalk=function(id){
      const b=getBoss();
      if(b && !b.final){ showTalkChoicesV2(id); return; }
      return previousDoTalk.apply(this, arguments);
    };
  }
  if(typeof showTalk==='function'){
    showTalk=function(id){ showTalkChoicesV2(id); };
  }

})();
