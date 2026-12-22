
/* גרסה 0.12.8 — לוח אבחון זירה. מציג מצב אמיתי של הרינדור על המכשיר של המשתמש.
   מופעל אוטומטית כשנכנסים לקרב, נעלם אחרי 12 שניות או בלחיצה. */
(function(){
  if(!new URLSearchParams(location.search).has("debug"))return;
  function makePanel(){
    let p=document.getElementById('lm-diag'); if(p) return p;
    p=document.createElement('div'); p.id='lm-diag';
    p.style.cssText='position:fixed;top:60px;inset-inline-start:8px;z-index:9999;max-width:340px;'
      +'background:rgba(8,6,10,.94);border:2px solid #ffd166;border-radius:14px;padding:12px 14px;'
      +'font:600 12px/1.5 system-ui;color:#ffe8c0;direction:rtl;box-shadow:0 8px 30px rgba(0,0,0,.6);'
      +'white-space:pre-wrap;cursor:pointer;';
    p.onclick=()=>p.remove();
    document.body.appendChild(p);
    return p;
  }
  function diag(){
    try{
      if(typeof W3==='undefined'||!W3.renderer){ return 'W3/renderer לא קיים'; }
      const gl=W3.renderer.getContext();
      const lost=gl.isContextLost();
      const dbg=gl.getExtension('WEBGL_debug_renderer_info');
      const gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'לא ידוע';
      const canvas=W3.renderer.domElement;
      const cr=canvas.getBoundingClientRect();
      const cs=getComputedStyle(canvas);
      // דגימת פיקסל מרכזי מהקנבס
      let pixSample='?';
      try{
        const rt=W3.renderer.getRenderTarget();
        const buf=new Uint8Array(4);
        gl.readPixels(Math.floor(gl.drawingBufferWidth/2), Math.floor(gl.drawingBufferHeight/2), 1,1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        pixSample=buf[0]+','+buf[1]+','+buf[2];
      }catch(e){ pixSample='קריאה נכשלה'; }
      const foes=(typeof CB3!=='undefined')?CB3.foeMeshes.length:'?';
      const allies=(typeof CB3!=='undefined')?Object.keys(CB3.allyMeshes||{}).length:'?';
      return [
        'v0.12.8 — אבחון זירה',
        'מנוע: '+String(gpu).slice(0,42),
        'הקשר אבוד: '+(lost?'כן ❌':'לא ✓'),
        'מצב W3: '+W3.mode,
        'ילדי סצנה: '+W3.scene.children.length,
        'אויבים/דמויות: '+foes+' / '+allies,
        'קנבס: '+Math.round(cr.width)+'×'+Math.round(cr.height)+' תצוגה:'+cs.display,
        'פילטר: '+cs.filter.slice(0,30),
        'חשיפה: '+(W3.renderer.toneMappingExposure||'?').toFixed(2),
        'פיקסל מרכז (RGB): '+pixSample,
        '(לחץ לסגירה)'
      ].join('\n');
    }catch(e){ return 'שגיאת אבחון: '+e.message; }
  }
  function show(){
    const p=makePanel();
    p.textContent=diag();
    clearTimeout(p._t); p._t=setTimeout(()=>{ if(p.isConnected) p.remove(); }, 12000);
  }
  // הפעלה אוטומטית בכניסה לקרב
  LM_EVERY(800, ()=>{
    try{
      const inC=document.body.classList.contains('in-combat');
      if(inC && !window.__LM_DIAG_SHOWN){ window.__LM_DIAG_SHOWN=true; setTimeout(show, 1500); }
      if(!inC){ window.__LM_DIAG_SHOWN=false; }
    }catch(e){}
  }, 'combat-diagnostic');
  // גם חשיפה ידנית לבדיקה
  window.lmDiag=show;
})();
