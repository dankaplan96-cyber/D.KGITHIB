
/* ════════════════════════════════════════════════════════════
   פתיחה קולנועית קצרה — no spoilers, לפני הדיאלוג הראשון
   ════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if(window.__LM_CINEMATIC_OPENING_V1__) return;
  window.__LM_CINEMATIC_OPENING_V1__ = true;

  function qs(id){ return document.getElementById(id); }
  function escTxt(v){
    return String(v==null?'':v)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function removeExisting(){ const old=qs('lm-cinematic-opening'); if(old) old.remove(); }

  const beats = [
    {
      speaker:'ירושלים, לילה',
      title:'העיר עוד לא מסתכלת',
      text:'הרחוב כמעט ריק. פחים עומדים בשורה, ארונות חשמל מזמזמים בשקט, והקירות נראים כאילו מישהו ביקש מהם לא למשוך תשומת לב.'
    },
    {
      speaker:'אורי',
      title:'שכבה ראשונה',
      text:'אורי עומד מול קיר אפור עם מדבקה אחת בכיס ומברשת ביד. לא יצירת מופת. לא הצהרה גדולה. רק סימן קטן שאומר: הייתי כאן.'
    },
    {
      speaker:'רון',
      title:'לא צריך אישור',
      text:'רון נשען בצד עם חיוך עייף. “זה כנראה לא מאושר,” הוא אומר, “אבל מצד שני — גם העיר הזאת לא בדיוק מאושרת בעצמה.”'
    },
    {
      speaker:'פיץ וניקס',
      title:'הצוות הרשמי',
      text:'פיץ מפיל משהו שלא היה צריך ליפול. ניקס מסתכלת על כולם כאילו היא כבר קראה את הסוף, אבל לא מתכוונת לעשות ספוילרים.'
    },
    {
      speaker:'הקו הראשון',
      title:'העיר נפתחת',
      text:'הקו הראשון יוצא קצת עקום. השני כבר פחות. ואז, לרגע קצר, הקיר האפור מחזיר מבט. מכאן מתחיל הסיפור.'
    }
  ];

  function buildOverlay(){
    removeExisting();
    const root=document.createElement('div');
    root.id='lm-cinematic-opening';
    root.setAttribute('role','dialog');
    root.setAttribute('aria-modal','true');
    root.setAttribute('aria-label','פתיחה קולנועית');
    root.innerHTML = `
      <div class="lm-cin-wrap">
        <div class="lm-cin-top">
          <div class="lm-cin-kicker">🎬 פתיחה קצרה · בלי ספוילרים</div>
          <button type="button" class="lm-cin-skip" id="lm-cin-skip">דלג</button>
        </div>
        <div class="lm-cin-main">
          <div class="lm-cin-art" aria-hidden="true">
            <div class="lm-cin-moon"></div>
            <div class="lm-cin-wall"><div class="lm-cin-eye"></div></div>
            <div class="lm-cin-character">🎨</div>
            <div class="lm-cin-dan">🧥</div>
            <div class="lm-cin-cat1">🐈‍⬛</div>
            <div class="lm-cin-cat2">🐈</div>
          </div>
          <div class="lm-cin-copy">
            <h2 class="lm-cin-title" id="lm-cin-title"></h2>
            <div class="lm-cin-text">
              <span class="lm-cin-speaker" id="lm-cin-speaker"></span>
              <div id="lm-cin-text"></div>
            </div>
            <button type="button" class="lm-cin-advance" id="lm-cin-next">המשך ←</button>
          </div>
        </div>
        <div class="lm-cin-bottom">
          <div class="lm-cin-dots" id="lm-cin-dots"></div>
          <div class="lm-cin-hint">אפשר ללחוץ על המסך או על Enter כדי להתקדם</div>
        </div>
      </div>`;
    document.body.appendChild(root);
    return root;
  }

  function playCinematicOpening(done){
    const root=buildOverlay();
    let i=0;
    let finished=false;
    const title=qs('lm-cin-title'), speaker=qs('lm-cin-speaker'), text=qs('lm-cin-text'), dots=qs('lm-cin-dots'), next=qs('lm-cin-next'), skip=qs('lm-cin-skip');
    function finish(){
      if(finished) return;
      finished=true;
      document.body.classList.remove('lm-cinematic-active');
      document.removeEventListener('keydown', onKey, true);
      root.classList.remove('on');
      setTimeout(()=>{ try{ root.remove(); }catch(e){}; if(typeof done==='function') done(); }, 120);
    }
    function render(){
      const b=beats[i] || beats[beats.length-1];
      root.dataset.beat=String(i);
      title.textContent=b.title;
      speaker.textContent=b.speaker;
      text.textContent=b.text;
      dots.innerHTML=beats.map((_,idx)=>`<span class="lm-cin-dot${idx===i?' on':''}"></span>`).join('');
      next.textContent = (i===beats.length-1) ? 'להתחיל את הסיפור ←' : 'המשך ←';
    }
    function advance(){
      if(i<beats.length-1){ i++; render(); }
      else finish();
    }
    function onKey(ev){
      if(!root.classList.contains('on')) return;
      if(ev.key==='Enter' || ev.key===' ' || ev.key==='ArrowLeft'){
        ev.preventDefault(); advance();
      } else if(ev.key==='Escape'){
        ev.preventDefault(); finish();
      }
    }
    next.addEventListener('click', advance);
    skip.addEventListener('click', finish);
    root.addEventListener('click', (ev)=>{
      // Text/background taps advance; interactive controls own their click.
      const target=ev.target&&ev.target.nodeType===1?ev.target:ev.target&&ev.target.parentElement;
      if(!target||finished)return;
      if(target.closest('button')||target.closest('a,input,select,textarea,[role="button"],[contenteditable]:not([contenteditable="false"])'))return;
      advance();
    });
    document.addEventListener('keydown', onKey, true);
    document.body.classList.add('lm-cinematic-active');
    root.classList.add('on');
    render();
    setTimeout(()=>{ try{ next.focus(); }catch(e){} },50);
  }

  window.playCinematicOpening = playCinematicOpening;

  // החלפת הפרולוג הקודם: עכשיו יש פתיחה קולנועית קצרה, ורק אחריה הדיאלוג הראשון.
  const previousPrologue = (typeof window.playPrologue === 'function') ? window.playPrologue : null;
  window.playPrologue = function(){
    try{ if(window.G) G.prologueSeen = true; }catch(e){}
    playCinematicOpening(function(){
      if(typeof window.dlg === 'function') window.dlg('d_opening');
      else if(previousPrologue) previousPrologue();
    });
  };

})();
