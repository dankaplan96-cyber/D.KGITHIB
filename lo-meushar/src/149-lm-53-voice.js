/* 0.53 — voices. Everybody used to talk with the same beep. Now every character has a small voice of
   their own: syllables sung from the actual letters of the line (מ hums, ש hisses, ב pops, ו is an "o"),
   with the pitch, throat and roughness of whoever is speaking. The same plan that places the sounds also
   places the letters on the screen and shapes the lips, so what you hear, read and see move together.
   Each syllable is computed once into a short buffer; playing it is only playing it, so phones do not crackle. */
(function(){
  'use strict';
  const PI=Math.PI, $=id=>document.getElementById(id);
  /* f pitch Hz, t size of the throat (small is big), r rough, b breath, g how far the pitch moves inside a syllable, d length, m metal */
  const P=(f,t,r,b,g,d,m)=>({f,t,r:r||0,b:b||.04,g:g==null?.05:g,d:d||.1,m:m||0});
  const VOX={
    eilam:P(178,1.08,.05,.06,.07,.098), dan:P(112,.94,.16,.05,.05,.112), nora:P(212,1.16,.03,.04,.05,.09), miko:P(262,1.24,0,.05,.12,.084), andy:P(124,.97,.02,.2,.03,.122), yechiel:P(122,1,0,0,0,.1,58),
    pablo:P(330,1.42,.18,.05,.34,.125), latifa:P(286,1.36,.02,.22,-.2,.15), adi:P(226,1.18,.02,.07,.1,.098), ariela:P(192,1.13,.03,.13,.06,.112), chen:P(242,1.19,.02,.08,.12,.094), shosh:P(168,1.08,.12,.07,.05,.106),
    rafi:P(140,1,.1,.05,.09,.092), shirley:P(218,1.17,.01,.14,.05,.112), hanan:P(100,.93,.26,.09,.02,.128), piris:P(182,1.1,.2,.16,.08,.128), daniel:P(136,1,.03,.1,.05,.108), liron:P(154,1.03,.02,.06,.05,.098), orot:P(202,1.14,.04,.06,.04,.1),
    inspector:P(96,.94,.1,.03,0,.112), zehava:P(196,1.1,.22,.12,.1,.12), alisa:P(222,1.17,.02,.08,.09,.1), clerk106:P(204,1.13,.05,.06,.03,.106), archivist:P(188,1.12,.06,.2,.03,.12), signexam:P(208,1.15,.04,.06,.07,.1),
    bin1:P(150,.84,.4,.1,.12,.11), oldbin:P(84,.78,.6,.14,.04,.14), newbin:P(240,1.02,.1,.05,.16,.09), formalbin:P(110,.86,.2,.05,0,.12), jsign:P(170,.9,.1,.04,.02,.1,92),
    // the ones you fight
    imp:P(248,1.36,.36,.08,.16,.08), beetle:P(300,1.5,.1,.05,-.1,.07,120), hound:P(92,.84,.6,.16,-.16,.13), wraith:P(150,.92,.05,.75,.12,.17), eye:P(330,1.55,.04,.04,.26,.09,44), golem:P(66,.7,.34,.1,-.04,.15), mimic:P(136,.88,.3,.06,.08,.1,76),
    serpent:P(160,1.02,.1,.6,.05,.13), blob:P(236,.96,.02,.06,.42,.11), officer:P(118,.96,.08,.05,0,.1,34), gil:P(126,.98,.1,.07,.05,.104),
    malbin:P(82,.78,.3,.2,.02,.145), parade:P(190,1.05,.05,.05,.22,.1,30), judge:P(72,.76,.22,.08,-.06,.16), birdking:P(150,1.1,.7,.1,-.3,.12), mother:P(158,.9,.1,.3,.05,.14), leech:P(108,.86,.2,.42,.16,.14), train:P(62,.72,.5,.3,0,.13,18),
    luna:P(300,1.28,0,.22,.12,.13,150), shadow:P(134,.9,.12,.55,.05,.14), uniform:P(114,.95,.04,.03,0,.106), eraser:P(98,.86,.34,.24,.02,.13), vaad:P(146,.92,.22,.06,.08,.1), client:P(166,1.05,.06,.05,.16,.088), fred:P(146,.98,.1,.42,.03,.12),
    director:P(122,.98,.03,.06,.06,.11), keeper:P(90,.8,.16,.5,.02,.16), group:P(172,1.04,.1,.1,.05,.108), choir:P(262,1.16,0,.12,.1,.14), wall:P(58,.66,.26,.2,0,.17), n:null
  };
  const SAME={shadow:'shadow',eraser:'eraser',fred:'fred',mother_v:'mother',luna_v:'luna',whitewash:'malbin',committee:'vaad',form104:'imp',admin:'uniform',moked:'mimic',client_s:'client',yechiel_l:'hanan',shiftmgr:'rafi',notus:'liron',keeper_v:'keeper',bridge_v:'wraith',press:'bin1',urgent:'imp'};
  function hash(s){ let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.codePointAt(0),16777619); return h>>>0; }
  function vox(who){ if(who==='n'||!who) return null; const k=VOX[who]?who:SAME[who]; if(k) return Object.assign(VOX[k],{k}); const h=hash(who), a=(h%100)/100; return VOX[who]={f:112+a*130,t:.96+a*.22,r:(h>>8)%3===0?.14:.03,b:.06,g:.03+((h>>12)%8)/100,d:.095+((h>>4)%4)/100,m:0,k:who}; } // a stranger still always sounds like themselves

  /* ---------- one syllable ---------- */
  const SR=22050, FORM={a:[760,1240,2550],e:[500,1850,2550],i:[310,2250,3000],o:[480,880,2450],u:[340,780,2350]}, LOC=[0,1500,1100,2000,1300], BUF={};
  function synth(p,c,v){
    const on=[.004,.022,.036,.05,.042][c], dur=on+p.d, n=Math.floor(SR*dur), out=new Float32Array(n), F=FORM[v], G=[.66,1.15,.8], BW=[90,120,190], st=[0,0,0,0,0,0]; let co=[]; let pv=0, ph=0, ps=0, cyc=1, prev=0, seed=hash(p.k+c+v)||1, lp=0; const rnd=()=>{ seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5; return (seed>>>0)/2147483648-1; };
    for(let i=0;i<n;i++){ const t=i/SR, u=t<on?0:(t-on)/p.d;
      if(i%24===0){ const k=Math.min(1,u*p.d/.03); co=F.map((f,q)=>{ let h=q===1&&c?LOC[c]+(f-LOC[c])*k:q===0&&c?260+(f-260)*k:f; h=Math.min(h*p.t,SR*.46); const r=Math.exp(-PI*BW[q]*(1+p.b)/SR); return [2*r*Math.cos(2*PI*h/SR),-r*r,(1-r)*2*Math.sin(2*PI*h/SR)*G[q]*3]; }); }
      const f0=p.f*(1+p.g*Math.sin(u*2.6-.35)-.04*u); ph+=f0/SR; if(ph>=1){ ph-=1; cyc=1-p.r*(ps^=1)*.75+rnd()*p.r*.25; }
      const fl=(ph<.42?.5-.5*Math.cos(PI*ph/.42):ph<.6?Math.cos(PI*(ph-.42)/.36):0)*cyc, nz=rnd(); let e=(fl-prev)*(SR/f0)*.16*(1-p.b*.7)+nz*p.b*.35*(fl*.6+.4); prev=fl; let a=1, add=0;
      if(t<on){ const q=t/on; if(c===1){ e=q<.35?nz*.9:0; a=.7; } else if(c===2){ a=.5; e*=.8; } else if(c===3){ e=0; lp+=(nz-lp)*.55; add=(nz-lp)*.34*Math.sin(PI*Math.min(1,q)); } else if(c===4){ e=nz*.75; a=.6*Math.sin(PI*Math.min(1,q)); } }
      let y=0; for(let q=0;q<3;q++){ const w=co[q], z=w[0]*st[q*2]+w[1]*st[q*2+1]+w[2]*e*a*6; st[q*2+1]=st[q*2]; st[q*2]=z; y+=q===1?-z:z; }
      const y0=y; y-=pv*.82; pv=y0; if(p.m) y*=.45+.55*Math.sin(2*PI*p.m*t); const env=Math.min(1,t/.005)*Math.min(1,(dur-t)/(p.d*.42)); out[i]=(y+add*.5)*env; // tilted up: a phone's speaker has nothing below 400 Hz
      }
    let mx=.001, sm=0; for(let i=0;i<n;i++){ mx=Math.max(mx,Math.abs(out[i])); sm+=out[i]*out[i]; } const k=Math.min(.9/mx,.2/Math.sqrt(sm/n+1e-9)); for(let i=0;i<n;i++) out[i]*=k; return out; } // everybody is equally loud, nobody clips
  function quill(k){ const n=Math.floor(SR*.05), out=new Float32Array(n); let s=77+k*991, a=0, b=0; for(let i=0;i<n;i++){ s=(s*16807)%2147483647; const x=s/1073741824-1; a+=(x-a)*.4; b+=(a-b)*.08; out[i]=(a-b)*Math.sin(PI*i/n)*.6; } return out; } // the storyteller only has a pen
  function buf(ctx,p,c,v){ const k=p?p.k+c+v:'n'+c; if(BUF[k]) return BUF[k]; const d=p?synth(p,c,v):quill(c), b=ctx.createBuffer(1,d.length,SR); b.copyToChannel?b.copyToChannel(d,0):b.getChannelData(0).set(d); return BUF[k]=b; }

  /* ---------- from letters to sounds ---------- */
  const CON={'ב':1,'ד':1,'ג':1,'ט':1,'ת':1,'ק':1,'פ':1,'מ':2,'ם':2,'נ':2,'ן':2,'ל':2,'ר':2,'ו':2,'י':2,'ש':3,'ס':3,'צ':3,'ץ':3,'ז':3,'ף':3,'ח':4,'כ':4,'ך':4}, LET=/[\u05d0-\u05eaA-Za-z0-9]/;
  function plan(text,ms,p){ const ch=[...text], ct=[], sy=[]; let t=0, since=99, w=false; const gap=(p?p.d*.95:.12)*1000;
    for(let i=0;i<ch.length;i++){ const c=ch[i]; ct.push(t); if(LET.test(c)){ if(since*ms>=gap||(!w&&since*ms>=gap*.72)){ let v=''; for(let k=i;k<i+3&&k<ch.length;k++){ const x=ch[k]; if(x==='ו'){ v='o'; break; } if(x==='י'){ v='i'; break; } if('אהע'.includes(x)){ v='a'; break; } if(!LET.test(x)) break; } if(!v) v='aeaeu'[(c.codePointAt(0)+i)%5]; sy.push({t,c:CON[c]||0,v,first:!w}); since=0; } since++; w=true; t+=ms; }
      else { w=false; const e=/[.!?…]/.test(c)&&!/[.!?…]/.test(ch[i+1]||'')&&i<ch.length-1; t+=e?Math.min(260,ms*10):/[,;:]/.test(c)?Math.min(150,ms*6):c==='.'?Math.min(90,ms*3):ms*.7; } }
    // the tune of a sentence: it settles as it goes, and climbs if it is a question
    let a=0; const ends=[]; ch.forEach((c,i)=>{ if(/[.!?…]/.test(c)&&!/[.!?…]/.test(ch[i+1]||'')) ends.push([ct[i],c]); }); if(!ends.length||ends[ends.length-1][0]<(sy.length?sy[sy.length-1].t:0)) ends.push([t+1,'.']);
    ends.forEach(([te,c])=>{ const g=sy.filter(s=>s.t>=a&&s.t<te); g.forEach((s,i)=>{ const u=g.length>1?i/(g.length-1):1; s.p=1.06-.14*u+(s.first?.035:0); if(c==='?'&&u>.6) s.p+=.34*(u-.6)/.4; if(c==='!') s.p+=.09; s.a=c==='!'?1.15:c==='…'?.7:1; }); a=te; });
    return {ct,sy,dur:t}; }

  let cur=null; const S=()=>{ try{ return G.settings||{}; }catch(e){ return {}; } };
  function stop(u,fade){ u=u||cur; if(!u||u.off) return; u.off=true; if(u.g){ try{ const c=u.g.context, n=c.currentTime; u.g.gain.cancelScheduledValues(n); u.g.gain.setValueAtTime(u.g.gain.value,n); u.g.gain.linearRampToValueAtTime(0,n+(fade||.05)); u.src.forEach(([s,t])=>{ try{ s.stop(t>n?0:n+(fade||.05)+.02); }catch(e){} }); }catch(e){} } if(cur===u) cur=null; }
  /* say a line: returns the plan, already sounding. ms per letter; o.p pitch, o.v loudness */
  const nb=t=>String(t).replace(/ ([—–-]) /g,'\u00a0$1 '); // a dash never starts a row
  function speak(who,text,ms,o){ stop(); o=o||{}; text=nb(text); const p=vox(who), u=plan(text,ms,p); u.who=who; u.text=text; u.t0=performance.now(); u.src=[]; u.vd=(p?p.d:.06)*1000; cur=u;
    try{ const c=window.LMAUDIO&&LMAUDIO.ctx(); if(c&&c.state==='running'&&S().sfx!==false&&LMAUDIO.sfx){ const g=u.g=c.createGain(); g.gain.value=(p?.34:.16)*(o.v||1); LMAUDIO.sfx(g); const t0=c.currentTime+.02; u.sy.forEach((s,i)=>{ if(!p&&i%2) return; const n=c.createBufferSource(); n.buffer=buf(c,p,p?s.c:i%3,s.v); n.playbackRate.value=Math.max(.6,Math.min(1.7,(s.p||1)*(o.p||1))); n.connect(g); n.start(t0+s.t/1000); u.src.push([n,t0+s.t/1000]); }); } }catch(e){ console.warn('[LM53 voice]',e); }
    return u; }
  const now=u=>performance.now()-u.t0;
  /* the lips, right now: open, talk (a), oh, ee */
  function shape(u){ u=u||cur; if(!u||u.off) return 'open'; const t=now(u); let s=null; for(const x of u.sy){ if(x.t>t) break; s=x; } if(!s||t-s.t>u.vd*.82) return 'open'; return s.v==='a'?'talk':s.v==='o'||s.v==='u'?'oh':'ee'; }
  function level(u){ u=u||cur; if(!u||u.off) return 0; const t=now(u); let s=null; for(const x of u.sy){ if(x.t>t) break; s=x; } if(!s) return 0; const k=(t-s.t)/u.vd; return k>1?0:Math.sin(PI*Math.min(1,.25+k*.75))*(s.a||1); }

  /* ---------- the dialogue box ---------- */
  const SPEED=[0,40,25,11]; let raf=0, faces=null;
  function letters(box,u,extra){ // the whole line is laid out at once and only then revealed: words never jump to the next row while you read them
    const a=document.createElement('span'), b=document.createElement('span'); b.style.visibility='hidden'; b.setAttribute('aria-hidden','true'); box.replaceChildren(a,b); const ch=[...u.text]; let n=-1;
    return ()=>{ const t=now(u); let k=n<0?0:n; while(k<ch.length&&u.ct[k]<=t) k++; if(k!==n){ n=k; a.textContent=ch.slice(0,k).join(''); b.textContent=ch.slice(k).join(''); } if(extra) extra(t); return k>=ch.length&&t>=u.dur; }; }
  function faceKey(id){ const q=window.LM55P&&LM55P.key(id); if(q) return q; if(typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[id]) return id; if(typeof BOSSES!=='undefined'&&BOSSES[id]) return 'boss:'+id; const m={mother_v:'boss:mother',luna_v:'boss:luna',admin:'boss:uniform',client_s:'boss:client',whitewash:'boss:malbin',committee:'boss:vaad',moked:'mob:moked106',form104:'mob:formlost'}[id]; return m||null; }
  function dress(st){ // the portrait: three drawings of the same face, one per shape of the mouth
    const el=$('dlg-portrait'), k=st&&faceKey(st.s); if(!el) return; faces=null; if(!k||!window.LM50B){ if(window.LM50B) LM50B.dress(el,null); el.classList.remove('m53-pt'); el.classList.toggle('m53-em',!!(st&&st.s!=='n')); return; } const u0=LM50B.portrait(k); if(!u0) return; el.classList.remove('m53-em'); el.textContent=''; LM50B.dress(el,k); el.classList.add('m53-pt');
    if(st.s==='n') return; const im={}, F={el,im,now:''}; faces=F; [['talk','talk'],['oh','oh'],['ee','ee']].forEach(([m,q],n)=>{ const add=()=>{ if(faces!==F) return; const u=LM50B.portrait(k+'#'+q); if(!u||u===u0) return; const i=new Image(); i.className='m53-f'; i.alt=''; i.src=u; el.appendChild(i); im[m]=i; }; if(LM50B.has(k+'#'+q)) add(); else setTimeout(add,90+n*110); }); } // the first time somebody speaks, their other mouths are drawn one at a time so nothing stutters
  function lips(m){ if(!faces||faces.now===m) return; faces.now=m; for(const k in faces.im) faces.im[k].classList.toggle('on',k===m); }
  function wave(){ let w=$('m53-wave'); if(!w){ const n=$('dlg-name'); if(!n) return null; w=document.createElement('span'); w.id='m53-wave'; w.setAttribute('aria-hidden','true'); w.innerHTML='<i></i><i></i><i></i><i></i><i></i>'; n.after(w); } return w; }
  function light(c){ const n=parseInt(String(c).slice(1),16); if(!(n>=0)) return '#ffd166'; let v=[n>>16,n>>8&255,n&255]; const l=(v[0]*.3+v[1]*.59+v[2]*.11)/255; if(l<.55) v=v.map(x=>Math.round(x+(255-x)*(.62-l)/(1-l))); return 'rgb('+v+')'; } // the name plate always carries dark letters
  function line(st){
    const sp=SPEAKERS[st.s]||SPEAKERS.n, box=$('dlg-text'), el=$('dlg-portrait'), nm=$('dlg-name'), db=$('dialog-box'); el.textContent=sp.face; el.style.borderColor=sp.color; nm.textContent=sp.name; nm.style.color=sp.color; $('dlg-choices').innerHTML=''; $('dlg-next').classList.add('hidden'); Dlg.logHist.push({n:sp.name||'·',t:st.t});
    clearInterval(Dlg.timer); cancelAnimationFrame(raf); stop(); const ms=SPEED[S().textSpeed]??25, still=!!S().reduceMotion; try{ dress(st); }catch(e){ console.warn('[LM53 face]',e); }
    if(db){ db.style.setProperty('--who',light(sp.color)); db.classList.toggle('m53-n',!sp.name); db.classList.toggle('m53-long',(sp.name||'').length>13); db.classList.remove('m53-in','m53-loud'); if(!still){ void db.offsetWidth; db.classList.add('m53-in'); if(/!/.test(st.t)) db.classList.add('m53-loud'); } }
    if(ms===0){ box.textContent=nb(st.t); Dlg.typing=true; typingDone(); return; }
    const u=speak(st.s,st.t,ms,/^(\.\.\.|…)/.test(st.t)?{v:.75,p:.95}:null), step=letters(box,u), w=wave(); Dlg.typing=true; let tick=0;
    Dlg.timer=setInterval(()=>{ if(!Dlg.typing||u.off&&cur!==u&&Dlg.u!==u) return; if(!still) lips(shape(u)); if(w&&(tick++&1)===0){ const l=still?0:level(u); [...w.children].forEach((i,k)=>i.style.transform='scaleY('+(.16+l*(.45+.55*Math.abs(Math.sin(tick*.9+k*1.7)))).toFixed(2)+')'); }
      if(step()){ clearInterval(Dlg.timer); box.textContent=nb(st.t); typingDone(); } },33); Dlg.u=u; }
  function rest(){ const w=$('m53-wave'); if(w) [...w.children].forEach(i=>i.style.transform='scaleY(.16)'); lips('open'); }

  function install(){
    if(window.LM53V) return; if(!window.LM50B||!window.LMAUDIO||typeof window.dlgLine!=='function'){ setTimeout(install,80); return; }
    window.LM53V={VOX,speak,stop,shape,level,plan,letters,now,synth,vox,faceKey,cur:()=>cur};
    window.dlgLine=line;
    const td=window.typingDone; window.typingDone=function(){ const u=Dlg.u; if(u){ clearInterval(Dlg.timer); $('dlg-text').textContent=u.text; if(!u.off&&now(u)<u.dur) stop(u,.06); } Dlg.u=null; rest(); return td.apply(this,arguments); };
    const dc=window.dlgClose; window.dlgClose=function(){ stop(Dlg.u,.05); Dlg.u=null; rest(); return dc.apply(this,arguments); };
    // anxiety used to borrow the talking beep; it keeps a small one of its own
  }
  const later=()=>setTimeout(install,120); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
