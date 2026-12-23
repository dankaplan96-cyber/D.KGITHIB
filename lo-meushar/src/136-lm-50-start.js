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

  /* ---------- the film's narrator ---------- */
  const N={buf:[],src:null};
  async function load(){ if(N.loading||!window.LM50VO) return; N.loading=true; const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c){ N.loading=false; return; } for(let i=0;i<LM50VO.length;i++){ try{ const s=atob(LM50VO[i]), u=new Uint8Array(s.length); for(let k=0;k<s.length;k++) u[k]=s.charCodeAt(k); N.buf[i]=await new Promise((ok,no)=>c.decodeAudioData(u.buffer,ok,no)); }catch(e){ console.warn('[LM50 voice]',e); } } }
  function say(i){ stop(); const c=window.LMAUDIO&&LMAUDIO.ctx(), b=N.buf[i]; if(!c||!b||(typeof G!=='undefined'&&G&&G.settings&&G.settings.sfx===false)) return; const s=c.createBufferSource(), g=c.createGain(); g.gain.value=1.15; s.buffer=b; s.connect(g); if(LMAUDIO.tap) LMAUDIO.tap(g); else g.connect(c.destination); s.start(c.currentTime+.35); N.src=s; }
  function stop(){ try{ N.src&&N.src.stop(); }catch(e){} N.src=null; }
  window.LM50VOICE={load,say,stop,len:i=>N.buf[i]?N.buf[i].duration:0,N};
  // decode as soon as the audio context exists (it is created by the first tap), well before the film
  const lt=setInterval(()=>{ if(window.LMAUDIO&&LMAUDIO.ctx()){ clearInterval(lt); load(); } },400);
})();
