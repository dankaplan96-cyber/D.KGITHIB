
/* 0.36 — new audio system (all synthesized, no files).
   - Music: an original theme per district plus title/opening, battle, boss, anxiety, calm,
     tension and victory. A bar-based sequencer with real instruments (electric piano, pluck,
     oud, bells, brass, pads, bass, drum kit, darbuka), a generated reverb and a master
     compressor. Themes crossfade; every loop varies a little so it never repeats exactly.
   - Jingles: opening, quest step, level up, achievement, item, paint drop, eye/mirror placed.
     Music ducks under them.
   - World sounds: a different ambience bed for each district (night city, market crowd,
     clock ticks, roof wind, factory hum, trains, water drips), random events (cars, birds,
     dogs, pigeons) and footsteps while walking.
   Same MUSIC/SFX API as before, so every existing call keeps working. Obeys the music/SFX
   switches and the musicVolume/sfxVolume settings. */
(function(){
  'use strict';
  const A={ctx:null}; let duckTo=1;
  let master,comp,musicBus,sfxBus,ambBus,revIn,noiseBuf,brownBuf;
  const S=()=>{ try{ return (window.G&&G.settings)||{}; }catch(e){ return {}; } };
  const musicOn=()=>S().music!==false, sfxOn=()=>S().sfx!==false;
  const mVol=()=>Math.max(0,Math.min(1,(S().musicVolume==null?70:S().musicVolume)/100));
  const sVol=()=>Math.max(0,Math.min(1,(S().sfxVolume==null?70:S().sfxVolume)/100));
  const ntf=n=>440*Math.pow(2,(n-69)/12);
  let seed=7; const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const pick=a=>a[Math.floor(rnd()*a.length)];

  function init(){
    if(A.ctx) return A.ctx;
    try{
      const C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
      const c=A.ctx=new C();
      comp=c.createDynamicsCompressor(); comp.threshold.value=-8; comp.knee.value=10; comp.ratio.value=2; comp.attack.value=.01; comp.release.value=.3;
      const soft=c.createBiquadFilter(); soft.type='lowpass'; soft.frequency.value=9000; soft.Q.value=.5;
      master=c.createGain(); master.gain.value=.85; master.connect(soft); soft.connect(comp); comp.connect(c.destination);
      // live sounds get a cheap echo instead of a realtime convolution reverb (music is pre-rendered with a real one)
      revIn=c.createGain(); revIn.gain.value=.5; const dl=c.createDelay(.5); dl.delayTime.value=.13; const fb=c.createGain(); fb.gain.value=.28; const dlp=c.createBiquadFilter(); dlp.type='lowpass'; dlp.frequency.value=2500;
      revIn.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); const revOut=c.createGain(); revOut.gain.value=.35; dlp.connect(revOut); revOut.connect(master);
      musicBus=c.createGain(); sfxBus=c.createGain(); ambBus=c.createGain();
      [musicBus,sfxBus,ambBus].forEach(b=>b.connect(master));
      applyVolumes();
      const nl=c.sampleRate*2; noiseBuf=c.createBuffer(1,nl,c.sampleRate); const nd=noiseBuf.getChannelData(0); for(let i=0;i<nl;i++) nd[i]=Math.random()*2-1;
      brownBuf=c.createBuffer(1,nl,c.sampleRate); const bd=brownBuf.getChannelData(0); let last=0; for(let i=0;i<nl;i++){ last=(last+.02*(Math.random()*2-1))/1.02; bd[i]=last*3.5; }
      document.addEventListener('visibilitychange',()=>{ try{ document.hidden?c.suspend():c.resume(); }catch(e){} });
    }catch(e){ A.ctx=null; }
    return A.ctx;
  }
  function applyVolumes(){
    if(!A.ctx) return; const t=A.ctx.currentTime;
    musicBus.gain.setTargetAtTime((musicOn()?.85*mVol():0)*duckTo,t,.15);
    sfxBus.gain.setTargetAtTime(sfxOn()?1.0*sVol():0,t,.05);
    ambBus.gain.setTargetAtTime((sfxOn()?.9*sVol():0)*duckTo,t,.3);
  }
  function resume(){ const c=init(); if(c&&c.state==='suspended') c.resume().catch(()=>{}); return c; }

  /* ================= instruments ================= */
  // every instrument: (out, midi, t, dur, vel, send)
  function env(g,t,a,peak,d,sus,rel,end){
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(peak,t+a);
    g.gain.setTargetAtTime(peak*sus,t+a,d); g.gain.setTargetAtTime(0.0001,end,rel);
  }
  function out(dest,send){ const c=A.ctx, g=c.createGain(); g.connect(dest); if(send){ const s=c.createGain(); s.gain.value=send; g.connect(s); s.connect(revIn); } return g; }
  function osc(type,f,t,end,detune){ const o=A.ctx.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); if(detune) o.detune.value=detune; o.start(t); o.stop(end); return o; }
  const INST={
    epiano(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+1.2, g=out(dest,send==null?.25:send);
      const car=osc('sine',f,t,end), mod=osc('sine',f,t,end), mg=c.createGain(); mg.gain.setValueAtTime(f*1.6*v,t); mg.gain.setTargetAtTime(f*.15,t,.25);
      mod.connect(mg); mg.connect(car.frequency); const tine=osc('sine',f*4,t,t+.4), tg=c.createGain(); env(tg,t,.002,.05*v,.06,0,.05,t+.15); tine.connect(tg); tg.connect(g);
      const a=c.createGain(); env(a,t,.004,.22*v,.9,.35,.25,t+d); car.connect(a); a.connect(g); },
    pluck(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+.6, g=out(dest,send==null?.3:send);
      const o=osc('sawtooth',f,t,end,-4), o2=osc('triangle',f*1.002,t,end), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=1.2;
      lp.frequency.setValueAtTime(Math.min(5000,f*6),t); lp.frequency.exponentialRampToValueAtTime(Math.max(180,f*1.2),t+.35);
      const a=c.createGain(); env(a,t,.003,.13*v,.18,.15,.12,t+d); o.connect(lp); o2.connect(lp); lp.connect(a); a.connect(g); },
    oud(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+.5, g=out(dest,send==null?.3:send);
      const o=osc('sawtooth',f*1.03,t,end); o.frequency.exponentialRampToValueAtTime(f,t+.04);
      const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.setValueAtTime(f*3,t); bp.frequency.exponentialRampToValueAtTime(f*1.5,t+.3); bp.Q.value=1.4;
      const a=c.createGain(); env(a,t,.002,.32*v,.22,.05,.1,t+d); o.connect(bp); bp.connect(a); a.connect(g); },
    bell(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+2.5, g=out(dest,send==null?.5:send);
      [[1,.16],[2.76,.05],[5.4,.02]].forEach(([r,amp],i)=>{ const o=osc('sine',f*r,t,end), a=c.createGain(); env(a,t,.002,amp*v,.6/(i+1),.0,.5,t+.02); a.gain.setTargetAtTime(.0001,t+.02,(d+1.2)/(i+1.5)); o.connect(a); a.connect(g); }); },
    pad(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+2.2, g=out(dest,send==null?.6:send);
      const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1100; lp.Q.value=.4;
      [-9,9].forEach(dt=>{ osc('sawtooth',f,t,end,dt).connect(lp); });
      const a=c.createGain(); env(a,t,.9,.045*v,1,1,.7,t+d); lp.connect(a); a.connect(g); },
    strings(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+1.5, g=out(dest,send==null?.55:send);
      const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1700;
      const lfo=osc('sine',5.2,t,end), lg=c.createGain(); lg.gain.value=f*.006; lfo.connect(lg);
      [-7,7].forEach(dt=>{ const o=osc('sawtooth',f,t,end,dt); lg.connect(o.frequency); o.connect(lp); });
      const a=c.createGain(); env(a,t,.25,.05*v,.5,.9,.35,t+d); lp.connect(a); a.connect(g); },
    brass(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+.5, g=out(dest,send==null?.3:send);
      const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=1.2; lp.frequency.setValueAtTime(350,t); lp.frequency.linearRampToValueAtTime(1800*Math.min(1,.5+v*.6),t+.07); lp.frequency.setTargetAtTime(1000,t+.08,.2);
      [-6,6].forEach(dt=>osc('sawtooth',f,t,end,dt).connect(lp));
      const a=c.createGain(); env(a,t,.03,.1*v,.15,.75,.08,t+d); lp.connect(a); a.connect(g); },
    lead(dest,n,t,d,v,send){ const c=A.ctx,f=ntf(n),end=t+d+.4, g=out(dest,send==null?.35:send);
      const o=osc('triangle',f,t,end), o2=osc('sine',f*2,t,end), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2600;
      const lfo=osc('sine',5.5,t,end), lg=c.createGain(); lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*.012,t+Math.min(.4,d)); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
      const m2=c.createGain(); m2.gain.value=.3; o2.connect(m2); m2.connect(lp); o.connect(lp);
      const a=c.createGain(); env(a,t,.01,.07*v,.2,.8,.06,t+d); lp.connect(a); a.connect(g); },
    bass(dest,n,t,d,v){ const c=A.ctx,f=ntf(n),end=t+d+.3, g=out(dest,0);
      const o=osc('triangle',f,t,end), s=osc('sine',f/2,t,end), saw=osc('sawtooth',f,t,end), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(900,t); lp.frequency.setTargetAtTime(380,t,.08);
      const sg=c.createGain(); sg.gain.value=.1; saw.connect(sg); sg.connect(lp); o.connect(lp); s.connect(lp);
      const a=c.createGain(); env(a,t,.006,.32*v,.25,.6,.06,t+d); lp.connect(a); a.connect(g); },
    drone(dest,n,t,d,v){ const c=A.ctx,f=ntf(n),end=t+d+1.5, g=out(dest,.4);
      const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=500;
      [0,7,-5].forEach(dt=>osc('sawtooth',f,t,end,dt).connect(lp));
      const a=c.createGain(); env(a,t,1.2,.05*v,1,1,1,t+d); lp.connect(a); a.connect(g); },
  };
  function noiseSrc(t,end,brown){ const s=A.ctx.createBufferSource(); s.buffer=brown?brownBuf:noiseBuf; s.loop=true; s.start(t,Math.random()*1.5); s.stop(end); return s; }
  const DRUM={
    kick(dest,t,v){ const c=A.ctx,o=osc('sine',150,t,t+.5),a=c.createGain(); o.frequency.exponentialRampToValueAtTime(45,t+.12); env(a,t,.002,.9*v,.12,0,.05,t+.25); o.connect(a); a.connect(out(dest,0));
      const ck=noiseSrc(t,t+.02),hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=3000; const cg=c.createGain(); env(cg,t,.001,.04*v,.008,0,.01,t+.01); ck.connect(hp); hp.connect(cg); cg.connect(out(dest,0)); },
    snare(dest,t,v){ const c=A.ctx,n=noiseSrc(t,t+.3),bp=c.createBiquadFilter(); bp.type='highpass'; bp.frequency.value=1400; const a=c.createGain(); env(a,t,.001,.32*v,.07,0,.04,t+.12); n.connect(bp); bp.connect(a); a.connect(out(dest,.2));
      const o=osc('triangle',190,t,t+.15),og=c.createGain(); o.frequency.exponentialRampToValueAtTime(140,t+.08); env(og,t,.001,.25*v,.05,0,.03,t+.08); o.connect(og); og.connect(out(dest,.1)); },
    rim(dest,t,v){ const c=A.ctx,o=osc('square',820,t,t+.05),bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1700; bp.Q.value=4; const a=c.createGain(); env(a,t,.001,.2*v,.015,0,.01,t+.02); o.connect(bp); bp.connect(a); a.connect(out(dest,.15)); },
    hat(dest,t,v,open){ const c=A.ctx,n=noiseSrc(t,t+.4),hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=7500; const a=c.createGain(); env(a,t,.001,.07*v,open?.12:.025,0,.02,t+(open?.2:.04)); n.connect(hp); hp.connect(a); a.connect(out(dest,.05)); },
    shaker(dest,t,v){ const c=A.ctx,n=noiseSrc(t,t+.15),bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=6000; bp.Q.value=1; const a=c.createGain(); env(a,t,.012,.06*v,.03,0,.02,t+.05); n.connect(bp); bp.connect(a); a.connect(out(dest,.1)); },
    clap(dest,t,v){ const c=A.ctx; [0,.011,.023].forEach(o=>{ const n=noiseSrc(t+o,t+o+.2),bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1500; bp.Q.value=.8; const a=c.createGain(); env(a,t+o,.001,.22*v,.03,0,.03,t+o+.06); n.connect(bp); bp.connect(a); a.connect(out(dest,.3)); }); },
    tom(dest,t,v,f){ const c=A.ctx,o=osc('sine',f||140,t,t+.5),a=c.createGain(); o.frequency.exponentialRampToValueAtTime((f||140)*.55,t+.25); env(a,t,.002,.55*v,.15,0,.06,t+.3); o.connect(a); a.connect(out(dest,.15)); },
    doum(dest,t,v){ const c=A.ctx,o=osc('sine',110,t,t+.6),a=c.createGain(); o.frequency.exponentialRampToValueAtTime(70,t+.3); env(a,t,.002,.7*v,.2,0,.08,t+.35); o.connect(a); a.connect(out(dest,.1)); },
    tek(dest,t,v){ const c=A.ctx,n=noiseSrc(t,t+.08),bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=3200; bp.Q.value=2.5; const a=c.createGain(); env(a,t,.001,.3*v,.02,0,.015,t+.03); n.connect(bp); bp.connect(a); a.connect(out(dest,.15));
      const o=osc('sine',780,t,t+.06),og=c.createGain(); env(og,t,.001,.12*v,.02,0,.01,t+.03); o.connect(og); og.connect(out(dest,.1)); },
    tick(dest,t,v,hi){ const c=A.ctx,o=osc('square',hi?2400:1700,t,t+.03),bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=hi?3000:2000; bp.Q.value=8; const a=c.createGain(); env(a,t,.0005,.18*v,.008,0,.005,t+.01); o.connect(bp); bp.connect(a); a.connect(out(dest,.3)); },
    clank(dest,t,v){ const c=A.ctx; [420,1130,2210].forEach((f,i)=>{ const o=osc('square',f,t,t+.5),bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f; bp.Q.value=12; const a=c.createGain(); env(a,t,.001,.08*v/(i+1),.12,0,.08,t+.2); o.connect(bp); bp.connect(a); a.connect(out(dest,.35)); }); },
    crash(dest,t,v){ const c=A.ctx,n=noiseSrc(t,t+2.2),hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=4500; const a=c.createGain(); env(a,t,.002,.16*v,.7,0,.4,t+1.2); n.connect(hp); hp.connect(a); a.connect(out(dest,.4)); },
    heart(dest,t,v){ DRUM.kick(dest,t,v*.7); DRUM.kick(dest,t+.16,v*.45); },
  };

  /* ================= music themes =================
     A theme is {bpm, steps (per bar), swing, form:[bar specs]}; bar(i, at(step), chord) schedules one bar. */
  const P=(a,s)=>a.map(n=>n+s);
  const TH={};
  // shorthand used inside bars: at(step) -> time; L(steps) -> seconds
  TH.title={bpm:78,steps:16,swing:0,
    chords:[[57,60,64],[53,57,60,64],[48,52,55,59],[55,59,62],[57,60,64],[53,57,60],[50,53,57,60],[52,56,59,62]],
    mel:[[[0,76,6],[6,74,2],[8,72,4],[12,71,4]],[[0,72,8],[8,69,4],[12,72,4]],[[0,74,4],[4,72,4],[8,71,6],[14,67,2]],[[0,71,12],[12,null,4]],
         [[0,76,4],[4,79,4],[8,77,4],[12,76,4]],[[0,74,6],[6,72,2],[8,77,8]],[[0,76,4],[4,74,4],[8,72,4],[12,74,4]],[[0,71,8],[8,68,4],[12,71,4]]],
    bar(i,at,L,ch,o){ const k=i%8;
      ch.forEach(n=>INST.pad(o,n,at(0),L(16),1));
      INST.bass(o,ch[0]-12,at(0),L(6),.8); INST.bass(o,ch[0]-12,at(8),L(6),.6);
      [0,3,6,8,11,14].forEach((s,j)=>INST.epiano(o,ch[j%ch.length]+(j>2?12:0),at(s),L(3),.55+.1*(j%2),.3));
      if(i>=8||k>=4){ (this.mel[k]||[]).forEach(([s,n,l])=>{ if(n) INST.bell(o,n,at(s),L(l),.75); }); }
      if(i>=8){ DRUM.kick(o,at(0),.5); DRUM.rim(o,at(8),.4); [2,6,10,14].forEach(s=>DRUM.shaker(o,at(s),.6)); } } };
  TH.alley={bpm:76,steps:16,swing:.58,
    chords:[[50,53,57,60,64],[43,53,59,64],[48,52,55,59,62],[45,52,55,61]],
    bar(i,at,L,ch,o){
      INST.bass(o,ch[0]-12,at(0),L(5),.85); INST.bass(o,ch[0]-12,at(7),L(2),.55); INST.bass(o,ch[0]-5,at(10),L(4),.6);
      INST.epiano(o,ch[1],at(0),L(7),.5); INST.epiano(o,ch[2],at(0),L(7),.45); INST.epiano(o,ch[3],at(0),L(7),.45);
      INST.epiano(o,ch[2]+12,at(11),L(4),.35); INST.epiano(o,ch[4]||ch[3],at(11),L(4),.3);
      DRUM.kick(o,at(0),.8); DRUM.kick(o,at(7),.45); DRUM.kick(o,at(10),.7); DRUM.snare(o,at(4),.55); DRUM.snare(o,at(12),.6);
      for(let s=0;s<16;s+=2) DRUM.hat(o,at(s),s%4?.35:.55);
      if(i%2===1&&rnd()<.75){ const sc=[74,77,79,81,84,86]; let s=2; while(s<14){ INST.bell(o,pick(sc),at(s),L(2),.5); s+=pick([2,3,4]); } }
      if(i%8===7) DRUM.hat(o,at(14),.5,true); } };
  TH.market={bpm:104,steps:16,swing:0,
    chords:[[50,57,62],[50,57,62],[48,55,60],[50,57,62]],
    scale:[62,63,66,67,69,70,72,74],
    bar(i,at,L,ch,o){
      INST.drone(o,38,at(0),L(16),.8);
      INST.bass(o,38,at(0),L(3),.8); INST.bass(o,38,at(8),L(3),.7); INST.bass(o,ch[0]-12+(i%4===2?-2:0),at(11),L(3),.55);
      DRUM.doum(o,at(0),.9); DRUM.tek(o,at(3),.6); DRUM.tek(o,at(6),.7); DRUM.doum(o,at(8),.8); DRUM.tek(o,at(12),.75); DRUM.tek(o,at(14),.4);
      [2,5,10,13].forEach(s=>DRUM.shaker(o,at(s),.5));
      const sc=this.scale; let pos=Math.floor(rnd()*4)+2; const motif=i%4<2;
      for(let s=0;s<16;s+= (motif?2:pick([1,2,2,3]))){ if(rnd()<.2) continue; pos=Math.max(0,Math.min(sc.length-1,pos+pick([-1,-1,1,1,2,-2,0]))); INST.oud(o,sc[pos]+(i%8>=4?12:0),at(s),L(2),.6+rnd()*.3); } } };
  TH.clock={bpm:96,steps:12,swing:0,
    chords:[[52,55,59],[48,52,55],[45,48,52],[47,51,54]],
    bar(i,at,L,ch,o){
      for(let s=0;s<12;s+=4) DRUM.tick(o,at(s),.55,s===0);
      INST.bass(o,ch[0]-12,at(0),L(10),.6);
      [0,4,8].forEach((s,j)=>INST.bell(o,ch[(j+i)%3]+12,at(s),L(4),.4,.4));
      if(i>=2){ const sc=[64,66,67,69,71,72,74,76]; [2,6,9,10].forEach(s=>{ if(rnd()<.65) INST.bell(o,pick(sc)+12,at(s),L(2),.45,.5); }); }
      if(i%4===0) ch.forEach(n=>INST.strings(o,n,at(0),L(12),.7)); } };
  TH.roof={bpm:68,steps:16,swing:0,
    chords:[[53,57,60,64],[55,59,62,64],[57,60,64,67],[55,59,62,66]],
    bar(i,at,L,ch,o){
      ch.forEach(n=>INST.pad(o,n,at(0),L(16),1));
      INST.bass(o,ch[0]-12,at(0),L(14),.5);
      for(let s=0;s<16;s+=2) INST.bell(o,ch[(s/2)%ch.length]+24,at(s),L(2),.25+(s%4?0:.1),.7);
      if(i%2===1){ [[4,ch[3]+12],[8,ch[2]+12],[12,ch[1]+12]].forEach(([s,n])=>INST.epiano(o,n,at(s),L(4),.4,.5)); } } };
  TH.factory={bpm:114,steps:16,swing:0,
    chords:[[40,47,52],[40,47,52],[43,50,55],[38,45,50]],
    bar(i,at,L,ch,o){
      for(let s=0;s<16;s++) INST.bass(o,ch[0]-(s%4===3?-12:0),at(s),L(.8),s%4===0?.75:.45);
      [0,4,8,12].forEach(s=>DRUM.kick(o,at(s),.65)); [4,12].forEach(s=>DRUM.clap(o,at(s),.5));
      [2,6,10,14].forEach(s=>DRUM.hat(o,at(s),.45,true)); if(i%2) DRUM.clank(o,at(pick([6,10,14])),.8); else DRUM.clank(o,at(3),.6);
      if(i%4===0) ch.forEach(n=>INST.strings(o,n+12,at(0),L(16),.6));
      if(i%4>=2) [[0,64],[3,67],[6,66],[10,64]].forEach(([s,n])=>INST.pluck(o,n+(i%8>=4?2:0),at(s),L(2),.55)); } };
  TH.station={bpm:92,steps:16,swing:.55,
    chords:[[43,50,53,58],[46,50,53,57],[51,55,58,62],[50,54,57,60]],
    bar(i,at,L,ch,o){
      for(let s=0;s<16;s++) DRUM.shaker(o,at(s),s%4===0?.9:s%2?.35:.6);
      DRUM.kick(o,at(0),.6); DRUM.kick(o,at(8),.5); DRUM.rim(o,at(4),.4); DRUM.rim(o,at(12),.45);
      [0,4,8,12].forEach((s,j)=>INST.bass(o,ch[0]-12+[0,7,12,10][j],at(s),L(3.5),.6));
      INST.epiano(o,ch[1],at(2),L(5),.45); INST.epiano(o,ch[2],at(2),L(5),.4); INST.epiano(o,ch[3],at(2),L(5),.4);
      if(i%4===3) [[8,74],[10,72],[12,70],[14,69]].forEach(([s,n])=>INST.lead(o,n,at(s),L(2),.6)); } };
  TH.under={bpm:60,steps:16,swing:0,
    chords:[[38,45,50],[36,43,48],[41,48,53],[37,44,49]],
    bar(i,at,L,ch,o){
      ch.forEach(n=>INST.drone(o,n,at(0),L(16),.8));
      if(rnd()<.7) INST.bell(o,pick([74,77,81,72,84]),at(pick([2,6,10])),L(6),.35,.85);
      if(i%2) DRUM.heart(o,at(0),.25); } };
  TH.calm={bpm:66,steps:16,swing:0,
    chords:[[53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,58]],
    bar(i,at,L,ch,o){ ch.forEach(n=>INST.pad(o,n,at(0),L(16),.8)); INST.bass(o,ch[0]-12,at(0),L(14),.5);
      [0,4,8,12].forEach((s,j)=>INST.epiano(o,ch[(j+1)%ch.length]+12,at(s),L(4),.4,.4));
      if(i%2) [[2,72],[6,74],[10,76],[14,72]].forEach(([s,n])=>INST.bell(o,n+(i%4===3?-3:0),at(s),L(3),.4)); } };
  TH.tension={bpm:100,steps:16,swing:0,
    chords:[[45,52,57],[46,53,58],[45,52,57],[44,51,56]],
    bar(i,at,L,ch,o){ for(let s=0;s<16;s+=2) INST.bass(o,ch[0]-12,at(s),L(1.4),s%8?.45:.7);
      ch.forEach(n=>INST.strings(o,n+12,at(0),L(16),.55)); DRUM.tom(o,at(0),.35,90); if(i%2) DRUM.tom(o,at(12),.3,110);
      [4,12].forEach(s=>DRUM.hat(o,at(s),.3,true)); } };
  TH.battle={bpm:148,steps:16,swing:0,
    chords:[[45,52,57],[45,52,57],[41,48,53],[43,50,55],[45,52,57],[45,52,57],[46,53,58],[44,52,56]],
    mel:[[[0,69,3],[3,72,3],[6,76,2],[8,74,4],[12,72,2],[14,71,2]],[[0,72,6],[6,69,2],[8,64,8]],[[0,65,3],[3,69,3],[6,72,2],[8,77,4],[12,76,4]],[[0,74,6],[6,71,2],[8,67,4],[12,71,4]],
         [[0,81,3],[3,79,3],[6,76,2],[8,79,4],[12,76,2],[14,74,2]],[[0,76,6],[6,72,2],[8,69,8]],[[0,70,3],[3,74,3],[6,77,2],[8,82,6],[14,81,2]],[[0,80,4],[4,76,4],[8,71,4],[12,68,4]]],
    bar(i,at,L,ch,o){ const k=i%8;
      const ost=[0,0,12,0,0,10,0,7]; for(let s=0;s<16;s+=2) INST.bass(o,ch[0]-12+ost[(s/2)%8],at(s),L(1.6),.75);
      [0,8].forEach(s=>DRUM.kick(o,at(s),.85)); DRUM.kick(o,at(10),.6); [4,12].forEach(s=>DRUM.snare(o,at(s),.75));
      for(let s=0;s<16;s++) DRUM.hat(o,at(s),s%2?.25:.45);
      [3,7,11].forEach(s=>ch.forEach(n=>INST.brass(o,n+12,at(s),L(1),.55,.2)));
      if(i>=8||k>=4) (this.mel[k]||[]).forEach(([s,n,l])=>{ INST.lead(o,n,at(s),L(l),.75); INST.brass(o,n-12,at(s),L(l),.4,.25); });
      if(k===7){ DRUM.tom(o,at(12),.6,180); DRUM.tom(o,at(13),.6,150); DRUM.tom(o,at(14),.7,120); DRUM.tom(o,at(15),.7,95); }
      if(k===0) DRUM.crash(o,at(0),.7); } };
  TH.boss={bpm:160,steps:16,swing:0,
    chords:[[38,45,50,53],[39,46,51],[38,45,50,53],[36,43,48,51]],
    bar(i,at,L,ch,o){
      for(let s=0;s<16;s++) INST.bass(o,ch[0]-12+(s%8===6?1:0),at(s),L(.8),s%4===0?.85:.5);
      [0,3,6,8,11,14].forEach(s=>DRUM.kick(o,at(s),.8)); [4,12].forEach(s=>DRUM.snare(o,at(s),.85)); for(let s=0;s<16;s+=2) DRUM.hat(o,at(s),.4);
      ch.forEach(n=>INST.strings(o,n+12,at(0),L(16),.75)); if(i%2===0) ch.slice(0,3).forEach(n=>INST.brass(o,n+12,at(0),L(3),.75,.3));
      if(i%4>=2) [[0,74],[2,75],[4,74],[6,72],[8,69],[12,70]].forEach(([s,n])=>INST.lead(o,n+(i%8>=4?5:0),at(s),L(2),.8));
      if(i%4===3){ [12,13,14,15].forEach((s,j)=>DRUM.tom(o,at(s),.7,170-j*25)); } if(i%4===0) DRUM.crash(o,at(0),.7); } };
  TH.anxiety={bpm:108,steps:16,swing:0,
    chords:[[45,51,58],[46,52,59],[44,50,57],[45,51,56]],
    bar(i,at,L,ch,o){ DRUM.heart(o,at(0),.8); DRUM.heart(o,at(8),.7);
      ch.forEach(n=>INST.strings(o,n+12,at(0),L(16),.6)); for(let s=0;s<16;s+=4) INST.bass(o,ch[0]-12,at(s),L(3),.55);
      if(rnd()<.6) INST.bell(o,pick([81,82,87,88]),at(pick([6,10,14])),L(2),.35,.8); } };
  TH.victory={bpm:112,steps:16,swing:0,
    chords:[[48,52,55,60],[53,57,60,65],[55,59,62,67],[48,52,55,60]],
    bar(i,at,L,ch,o){ ch.forEach(n=>INST.pad(o,n,at(0),L(16),.7)); INST.bass(o,ch[0]-12,at(0),L(6),.6); INST.bass(o,ch[0]-5,at(8),L(6),.5);
      [0,2,4,6,8,10,12,14].forEach((s,j)=>INST.pluck(o,ch[j%ch.length]+12,at(s),L(2),.45));
      DRUM.kick(o,at(0),.5); DRUM.kick(o,at(8),.45); DRUM.rim(o,at(4),.35); DRUM.rim(o,at(12),.35);
      if(i%2) [[0,76],[4,79],[8,77],[12,74]].forEach(([s,n])=>INST.bell(o,n,at(s),L(4),.5)); } };

  /* ================= pre-rendered music =================
     Phones crackled when hundreds of notes were synthesized live next to the 3D renderer.
     Each theme is now rendered once, offline (faster than realtime, off the audio thread's
     deadline), with a real reverb, into one seamless loop; playback is a single looping buffer. */
  const SR=22050, CACHE=new Map(), PENDING={}; let queue=Promise.resolve();
  const SEQ={cur:null,wantName:null};
  function offlineRig(len){
    const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!OC) return null;
    const off=new OC(1,Math.ceil(len*SR),SR);
    const lp=off.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=7000; lp.Q.value=.5; lp.connect(off.destination);
    const input=off.createGain(); input.connect(lp);
    const conv=off.createConvolver(), irl=Math.floor(SR*1.9), ir=off.createBuffer(1,irl,SR), d=ir.getChannelData(0);
    for(let i=0;i<irl;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/irl,3.4)*(i<SR*.01?i/(SR*.01):1);
    conv.buffer=ir; const rin=off.createGain(), hp=off.createBiquadFilter(), rout=off.createGain(); hp.type='highpass'; hp.frequency.value=220; rout.gain.value=.35;
    rin.connect(hp); hp.connect(conv); conv.connect(rout); rout.connect(lp);
    const nl=SR*2, nb=off.createBuffer(1,nl,SR), bb=off.createBuffer(1,nl,SR), nd=nb.getChannelData(0), bd=bb.getChannelData(0); let last=0;
    for(let i=0;i<nl;i++){ nd[i]=Math.random()*2-1; last=(last+.02*(Math.random()*2-1))/1.02; bd[i]=last*3.5; }
    return {off,input,rin,nb,bb};
  }
  function inRig(rig,fn){ const save=[A.ctx,revIn,noiseBuf,brownBuf]; A.ctx=rig.off; revIn=rig.rin; noiseBuf=rig.nb; brownBuf=rig.bb; try{ fn(); } finally { A.ctx=save[0]; revIn=save[1]; noiseBuf=save[2]; brownBuf=save[3]; } }
  function finishRender(rig,cb){ const r=rig.off.startRendering(); if(r&&r.then) r.then(cb,()=>cb(null)); else rig.off.oncomplete=e=>cb(e.renderedBuffer); }
  // render `len` seconds of `compose(o,t0)` (+ tail); loop=true folds the tail onto the start so the loop is seamless
  function render(key,len,tail,loop,compose){
    if(CACHE.has(key)){ const v=CACHE.get(key); CACHE.delete(key); CACHE.set(key,v); return Promise.resolve(v); }
    if(PENDING[key]) return PENDING[key];
    const c=init(); if(!c) return Promise.resolve(null);
    PENDING[key]=queue=queue.then(()=>new Promise(res=>{
      let rig=null; try{ rig=offlineRig(len+tail); }catch(e){ rig=null; }
      if(!rig){ res(null); return; }
      try{ inRig(rig,()=>compose(rig.input,0.02)); }catch(e){ console.warn('[lm38 render]',key,e); }
      finishRender(rig,buf=>{
        let outB=null;
        if(buf){ const src=buf.getChannelData(0), L=loop?Math.round(len*SR):src.length; outB=c.createBuffer(1,L,SR); const d=outB.getChannelData(0); let pk=0;
          for(let i=0;i<L;i++){ let v=src[i]; if(loop&&i+L<src.length) v+=src[i+L]; d[i]=v; const a=v<0?-v:v; if(a>pk) pk=a; }
          const k=pk>0?Math.min(4,.72/pk):1; for(let i=0;i<L;i++) d[i]*=k;
          CACHE.set(key,outB); while(CACHE.size>9){ const old=CACHE.keys().next().value; if(SEQ.cur&&SEQ.cur.name===old) { const v=CACHE.get(old); CACHE.delete(old); CACHE.set(old,v); } else CACHE.delete(old); if(CACHE.size<=9) break; } }
        delete PENDING[key]; setTimeout(()=>res(outB),30);
      });
    }));
    return PENDING[key];
  }
  function renderTheme(name){
    const T=TH[name]; if(!T) return Promise.resolve(null);
    const step=60/T.bpm/(T.steps===12?3:4), barDur=step*T.steps, nb=8, start=T.mel?8:0;
    return render('th:'+name,nb*barDur,2.5,true,(o,base)=>{
      for(let b=0;b<nb;b++){ const bar=start+b, t0=base+b*barDur, sw=T.swing||0;
        const at=s=>{ const whole=Math.floor(s), frac=s-whole; let tt=t0+whole*step; if(sw&&whole%2===1) tt+=step*(sw-.5)*2; return tt+frac*step; };
        const L=x=>x*step, ch=T.chords[bar%T.chords.length];
        seed=(bar*977+name.length*131)>>>0; for(let k=0;k<3;k++) rnd();
        try{ T.bar.call(T,bar,at,L,ch,o); }catch(e){ console.warn('[lm38 bar]',name,e); } }
    });
  }
  let prefetched=false;
  function prefetch(){ if(prefetched) return; prefetched=true;
    setTimeout(()=>{ try{ ['battle',exploreTheme(),'victory','boss','calm'].forEach(n=>renderTheme(n)); Object.keys(JC).forEach(k=>renderJingle(k)); }catch(e){} },2500); }
  function startTheme(name){
    const c=init(); if(!c||!TH[name]) return;
    SEQ.wantName=name; if(SEQ.cur&&SEQ.cur.name===name) return;
    renderTheme(name).then(buf=>{
      if(!buf||SEQ.wantName!==name||(SEQ.cur&&SEQ.cur.name===name)) return;
      stopTheme(1.2,true);
      const t=c.currentTime, src=c.createBufferSource(), g=c.createGain(); src.buffer=buf; src.loop=true;
      g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(1,t+1.2); src.connect(g); g.connect(musicBus); src.start(t+.03);
      SEQ.cur={name,src,g}; prefetch();
    });
  }
  function stopTheme(fade,keepWant){
    if(!keepWant) SEQ.wantName=null;
    const c=A.ctx, cur=SEQ.cur; SEQ.cur=null; if(!c||!cur) return;
    const t=c.currentTime, f=fade||1; cur.g.gain.cancelScheduledValues(t); cur.g.gain.setValueAtTime(Math.max(.0001,cur.g.gain.value),t); cur.g.gain.exponentialRampToValueAtTime(.0001,t+f);
    try{ cur.src.stop(t+f+.05); }catch(e){}
    setTimeout(()=>{ try{ cur.g.disconnect(); }catch(e){} },f*1000+400);
  }

  /* ================= jingles ================= */
  let duckUntil=0;
  function duck(sec){
    const c=A.ctx; if(!c) return; const t=c.currentTime; duckUntil=Math.max(duckUntil,t+sec);
    musicBus.gain.cancelScheduledValues(t); musicBus.gain.setTargetAtTime(musicOn()?.85*mVol()*.3*duckTo:0,t,.05);
    musicBus.gain.setTargetAtTime(musicOn()?.85*mVol()*duckTo:0,duckUntil,.4);
  }
  // jingle scores: compose(o,t) plus length, bus and how long the music ducks
  const JC={
    quest:{len:1.6,bus:'sfx',duck:1.6,f(o,t){ [72,76,79,84].forEach((n,i)=>INST.bell(o,n,t+i*.09,.8,.85)); INST.epiano(o,60,t,1.2,.6); INST.epiano(o,64,t,1.2,.5); INST.epiano(o,67,t,1.2,.5); }},
    levelUp:{len:2.6,bus:'sfx',duck:3,f(o,t){ [[0,67],[.12,72],[.24,76],[.36,79]].forEach(([d,n])=>INST.brass(o,n,t+d,.14,.9)); [72,76,79,84].forEach(n=>INST.brass(o,n,t+.5,1.3,.85)); DRUM.crash(o,t+.5,.5); DRUM.tom(o,t+.36,.6,140);
      for(let k=0;k<8;k++) INST.bell(o,84+[0,4,7,12][k%4],t+.6+k*.06,.4,.5); }},
    achv:{len:2,bus:'sfx',duck:1.8,f(o,t){ [[0,76],[.1,79],[.2,84],[.34,88]].forEach(([d,n])=>INST.bell(o,n,t+d,.9,.8)); INST.pad(o,60,t,1.4,1.4); INST.pad(o,67,t,1.4,1.4); }},
    victory:{len:4.2,bus:'music',duck:3.8,f(o,t){ const q=60/140;
      [[0,67,.5],[.5,72,.5],[1,76,.5],[1.5,79,2],[3.5,77,.5],[4,76,.5],[4.5,74,.5],[5,76,.5],[5.5,72,.5],[6,79,3]].forEach(([b,n,l])=>{ INST.brass(o,n,t+b*q,l*q,.9); INST.lead(o,n+12,t+b*q,l*q,.4); });
      [48,55,60,64].forEach(n=>INST.brass(o,n,t+6*q,3*q,.8)); INST.bass(o,36,t+6*q,3*q,.9);
      [0,1.5,6].forEach(b=>DRUM.crash(o,t+b*q,.45)); [0,.5,1,1.5].forEach(b=>DRUM.snare(o,t+b*q,.45)); DRUM.kick(o,t+6*q,.9); DRUM.tom(o,t+5.5*q,.6,120); }},
    studio:{len:3.2,bus:'sfx',duck:0,f(o,t){ const c=A.ctx;
      INST.pad(o,45,t,3,1.2); INST.pad(o,52,t,3,1.2); INST.bass(o,33,t+.9,2.5,.7);
      [[.15,69],[.45,76],[.75,81]].forEach(([d,n])=>{ INST.bell(o,n,t+d,1.6,.75); INST.epiano(o,n-12,t+d,1.2,.5); });
      const sw=noiseSrc(t,t+1.2), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=2; bp.frequency.setValueAtTime(400,t); bp.frequency.exponentialRampToValueAtTime(5000,t+.9); const g=c.createGain(); env(g,t,.5,.04,.3,0,.15,t+.9); sw.connect(bp); bp.connect(g); g.connect(o);
      [76,81,85,88].forEach((n,i)=>INST.bell(o,n+12,t+1.0+i*.05,1.2,.35)); }},
    item:{len:1,bus:'sfx',duck:0,f(o,t){ INST.pluck(o,79,t,.15,.7); INST.pluck(o,86,t+.08,.3,.7); INST.bell(o,91,t+.12,.5,.4); }},
    drop:{len:1,bus:'sfx',duck:0,f(o,t){ [84,88,91,96].forEach((n,i)=>INST.bell(o,n,t+i*.05,.4,.55)); }},
    magic:{len:1.8,bus:'sfx',duck:1.2,f(o,t){ for(let k=0;k<6;k++) INST.bell(o,[79,83,86,88,91,95][k],t+k*.07,.6,.5); INST.pad(o,67,t,1.2,1.2); INST.pad(o,74,t,1.2,1.2); }},
    fail:{len:1.2,bus:'sfx',duck:0,f(o,t){ [[0,64],[.15,61],[.3,57]].forEach(([d,n])=>INST.epiano(o,n,t+d,.4,.6)); }},
    busk:{len:60/96*4*4,bus:'amb',loop:true,f(o,t){ const step=60/96/4;
      for(let bar=0;bar<4;bar++){ const ch=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]][bar], t0=t+bar*step*16;
        [0,3,6,8,10,13].forEach((s,j)=>INST.pluck(o,ch[[0,2,1,3,2,1][j]]+(j===3?12:0),t0+s*step,step*3,.6+(s===0?.3:0),.2));
        if(bar%2) [[4,74],[8,72],[12,69]].forEach(([s,n])=>INST.epiano(o,n,t0+s*step,step*4,.35,.3)); } }},
  };
  function renderJingle(k){ const J0=JC[k]; return J0?render('j:'+k,J0.len,J0.loop?2:1.5,!!J0.loop,(o,t)=>J0.f(o,t)):Promise.resolve(null); }
  function playJingle(k){
    const J0=JC[k], c=init(); if(!J0||!c) return;
    if(J0.bus==='sfx'&&!sfxOn()) return; if(J0.bus==='music'&&!musicOn()) return;
    renderJingle(k).then(buf=>{ if(!buf) return; const t=c.currentTime; if(J0.duck) duck(J0.duck);
      const src=c.createBufferSource(); src.buffer=buf; src.connect(J0.bus==='music'?musicBus:sfxBus); src.start(t+.01); });
  }
  const J={}; Object.keys(JC).forEach(k=>{ if(k!=='busk') J[k]=()=>playJingle(k); }); J.opening=()=>playJingle('magic');

  /* ================= world ambience ================= */
  const AMB={id:null,nodes:[],timer:null,lastStep:0,prev:null};
  const AMB_CFG={
    alley:{bed:[['brown',260,.05],['wind',600,.012]],ev:['car','dog','crickets','bird','tv'],rate:4},
    market:{bed:[['brown',400,.05],['crowd',900,.03]],ev:['crowd','vendor','bird','car','pigeon'],rate:2.5},
    clock:{bed:[['brown',300,.04]],ev:['tick','bell','bird','car'],rate:3,tick:true},
    roof:{bed:[['wind',500,.04],['wind',1400,.015]],ev:['bird','flag','pigeon','car'],rate:3.5},
    factory:{bed:[['hum',55,.04],['brown',200,.06]],ev:['clank','steam','clank'],rate:2.6},
    station:{bed:[['brown',220,.06]],ev:['train','announce','clank','pigeon'],rate:4},
    under:{bed:[['brown',140,.06],['hum',41,.03]],ev:['drip','drip','echo'],rate:1.6},
    reservoir:{bed:[['brown',120,.06]],ev:['drip','drip','echo'],rate:1.8},
  };
  const AMB_MAP={trash_archive:'factory',cityhall_low:'clock',baryohai:'clock',printshop:'factory',fredroom:'under',notmydept:'clock',bridge:'roof'};
  function ambCfg(id){ return AMB_CFG[id]||AMB_CFG[AMB_MAP[id]]||AMB_CFG.alley; }
  function stopAmb(){ const c=A.ctx; AMB.nodes.forEach(n=>{ try{ n.g.gain.setTargetAtTime(.0001,c.currentTime,.4); setTimeout(()=>{ try{ n.s.stop(); }catch(e){} },2000); }catch(e){} }); AMB.nodes=[]; clearInterval(AMB.timer); AMB.timer=null; }
  function startAmb(id){
    const c=init(); if(!c) return; if(AMB.id===id&&AMB.nodes.length) return; stopAmb(); AMB.id=id; const cfg=ambCfg(id), t=c.currentTime;
    cfg.bed.slice(0,1).forEach(([kind,f,v])=>{
      let s,node;
      if(kind==='hum'){ s=osc('sawtooth',f,t,t+3600); const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=f*3; s.connect(lp); node=lp; }
      else { s=noiseSrc(t,t+3600,kind==='brown'); const f1=c.createBiquadFilter(); f1.type=kind==='wind'?'bandpass':'lowpass'; f1.frequency.value=f; f1.Q.value=kind==='wind'?.7:.5; s.connect(f1); node=f1;
      }
      const g=c.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+2.5); node.connect(g); g.connect(ambBus); AMB.nodes.push({s,g});
    });
    AMB.timer=setInterval(()=>{ try{ if(document.hidden||!A.ctx||A.ctx.state!=='running') return; if(Math.random()<.5/cfg.rate*1.5) ambEvent(pick(cfg.ev)); }catch(e){} },1000);
  }
  function pan(p){ const c=A.ctx; if(!c.createStereoPanner) return null; const s=c.createStereoPanner(); s.pan.value=p; return s; }
  function evOut(v,p,send){ const c=A.ctx,g=c.createGain(); g.gain.value=v; const pn=pan(p==null?(Math.random()*1.6-.8):p); if(pn){ g.connect(pn); pn.connect(ambBus); if(send){ const s=c.createGain(); s.gain.value=send; pn.connect(s); s.connect(revIn);} } else g.connect(ambBus); return g; }
  function ambEvent(kind){
    const c=A.ctx, t=c.currentTime+.02, night=true;
    if(kind==='car'){ const o=evOut(1,null,.2), s=noiseSrc(t,t+4,true), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(200,t); lp.frequency.linearRampToValueAtTime(900,t+1.6); lp.frequency.linearRampToValueAtTime(250,t+3.6);
      const g=c.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.12,t+1.6); g.gain.linearRampToValueAtTime(.0001,t+3.8); s.connect(lp); lp.connect(g); g.connect(o);
      const pn=o; return; }
    if(kind==='bird'){ const o=evOut(.5,null,.4); const n=2+Math.floor(Math.random()*4), base=2400+Math.random()*1800; for(let k=0;k<n;k++){ const tt=t+k*.13, s=osc('sine',base,tt,tt+.12), g=c.createGain(); s.frequency.setValueAtTime(base,tt); s.frequency.exponentialRampToValueAtTime(base*(1.3+Math.random()*.4),tt+.05); s.frequency.exponentialRampToValueAtTime(base*.9,tt+.1); env(g,tt,.005,.05,.03,0,.02,tt+.08); s.connect(g); g.connect(o); } return; }
    if(kind==='crickets'){ const o=evOut(.4,null,.3), f=4200+Math.random()*600; for(let k=0;k<10;k++){ const tt=t+k*.09, s=osc('sine',f,tt,tt+.05), g=c.createGain(); env(g,tt,.003,.02,.01,0,.01,tt+.03); s.connect(g); g.connect(o); } return; }
    if(kind==='dog'){ const o=evOut(.5,null,.5); [0,.3].forEach(d=>{ const tt=t+d, s=osc('sawtooth',380,tt,tt+.2), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=900; bp.Q.value=3; s.frequency.exponentialRampToValueAtTime(260,tt+.15); const g=c.createGain(); env(g,tt,.01,.09,.05,0,.04,tt+.12); s.connect(bp); bp.connect(g); g.connect(o); }); return; }
    if(kind==='tv'){ const o=evOut(.3,null,.3), s=noiseSrc(t,t+2.5), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1200; bp.Q.value=4; const g=c.createGain(); g.gain.setValueAtTime(.0001,t); for(let k=0;k<12;k++) g.gain.setValueAtTime(Math.random()<.6?.04:.005,t+k*.18); g.gain.setTargetAtTime(.0001,t+2.2,.1); s.connect(bp); bp.connect(g); g.connect(o); return; }
    if(kind==='crowd'||kind==='vendor'||kind==='announce'){ const o=evOut(.6,null,.35); const n=kind==='crowd'?4:6, base=kind==='announce'?220:kind==='vendor'?260:180+Math.random()*120;
      for(let k=0;k<n;k++){ const tt=t+k*.16+Math.random()*.05, s=osc('sawtooth',base*(1+Math.random()*.3),tt,tt+.2), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=600+Math.random()*900; bp.Q.value=5; const g=c.createGain(); env(g,tt,.02,kind==='crowd'?.02:.035,.06,0,.04,tt+.13); s.connect(bp); bp.connect(g); g.connect(o); }
      if(kind==='announce'){ [0,.3].forEach((d,i)=>{ const s=osc('sine',[659,523][i],t-.6+d+.6,t+d+.9), g=c.createGain(); env(g,t+d,.01,.05,.3,0,.2,t+d+.3); s.connect(g); g.connect(o); }); } return; }
    if(kind==='pigeon'){ const o=evOut(.6,null,.3); for(let k=0;k<3;k++){ const tt=t+k*.32, s=osc('sine',520,tt,tt+.3), g=c.createGain(); s.frequency.setValueAtTime(480,tt); s.frequency.linearRampToValueAtTime(600,tt+.08); s.frequency.linearRampToValueAtTime(430,tt+.25); env(g,tt,.04,.035,.1,0,.06,tt+.2); s.connect(g); g.connect(o); } return; }
    if(kind==='tick'||kind==='bell'){ const o=evOut(.7,null,.6); if(kind==='tick') for(let k=0;k<6;k++) DRUM.tick(o,t+k*.5,.5,k%2===0); else INST.bell(o,pick([60,64,67]),t,2.5,.6,0); return; }
    if(kind==='flag'){ const o=evOut(.5,null,.1), s=noiseSrc(t,t+1.5), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=900; const g=c.createGain(); g.gain.setValueAtTime(.0001,t); for(let k=0;k<10;k++) g.gain.setValueAtTime(.02+Math.random()*.04,t+k*.12); g.gain.setTargetAtTime(.0001,t+1.3,.1); s.connect(bp); bp.connect(g); g.connect(o); return; }
    if(kind==='clank'){ const o=evOut(.7,null,.6); DRUM.clank(o,t,.6+Math.random()*.4); return; }
    if(kind==='steam'){ const o=evOut(.6,null,.2), s=noiseSrc(t,t+2), hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=2500; const g=c.createGain(); env(g,t,.08,.06,.6,0,.3,t+1.3); s.connect(hp); hp.connect(g); g.connect(o); return; }
    if(kind==='train'){ const o=evOut(.8,null,.25), s=noiseSrc(t,t+7,true), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=400; const g=c.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.18,t+2.5); g.gain.linearRampToValueAtTime(.0001,t+6.5); s.connect(lp); lp.connect(g); g.connect(o);
      for(let k=0;k<14;k++) DRUM.tick(o,t+1+k*.36+(k%2)*.09,.25,false); return; }
    if(kind==='drip'){ const o=evOut(.6,null,.7), f=1200+Math.random()*1400, s=osc('sine',f,t,t+.2), g=c.createGain(); s.frequency.exponentialRampToValueAtTime(f*1.8,t+.05); env(g,t,.002,.08,.04,0,.03,t+.06); s.connect(g); g.connect(o); return; }
    if(kind==='echo'){ const o=evOut(.5,null,.9); INST.bell(o,pick([45,48,50]),t,3,.4,0); return; }
  }
  // footsteps while the hero walks
  function footsteps(){
    const c=A.ctx; if(!c||c.state!=='running'||!sfxOn()||typeof W3==='undefined'||W3.mode!=='explore'||!W3.player) return;
    const p=W3.player.position, pr=AMB.prev; AMB.prev={x:p.x,z:p.z,t:c.currentTime};
    if(!pr) return; const sp=Math.hypot(p.x-pr.x,p.z-pr.z)/Math.max(.016,c.currentTime-pr.t);
    if(sp<.8||sp>40) return;
    const interval=Math.max(.26,.62-sp*.03);
    if(c.currentTime-AMB.lastStep<interval) return; AMB.lastStep=c.currentTime;
    const t=c.currentTime+.01, s=noiseSrc(t,t+.1), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=AMB.id==='roof'?1800:900+Math.random()*300; bp.Q.value=1.2;
    const g=c.createGain(); env(g,t,.003,.05,.025,0,.02,t+.05); s.connect(bp); bp.connect(g); g.connect(sfxBus);
  }

  /* ================= busker (spatial loop used by the world block) ================= */
  const BUSK={g:null,src:null,loading:false};
  function busker(level){
    const c=A.ctx; if(!c||c.state!=='running') return;
    if(!BUSK.g){ BUSK.g=c.createGain(); BUSK.g.gain.value=0; BUSK.g.connect(ambBus); }
    BUSK.g.gain.setTargetAtTime(Math.max(0,Math.min(1,level))*1.1,c.currentTime,.25);
    if(level<=.01||BUSK.src||BUSK.loading) return;
    BUSK.loading=true; renderJingle('busk').then(buf=>{ BUSK.loading=false; if(!buf||BUSK.src) return; const s=c.createBufferSource(); s.buffer=buf; s.loop=true; s.connect(BUSK.g); s.start(); BUSK.src=s; });
  }

  /* ================= theme selection ================= */
  const SCENE_THEME={alley:'alley',market:'market',clock:'clock',roof:'roof',factory:'factory',station:'station',under:'under',reservoir:'under',
    cityhall_low:'tension',trash_archive:'factory',baryohai:'clock',printshop:'station',fredroom:'calm',notmydept:'clock',bridge:'roof'};
  function exploreTheme(){ try{ return SCENE_THEME[G.scene]||'alley'; }catch(e){ return 'alley'; } }
  let want=null;
  function play(name){
    if(name==='town'||name==='explore'||name==='exploration') name=exploreTheme();
    want=name;
    if(!musicOn()){ return; }
    const c=resume(); if(!c) return;
    if(name==='victory'){ J.victory(); stopTheme(.6); renderTheme('victory'); setTimeout(()=>{ if(want==='victory') startTheme('victory'); },3800); return; }
    startTheme(name);
  }

  /* ================= wire into the game ================= */
  function install(){
    if(window.__LM36A__) return; window.__LM36A__=true;
    // replace the old engine behind the same API
    if(typeof MUSIC!=='undefined'){
      const map={title:'title',exploration:'town',town:'town',explore:'town',calm:'calm',tension:'tension',cityHall:'boss',boss:'boss',battle:'battle',anxiety:'anxiety',innerBoss:'anxiety',danTheme:'calm',andyTheme:'calm',victory:'victory',levelUp:'victory',eyePlaced:'town',mirrorPlaced:'town'};
      MUSIC.play=function(th){ play(th); };
      MUSIC.stop=function(){ want=null; stopTheme(.8); };
      MUSIC.mood=function(m){ play(map[m]||m); };
      MUSIC.setEnabled=function(on){ applyVolumes(); if(!on) stopTheme(.5); else if(want){ const w=want; want=null; play(w); } };
      MUSIC.resume=function(){ resume(); };
    }
    if(typeof SFX!=='undefined'){
      const oldAchv=SFX.achv;
      SFX.achv=function(){ if(init()) J.achv(); else if(oldAchv) oldAchv(); };
      SFX.disco=function(){ J.magic(); };
      SFX.emo=function(){ const c=init(); if(!c||!sfxOn()) return; const t=c.currentTime+.02,o=out(sfxBus,.4); [67,71,74].forEach((n,i)=>INST.bell(o,n,t+i*.08,.6,.5)); };
      SFX.heal=function(){ const c=init(); if(!c||!sfxOn()) return; const t=c.currentTime+.02,o=out(sfxBus,.5); [72,76,79,84].forEach((n,i)=>INST.bell(o,n,t+i*.05,.5,.45)); INST.pad(o,72,t,.8,1); };
      SFX.click=function(){ const c=init(); if(!c||!sfxOn()) return; const t=c.currentTime+.005,o=out(sfxBus,0); const s=osc('sine',1320,t,t+.06),g=c.createGain(); s.frequency.exponentialRampToValueAtTime(880,t+.04); env(g,t,.001,.06,.015,0,.01,t+.03); s.connect(g); g.connect(o); };
    }
    // settings changes (volume sliders / switches)
    setInterval(()=>{ try{ if(!A.ctx) return; if(Date.now()<0) return; applyVolumes(); }catch(e){} },1200);
    // the old title loop from the boot patch is replaced by the title theme
    if(typeof window.stopTitleMusic==='function') try{ window.stopTitleMusic(); }catch(e){}
    const onTitle=()=>{ const t=document.getElementById('title-screen'); return t&&!t.classList.contains('hidden')&&getComputedStyle(t).display!=='none'; };
    ['pointerdown','keydown','touchstart'].forEach(ev=>window.addEventListener(ev,()=>{ const c=resume(); if(c&&onTitle()&&!document.getElementById('lm36-mea')) play('title'); },{passive:true}));
    // scene changes: music + ambience
    if(typeof window.enterScene==='function'){
      const raw=window.enterScene;
      window.enterScene=function(id){ const r=raw.apply(this,arguments); try{ startAmb(id||G.scene); if(want&&['alley','market','clock','roof','factory','station','under','tension','calm'].includes(want)&&typeof W3!=='undefined'&&W3.mode==='explore') play('town'); }catch(e){} return r; };
    }
    // success moments
    if(typeof window.showLevelUp==='function'){ const raw=window.showLevelUp; window.showLevelUp=function(){ try{ J.levelUp(); }catch(e){} return raw.apply(this,arguments); }; }
    if(typeof window.updateObjective==='function'){
      const raw=window.updateObjective; let last=null;
      window.updateObjective=function(){ const r=raw.apply(this,arguments); try{ const k=G._objective&&G._objective.text; if(last!==null&&k&&k!==last&&!document.body.classList.contains('in-combat')) setTimeout(J.quest,350); last=k||last; }catch(e){} return r; };
    }
    if(typeof window.crystals==='function'){ const raw=window.crystals; window.crystals=function(n){ const r=raw.apply(this,arguments); try{ if(n>0) J.item(); }catch(e){} return r; }; }
    // world loop: footsteps, ambience follow the current scene
    setInterval(()=>{ try{
      if(!A.ctx) return; footsteps();
      if(typeof W3!=='undefined'&&W3.mode==='explore'&&G&&G.scene&&AMB.id!==G.scene) startAmb(G.scene);
      if(typeof W3!=='undefined'&&W3.mode==='explore'&&SEQ.cur&&['alley','market','clock','roof','factory','station','under'].includes(SEQ.cur.name)&&SEQ.cur.name===want&&exploreTheme()!==SEQ.cur.name&&!document.body.classList.contains('lm35-op')) play('town');
      if(typeof W3!=='undefined'&&W3.mode==='combat'&&AMB.nodes.length){ stopAmb(); AMB.id=null; }
    }catch(e){} },60);
    window.LMAUDIO={play,stop:()=>stopTheme(1),jingle:k=>{ try{ J[k]&&J[k](); }catch(e){} },amb:startAmb,busker,resume,ctx:()=>A.ctx,tap:node=>{ if(init()) comp.connect(node); },
      // somebody is telling the story: it goes straight to the loudspeaker, and the music steps back while it lasts
      voice:node=>{ if(init()) node.connect(comp); },duck:(k,sec)=>{ if(!A.ctx) return; const t=A.ctx.currentTime; duckTo=k; [musicBus,ambBus].forEach((b,i)=>{ b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime((i?(sfxOn()?.9*sVol():0):(musicOn()?.85*mVol():0))*k,t,(sec||.6)/3); }); },sfx:node=>{ if(init()) node.connect(sfxBus); },prep:n=>renderTheme(n),themes:Object.keys(TH),state:()=>({theme:SEQ.cur&&SEQ.cur.name,amb:AMB.id,want})};
  }
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
