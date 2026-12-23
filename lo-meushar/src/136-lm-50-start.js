/* 0.50 — start playing sooner. The walls of instructions before the first step (a rules window,
   then a second controls card that could even open on top of the first battle) are gone. One line
   at a time appears where it is needed and leaves the moment you do the thing. The rules window is
   still there under Help. The opening film is narrated. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id); let el=null, from=null, step=null, t0=0;
  function tip(t){ if(!el){ el=document.createElement('div'); el.id='lm50-tip'; document.body.appendChild(el); } if(t){ if(el.textContent!==t) el.textContent=t; el.classList.add('on'); } else el.classList.remove('on'); }
  function tick(){
    if(typeof G==='undefined'||!G||!G.flags||!G.started||G.flags.lm50_taught){ if(el) tip(''); document.body.classList.remove('lm50-teach-move'); return; }
    const free=typeof W3!=='undefined'&&W3.mode==='explore'&&typeof canControl==='function'&&canControl()&&!document.body.classList.contains('dialog-open')&&!document.body.classList.contains('lm35-op')&&!document.querySelector('#canvas-screen:not(.hidden),#ending-screen:not(.hidden),#title-screen:not(.hidden),#map-screen:not(.hidden)'); if(!free||!W3.player) return tip('');
    const p=W3.player.position; if(!from){ from={x:p.x,z:p.z}; step='move'; t0=Date.now(); }
    if(step==='move'){ const joy=document.body.classList.contains('lm43-joy-on'); document.body.classList.toggle('lm50-teach-move',joy); tip(joy?'גררו את העיגול הוורוד כדי ללכת':'הקישו על הרצפה כדי ללכת'); if(Math.hypot(p.x-from.x,p.z-from.z)>2.2){ step='go'; t0=Date.now(); document.body.classList.remove('lm50-teach-move'); } }
    else if(step==='go'){ tip('לכו אל עמוד האור. שם מחכה המשימה'); if(Date.now()-t0>7000){ step='look'; t0=Date.now(); } }
    else if(step==='look'){ tip('גררו אצבע על המסך כדי להסתכל מסביב'); if(Date.now()-t0>5000){ G.flags.lm50_taught=true; tip(''); } } }
  setInterval(()=>{ try{ tick(); }catch(e){} },300);

  /* ---------- the film's voices: a narrator, and Uri and Ron in their own ----------
     0.56: until now the narrator was plugged in backwards (LMAUDIO.tap listens to the mix, it does not play into it)
     and nobody ever heard a word. A line that is not decoded yet starts the moment it is, always from its first word, and the film waits for its last;
     the music steps back while somebody speaks; and the loudness of the voice moves the mouth. */
  const N={buf:[],env:[],bad:[],src:null,want:-1,t0:0,on:0}, WHO=[null,'eilam','dan',null,null];
  async function load(){ if(N.loading||!window.LM50VO) return; N.loading=true; const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c){ N.loading=false; return; }
    for(let i=0;i<LM50VO.length;i++){ try{ const s=atob(LM50VO[i]), u=new Uint8Array(s.length); for(let k=0;k<s.length;k++) u[k]=s.charCodeAt(k); const b=await new Promise((ok,no)=>{ const p=c.decodeAudioData(u.buffer,ok,no); if(p&&p.catch) p.catch(no); }); N.buf[i]=b; const d=b.getChannelData(0), H=Math.floor(b.sampleRate/25), e=N.env[i]=[]; for(let k=0;k<d.length;k+=H){ let q=0, n=0; for(let j=k;j<Math.min(d.length,k+H);j+=4){ q+=d[j]*d[j]; n++; } e.push(Math.sqrt(q/n)); } }catch(e){ N.bad[i]=1; console.warn('[LM50 voice]',e); } } }
  const off=()=>typeof G!=='undefined'&&G&&G.settings&&G.settings.sfx===false, LAG=.35;
  function say(i){ stop(); N.want=i; N.t0=performance.now(); N.on=0; if(!off()&&window.LMAUDIO&&LMAUDIO.duck) LMAUDIO.duck(.42); go(); }
  function go(){ clearTimeout(N.tm); const i=N.want; if(i<0||off()) return; const c=window.LMAUDIO&&LMAUDIO.ctx(), b=N.buf[i], el=(performance.now()-N.t0)/1000;
    if(c&&c.state!=='running'&&LMAUDIO.resume) try{ LMAUDIO.resume(); }catch(e){}
    if(c&&!N.loading) load();
    if(N.bad[i]&&window.LM53V&&WHO[i]){ N.on=0; try{ LM53V.speak(WHO[i],N.text||'',4200,{v:1.6}); }catch(e){} return; }
    if(!c||!b||c.state!=='running'){ if(el<8) N.tm=setTimeout(go,120); return; }
    const s=c.createBufferSource(), g=c.createGain(), v=G&&G.settings&&G.settings.sfxVolume; g.gain.value=1.75*Math.max(0,Math.min(1,(v==null?70:v)/100)); s.buffer=b; s.connect(g); LMAUDIO.voice(g); N.at=c.currentTime+Math.max(.05,LAG-el); s.start(N.at); N.src=s; N.g=g; N.on=1;
    s.onended=()=>{ if(N.src===s){ N.src=null; N.on=0; if(window.LMAUDIO.duck) LMAUDIO.duck(1,1.2); } setTimeout(()=>{ try{ g.disconnect(); }catch(e){} },60); }; }
  function stop(){ clearTimeout(N.tm); N.want=-1; N.on=0; const s=N.src; N.src=null; if(s){ try{ const c=LMAUDIO.ctx(); N.g.gain.setTargetAtTime(0,c.currentTime,.03); s.stop(c.currentTime+.15); }catch(e){} } if(window.LMAUDIO&&LMAUDIO.duck) LMAUDIO.duck(1,1.2); }
  // how loud the voice is right now (0..1); -1 when nobody is speaking aloud
  function level(){ if(!N.on||N.want<0) return -1; const e=N.env[N.want], c=window.LMAUDIO&&LMAUDIO.ctx(), k=c?(c.currentTime-N.at)*25:-1; if(!e||k<0||k>=e.length) return 0; return Math.min(1,e[Math.floor(k)]/.2); }
  const busy=()=>!!N.src||(N.want>=0&&!off()&&!N.buf[N.want]&&!N.bad[N.want]&&!!(window.LMAUDIO&&LMAUDIO.ctx()&&LMAUDIO.ctx().state==='running')&&performance.now()-N.t0<4000);
  window.LM50VOICE={busy,load,say,stop,level,len:i=>N.buf[i]?N.buf[i].duration:0,N};
  // decode as soon as the audio context exists (it is created by the first tap), well before the film
  const lt=setInterval(()=>{ if(window.LMAUDIO&&LMAUDIO.ctx()){ clearInterval(lt); load(); } },400);
})();
