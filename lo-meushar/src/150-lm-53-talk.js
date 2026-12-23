/* 0.53 — talking in a fight. The button used to print a line in a log nobody sees, and pass the turn.
   Now it is a scene: the camera leans in, the enemy says something, and you answer in one of three tones -
   listen, joke, or set a limit. What they said tells you which one will reach them. The words leave the
   speaker's mouth as paint and land on the enemy; it softens, shrugs or snaps, answers back, and what
   changed is written on the screen.
   - Anybody ordinary has three hearts. Two real answers and a goodbye, and they leave in peace: a win like any other.
   - Bosses fill up with understanding instead. A full bar opens the peaceful ending, which is finally read out
     on the screen instead of in the hidden log.
   - A tone that did not work is crossed out, one that worked is remembered for the next fight. */
(function(){
  'use strict';
  const L=window.LM53LINES, PI=Math.PI, $=id=>document.getElementById(id), E=(c,h,t)=>{ const e=document.createElement(t||'div'); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; }, h=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const c01=v=>v<0?0:v>1?1:v, eo=t=>1-Math.pow(1-c01(t),3), io=t=>{ t=c01(t); return t*t*(3-2*t); }, now=()=>performance.now(), still=()=>!!(G.settings&&G.settings.reduceMotion);
  const TONE={ l:{n:'להקשיב',e:'מוריד חרדה',c:'#5fe0c4',i:'M8 13V9a6 6 0 0 1 12 0c0 4-4 4.500-4 8a3.500 3.500 0 0 1-6.500 1.800M11 10a3 3 0 0 1 6 0c0 1.600-1.800 2-2.200 3.400'},
    j:{n:'להצחיק',e:'מוסיף צבע',c:'#ffd166',i:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M7.500 13.500a4.700 4.700 0 0 0 9 0zM8.200 9.500h1.600M14.200 9.500h1.600'},
    b:{n:'להציב גבול',e:'מחליש את המכה הבאה',c:'#ff8296',i:'M7 12V6.500a1.400 1.400 0 0 1 2.800 0V11 4.800a1.400 1.400 0 0 1 2.800 0V11 5.600a1.400 1.400 0 0 1 2.800 0V12 8.200a1.400 1.400 0 0 1 2.800 0V15a6 6 0 0 1-6 6c-3 0-4.300-1.400-5.600-3.800L4 13.600c-.8-1.500 1.200-2.600 2.200-1.300L7 13.400'} };
  const SPEC={andy:'l',dan:'l',yechiel:'l',pablo:'j',miko:'j',nora:'b',latifa:'b'}; // what each friend is good at
  const COL={eilam:'#ff4fa3',dan:'#ff6b6b',pablo:'#ffd166',latifa:'#b28dff',nora:'#3ad2c6',miko:'#9be15d',yechiel:'#e0b050',andy:'#7fb3d5'};
  const HEART='<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2.500 11.500 2.500 8.300A4.900 4.900 0 0 1 12 6.500a4.900 4.900 0 0 1 9.500 1.800C21.500 11.500 20 15 12 21z"/></svg>';
  let S=null, raf=0;
  const svg=t=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+TONE[t].i+'"/></svg>';
  const boss=f=>!!(CB.boss&&f===CB.boss), num=n=>Math.round(n), pick=a=>a[Math.floor(Math.random()*a.length)];

  /* ---------- where the conversation is ---------- */
  const tk=f=>f._tk||(f._tk={s:0,h:0,no:{}});
  const known=(f,s)=>(G.talkKnown&&G.talkKnown[f.id]||{})[s];
  function script(f){ return (boss(f)?L.B:L.M)[f.id]||L.M[f.id]||L.B[f.id]||null; }
  function resolvable(f){ return boss(f)&&((CB.understanding||0)>=100||(!f.final&&typeof allPartsFixed==='function'&&allPartsFixed())); }
  function step(f){ const t=tk(f), sc=script(f), list=sc?sc.s:L.DEEP;
    if(boss(f)){ if(f.questions&&(t.q|0)<f.questions.length){ const q=f.questions[(CB.questionIdx||0)%f.questions.length]; return {kind:'q',q,f:strip(q.q),key:'q'+(CB.questionIdx||0)}; }
      const i=t.s; return i<list.length?Object.assign({kind:'t',key:i},list[i]):Object.assign({kind:'t',key:'d'+(i-list.length)%3},L.DEEP[(i-list.length)%3]); }
    if(t.h>=2) return {kind:'part',f:L.PART[(f._i|0)%L.PART.length],l:L.PARTL[0],j:L.PARTL[1],b:L.PARTL[2],key:'p'};
    return Object.assign({kind:'t',key:t.s%list.length},list[t.s%list.length]); }
  const strip=s=>String(s).replace(/^["״]|["״]$/g,'');

  /* ---------- the picture ---------- */
  function mount(){ const r=E('m53',null); r.id='m53'; r.dir='rtl'; r.innerHTML='<div class="m53-veil"></div><header class="m53-top"><b></b><span class="m53-met"></span></header><div class="m53-bub"><p></p><i></i></div><div class="m53-air"></div><div class="m53-chips"></div><div class="m53-tale"><p></p><button type="button">להמשיך</button></div><section class="m53-panel" role="dialog" aria-label="מה אומרים"></section>'; document.body.appendChild(r); r.addEventListener('click',e=>{ if(e.target.closest('button')) return; skip(); }); return r; }
  const q=s=>S.el.querySelector(s);
  function meter(pop){ const f=S.f, m=q('.m53-met'), t=tk(f); q('.m53-top b').textContent=f.name; if(boss(f)){ const u=num(CB.understanding||0); m.className='m53-met bar'; m.innerHTML='<i style="width:'+Math.max(3,u)+'%"></i><em>'+(u>=100?'הבנה מלאה':'הבנה '+u+'%')+'</em>'; } else { m.className='m53-met hearts'; m.innerHTML=[0,1,2].map(i=>'<span class="'+(i<t.h?'on':'')+(pop&&i===t.h-1?' pop':'')+'">'+HEART+'</span>').join(''); } if(pop&&boss(f)) m.classList.add('pop'); }
  function panel(){
    const f=S.f, st=S.st=step(f), t=tk(f), p=q('.m53-panel'); p.innerHTML=''; const foes=aliveFoes();
    if(foes.length>1){ const w=E('m53-who'); foes.forEach(x=>{ const b=E(x===f?'on':'','','button'); b.type='button'; b.setAttribute('aria-label','לדבר עם '+x.name); const u=window.LM50B&&LM50B.portrait((x.boss?'boss:':'mob:')+x.id); if(u) b.style.backgroundImage='url('+u+')'; else b.textContent=x.icon; b.onclick=()=>{ if(S.phase!=='ask'||x===S.f) return; SFX.click(); swap(x); }; w.appendChild(b); }); p.appendChild(w); }
    const cards=[]; const add=(cls,ic,txt,sub,fn,dis,tag)=>{ const b=E('m53-card '+cls+(dis?' no':''),'<span class="ic">'+ic+'</span><span class="tx"><b>'+h(txt)+'</b><small>'+sub+'</small></span>'+(tag?'<em>'+tag+'</em>':''),'button'); b.type='button'; b.disabled=!!dis; b.onclick=()=>{ if(S&&S.phase==='ask') fn(b); }; cards.push(b); return b; };
    if(resolvable(f)) add('peace','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11c4 1 6 0 8-3 1-3 4-4 6-2l4 1-3 2c0 6-4 9-9 9-3 0-5-1-6-3 3 0 5-1 6-3-3 1-5 0-6-1"/></svg>','לסיים את זה בשלום','הגעתם להבנה. אפשר לגמור את הקרב בלי מכה',()=>peace());
    if(st.kind==='q'){ st.q.a.map((a,i)=>({a,i})).sort((x,y)=>((hash(st.q.q)>>x.i)&1)-((hash(st.q.q)>>y.i)&1)).forEach(({a})=>{ const m=/^([^:]+):\s*(.*)$/.exec(a.t); add('q',a.t.startsWith('להודות')?'<b>כן</b>':'<b>לא</b>',strip(m?m[2]:a.t),h(m?m[1]:''),()=>answer(a)); }); }
    else ['l','j','b'].map((k,i)=>[k,(hash(f.id+st.key)>>(i*5))&31]).sort((a,b)=>a[1]-b[1]).forEach(([k])=>{ const no=t.no[k], sp=SPEC[S.id]===k&&st.kind!=='part', ok=known(f,st.key)===k; add(k,svg(k),st[k],no?'כבר ניסיתם. זה לא עבד':'<i>'+TONE[k].n+'</i> · '+(st.kind==='part'?({l:'חרדה יורדת הרבה',j:'שלוש טיפות צבע',b:'שני גבישים'})[k]:TONE[k].e)+(sp?' ×2':''),()=>choose(k),no,ok&&!no?'עבד':sp&&!no?'החוזקה של '+h(CHARS[S.id].name):''); });
    cards.forEach((b,i)=>{ b.style.animationDelay=(still()?0:.05+i*.06)+'s'; p.appendChild(b); });
    const n=(G.flags&&G.flags.m53_seen)|0; const foot=E('m53-foot'); const back=E('','חזרה','button'); back.type='button'; back.onclick=()=>{ SFX.click(); leaveScene(); }; foot.appendChild(back); foot.appendChild(E('',n<4?(boss(f)?'מה שנאמר רומז איך לענות. הבנה מלאה מסיימת את הקרב בשלום.':'מה שנאמר רומז איך לענות. שלושה לבבות, ונפרדים בשלום.'):'','p')); p.appendChild(foot); }
  const hash=s=>{ let x=5381; for(const c of String(s)) x=(Math.imul(x,33)^c.codePointAt(0))>>>0; return x; };

  /* ---------- saying things ---------- */
  function mesh(who){ return who==='foe'?S.f._mesh:CB3.allyMeshes[S.id]; }
  function mouth(m,k){ const v=new THREE.Vector3(); if(!m) return null; m.getWorldPosition(v); const f=(CB3.foeMeshes||[]).includes(m); if(f&&S&&m===S.f._mesh){ const b=size(S); v.y+=b.y+b.h*(k||.8); } else v.y+=Math.min((m.userData.battleHeight||2.3),f?5:2.4)*(k||.8); return v; }
  function spot(v){ if(!v||!W3.camera) return {x:innerWidth/2,y:innerHeight*.36}; const p=v.clone().project(W3.camera), r=W3.renderer.domElement.getBoundingClientRect(); return {x:Math.max(40,Math.min(innerWidth-40,r.left+(p.x+1)/2*r.width)),y:Math.max(90,Math.min(innerHeight*.62,r.top+(1-p.y)/2*r.height))}; }
  function utter(who,text,o){ o=o||{}; const bub=q('.m53-bub'), p=q('.m53-bub p'), sc=script(S.f); bub.className='m53-bub on '+who+' '+(o.cls||''); bub.style.setProperty('--c',who==='ally'?COL[S.id]||'#ff4fa3':'#c9a8ff'); S.bub=who; const key=o.n?'n':who==='ally'?S.id:sc?sc.v:'imp', ms=[0,46,33,15][G.settings.textSpeed]??33; const u=LM53V.speak(key,text,Math.max(ms,1),o); S.u=u; S.say=o.n?null:who; S.type=LM53V.letters(p,u); if(ms===0||o.now) u.t0-=1e6; S.type(); return u; }
  function gone(){ return !S||S.epoch!==CB.epoch||W3.mode!=='combat'; }
  const wait=ms=>new Promise(r=>{ if(!S) return r(); const s=S, t0=now(); s.go=false; const f=()=>{ if(S!==s||s.go||now()-t0>=ms) return r(); setTimeout(f,30); }; setTimeout(f,30); });
  const spoken=extra=>new Promise(r=>{ const s=S, u=s.u; s.go=false; const f=()=>{ if(S!==s) return r(); const t=now()-u.t0; if(s.go&&t<u.dur){ LM53V.stop(u,.06); u.t0-=1e6; s.go=false; } if(now()-u.t0>=u.dur) return wait(extra).then(r); setTimeout(f,30); }; f(); });
  function skip(){ if(S) S.go=true; }

  /* ---------- the camera ---------- */
  const A=new THREE.Vector3(), B=new THREE.Vector3(), Dv=new THREE.Vector3(), R=new THREE.Vector3(), W=new THREE.Vector3(), X=new THREE.Vector3();
  function shot(eye,tgt,dt){ const s=S||last; if(!s||!s.cam) return false; if(s.epoch!==CB.epoch){ LM_FF7.DIR.shot=null; last=null; return false; }
    if(s.cam==='out'){ s.wt=Math.max(0,s.wt-dt*2.6); if(s.wt<=0){ show(s); LM_FF7.DIR.shot=null; if(s===last) last=null; return false; } eye.lerp(s.E,io(s.wt)); tgt.lerp(s.T,io(s.wt)); return true; }
    const a=CB3.allyMeshes[s.id], f=s.f._mesh; if(!a||!f) return false; const T2=Math.tan(W3.camera.fov*PI/360); a.getWorldPosition(A); f.getWorldPosition(B); const bx=size(s), H=bx.h, ha=a.userData.battleHeight||2.35; Dv.set(B.x-A.x,0,B.z-A.z); const gap=Dv.length()||1; Dv.multiplyScalar(1/gap); R.set(-Dv.z,0,Dv.x); if(!s.side){ s.side=X.copy(eye).sub(A).dot(R)>=0?1:-1; } R.multiplyScalar(s.side);
    let d, ny, foc; if(s.cam==='say'){ d=1.62*(ha/2.35)/(1.0*T2); W.copy(A).addScaledVector(Dv,d*.86).addScaledVector(R,d*.5); foc=A; foc.y+=ha*.8; W.y=foc.y+.1; ny=.16; }
    else if(s.cam==='ask'){ d=Math.max(3.2,H/(.7*T2)); W.copy(B).addScaledVector(Dv,-d*.95).addScaledVector(R,d*.31); foc=B; foc.y+=bx.y+H*.5; W.y=foc.y+.42+H*.05; ny=.075; }
    else { const z=s.cam==='bye'?1.25:.78; d=Math.max(2.6,H*z/(.84*T2)); W.copy(B).addScaledVector(Dv,-d*.9).addScaledVector(R,d*.44); foc=B; foc.y+=bx.y+H*(z>1?.5:.66); W.y=foc.y+.1; ny=z>1?.1:.14; }
    X.copy(foc); X.y-=ny*d*T2; const br=still()?0:Math.sin(now()/1400)*.05; W.addScaledVector(R,br); W.y=Math.max(.5,W.y+br*.5);
    if(s.cut||!s.E){ s.E=s.E||new THREE.Vector3(); s.T=s.T||new THREE.Vector3(); if(s.cut){ s.E.copy(W); s.T.copy(X); s.cut=false; } else { s.E.copy(eye); s.T.copy(tgt); } } const k=1-Math.exp(-dt*(s.rate||5)); s.E.lerp(W,k); s.T.lerp(X,k); s.wt=1; eye.copy(s.E); tgt.copy(s.T); // anybody standing between the lens and the face steps out of the picture
    const sub=s.cam==='say'?a:f, other=s.cam==='say'?f:a; s.hid=s.hid||new Map(); actors().forEach(m=>{ if(m===sub) return; m.getWorldPosition(X); const wide=(m.userData.battleHeight||2.3)>3?1.7:.95; const ax=foc.x-W.x, az=foc.z-W.z, l=ax*ax+az*az||1, u=c01(((X.x-W.x)*ax+(X.z-W.z)*az)/l), dd=Math.hypot(W.x+ax*u-X.x,W.z+az*u-X.z); const hide=dd<wide&&u<.97; if(hide&&m.visible){ s.hid.set(m,true); m.visible=false; } else if(!hide&&s.hid.has(m)){ s.hid.delete(m); m.visible=true; } });
    body(s,f,dt); return true; }
  // how big they really are: some float, some are longer than tall
  function size(s){ if(s.bx) return s.bx; const f=s.f._mesh, b=new THREE.Box3(), t=new THREE.Box3(), bh=Math.min(5,f.userData.battleHeight||2.3); f.updateMatrixWorld(true); f.traverse(o=>{ if(o.isSkinnedMesh&&o.visible) b.union(t.setFromObject(o)); }); const y0=f.getWorldPosition(X).y; let lo=0, hi=bh; if(!b.isEmpty()&&b.max.y-y0>bh*.4&&b.max.y-y0<bh*2.2){ lo=Math.max(0,b.min.y-y0); hi=Math.min(6.5,b.max.y-y0); } return s.bx={y:lo,h:Math.max(1.1,hi-lo),top:hi}; }
  const actors=()=>Object.values(CB3.allyMeshes||{}).concat(CB3.foeMeshes||[]).filter(m=>m&&!m.userData.ff7Gone);
  function show(s){ if(s&&s.hid){ s.hid.forEach((v,m)=>{ if(!m.userData.ff7Gone) m.visible=true; }); s.hid.clear(); } }
  // how they take it: a soft hop, a shrug, a shudder - or a walk away
  function body(s,f){ if(!s.sc0) s.sc0=f.scale.clone(); const r=s.re; let y=0, sq=0, rz=0; if(r){ const t=(now()-r.t)/1000; if(r.k==='good'){ if(t<1.1){ const u=(t%.55)/.55; y=Math.sin(PI*u)*.24*(1-t/1.3); sq=.07*Math.sin(u*PI*2); rz=.07*Math.sin(t*7)*(1-t/1.1); } } else if(r.k==='ok'){ if(t<.7){ rz=.06*Math.sin(t*9)*(1-t/.7); sq=-.03*Math.sin(PI*t/.7); } } else if(t<.9){ rz=.05*Math.sin(t*62)*(1-t/.9); sq=.12*Math.sin(PI*c01(t/.9)); y=.03; } }
    const lv=s.say==='foe'?LM53V.level(s.u):0; sq+=lv*.022; let k=1; if(s.out){ const t=(now()-s.out)/1000; if(!s.p0){ s.p0=f.position.clone(); s.r0=f.rotation.y; s.dir=Dv.clone().multiplyScalar(.7).addScaledVector(R,-.75).normalize(); s.r1=Math.atan2(s.dir.x,s.dir.z); let d=s.r1-s.r0; while(d>PI) d-=2*PI; while(d<-PI) d+=2*PI; s.dr=d; } const w=Math.max(0,t-.45); f.rotation.y=s.r0+s.dr*io(t/.5); f.position.x=s.p0.x+s.dir.x*w*2.1; f.position.z=s.p0.z+s.dir.z*w*2.1; if(w>0) y+=Math.abs(Math.sin(w*8.5))*.16; k=1-io((t-1.55)/.5); if(t>1.6&&!s.puff){ s.puff=true; try{ burst3D(f.position.x,1.1,f.position.z,0xffb0e0,24); burst3D(f.position.x,1.5,f.position.z,0x8affea,16); }catch(e){} } if(k<=.02){ f.visible=false; f.userData.ff7Gone=true; k=.02; } }
    f.position.y+=y; f.rotation.z+=rz; f.scale.set(s.sc0.x*(1-sq*.5)*k,s.sc0.y*(1+sq)*k,s.sc0.z*(1-sq*.5)*k); }

  /* ---------- mouths, hands ---------- */
  function rig(m){ const o={b:[],F:[]}; m&&m.traverse(x=>{ const u=x.userData; if(u.bones52&&!o.b.includes(u.bones52)) o.b.push(u.bones52); if(u.ffx&&u.ffx.mood&&!o.F.includes(u.ffx)) o.F.push(u.ffx); }); return o; }
  function hook(s){ const f=s.f._mesh; if(!f) return; s.rig=rig(f); s.m=f; if(f.userData.f37&&!f.userData.raw53){ const raw=f.userData.raw53=f.userData.f37; f.userData.f37=(t,mv)=>{ const r=raw(t,mv||!!s.out); if(S===s||last===s){ const a=s.say==='foe'?LM53V.level(s.u):0; if(a>0) s.rig.b.forEach(b=>{ if(b.jaw) b.jaw.rotation.x+=.5*a; else if(b.lid&&b.tong1) b.lid.rotation.x-=.34*a; if(b.head) b.head.rotation.x-=.09*a; if(b.chest) b.chest.rotation.x-=.05*a; if(b.lid&&!b.tong1) b.lid.rotation.x-=.22*a; }); } return r; }; } }
  function unhook(s){ const f=s.m; if(!f) return; if(f.userData.raw53){ f.userData.f37=f.userData.raw53; delete f.userData.raw53; } if(s.sc0&&!f.userData.ff7Gone) f.scale.copy(s.sc0); s.rig.F.forEach(F=>F.mood('open')); const a=CB3.allyMeshes[s.id], F=a&&a.userData.ffx; if(F&&F.mood) F.mood('open'); }
  function lips(){ const s=S; if(!s) return; const sh=LM53V.shape(s.u), al=s.say==='ally', am=CB3.allyMeshes[s.id], F=am&&am.userData.ffx; const a=al&&sh!=='open'?sh:s.am||'open', f=!al&&sh!=='open'?sh:s.fm||'open'; if(F&&F.mood&&s.la!==a){ s.la=a; F.mood(a); } if(s.rig&&s.lf!==f){ s.lf=f; s.rig.F.forEach(x=>x.mood(f)); } }
  /* called by the motion module while it poses the heroes: the speaker talks with their hands, one gesture per tone */
  function pose(id,m,w,n){ const s=S; if(!s||id!==s.id||!window.LM50M) return; const F=LM50M.F, on=s.phase==='say'?1:0; s.pk=(s.pk||0)+(on-(s.pk||0))*.16; const k=s.pk; if(k<.02) return; const a=Math.sin(n*4.2), b=Math.sin(n*2.7+1), T=s.tone, cat=!!(m.userData.parts&&m.userData.parts.tail); const to=(i,v)=>{ w[i]+=(v-w[i])*k; };
    if(T==='b'){ to(F.aR,-1.5+.05*a); to(F.aR+1,-.1); to(F.aR+2,.1); to(F.eR,.16+.06*b); w[6]+=.05*k; w[9]-=.04*k; } else if(T==='j'){ to(F.aR,-2.0+.22*a); to(F.aR+1,-.2); to(F.aR+2,.55+.2*b); to(F.eR,1.1+.35*a); to(F.aL,-.2); to(F.aL+2,-.75); to(F.eL,1.7); w[11]+=.14*b*k; } else { to(F.aR,-.72-.16*a); to(F.aR+1,-.5); to(F.aR+2,.12+.08*b); to(F.eR,1.55+.2*b); w[9]+=.07*k; w[11]+=.12*k; } if(cat) w[1]+=.01*a*k; w[10]+=.05*b*k; }

  /* ---------- paint in the air ---------- */
  let air=[];
  function fly(text,tone,res){ const box=q('.m53-air'), from=S.bubAt||{x:innerWidth/2,y:innerHeight*.66}, col=COL[S.id]||'#ff4fa3', words=String(text).replace(/["״.,!?:]/g,'').split(/\s+/).filter(Boolean).slice(0,8); if(still()) return 260; const n=words.length; words.forEach((w,i)=>{ const e=E('m53-w',h(w),'span'); e.style.color=i%3===2?TONE[tone]?TONE[tone].c:col:col; box.appendChild(e); const row=Math.floor(i/3), inRow=Math.min(3,n-row*3); air.push({e,t:now()+i*55,d:470,x0:from.x+((inRow-1)/2-(i%3))*92,y0:from.y-10+row*34,side:i%2?1:-1,r:(Math.random()-.5)*50,res,k:0}); }); return 470+(n-1)*55; }
  function splat(x,y,cols,big){ const box=q('.m53-air'), s=E('m53-sp'); s.style.left=x+'px'; s.style.top=y+'px'; let o=''; const n=big?18:7; for(let i=0;i<n;i++){ const a=i/n*6.283+Math.random()*.6, d=(big?86:38)*(.5+Math.random()*.7), r=(big?4:3)+Math.random()*(big?11:6); o+='<i style="--x:'+(Math.cos(a)*d).toFixed(0)+'px;--y:'+(Math.sin(a)*d).toFixed(0)+'px;width:'+(r*2).toFixed(0)+'px;height:'+(r*2).toFixed(0)+'px;background:'+cols[i%cols.length]+'"></i>'; } s.innerHTML=(big?'<b style="background:'+cols[0]+'"></b>':'')+o; box.appendChild(s); setTimeout(()=>s.remove(),700); }
  function tick(){ raf=0; const s=S; if(!s) return; raf=requestAnimationFrame(tick); if(s.epoch!==CB.epoch||W3.mode!=='combat'){ drop(); return; } if(s.type) s.type(); lips();
    const b=q('.m53-bub'); if(b.classList.contains('on')){ const ask=s.phase==='ask', p=spot(mouth(mesh(s.bub),ask?1:.86)), w=b.offsetWidth, hh=b.offsetHeight; let x=Math.max(14+w/2,Math.min(innerWidth-14-w/2,p.x)), y; if(ask){ const lim=q('.m53-top').getBoundingClientRect().bottom+10; y=Math.max(lim,p.y-hh-22); } else y=Math.max(p.y+60,Math.min(innerHeight*.6,innerHeight-hh-190)); b.style.transform='translate('+(x-w/2).toFixed(1)+'px,'+y.toFixed(1)+'px)'; b.classList.toggle('up',!ask); b.style.setProperty('--tx',Math.max(26,Math.min(w-26,p.x-(x-w/2))).toFixed(0)+'px'); s.bubAt={x,y:y+hh/2}; }
    if(air.length){ const p=spot(mouth(s.f._mesh,.62)), t=now(); air=air.filter(a=>{ let u=(t-a.t)/a.d; if(u<0){ a.e.style.transform='translate('+a.x0+'px,'+a.y0+'px) translate(-50%,-50%) scale(1)'; return true; } if(u<1){ const v=u*u*(2.2-1.2*u), mx=(a.x0+p.x)/2+a.side*70, my=Math.min(a.y0,p.y)-40, i=1-v; const x=i*i*a.x0+2*i*v*mx+v*v*p.x, y=i*i*a.y0+2*i*v*my+v*v*p.y; a.e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) rotate('+(a.r*v).toFixed(0)+'deg) scale('+(1.05-.5*v+.25*Math.sin(PI*v)).toFixed(2)+')'; a.x=p.x; a.y=p.y; return true; }
        if(!a.k){ a.k=t; a.vx=a.side*(60+Math.random()*90); if(a.res==='good'){ splat(p.x+(Math.random()-.5)*60,p.y+(Math.random()-.5)*60,[COL[s.id]||'#ff4fa3','#fff6e0'],false); a.e.remove(); return false; } a.e.classList.add(a.res); if(a.res==='bad') splat(p.x,p.y,['#ff3b4e','#5a1230'],false); } const g=(t-a.k)/1000; if(g>.6){ a.e.remove(); return false; } const vy=a.res==='bad'?-340:-90; a.e.style.transform='translate('+(a.x+a.vx*(a.res==='bad'?2.2:1)*g).toFixed(1)+'px,'+(a.y+vy*g+900*g*g).toFixed(1)+'px) translate(-50%,-50%) rotate('+(a.r+a.vx*g*2).toFixed(0)+'deg) scale(.8)'; a.e.style.opacity=(1-g/.6).toFixed(2); return true; }); } }
  function mark(res){ const p=spot(mouth(S.f._mesh,.95)), box=q('.m53-air'); const e=E('m53-mark '+res,res==='good'?HEART+HEART+HEART:res==='ok'?'<svg viewBox="0 0 48 20"><circle cx="7" cy="10" r="5"/><circle cx="24" cy="10" r="5"/><circle cx="41" cy="10" r="5"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 2c1 4 0 6-7 7M22 9c-4 0-6-2-6-7M2 15c4 0 7 2 7 7M15 22c0-5 2-7 7-7" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg>'); e.style.left=p.x+'px'; e.style.top=p.y+'px'; box.appendChild(e); setTimeout(()=>e.remove(),1300); }
  function chips(list){ const c=q('.m53-chips'); c.innerHTML=''; list.forEach(([t,k],i)=>{ const e=E(k||'',h(t),'span'); e.style.animationDelay=(still()?0:i*.13)+'s'; c.appendChild(e); }); }
  function tone(fs,o){ o=o||{}; try{ const c=LMAUDIO.ctx(); if(!c||c.state!=='running'||G.settings.sfx===false||!LMAUDIO.sfx) return; const t=c.currentTime+.01, g=c.createGain(); g.gain.value=o.v||.2; LMAUDIO.sfx(g); fs.forEach((f,i)=>{ const x=c.createOscillator(), e=c.createGain(), a=t+i*(o.s||.07); x.type=o.w||'triangle'; x.frequency.setValueAtTime(f,a); if(o.b) x.frequency.linearRampToValueAtTime(f*o.b,a+(o.d||.3)); e.gain.setValueAtTime(.0001,a); e.gain.linearRampToValueAtTime(1,a+.01); e.gain.exponentialRampToValueAtTime(.0001,a+(o.d||.3)); x.connect(e); e.connect(g); x.start(a); x.stop(a+(o.d||.3)+.02); }); }catch(e){} }
  const SND={open:()=>tone([392,587],{v:.12,d:.22}),throw:()=>tone([300,420],{v:.1,d:.24,b:1.9,s:.09,w:'sine'}),good:()=>tone([523,659,784,1047],{v:.2,d:.5}),ok:()=>tone([392,370],{v:.13,d:.24,s:.12}),bad:()=>tone([196,147],{v:.2,d:.34,s:.09,w:'sawtooth',b:.8}),heart:()=>tone([880,1319],{v:.13,d:.35})};
  const buzz=p=>{ try{ G.settings.haptics!==false&&navigator.vibrate&&navigator.vibrate(p); }catch(e){} };

  /* ---------- the scene ---------- */
  let last=null, lastFoe=null;
  function open(id){
    if(S||CB.ended||CB.activeAlly!==id) return; const foes=aliveFoes(); if(!foes.length){ showCommands(id); return; }
    const f=foes.length>1&&window.LM56&&LM56.foe?LM56.foe():CB.boss&&CB.boss.alive?CB.boss:foes.includes(lastFoe)?lastFoe:foes[0]; if(last){ show(last); last=null; } $('m53')&&$('m53').remove();
    S={id,f,epoch:CB.epoch,phase:'ask',cam:'ask',rate:4.6,no:0}; S.el=mount(); document.body.classList.add('m53-on'); if(typeof hideActionPreview==='function') hideActionPreview(); $('sub-menu')&&$('sub-menu').classList.add('hidden'); if(typeof CombatFullscreen!=='undefined'&&CombatFullscreen.close) try{ CombatFullscreen.close(); }catch(e){}
    if(window.LM_FF7&&LM_FF7.DIR&&!still()) LM_FF7.DIR.shot=shot; SND.open(); hook(S); greet(); requestAnimationFrame(()=>S&&S.el.classList.add('in')); if(!raf) raf=requestAnimationFrame(tick); }
  function greet(){ const f=S.f; S.phase='ask'; S.el.className='m53 ask'+(S.el.classList.contains('in')?' in':''); meter(); panel(); utter('foe',S.st.f); }
  function swap(f){ unhook(S); show(S); S.f=f; S.bx=null; S.sc0=null; S.re=null; S.la=S.lf=null; S.side=0; hook(S); greet(); }
  function close(keep){ const s=S; if(!s) return; LM53V.stop(); S=null; air=[]; cancelAnimationFrame(raf); raf=0; unhook(s); document.body.classList.remove('m53-on'); s.el.classList.remove('in'); s.el.classList.add('off'); setTimeout(()=>s.el.remove(),220); if(window.LM_FF7&&LM_FF7.DIR.shot===shot&&s.E){ last=s; s.cam='out'; s.wt=1; s.rig={b:[],F:[]}; } else { show(s); if(window.LM_FF7) LM_FF7.DIR.shot=null; } }
  function drop(){ const s=S; if(!s) return; close(); show(s); last=null; if(window.LM_FF7) LM_FF7.DIR.shot=null; }
  function leaveScene(){ if(!S||S.phase!=='ask') return; const id=S.id; close(); if(CB.activeAlly===id&&!CB.ended) showCommands(id); }

  const good=['...טוב. את זה שמעתי.','רגע. זה נכנס.'];
  function effects(k,res,out){ // every tone does what it says, twice as much when it lands
    const x=(res==='good'?2:1)*(SPEC[S.id]===k?2:1)*(typeof hasSkill==='function'&&hasSkill('r2')?1.5:1), f=S.f;
    if(k==='l'){ const a=G.anxiety; addAnx(-4*x); const d=num(a-G.anxiety); if(d>0) out.push(['חרדה יורדת ב־'+d,'calm']); }
    if(k==='j'){ const p=G.pigment, n=Math.max(1,num(x*.75)); G.pigment=Math.min(G.pigMax||12,(G.pigment||0)+n); const d=num(G.pigment-p); if(d>0) out.push([d===1?'עוד טיפת צבע':'עוד '+d+' טיפות צבע','paint']); }
    if(k==='b'){ f.atkDown=Math.max(f.atkDown||0,Math.max(1,num(x*.6))); if(res==='good'&&f._charged){ f._charged=false; f._intent=null; out.push(['המכה הכבדה בוטלה','limit']); } else out.push(['המכה הבאה תהיה חלשה יותר','limit']); } }
  function mechanics(res,out){ const m=CB.uniqueBossMech; if(!m||res==='bad') return; if(m.id==='malbin'){ if(!m.exposed) out.push(['הרולר נעצר. עכשיו כדאי לתקוף','limit']); m.exposed=1; m.eraseMeter=Math.max(0,(m.eraseMeter||0)-1); } else if(m.id==='uniform'&&m.locked){ m.locked=null; out.push(['הפקודה הנעולה נפתחה','limit']); } else if(m.id==='kibbutz_group'){ m.approval=Math.max(0,(m.approval||0)-(res==='good'?18:8)); out.push(['הצורך באישור ירד ל־'+m.approval,'calm']); } }
  function understand(n){ const a=CB.understanding||0; if(S.f.final) CB.understanding=Math.min(100,a+n); else gainUnd(n); return num((CB.understanding||0)-a); }

  async function choose(k){
    const s=S, st=s.st, f=s.f, t=tk(f); s.phase='say'; s.tone=k; SFX.click(); buzz(12); G.flags.m53_seen=((G.flags.m53_seen|0)+1); BattlePresentation.action='דיבור עם '+f.name; lastFoe=f; s.el.className='m53 in say'; const line=st[k];
    let res=st.kind==='part'?'good':k===st.g?'good':k===st.x&&G.difficulty!=='story'?'bad':'ok'; s.cam='say'; s.cut=true; s.am=k==='j'?'happy':k==='b'?'mad':'open'; clog('💬 <b>'+h(CHARS[s.id].name)+'</b>: "'+h(line)+'"'); utter('ally',line,{p:k==='j'?1.06:k==='b'?.95:1,v:k==='l'?.9:1.05}); await spoken(260); if(gone()) return drop();
    await land(line,k,res); if(gone()) return drop();
    /* what it did */
    const out=[]; let reply;
    if(res==='good'){ (G.talkKnown=G.talkKnown||{})[f.id]=G.talkKnown[f.id]||{}; if(st.kind==='t') G.talkKnown[f.id][st.key]=k; t.no={}; t.s++;
      if(boss(f)){ const n=understand((f.hp<200?25:f.final?14:15)*(SPEC[s.id]===k?1.25:1)*(typeof hasSkill==='function'&&hasSkill('r2')&&!f.final?1.5:1)); out.push(['הבנה עלתה ב־'+n+'%','und']); }
      else if(st.kind==='part'){ t.h=3; } else { const tired=f.hpNow<f.hp*.35||(f.weakTo||[]).includes('talk'); t.h=Math.min(2,t.h+(tired?2:1)); out.push([t.h===2?'עוד מילה אחת, וזה נגמר בשלום':'המילה הגיעה','und']); }
      if(!boss(f)&&st.kind==='t'&&!f.revealed){ f.revealed=true; f._weakShown=true; const w=(f.weakTo||[]).filter(x=>x!=='talk'&&x!=='boundary'); out.push([w.length?'חולשה נחשפה: '+w.map(weakLabel).join(', '):'עכשיו קל יותר לפגוע','weak']); } if(f.mask>0&&!f.maskBroken&&typeof hitMask==='function'&&st.kind==='t') hitMask(f,1,'מילה במקום'); reply=st.r; }
    else { t.no[k]=true; if(res==='ok'){ if(boss(f)){ const n=understand(5); if(n>0) out.push(['הבנה עלתה ב־'+n+'%','und']); } reply=pick(L.OK); } else { addAnx(5); f.atkDown=0; out.push(['זה רק הרגיז. חרדה עולה','bad']); reply=pick(L.BAD); } }
    if(st.kind==='part'){ if(k==='l'){ addAnx(-14); out.push(['כולם נושמים','calm']); } else if(k==='j'){ G.pigment=Math.min(G.pigMax||12,(G.pigment||0)+3); out.push(['עוד 3 טיפות צבע','paint']); } else { crystals(2); out.push(['שני גבישי זיכרון','weak']); } } else if(res!=='bad') effects(k,res,out); if(boss(f)) mechanics(res,out);
    f.lmResistance=Math.max(0,(f.lmResistance==null?12:f.lmResistance)-(res==='bad'?0:6)); renderCombat(); meter(res==='good'); if(res==='good') setTimeout(()=>SND.heart(),180);
    if(st.kind==='part') return goodbye(out);
    s.fm=res==='good'?'happy':res==='bad'?'mad':'open'; clog('<span class="emo">'+h(f.name)+': "'+h(reply)+'"</span>'); utter('foe',reply,{cls:res,p:res==='good'?1.05:res==='bad'?.86:1,v:res==='bad'?1.25:1}); chips(out); await spoken(1150); if(gone()) return drop(); if(resolvable(f)&&!s.told){ s.told=true; chips([['הגעתם להבנה. בתור הבא אפשר לסיים בשלום','und']]); tone([523,784,1047,1319],{v:.18,d:.6}); await wait(1500); if(gone()) return drop(); } finish(); }
  async function land(line,k,res){ const s=S; s.phase='react'; s.el.className='m53 in react'; q('.m53-bub').classList.remove('on'); SND.throw(); const ms=fly(line,k,res); s.cam='react'; s.rate=9; s.cut=false; s.say=null; await wait(ms+30); if(gone()) return; s.re={k:res,t:now()}; s.el.classList.add(res); SND[res](); buzz(res==='good'?[14,30,14]:res==='bad'?[50]:8); mark(res); const p=spot(mouth(s.f._mesh,.62)); if(res==='good'){ splat(p.x,p.y,[COL[s.id]||'#ff4fa3',TONE[k]?TONE[k].c:'#ffd166','#fff6e0'],true); const m=s.f._mesh; if(m) try{ burst3D(m.position.x,mouth(m,.6).y,m.position.z,parseInt((COL[s.id]||'#ff4fa3').slice(1),16),22); LivingFX.ring(m.position.x,mouth(m,.55).y,m.position.z,0x8ffff0,true); }catch(e){} } else if(res==='bad'&&window.LM_FF7&&!document.body.classList.contains('no-shake')) LM_FF7.DIR.shake=Math.max(LM_FF7.DIR.shake||0,.5); await wait(res==='good'?420:300); }

  async function answer(a){ // the judge's charges: is it true, and can you say so
    const s=S, f=s.f, qn=s.st.q, line=strip((/^[^:]+:\s*(.*)$/.exec(a.t)||[0,a.t])[1]), res=a.good?'good':'bad'; s.phase='say'; s.tone=a.good?'b':'l'; SFX.click(); G.flags.m53_seen=((G.flags.m53_seen|0)+1); BattlePresentation.action='תשובה לשופט'; s.el.className='m53 in say'; s.cam='say'; s.cut=true; utter('ally',line); await spoken(260); if(gone()) return drop(); await land(line,'b',res); if(gone()) return drop(); const out=[], t=tk(f); t.q=(t.q|0)+1; CB.questionIdx=(CB.questionIdx||0)+1;
    if(a.good){ const n=understand(28); out.push(['הבנה עלתה ב־'+n+'%','und']); const b4=f.hpNow; dealToFoe(f,Math.round(f.hp*.12),'אמת שנאמרה פוגעת בשופט:'); out.push(['האמת פגעה בו: '+num(b4-f.hpNow),'weak']); } else { addAnx(10); f.hpNow=Math.min(f.hp,f.hpNow+15); out.push(['השופט מתחזק. חרדה עולה','bad']); }
    renderCombat(); meter(a.good); utter('foe',a.good?qn.goodText:qn.badText,{cls:res+' narr',n:true,v:2}); chips(out); await spoken(1400); if(gone()) return drop(); finish(); }

  async function goodbye(out){ // an ordinary foe has had enough of fighting
    const s=S, f=s.f, sc=script(f); s.phase='bye'; s.el.className='m53 in bye'; q('.m53-bub').classList.remove('on'); s.cam='bye'; s.rate=3.2; chips(out); const p=q('.m53-tale p'); q('.m53-tale button').hidden=true; q('.m53-tale').classList.add('on'); s.fm='happy'; s.out=now(); s.say=null; SND.good(); clog('<span class="emo">🕊️ '+h(sc?sc.bye:f.name+' הולך בשלום.')+'</span>'); s.u=LM53V.speak('n',sc?sc.bye:f.name+' הולך משם בשלום.',26); s.type=LM53V.letters(p,s.u); await spoken(1500); const left=2150-(now()-s.out); if(left>0&&!s.go) await wait(left); if(gone()) return drop();
    const m=f._mesh; if(m){ m.visible=false; m.userData.ff7Gone=true; m.userData.ff7Dying=true; } f.alive=false; f.peace=true; f.hpNow=0; f._intent=null; try{ const i=CB.foes.indexOf(f); if(BattlePresentation.snapshot) BattlePresentation.snapshot.foes[i]=0; }catch(e){} BattlePresentation.action=f.name+' הולך בשלום'; G.stats53=(G.stats53|0)+1; renderCombat(); finish(); }
  async function peace(){ const s=S, f=s.f; s.phase='say'; s.tone='l'; SFX.click(); s.el.className='m53 in say'; s.cam='say'; s.cut=true; s.am='happy'; const line='די. לא צריך עוד מכה. בואו נגמור את זה ביחד.'; utter('ally',line); await spoken(300); if(gone()) return drop(); await land(line,'l','good'); if(gone()) return drop(); s.phase='bye'; s.el.className='m53 in bye good'; s.cam='bye'; s.rate=2.4; s.fm='happy'; q('.m53-bub').classList.remove('on'); const p=q('.m53-tale p'), b=q('.m53-tale button'); b.hidden=true; q('.m53-tale').classList.add('on'); s.u=LM53V.speak('n',f.peaceText||'',19); s.say=null; s.type=LM53V.letters(p,s.u); tone([392,523,659,784,1047],{v:.18,d:.9,s:.13}); await spoken(150); if(gone()) return drop(); b.hidden=false; await new Promise(r=>{ b.onclick=()=>{ SFX.click(); r(); }; }); if(gone()) return drop(); BattlePresentation.action='הבנה'; social(f); close(); resolveBossPeace(); }
  function social(f){ const K=window.LM091; if(!K) return; try{ K.markBasic('talk'); K.tryBond('talk',{foe:f}); K.loopSuccess('basic','talk'+(G.scene||'')); }catch(e){ console.warn('[LM53]',e); } }
  function finish(){ const s=S; if(!s) return; const f=s.f; close(); social(f); if(CB.ended) return; endAllyAction(); }

  function install(){
    if(window.LM53T) return; if(!window.LM53V||!window.LM50M||!window.LM52F||!window.LM_FF7||typeof window.doTalk!=='function'){ setTimeout(install,100); return; }
    window.LM53T={open,close:drop,pose,step,state:()=>S,skip,choose,script};
    const raw=window.doTalk; window.doTalk=function(id){ try{ return open(id); }catch(e){ console.warn('[LM53 talk]',e); drop(); return raw.apply(this,arguments); } };
    window.showTalk=id=>window.doTalk(id); addEventListener('unhandledrejection',e=>{ if(S&&e.reason){ console.warn('[LM53 talk]',e.reason); const id=S.id; drop(); if(CB.activeAlly===id&&!CB.ended) endAllyAction(); } });
    if(typeof LM091==='undefined') window.LM091=null; }
  const later=()=>setTimeout(install,500); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
