
(function(){
  const VERSION='0.17.0';
  const LABEL='גרסה 0.38 — סאונד חלק ופתיחה כסרט';
  const NAME_MAP={
    'אורי':'אילן','רון':'דור','פיץ':'פאקו','ניקס':'לוטי','תמר':'נובה','מיקה':'מיקי','אבנר':'יחיעם','אסף':'אדי',
    'פיץ':'פאקו','Latifa':'לוטי','אסף':'אדי','הצל של אורי':'אילן הלא צבוע'
  };
  function escReg(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
  const re=new RegExp(Object.keys(NAME_MAP).map(escReg).join('|'),'g');
  function mapText(s){return String(s||'').replace(re,m=>NAME_MAP[m]||m);}
  function setVersion(){
    LM_SET_TITLE();
    const vb=document.getElementById('version-badge'); if(vb) vb.textContent='לא מאושר · '+LABEL;
    const pill=document.getElementById('lm-version-pill'); if(pill) pill.innerHTML='<span>🎮</span><b>לא מאושר</b><span>'+LABEL+'</span>';
  }
  function patchNamesData(){
    /* v0.12.7: מנגנון החלפת השמות נוטרל — השמות המקוריים (אורי, רון, פיץ...) נשארים */
  }
  function patchVisibleText(root){
    /* v0.12.7: נוטרל — אין החלפת שמות בטקסט המוצג */
  }

  // מוזיקת פתיחה ללא כפתור: הדפדפן לא מאפשר סאונד לפני אינטראקציה, לכן היא מתחילה בלחיצה/מקש הראשון במסך.
  let audioCtx=null, musicStarted=false, musicTimer=null, gain=null;
  const phrase=[261.63,329.63,392.00,493.88,440.00,392.00,329.63,293.66,261.63];
  function activeTitle(){ const t=document.getElementById('title-screen'); return t && !t.classList.contains('hidden'); }
  function note(msg){
    let n=document.getElementById('lm-title-music-note');
    if(!n){ n=document.createElement('div'); n.id='lm-title-music-note'; document.body.appendChild(n); }
    n.textContent=msg; n.classList.add('show'); clearTimeout(n._t); n._t=setTimeout(()=>n.classList.remove('show'),2200);
  }
  function playTone(freq,start,dur,type,vol){
    const o=audioCtx.createOscillator(); const g=audioCtx.createGain(); const f=audioCtx.createBiquadFilter();
    o.type=type||'triangle'; o.frequency.setValueAtTime(freq,start);
    f.type='lowpass'; f.frequency.setValueAtTime(1150,start);
    g.gain.setValueAtTime(0.0001,start);
    g.gain.exponentialRampToValueAtTime(vol||0.08,start+0.04);
    g.gain.exponentialRampToValueAtTime(0.0001,start+dur);
    o.connect(f); f.connect(g); g.connect(gain);
    o.start(start); o.stop(start+dur+0.03);
  }
  function scheduleLoop(){
    if(!musicStarted || !audioCtx) return;
    // עצור מיד אם מסך הפתיחה כבר לא פעיל (נכנסנו למשחק)
    if(!activeTitle()){ stopTitleMusic(); return; }
    const now=audioCtx.currentTime+0.05;
    phrase.forEach((fr,i)=>playTone(fr,now+i*0.42,0.36,i%3===0?'sine':'triangle',0.055));
    [130.81,196.00,164.81,146.83].forEach((fr,i)=>playTone(fr,now+i*0.84,0.76,'sine',0.025));
    musicTimer=setTimeout(scheduleLoop,phrase.length*420);
  }
  function startTitleMusic(){
    return; // title music is played by the audio engine (lm-36-audio-js)
    if(musicStarted || !activeTitle()) return;
    try{
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==='suspended') audioCtx.resume();
      gain=audioCtx.createGain(); gain.gain.value=0.72; gain.connect(audioCtx.destination);
      musicStarted=true; scheduleLoop(); // Successful playback needs no popup.
    }catch(e){ console.warn('[v123 title music]',e); note('הדפדפן חסם סאונד — לחץ שוב במסך'); }
  }
  function stopTitleMusic(){
    musicStarted=false; if(musicTimer) clearTimeout(musicTimer); musicTimer=null;
    try{ if(gain) gain.disconnect(); }catch(e){} gain=null;
  }
  function bindMusic(){
    ['pointerdown','click','keydown','touchstart'].forEach(ev=>{
      window.addEventListener(ev,function(){ if(activeTitle()) startTitleMusic(); },{passive:true,capture:false});
    });
    ['btn-new','btn-continue'].forEach(id=>{
      const b=document.getElementById(id); if(b) b.addEventListener('click',()=>setTimeout(stopTitleMusic,700),{passive:true});
    });
  }

  function bindSafety(){
    // לא חוסם כפתורים — רק מוודא שמסך הפתיחה נשאר לחיץ.
    const t=document.getElementById('title-screen');
    if(t){ t.style.pointerEvents='auto'; }
    ['btn-new','btn-continue','btn-settings','btn-credits'].forEach(id=>{
      const b=document.getElementById(id); if(b){ b.style.pointerEvents='auto'; }
    });
  }
  function ready(){
    setVersion(); patchNamesData(); bindMusic(); bindSafety(); patchVisibleText(document.body);
    setTimeout(()=>{setVersion(); bindSafety(); patchVisibleText(document.body);},300);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();
