/* 0.56 - in a fight you always know where to press.
   - One foe is always in the sights: tap another one, or its card, to move them. Attack goes straight to it;
     there is no extra "choose a target" step. The cards stand in the same order as the foes themselves, with their faces.
   - The bottom of the screen is the only place you press. When a blow is on its way - theirs or yours - the commands give
     way to one big button: two bars run towards its middle, and the moment they meet is the moment. Afterwards it says
     what that changed. While a foe does something you cannot answer, it says what is going on instead of standing empty. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id), X=window.LM56={i:-1,ep:null,hit:null}, cl=(v,a,b)=>v<a?a:v>b?b:v;
  const cb=()=>typeof CB!=='undefined'&&CB&&CB.foes&&typeof W3!=='undefined'&&W3.mode==='combat', alive=()=>CB.foes.filter(f=>f.alive), many=()=>alive().length>1;
  const taps=()=>(typeof G!=='undefined'&&G&&G.flags&&G.flags.lm50_taps)|0;
  const choosing=()=>cb()&&!CB.ended&&CB.phase==='choice'&&!!CB.activeAlly&&!CB._actionPending&&!document.body.classList.contains('m53-on')&&!document.body.classList.contains('dialog-open');

  /* ---------- the sights ---------- */
  X.foe=function(){ const l=alive(); if(!l.length) return null; let f=X.ep===CB.epoch?CB.foes[X.i]:null; if(!f||!f.alive){ const P=Object.values(CB3.allyMeshes||{})[0]; const d=q=>q._mesh&&P?q._mesh.position.distanceTo(P.position):9; f=CB.boss&&CB.boss.alive&&X.ep!==CB.epoch?CB.boss:l.slice().sort((a,b)=>d(a)-d(b))[0]; X.ep=CB.epoch; X.i=CB.foes.indexOf(f); } return f; };
  X.set=function(i){ const f=CB.foes[i]; if(!f||!f.alive||!choosing()) return false; const same=X.foe()===f; X.i=i; X.ep=CB.epoch; X.pop=performance.now(); if(!same){ try{ SFX.click(); }catch(e){} try{ G.settings.haptics!==false&&navigator.vibrate&&navigator.vibrate(8); }catch(e){} } G.flags.lm56_aim=(G.flags.lm56_aim|0)+(same?0:1); X.dress(); return true; };
  const V=()=>new THREE.Vector3(); let v1=null, rc=null;
  const tall=m=>m.userData.battleHeight||2.3;
  function box(m){ // the foe on the screen: middle, top and bottom, in pixels of the page
    v1=v1||V(); rc=rc||W3.renderer.domElement.getBoundingClientRect(); m.getWorldPosition(v1); const y=v1.y, x=v1.x, z=v1.z, h=tall(m); v1.set(x,y+h,z).project(W3.camera); const x1=v1.x, t=v1.y, ok=v1.z<1; v1.set(x,y,z).project(W3.camera); return ok&&{x:rc.left+((x1+v1.x)/4+.5)*rc.width,t:rc.top+(.5-t/2)*rc.height,b:rc.top+(.5-v1.y/2)*rc.height}; }
  X.at=function(px,py){ rc=null; let best=-1, bd=1e9; CB.foes.forEach((f,i)=>{ if(!f.alive||!f._mesh||!f._mesh.visible) return; const b=box(f._mesh); if(!b) return; const h=b.b-b.t, dx=Math.max(0,Math.abs(px-b.x)-h*.2), dy=Math.max(0,b.t-py,py-b.b), d=Math.hypot(dx,dy)+Math.hypot(px-b.x,py-(b.t+b.b)/2)*.15; if(Math.hypot(dx,dy)<34&&d<bd){ bd=d; best=i; } }); return best; };
  document.addEventListener('click',e=>{ if(!choosing()||!many()) return; const t=e.target, c=t.closest&&t.closest('#enemy-zone .enemy-card'); if(c){ if(X.set(+c.dataset.i)){ e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if(!t.closest||t.closest('button,a,input,select,#combat-bottom-ui,#combat-top,#combat-sheet[data-open="true"],#battle-intro,#modal,#menu-screen,#combat-log')) return; const i=X.at(e.clientX,e.clientY); if(i>=0&&X.set(i)){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
  document.addEventListener('keydown',e=>{ if(!choosing()||!many()) return; const n=+e.key; if(n>0&&n<=CB.foes.length) X.set(X.order?X.order[n-1]:n-1); });

  X.dress=function(){ if(!cb()) return; const m=many(), f=m?X.foe():null, on=choosing(); document.body.classList.toggle('lm56-many',m); document.querySelectorAll('#enemy-zone .enemy-card').forEach(c=>{ const i=+c.dataset.i, q=CB.foes[i]; c.classList.toggle('aim',on&&!!f&&q===f); if(q&&m&&q.alive){ const s=c.querySelector('.ec-sprite'); if(s&&!s.classList.contains('lm50-pt')&&window.LM50B) LM50B.dress(s,LM50B.foeKey(q)); c.setAttribute('role','button'); c.tabIndex=on?0:-1; c.setAttribute('aria-pressed',String(q===f)); c.setAttribute('aria-label',q.name+', '+Math.max(0,Math.ceil(q.hpNow))+' חיים'+(q===f?', על הכוונת':', הקישו כדי לכוון')); } });
    const a=document.querySelector('#combat-menu [data-core="attack"] .c56'); if(a) a.textContent=f?f.name:'פגיעה';
    if(X.hit) document.querySelectorAll('#party-zone .ally-card').forEach(c=>c.classList.toggle('hit56',X.hit.includes(c.dataset.aid))); };

  /* ---------- the one button ---------- */
  const IC={def:'M12 2.500 4.500 5.500v6c0 5.200 4 8.300 7.500 10 3.500-1.700 7.500-4.800 7.500-10v-6z',atk:'M4 20 14.500 9.500M12 5l7 7M14.500 9.500 19 4l1 1-5.500 4.500M4 20l3-1-2-2z',charge:'M12 6v6l4 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',info:'M12 8v5M12 16.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'}; IC.guard=IC.def;
  let act=null, st='';
  function dock(){ if(act&&act.isConnected) return act; const p=$('commands-panel'); if(!p) return null; act=document.createElement('div'); act.id='lm56-act'; act.setAttribute('role','button'); act.innerHTML='<i class="a"></i><i class="b"></i><span class="k"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path/></svg></span><b></b><small></small>'; p.appendChild(act); return act; }
  function show(cls,ic,big,small){ const e=dock(); if(!e) return; const k=[cls,ic,big,small].join('|'); if(k===st) return; st=k; e.className='on '+cls; e.querySelector('path').setAttribute('d',IC[ic]||IC.info); e.querySelector('b').textContent=big; e.querySelector('small').textContent=small||''; e.setAttribute('aria-label',big+(small?'. '+small:'')); document.body.classList.add('lm56-act'); clearTimeout(X.tm); }
  function hide(){ if(!st) return; st=''; if(act) act.className=''; document.body.classList.remove('lm56-act'); clearTimeout(X.tm); }
  X.hide=hide;
  X.begin=R=>{ const d=R.kind==='def', n=taps(); show('go '+R.kind,d?'def':'atk',d?'הדיפה':'מכה',n<10?'לחצו כשהפסים נפגשים':''); bars(0); };
  function bars(k){ if(!act) return; const w='scaleX('+cl(k,0,1)+')'; act.children[0].style.transform=w; act.children[1].style.transform=w; }
  X.tick=(R,k,hot)=>{ bars(k); if(hot) show('go '+R.kind+' hot',R.kind==='def'?'def':'atk','עכשיו!',''); else if(k>1.02) show('go '+R.kind+' past',R.kind==='def'?'def':'atk',R.kind==='def'?'הדיפה':'מכה',''); };
  X.soon=()=>{ if(!act) return; act.classList.remove('soon'); void act.offsetWidth; act.classList.add('soon'); act.querySelector('small').textContent='עוד רגע…'; };
  const OUT={def:{perfect:['נהדף!','בלי נזק, ומכה בחזרה'],good:['נבלם','רק חצי מהנזק'],miss:['לא הספקתם','הנזק מלא']},atk:{perfect:['פגיעה מדויקת!','הנזק גדל ב־40%'],good:['פגיעה טובה','הנזק גדל ב־15%'],miss:['פגיעה רגילה','']}};
  X.pressed=R=>{ const o=OUT[R.kind][R.res]||OUT[R.kind].miss; show('out '+(OUT[R.kind][R.res]?R.res:'miss'),R.kind==='def'?'def':'atk',o[0],R.res==='early'?'מוקדם מדי':R.res==='late'?'מאוחר מדי':o[1]); };
  X.done=R=>{ if(!R.tapped){ const o=OUT[R.kind].miss; show('out miss',R.kind==='def'?'def':'atk',R.kind==='def'?'המכה פגעה':o[0],taps()<10?(R.kind==='def'?'בפעם הבאה: לחצו כאן ברגע המכה':'לחיצה בזמן מגדילה את הנזק'):''); } };
  X.status=(t,ic)=>show('info',ic||'info',t,'');
  X.attacked=(f,al,ts)=>{ X.hit=al.map(t=>t.id); X.dress(); const all=al.length>1; if(!ts.length) X.status(all?'המגנים סופגים את המכה':'המגן של '+CHARS[al[0].id].name+' סופג את המכה','guard'); else X.status(f.name+(all?' תוקף את כולם':' תוקף את '+CHARS[al[0].id].name),'atk'); };
  X.landed=()=>{ X.hit=null; document.querySelectorAll('.hit56').forEach(c=>c.classList.remove('hit56')); };
  // the first few blows come slower, until you have pressed three times
  X.slow=()=>taps()<3?1.45:1;
  X.hitMs=()=>Math.round((G.settings.reduceMotion?900:1150)*Math.max(.75,battlePace())*X.slow());

  /* ---------- every frame ---------- */
  let cand='', held=0;
  function line(){ const l=[]; CB.foes.forEach((q,i)=>{ if(q.alive&&q._mesh){ v1=v1||V(); q._mesh.getWorldPosition(v1).project(W3.camera); l.push([v1.x,i]); } }); if(l.length<2) return; const o=l.sort((a,b)=>a[0]-b[0]).map(q=>q[1]), k=CB.epoch+':'+l.length, s=o.join(); if(s!==cand){ cand=s; held=0; } else held++;
    if(k!==X.key||(held>9&&choosing()&&s!==X.order.join())){ X.key=k; X.order=o; } } // the camera must rest before the cards change places
  let mark=null, hint=null;
  function tick(){ if(!cb()){ if(mark) mark.className=''; if(st) hide(); X.hit=null; return; }
    if(st&&(CB.phase==='choice'&&!CB._actionPending||CB.phase==='intro'||CB._resultShown)) hide();
    line();
    const on=choosing()&&many(); if(on!==X.was){ X.was=on; X.dress(); }
    const r=typeof BattlePresentation!=='undefined'&&BattlePresentation.targetRing23; if(!on){ if(mark) mark.className=''; if(r) r.visible=false; if(hint) hint.className=''; return; }
    const f=X.foe(), m=f&&f._mesh; if(!m) return; if(!mark||!mark.isConnected){ mark=document.createElement('div'); mark.id='lm56-aim'; mark.innerHTML='<i></i><i></i><i></i><i></i><svg viewBox="0 0 24 24"><path d="M4 6h16L12 19z"/></svg>'; ($('combat-hud')||document.body).prepend(mark); hint=document.createElement('div'); hint.id='lm56-hint'; hint.textContent='הקישו על אויב כדי לכוון אליו'; $('combat-hud').appendChild(hint); }
    rc=null; const b=box(m), o=rc; if(!b) return; const h=cl(b.b-b.t,64,330), w=Math.max(58,h*.62), y=(b.t+b.b)/2, q=performance.now()-(X.pop||0), s=q<240?1+.35*(1-q/240):1; mark.className='on'; mark.style.width=w+'px'; mark.style.height=h+'px'; mark.style.transform='translate('+(b.x-o.left-w/2).toFixed(1)+'px,'+(y-o.top-h/2).toFixed(1)+'px) scale('+s.toFixed(3)+')';
    if(r){ r.visible=true; r.position.x=m.position.x; r.position.z=m.position.z; } hint.className=(G.flags.lm56_aim|0)<2&&(CB.roundNum|0)<2?'on':''; }

  function install(){
    if(X.on) return; if(!(window.__LM50B__&&window.LM50M&&typeof window.chooseFoeThen==='function'&&typeof window.renderWithPost==='function'&&typeof window.combatLabelSlots23==='function')){ setTimeout(install,60); return; } X.on=true;
    window.chooseFoeThen=function(fn){ const l=alive(); if(!l.length){ toast('⚠️','אין יעד תקין'); if(CB.activeAlly) showCommands(CB.activeAlly); return; } fn(l.length===1?l[0]:X.foe()); };
    const rcb=window.renderCombat; window.renderCombat=function(){ const r=rcb.apply(this,arguments); try{ X.dress(); }catch(e){ console.warn('[LM56]',e); } return r; };
    const sc=window.showCommands; window.showCommands=function(){ hide(); const r=sc.apply(this,arguments); try{ X.dress(); }catch(e){} return r; };
    const sm=window.subMenu; window.subMenu=function(){ const r=sm.apply(this,arguments); try{ const s=$('sub-menu'), f=choosing()&&many()&&X.foe(); if(f&&s&&CB.phase==='choice'){ const c=document.createElement('div'); c.className='t56'; c.textContent='התקפות מכוונות אל '+f.name; s.prepend(c); } }catch(e){} return r; };
    const ft=window.foeTurn; window.foeTurn=function(f){ try{ if(!CB.ended&&f.alive) X.status(f.stunned>0?f.name+' הלום ומפסיד תור':f.sleep>0?f.name+' ישן':'התור של '+f.name,f.stunned>0||f.sleep>0?'info':'atk'); }catch(e){} return ft.apply(this,arguments); };
    // the cards stand in the order of the foes, left to right (the order comes from tick: this runs twice a frame, once with an older camera)
    const sl=window.combatLabelSlots23; window.combatLabelSlots23=function(pts){ const r=sl.apply(this,arguments); if(!r||pts.length<2) return r; const at=X.order||[], ord=pts.map((p,i)=>i).sort((a,b)=>at.indexOf(pts[a].index)-at.indexOf(pts[b].index));
      const out=[]; ord.forEach((i,n)=>{ out[i]=Object.assign({},r[n],{index:pts[i].index}); }); out.forEach(o=>{ o.y+=Math.round((o.y-r[0].y)*.34)+16; }); return out; };
    const rw=window.renderWithPost; window.renderWithPost=function(){ try{ tick(); }catch(e){ if(!X.err){ X.err=1; console.warn('[LM56 tick]',e); } } return rw.apply(this,arguments); };
  }
  const later=()=>setTimeout(install,0); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
