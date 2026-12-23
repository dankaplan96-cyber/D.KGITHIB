/* 0.50 — battles you play instead of watch.
   - Every attack has a beat: tap when the ring closes for a clean hit (more damage, chips the
     enemy's mask). Every enemy blow has one too: tap on it to parry, answer back and take nothing.
     Not tapping costs nothing, so the old way of playing still works; a setting turns it off.
   - Enemies plan. What they will do next is on their card: strike, sweep, unnerve, brace, or wind
     up a heavy blow that lands a turn later, which breaking the mask or a parry interrupts.
   - Portraits, rendered from the characters themselves, replace the row of identical icons. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id), hex=c=>c;
  /* ---------- portraits ---------- */
  const PX=224, PT={}, SP=n=>typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[n]; let st=null;
  function studio(){ if(st) return st; const s=new THREE.Scene(), h=new THREE.HemisphereLight(0xcfd8ff,0x5a3a40,1.15), k=new THREE.DirectionalLight(0xffe2c0,1.55), r=new THREE.DirectionalLight(0xff6ab0,1.6); k.position.set(2.5,3,4); r.position.set(-4,2,-3); s.add(h,k,r); return st={s,cam:new THREE.PerspectiveCamera(24,1,.05,60),rt:new THREE.WebGLRenderTarget(PX,PX,{encoding:THREE.sRGBEncoding})}; }
  function shoot(make,person,bg,md){
    if(typeof W3==='undefined'||!W3.renderer) return null; const S=studio(), R=W3.renderer; const m=make(); if(!m) return null; m.position.set(0,0,0); m.rotation.y=m.userData.turn50!=null?-m.userData.turn50-.3:-.35; m.updateMatrixWorld(true); S.s.add(m); const hf=m.userData.focus50; (m.userData.hide50||[]).forEach(h=>h.children.forEach(o=>{ if(!o.isBone) o.visible=false; }));
    if(m.userData.f37) try{ m.userData.f37(.6,false); }catch(e){} if(md) m.traverse(o=>{ const x=o.userData, j=x.bones52; if(x.ffx&&x.ffx.mood) x.ffx.mood(md); if(j&&j.jaw) j.jaw.rotation.x+=md==='talk'?.5:.28; else if(j&&j.lid&&j.tong1) j.lid.rotation.x-=md==='talk'?.4:.22; }); m.updateMatrixWorld(true);
    const v=new THREE.Vector3(), p=m.userData.parts; let r=.3; if(hf){ hf.getWorldPosition(v); v.y+=.06; r=m.userData.focR54||.6; } else if(person&&p&&p.head){ p.head.getWorldPosition(v); v.y+=p.tail?.02:.035; r=.3*m.scale.x*(p.tail?1.25:1.05); } else { const b=new THREE.Box3().setFromObject(m), z=b.getSize(new THREE.Vector3()); b.getCenter(v); r=Math.max(z.x,z.y)*.42; v.y+=z.y*.06; }
    const d=r/Math.tan(12*Math.PI/180); S.cam.position.set(v.x+d*.06,v.y+r*.1,v.z+d); S.cam.lookAt(v); S.s.background=new THREE.Color(bg||0x2a3560); const sh=R.shadowMap.enabled, old=R.getRenderTarget(); R.shadowMap.enabled=false;
    R.setRenderTarget(S.rt); R.clear(); R.render(S.s,S.cam); const px=new Uint8Array(PX*PX*4); R.readRenderTargetPixels(S.rt,0,0,PX,PX,px); R.setRenderTarget(old); R.shadowMap.enabled=sh; S.s.remove(m);
    const c=document.createElement('canvas'); c.width=c.height=PX; const g=c.getContext('2d'), im=g.createImageData(PX,PX), W=PX*4; for(let y=0;y<PX;y++) im.data.set(px.subarray((PX-1-y)*W,(PX-y)*W),y*W); g.putImageData(im,0,0); return c.toDataURL('image/jpeg',.86); }
  const ALIAS={}; function portrait(full){ // char id, or 'mob:x' / 'boss:x'; '#talk' after it opens the mouth
    if(full in PT) return PT[full]; const [key,md]=full.split('#'); let u=null; try{ const [a,b]=key.split(':'); if(b&&a==='mob') u=shoot(()=>buildEnemy3D(Object.assign({},MOBS[b]||{},{id:b})),['clerk','whitewasher','censor','sweeper','notus_clerk','revisions'].includes(b),0x4a2438,md); else if(a==='x'){ const q=window.LM55P&&LM55P.make(b); if(q) u=shoot(q.make,q.person,q.bg,md); } else if(b) u=shoot(()=>buildBoss(b),false,0x4a2438,md); else if(SP(key)) u=shoot(()=>buildChar(SP(key)),true,{eilam:0x5a2a5a,dan:0x5a2a2a,pablo:0x4a4020,latifa:0x35285a,nora:0x1f4a4a,miko:0x2f4a24,andy:0x263a5a}[key]||(window.LM55P&&LM55P.bg(key)),md); }catch(e){ console.warn('[LM50 portrait]',key,e); }
    return PT[full]=u; }
  function dress(el,key){ if(!el) return; const u=key&&portrait(key); if(u){ el.style.setProperty('background','url('+u+') center/cover','important'); el.classList.add('lm50-pt'); } else { el.style.removeProperty('background'); el.classList.remove('lm50-pt'); } }
  const foeKey=f=>(f.boss?'boss:':'mob:')+f.id;
  function dressBattle(){ document.querySelectorAll('#party-zone .ally-card').forEach(c=>dress(c.querySelector('.face'),c.dataset.aid)); }
  function dressQueue(){ const up=(CB.turnOrder||[]).slice(CB.turnIdx).filter(u=>u.type==='ally'?CB.allies.some(a=>a.id===u.id&&a.alive):CB.foes[u.i]&&CB.foes[u.i].alive); document.querySelectorAll('#turn-queue .lm35-tq').forEach((e,i)=>{ const u=up[i]; if(u) dress(e,u.type==='ally'?u.id:foeKey(CB.foes[u.i])); }); }

  /* ---------- the ring ---------- */
  const on=()=>!(G&&G.settings&&G.settings.timing===false); let ring=null;
  function call(t,cls){ let c=$('lm50-call'); if(!c){ c=document.createElement('div'); c.id='lm50-call'; document.body.appendChild(c); } c.textContent=t; c.className='on '+(cls||''); clearTimeout(c._t); c._t=setTimeout(()=>c.className='',700); }
  function spot(meshes){ const v=new THREE.Vector3(), a=new THREE.Vector3(); let n=0; meshes.forEach(m=>{ if(!m) return; m.getWorldPosition(a); const b=(m.userData.battleHeight||2.3)*.55; v.x+=a.x; v.y+=a.y+b; v.z+=a.z; n++; }); if(!n) return null; v.multiplyScalar(1/n).project(W3.camera); const r=W3.renderer.domElement.getBoundingClientRect(); return {x:Math.max(70,Math.min(innerWidth-70,r.left+(v.x+1)/2*r.width)),y:Math.max(170,Math.min(innerHeight-300,r.top+(1-v.y)/2*r.height))}; }
  /* 0.56: the ring only shows where the blow lands. What you press is always the same big button at the bottom (162, LM56). */
  function open(kind,meshes,ms){ close(); if(!on()||typeof W3==='undefined'||W3.mode!=='combat') return; meshes=meshes.filter(Boolean).slice(0,4); let e=$('lm50-ring'); if(!e){ e=document.createElement('div'); e.id='lm50-ring'; document.body.appendChild(e); }
    e.innerHTML='<div class="g"><div class="t"></div><div class="r"></div></div>'.repeat(Math.max(1,meshes.length));
    const easy=(G.difficulty==='story'||G.settings.reduceMotion)?1.6:G.difficulty==='hard'?.8:1; const R={kind,t0:performance.now(),ms,res:'',tapped:false,easy}; ring=R; e.className='on '+kind; const D=window.LM56; if(D) D.begin(R);
    const gs=[...e.children]; const loop=()=>{ if(ring!==R) return; const k=(performance.now()-R.t0)/(ms-55), hot=grade(R)==='perfect'; gs.forEach((g,i)=>{ const p=spot([meshes[i]])||{x:innerWidth/2,y:innerHeight*.4}, c=g.lastChild; g.style.transform='translate('+p.x+'px,'+p.y+'px)'; c.style.transform='translate(-50%,-50%) scale('+Math.max(.55,1+2.1*(1-k))+')'; c.style.opacity=Math.min(1,k*3); }); e.classList.toggle('hot',hot); if(D&&!R.tapped) D.tick(R,k,hot); if(k<1.25) requestAnimationFrame(loop); }; loop(); }
  const left=R=>R.ms-55-(performance.now()-R.t0);
  function grade(R){ const l=left(R); return Math.abs(l)<100*R.easy?'perfect':Math.abs(l)<220*R.easy?'good':l>0?'early':'late'; }
  function close(){ ring=null; const e=$('lm50-ring'); if(e) e.className=''; }
  function tap(ev){ const R=ring; if(!R||R.tapped) return; if(ev){ ev.preventDefault(); ev.stopImmediatePropagation(); } if(left(R)>450*R.easy){ if(window.LM56) LM56.soon(R); return; } // a nervous tap long before the blow does not spend the chance
    R.tapped=true; R.res=grade(R); G.flags.lm50_taps=((G.flags.lm50_taps|0)+1); const e=$('lm50-ring'); if(e) e.className=''; if(window.LM56) LM56.pressed(R);
    if(R.res==='perfect'){ call(R.kind==='def'?'הדיפה!':'מדויק!'); buzz([18,20,30]); snd(R.kind==='def'?[990,1480,1980]:[784,1175,1568]); } else if(R.res==='good'){ call('טוב','good'); buzz(16); snd([660,990]); } else call(R.res==='early'?'מוקדם מדי':'מאוחר מדי','miss'); }
  addEventListener('pointerdown',tap,true);
  addEventListener('keydown',ev=>{ if(ring&&(ev.key===' '||ev.key==='Enter')&&!ev.repeat) tap(ev); },true);
  addEventListener('click',ev=>{ if(ring&&document.body.classList.contains('in-combat')){ ev.preventDefault(); ev.stopImmediatePropagation(); } },true);
  const buzz=p=>{ try{ G.settings.haptics!==false&&navigator.vibrate&&navigator.vibrate(p); }catch(e){} };
  function snd(fs){ try{ const c=LMAUDIO.ctx(); if(!c||c.state!=='running'||G.settings.sfx===false) return; const t=c.currentTime; fs.forEach((f,i)=>{ const o=c.createOscillator(), g=c.createGain(); o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(.0001,t+i*.045); g.gain.linearRampToValueAtTime(.13*((G.settings.sfxVolume||70)/100),t+i*.045+.008); g.gain.exponentialRampToValueAtTime(.0001,t+i*.045+.28); o.connect(g); g.connect(c.destination); o.start(t+i*.045); o.stop(t+i*.045+.3); }); }catch(e){} }

  /* ---------- your blow ---------- */
  let blow='';
  function strike(name,id,args,base){ blow=''; const a=name==='execAbility'?args[0]:null, f=name==='doBasicAtk'?args[0]:name==='execAbility'?(args[1]&&args[1].hpNow!=null?args[1]:null):null; const hits=name==='doBasicAtk'||(a&&a.kind==='atk');
    if(!hits||!on()) return base; const ms=Math.round(1000*Math.max(.8,battlePace())*(window.LM56?LM56.slow():1)); const ts=f?[f._mesh]:(CB.foes||[]).filter(x=>x.alive).map(x=>x._mesh); open('atk',ts,ms); const R=ring; setTimeout(()=>{ if(R){ blow=R.res; if(window.LM56) LM56.done(R); if(ring===R) close(); setTimeout(()=>{ blow=''; },700); } },ms-6); return ms; }
  function onHit(f,dmg){ if(f._brace&&dmg>0) dmg=Math.round(dmg*.5); if(blow==='perfect'){ dmg=Math.round(dmg*1.4); if(!f._chip){ f._chip=true; setTimeout(()=>{ f._chip=false; },500); if(f.mask>0&&!f.maskBroken&&typeof hitMask==='function') try{ hitMask(f,1,'פגיעה מדויקת'); }catch(e){} } } else if(blow==='good') dmg=Math.round(dmg*1.15);
    if(f._charged&&(f.maskBroken||blow==='perfect')&&f.alive){ f._charged=false; f._intent=null; call('ההתקפה נקטעה!'); } return dmg; }

  /* ---------- their blow ---------- */
  function guard(f,targets,ms){ const al=targets.filter(t=>t&&t.alive), ts=al.filter(t=>!(t.shield>0)); if(window.LM56) LM56.attacked(f,al,ts); if(ts.length) open('def',ts.map(t=>CB3.allyMeshes[t.id]),ms); }
  function guardResult(f,targets){ const R=ring; if(window.LM56) LM56.landed(); if(!R||R.kind!=='def') return ''; const r=R.res; if(window.LM56) LM56.done(R); close(); if(r!=='perfect') return r==='good'?'good':''; const t=targets.find(x=>x&&x.alive); if(t){ if(typeof LivingFX!=='undefined') try{ LivingFX.guard(t.id); }catch(e){} clog('⚡ '+CHARS[t.id].name+' הודף ומשיב!'); const back=Math.max(1,Math.round(charAtk(t.id)*.6)); setTimeout(()=>{ if(f.alive&&!CB.ended){ dealToFoe(f,back,'תשובה מהירה!'); checkEnd(); } },180); if(t.id==='eilam') addAnx(-4); if(typeof addMP==='function'&&t.id!=='eilam') addMP(t.id,1); }
    f._charged=false; return 'perfect'; }

  /* ---------- what they are up to ---------- */
  const I={hit:'M4 20 15 9m-2-5 7 7M15 9l4-5 1 1-5 4M4 20l3-1-2-2z',heavy:'M12 2 4 13h6l-2 9 9-12h-6z',sweep:'M3 14c4-8 14-8 18 0M5 19c4-5 10-5 14 0',fear:'M12 3a7 7 0 0 0-7 7v10l2.5-2 2 2 2.5-2 2.500 2 2-2 2.500 2V10a7 7 0 0 0-7-7zM9.500 10v1M14.500 10v1',guard:'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z',charge:'M12 6v6l4 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'};
  function plan(f){ const hard=f.hp>=60, r=Math.random(), many=CB.allies.filter(a=>a.alive).length>1; if(f._charged){ return {k:'heavy',icon:'💥',label:'מכה כבדה!',act:{t:f.name+' משחרר מכה כבדה!',pow:2}}; }
    f._brace=false; const last=f._lastPlan; let k='hit'; if(r<.16&&last!=='charge'&&(CB.roundNum||0)>0) k='charge'; else if(r<.32&&many&&last!=='sweep') k='sweep'; else if(r<.46&&last!=='fear') k='fear'; else if(r<.58&&hard&&last!=='guard'&&f.hpNow<f.hp) k='guard'; f._lastPlan=k;
    return {hit:{k,icon:'⚔️',label:'תוקף',act:{t:f.name+' תוקף!',pow:1}},charge:{k,icon:'⏳',label:'אוגר כוח',idle:true},sweep:{k,icon:'🌀',label:'פוגע בכולם',act:{t:f.name+' פוגע בכולם!',pow:.6,all:true}},fear:{k,icon:'😰',label:'מלחיץ',act:{t:f.name+' מנסה להלחיץ!',pow:.65,anx:9}},guard:{k,icon:'🛡️',label:'מתגונן',idle:true}}[k]; }
  function idle(f,p){ if(window.LM56) LM56.status(p.k==='charge'?f.name+' אוגר כוח. בתור הבא: מכה כבדה':f.name+' מתגונן',p.k==='charge'?'charge':'guard'); if(typeof queueCombatMotion23==='function'&&f._mesh) queueCombatMotion23(f._mesh,p.k==='charge'?'charge':'brace'); if(p.k==='charge'){ f._charged=true; clog('⏳ '+f.name+' אוגר כוח. בתור הבא תגיע מכה כבדה.'); battleBeat(f.name+' אוגר כוח…','','enemy'); if(!G.flags.lm50_charge){ G.flags.lm50_charge=true; combatHint&&combatHint('lm50_charge','💡 מכה כבדה בדרך! פגיעה מדויקת, שבירת מסכה או הדיפה עוצרות אותה. מגן חוסם אותה.'); } } else { f._brace=true; clog('🛡️ '+f.name+' מתגונן: חצי נזק עד התור הבא שלו.'); battleBeat(f.name+' מתגונן','','enemy'); } f._intent=null; renderCombat(); if(f._mesh&&typeof queueCombatMotion23==='function') try{ queueCombatMotion23(f._mesh,'guard'); }catch(e){} }
  function cardInfo(f,it){ const p=f._intent&&f._intent.plan, k=p?p.k:(it&&it.icon==='😰'?'fear':it&&it.icon==='💥'?'sweep':'hit'); let s; if(f.stunned>0) s='<span class="lm50-intent guard">הלום, מפסיד תור</span>'; else if(f.sleep>0) s='<span class="lm50-intent guard">ישן</span>'; else if(it) s='<span class="lm50-intent '+(k==='heavy'?'heavy':k)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+I[k]+'"/></svg>'+String(p?p.label:k==='fear'?'מלחיץ':k==='sweep'?'פוגע בכולם':'תוקף')+'</span>'; else s='<span></span>';
    let m=''; if(f.maskMax) m='<span class="lm50-mask">'+(f.maskBroken?'<b>נחשף ×1.5</b>':Array.from({length:f.maskMax},(_,i)=>'<i class="'+(i<f.mask?'':'x')+'"></i>').join(''))+'</span>'; if(f._tk&&f._tk.h>0) m+='<span class="m53-h" aria-label="'+f._tk.h+' מתוך 3 לבבות">'+'<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2.500 11.500 2.500 8.300A4.900 4.900 0 0 1 12 6.500a4.900 4.900 0 0 1 9.500 1.800C21.500 11.500 20 15 12 21z"/></svg>'.repeat(f._tk.h)+'</span>'; return '<div class="lm50-info">'+s+m+'</div>'; }

  function install(){
    if(window.__LM50B__) return; if(!window.__LM50C__||typeof window.renderCombat!=='function'){ setTimeout(install,60); return; } window.__LM50B__=true;
    window.LM50B={has:k=>k in PT,portrait,dress,strike,onHit,guard,guardResult,plan,idle,cardInfo,ring:()=>ring,call,I,foeKey};
    const wrap=(n,fn)=>{ const raw=window[n]; if(typeof raw!=='function') return; window[n]=function(){ const r=raw.apply(this,arguments); try{ fn.apply(this,arguments); }catch(e){ console.warn('[LM50 '+n+']',e); } return r; }; };
    wrap('renderCombat',()=>{ if(W3.mode==='combat') dressBattle(); }); wrap('renderTurnQueue',()=>{ if(W3.mode==='combat') dressQueue(); });
    const pd=()=>{ const s=Dlg.steps&&Dlg.steps[Dlg.i]; if(s&&s.s) dress($('dlg-portrait'),SP(s.s)?s.s:(typeof BOSSES!=='undefined'&&BOSSES[s.s])?'boss:'+s.s:null); }; wrap('dlgStep',pd); wrap('startDialogSteps',pd);
    // paint, not emoji: a splash in the colour of whoever struck
    const COL={eilam:'#ff4fa3',dan:'#ff6b6b',pablo:'#ffd166',latifa:'#b28dff',nora:'#3ad2c6',miko:'#9be15d',yechiel:'#e0b050',andy:'#7fb3d5'};
    window.burstAt=function(target){ const card=cardOf(target), stage=$('combat-stage'); if(!card||!stage||G.settings.reduceMotion) return; const c=centerIn(card,stage.getBoundingClientRect()), foe=target.type==='foe', col=foe?(COL[CB.activeAlly]||'#ff4fa3'):'#e8e4da', big=blow==='perfect'; const s=document.createElement('div'); s.className='lm50-splash'; s.style.cssText='left:'+c.x+'px;top:'+c.y+'px;';
      let h=''; const n=big?16:10; for(let i=0;i<n;i++){ const a=i/n*6.283+Math.random()*.5, d=(big?62:42)*(.6+Math.random()*.7), r=3+Math.random()*(big?9:6); h+='<i style="--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;width:'+r*2+'px;height:'+r*2+'px;background:'+(i%5===4?'#fff6e0':col)+'"></i>'; } s.innerHTML='<b style="border-color:'+col+'"></b>'+h; (fxLayer()||stage).appendChild(s); setTimeout(()=>s.remove(),620); };
    window.spawnProjectile=function(){ return Promise.resolve(); };
    // faces react: a wince when hurt, a smile on a clean hit
    wrap('spawnDamageNumber',(t)=>{ if(t&&t.type==='ally'){ const m=CB3.allyMeshes[t.id], F=m&&m.userData.ffx; if(F&&F.mood) F.mood('hurt',900); } });
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
