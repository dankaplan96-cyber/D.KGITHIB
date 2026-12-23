
/* 0.35 — the opening is now an in-engine animated cinematic (letterbox, scripted camera,
   Uri walking to the wall, Ron and the cats, the first line on the wall), replacing the slide
   cards. Tap = next shot, "דלג" = skip. Falls back to the slides if the 3D alley isn't ready.
   Also: battle top bar shows turn icons instead of bare numbers and a readable understanding meter. */
(function(){
  'use strict';
  const $id=id=>document.getElementById(id);
  const reduced=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const L3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ================= battle top bar ================= */
  function charIcon(id){ try{ return (CHARS[id]&&CHARS[id].face)||'🙂'; }catch(e){ return '🙂'; } }
  // legacy 2D effects (bursts, projectiles, numbers) anchor to the hidden cards at the top of
  // the screen in 3D combat; re-anchor them to the 3D fighters
  function installAnchors(){
    if(typeof window.centerIn!=='function') return;
    const raw=window.centerIn, v=new THREE.Vector3();
    window.centerIn=function(elm,sr){
      try{
        if(elm&&sr&&typeof W3!=='undefined'&&W3.mode==='combat'&&typeof CB3!=='undefined'&&elm.closest){
          const fc=elm.closest('.enemy-card'), al=elm.closest('.ally-card');
          const mesh=fc?CB3.foeMeshes&&CB3.foeMeshes[+fc.dataset.i]:al?CB3.allyMeshes&&CB3.allyMeshes[al.dataset.aid]:null;
          if(mesh){
            mesh.getWorldPosition(v); v.y+=1.3; v.project(W3.camera);
            const r=W3.renderer.domElement.getBoundingClientRect();
            return {x:r.left+(v.x+1)/2*r.width-sr.left, y:r.top+(1-v.y)/2*r.height-sr.top, w:90, h:110};
          }
        }
      }catch(e){}
      return raw.apply(this,arguments);
    };
  }
  function installBattleBar(){
    installAnchors();
    if(typeof window.renderTurnQueue==='function'){
      window.renderTurnQueue=function(){
        const bar=$id('turn-queue'); if(!bar||typeof CB==='undefined') return;
        const up=(CB.turnOrder||[]).slice(CB.turnIdx).filter(u=>u.type==='ally'?CB.allies.some(a=>a.id===u.id&&a.alive):CB.foes[u.i]&&CB.foes[u.i].alive);
        bar.innerHTML=up.slice(0,5).map((u,i)=>{
          const ally=u.type==='ally', name=ally?CHARS[u.id].name:CB.foes[u.i].name, ic=ally?charIcon(u.id):(CB.foes[u.i].icon||'👾');
          return '<span class="tq-item lm35-tq '+(ally?'ally':'foe')+(i===0?' now':'')+'" title="'+esc(name)+'" aria-label="'+esc((i===0?'עכשיו: ':'')+name)+'">'+esc(ic)+'</span>';
        }).join('');
      };
    }
    if(typeof window.battleBeat==='function'){
      const raw=window.battleBeat;
      // one short line: the action name or the enemy's intent; nothing for "whose turn" / "result"
      window.battleBeat=function(title,detail,kind){
        if(kind==='choice'||kind==='result') return raw.call(this,'','',kind);
        if(kind==='enemy') return raw.call(this,detail||title,'',kind);
        // an enemy move already starts with its name: 'Sid · Sid raises the roller' -> 'Sid raises the roller'
        const m=String(title||'').match(/^(.+?) · (.+)$/); if(m&&m[2].indexOf(m[1])===0) title=m[2];
        return raw.call(this,title,'',kind);
      };
    }
    if(typeof window.renderCombat==='function'){
      const rc=window.renderCombat;
      window.renderCombat=function(){
        const r=rc.apply(this,arguments);
        try{
          const ex=$id('boss-extra');
          if(ex&&ex.querySelector('.meter.und')&&typeof CB!=='undefined'){
            const v=Math.round(clamp(CB.understanding||0,0,100));
            ex.innerHTML='<div class="lm35-und"><span class="lbl">🔮 הבנה</span><span class="bar"><i style="width:'+v+'%"></i></span><span class="pct">'+v+'%</span></div>';
          }
        }catch(e){}
        return r;
      };
    }
  }

  /* ================= audio (soft, obeys SFX setting) ================= */
  let AC=null;
  function ac(){ try{ if(!G||!G.settings||G.settings.sfx===false) return null; if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume().catch(()=>{}); return AC; }catch(e){ return null; } }
  function pad(freqs,dur,vol){
    const c=ac(); if(!c) return; const t=c.currentTime;
    freqs.forEach((f,i)=>{ const o=c.createOscillator(),g=c.createGain(); o.type=i?'sine':'triangle'; o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol||.025,t+1.2); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.05); });
  }
  function chime(f,when){ const c=ac(); if(!c) return; const t=c.currentTime+(when||0); const o=c.createOscillator(),g=c.createGain(); o.type='sine'; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.05,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+1.4); o.connect(g).connect(c.destination); o.start(t); o.stop(t+1.5); }
  function spray(d){ const c=ac(); if(!c) return; const t=c.currentTime; const len=Math.floor(c.sampleRate*d); const b=c.createBuffer(1,len,c.sampleRate); const ch=b.getChannelData(0);
    for(let i=0;i<len;i++) ch[i]=(Math.random()*2-1)*(1-i/len*.3); const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type='highpass'; f.frequency.value=2600;
    const g=c.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.03,t+.08); g.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t+d); }

  /* ================= opening ================= */
  const BEATS=[
    {who:'ירושלים, לילה', text:'הרחוב כמעט ריק. פחים בשורה, ארונות חשמל מזמזמים, והקירות נראים כאילו ביקשו מהם לא למשוך תשומת לב.', dur:7},
    {who:'אורי', text:'מדבקה אחת בכיס, מברשת ביד. לא יצירת מופת, לא הצהרה גדולה. רק סימן קטן שאומר: הייתי כאן.', dur:7},
    {who:'רון', text:'זה כנראה לא מאושר. אבל גם העיר הזאת לא בדיוק מאושרת בעצמה.', dur:6.5},
    {who:'פיץ וניקס', text:'פיץ מפיל משהו שלא היה צריך ליפול. ניקס מסתכלת על כולם כאילו כבר קראה את הסוף.', dur:6},
    {who:'הקו הראשון', text:'הקו הראשון יוצא קצת עקום. השני כבר פחות. ואז, לרגע קצר, הקיר האפור מחזיר מבט.', dur:11.5}
  ];
  let OP=null;

  function overlay(){
    const o=document.createElement('div'); o.id='lm35-op'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','פתיחה');
    o.innerHTML='<div class="vig"></div><div class="flash"></div><div class="bar t"></div><div class="bar b"></div>'+
      '<div class="loc"><span>ירושלים · 23:47</span><b>סמטת הציורים</b></div>'+
      '<div class="ttl"><b>לא מאושר</b><span>מכאן מתחיל הסיפור</span></div>'+
      '<div class="sub"><div class="who"></div><div class="txt"></div></div>'+
      '<div class="fade"></div>';
    document.body.appendChild(o); return o;
  }

  function setSub(i){
    const o=OP.o, b=BEATS[i], sub=o.querySelector('.sub');
    sub.classList.remove('on');
    clearInterval(OP.typer);
    setTimeout(()=>{ if(!OP) return; sub.querySelector('.who').textContent=b.who; const t=sub.querySelector('.txt'); t.textContent=''; sub.classList.add('on');
      // the words come at the pace of the voice, a little ahead of it
      let n=0; const s=b.text, L=window.LM50VOICE?LM50VOICE.len(i):0, stp=L?Math.max(1,s.length/(L*.72*1000/40)):2.8; if(!OP||!t.isConnected) return; OP.typer=setInterval(()=>{ if(!OP) return; n+=stp; t.textContent=s.slice(0,Math.ceil(n)); if(n>=s.length) clearInterval(OP.typer); },40); },OP.shot===0&&OP.t<.1?600:200);
  }

  // the cuts themselves live in 146 (LM52FILM)

  function hideNear(){ (W3.interactables||[]).forEach(it=>{ if(it.group&&it.group.visible&&Math.hypot(it.x,it.z+5)<9){ it.group.visible=false; OP.hidden.push(it.group); } }); }
  function startShot(i){
    OP.shot=i; OP.t=0; setSub(i); OP.say=3; if(window.LM50VOICE) LM50VOICE.stop();
    if(window.LMAUDIO){ if(i===0){ LMAUDIO.play('title'); LMAUDIO.amb('alley'); } if(i===4) LMAUDIO.play('calm'); }
    else { if(i===0) pad([110,165,220],8,.02); if(i===2) pad([147,220],6,.018); if(i===4) pad([131,196,262,330],9,.022); }
  }
  function frame(dt){
    if(!OP||OP.ending) return;
    if(!OP.hold) OP.t+=dt; OP.total+=dt;
    // the first frames of a shot may be slow on a phone: speak only once the picture runs
    if(OP.say&&!--OP.say&&!OP.hold&&window.LM50VOICE){ LM50VOICE.N.text=BEATS[OP.shot].text; LM50VOICE.say(OP.shot); }
    const b=BEATS[OP.shot]; const dur=Math.max(b.dur,window.LM50VOICE?LM50VOICE.len(OP.shot)+(OP.shot===4?5.5:1.1):0); const u=clamp(OP.t/dur,0,1);
    LM52FILM.shot(OP.shot,OP.t,dur,dt,OP,OP.P); hideNear(); if(OP.hold) return;
    if(u>=1&&!(window.LM50VOICE&&LM50VOICE.busy()&&OP.t<dur+8)){ if(OP.shot<BEATS.length-1){ startShot(OP.shot+1); OP.snap=true; } else finish(); }
  }
  function applyCam(){
    if(!OP||!OP.eye) return;
    const c=W3.camera; const k=OP.snap?1:1-Math.exp(-6*OP.lastDt);
    OP.cam=OP.cam||OP.eye.slice(); OP.lk=OP.lk||OP.look.slice();
    for(let i=0;i<3;i++){ OP.cam[i]=lerp(OP.cam[i],OP.eye[i],k); OP.lk[i]=lerp(OP.lk[i],OP.look[i],k); }
    OP.snap=false; c.position.set(OP.cam[0],OP.cam[1],OP.cam[2]); c.lookAt(OP.lk[0],OP.lk[1],OP.lk[2]); c.updateMatrixWorld(true);
  }
  function next(){
    if(!OP||OP.ending) return;
    if(OP.shot<BEATS.length-1){ startShot(OP.shot+1); OP.snap=true; }
    else if(OP.t<BEATS[OP.shot].dur*.75) OP.t=BEATS[OP.shot].dur*.75;
    else finish();
  }
  function finish(){
    if(!OP||OP.ending) return; OP.ending=true; clearInterval(OP.typer); if(window.LM50VOICE) LM50VOICE.stop();
    const o=OP.o, f=o.querySelector('.fade'); f.style.transition='opacity 1.4s ease'; f.style.opacity='1'; o.querySelector('.sub').classList.remove('on');
    setTimeout(cleanup,1500);
  }
  function cleanup(){
    if(!OP) return; const S=OP; OP=null;
    try{ S.P.g.parent&&S.P.g.parent.remove(S.P.g); S.P.g.traverse(n=>{ if(n.geometry) n.geometry.dispose(); }); }catch(e){}
    try{ S.hidden.forEach(n=>{ n.visible=true; }); }catch(e){}
    try{ const pl=W3.player; pl.position.copy(S.home.pos); pl.rotation.y=S.home.rot; const up=pl.userData.parts; if(up){ up.armR.rotation.set(0,0,0); } pl.visible=true; LM52FILM.end(S.P); W3.camYaw=S.home.yaw; }catch(e){}
    document.removeEventListener('keydown',S.onKey,true);
    document.body.classList.remove('lm35-op','lm-cinematic-active');
    S.o.classList.remove('on'); S.o.style.transition='opacity .6s'; S.o.style.opacity='0'; S.o.style.pointerEvents='none';
    setTimeout(()=>S.o.remove(),650);
    try{ window.LMAUDIO&&LMAUDIO.play('town'); }catch(e){}
    try{ S.done&&S.done(); }catch(e){ console.error(e); }
  }

  function canAnimate(){
    return !reduced()&&typeof W3!=='undefined'&&W3.scene&&W3.camera&&W3.player&&W3.current==='alley'&&W3.mode==='explore'&&typeof buildChar==='function'&&!!window.LM52FILM&&!!window.LM50M&&typeof THREE!=='undefined';
  }
  function play(done,fallback,tries){
    if(OP) return;
    if(!canAnimate()&&!reduced()&&(tries||0)<40) return setTimeout(()=>play(done,fallback,(tries||0)+1),150); // the street may still be loading: wait for it
    if(!canAnimate()){ if(fallback) return fallback(done); return done&&done(); }
    const P=LM52FILM.build(); W3.scene.add(P.g);
    const hidden=[];
    (W3.interactables||[]).forEach(it=>{ if(it.group&&it.group.visible&&Math.hypot(it.x,it.z+5)<9){ it.group.visible=false; hidden.push(it.group); } });
    OP={o:overlay(),P,hidden,done,api:{spray,jingle:()=>{ if(window.LMAUDIO) LMAUDIO.jingle('magic'); else { chime(523,0); chime(659,.15); chime(784,.3); } try{ navigator.vibrate&&navigator.vibrate(30); }catch(e){} },hit:n=>{ if(n==='rise'){ pad([55,82.5,110],3.4,.05); try{ navigator.vibrate&&navigator.vibrate([40,60,40]); }catch(e){} } else chime(330,0); }},shot:0,t:0,total:0,lastDt:.016,snap:true,
      home:{pos:W3.player.position.clone(),rot:W3.player.rotation.y,yaw:W3.camYaw}};
    // 0.38: the opening is a film that must be watched — every key and tap is swallowed until it ends
    OP.onKey=e=>{ if(!OP) return; e.preventDefault(); e.stopPropagation(); };
    document.addEventListener('keydown',OP.onKey,true);
    document.body.classList.add('lm35-op','lm-cinematic-active');
    ['click','pointerdown','touchstart','dblclick','contextmenu'].forEach(ev=>OP.o.addEventListener(ev,e=>{ e.stopPropagation(); if(ev!=='touchstart'&&ev!=='pointerdown') e.preventDefault(); },{passive:false}));
    requestAnimationFrame(()=>{ if(!OP) return; OP.o.classList.add('on'); OP.o.querySelector('.fade').style.opacity='0'; });
    startShot(0); frame(0); applyCam();
  }

  function install(){
    if(window.__LM35__) return; window.__LM35__=true;
    if(typeof window.toast==='function'){ const tst=window.toast, held=[]; window.toast=function(){ if(OP){ held.push([this,arguments]); return; } return tst.apply(this,arguments); };
      setInterval(()=>{ if(!OP&&held.length){ const [t,a]=held.shift(); try{ tst.apply(t,a); }catch(e){} } },900); }
    try{ installBattleBar(); }catch(e){ console.warn('[lm35 battle bar]',e); }
    // camera: while the opening runs, it owns the camera
    if(typeof window.updateCamera==='function'){ const uc=window.updateCamera; window.updateCamera=function(dt){ if(OP) return; return uc.apply(this,arguments); }; }
    if(typeof window.renderWithPost==='function'){
      const rw=window.renderWithPost;
      window.renderWithPost=function(){ if(OP){ try{ const now=performance.now(); OP.lastDt=Math.min(.1,OP.prev?(now-OP.prev)/1000:.016); OP.prev=now; frame(OP.lastDt); applyCam(); }catch(e){ console.error('[lm35 opening]',e); finish(); } } return rw.apply(this,arguments); };
    }
    const slides=typeof window.playCinematicOpening==='function'?window.playCinematicOpening:null;
    window.playCinematicOpening=function(done){ return play(done,slides); };
    const prevPrologue=window.playPrologue;
    window.playPrologue=function(){
      try{ if(window.G) G.prologueSeen=true; }catch(e){}
      window.playCinematicOpening(function(){ if(typeof window.dlg==='function') window.dlg('d_opening'); else if(prevPrologue) prevPrologue(); });
    };
    window.LM35={play:(d)=>play(d||function(){},slides),skip:finish,next,at:(i,t)=>{ if(!OP) return; if(OP.shot!==i){ OP.shot=i; } OP.hold=true; OP.t=t; },state:()=>OP&&{shot:OP.shot,t:OP.t}};
  }
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
