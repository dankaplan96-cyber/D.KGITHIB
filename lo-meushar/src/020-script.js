
/* ==== minigames.js ==== */
/* ============ OROLOGIA — מיני-משחקי אמנות ============ */
/* מחליפים "הדבקה מיידית" בפעולה אינטראקטיבית קצרה ומספקת.
   כולם אופציונליים: אם המודול לא נטען, המשחק נופל חזרה להתנהגות הישנה. */
"use strict";

const MiniGame = (()=>{
  let active=null;

  function screen(){ return document.getElementById("canvas-screen"); }
  function fit(cv){
    const size=Math.min((window.innerWidth||400)*0.82, (window.innerHeight||700)*0.5, 460);
    cv.width=size; cv.height=size; return size;
  }
  function pos(cv,e){
    const r=cv.getBoundingClientRect();
    const cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
    const cy=(e.touches?e.touches[0].clientY:e.clientY)-r.top;
    return [cx*(cv.width/r.width), cy*(cv.height/r.height)];
  }
  function setProg(pct){
    const bar=document.querySelector("#canvas-progress>i"); if(bar) bar.style.width=pct+"%";
    const t=document.getElementById("canvas-pct"); if(t) t.textContent=pct+"%";
  }
  // כפתורי פעולה בתחתית מסך הקנבס (נוצרים דינמית, מנוקים בסיום)
  function actionRow(buttons){
    let row=document.getElementById("mg-actions");
    if(!row){ row=document.createElement("div"); row.id="mg-actions"; row.style.cssText="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap"; screen().appendChild(row); }
    row.innerHTML="";
    buttons.forEach(b=>{
      const el=document.createElement("button"); el.className="menu-btn"+(b.primary?" primary":""); el.textContent=b.t;
      el.onpointerdown=()=>{ if(typeof SFX!=="undefined") SFX.click&&SFX.click(); b.fn(); };
      row.appendChild(el);
    });
  }
  function cleanup(){
    const row=document.getElementById("mg-actions"); if(row) row.remove();
    active=null;
  }
  function finish(cv, onDone){
    // הצג תצוגה מקדימה קצרה ואז חזרה לעולם
    actionRow([{t:"✅ נראה מצוין", primary:true, fn:()=>{ cleanup(); if(typeof show==="function") show("world3d-screen"); if(onDone) onDone(true); }}]);
  }
  function reduceMotion(){ return typeof G!=="undefined" && G.settings && G.settings.reduceMotion; }

  /* ---------- מיני-משחק 1: צביעת עין ---------- */
  // גוררים על הקנבס למלא צורת עין-רפאים. כיסוי מספיק => הצלחה.
  function playEye(label, onDone){
    if(typeof show!=="function"){ if(onDone) onDone(true); return; }
    active="eye";
    show("canvas-screen");
    const title=document.getElementById("canvas-title"); if(title) title.textContent="🎨 צייר עין";
    const desc=document.getElementById("canvas-desc"); if(desc) desc.innerHTML="גררו על הקנבס כדי לצבוע את העין. מלאו את הקו המקווקו — הפח יסתכל בחזרה.<br><small style='color:var(--paper-dim)'>"+esc(label||"")+"</small>";
    const cv=document.getElementById("final-canvas"); const size=fit(cv);
    const ctx=cv.getContext("2d");
    ctx.fillStyle="#f4f0e6"; ctx.fillRect(0,0,size,size);
    // צורת עין-רפאים
    const cx=size/2, cy=size/2, rw=size*0.34, rh=size*0.2;
    function ghost(){
      ctx.save(); ctx.strokeStyle="rgba(120,110,95,.35)"; ctx.lineWidth=2; ctx.setLineDash([6,6]);
      ctx.beginPath(); ctx.ellipse(cx,cy,rw,rh,0,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx,cy,size*0.07,0,Math.PI*2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    ghost();
    // תוך הצורה — לספירת כיסוי
    function inEye(x,y){ const dx=(x-cx)/rw, dy=(y-cy)/rh; return dx*dx+dy*dy<=1; }
    const grid=16, cw=size/grid; const need={};
    let count=0;
    for(let gx=0;gx<grid;gx++)for(let gy=0;gy<grid;gy++){ if(inEye(gx*cw+cw/2, gy*cw+cw/2)) need[gx+","+gy]=false; }
    const total=Object.keys(need).length||1;
    const pink="#ff4fa3";
    let drawing=false, done=false;
    function paint(x,y){
      ctx.fillStyle=pink; ctx.globalAlpha=.85;
      ctx.beginPath(); ctx.arc(x,y,cw*0.8,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
      const gx=Math.floor(x/cw), gy=Math.floor(y/cw), key=gx+","+gy;
      if(key in need && !need[key]){ need[key]=true; count++; }
      const pct=Math.min(100, Math.round(count/(total*0.7)*100)); // 70% כיסוי = מלא
      setProg(pct);
      if(pct>=100 && !done){ done=true; onComplete(); }
    }
    function onComplete(){
      // אישון + נצנוץ
      ctx.fillStyle="#241a13"; ctx.beginPath(); ctx.arc(cx,cy,size*0.06,0,Math.PI*2); ctx.fill();
      if(typeof SFX!=="undefined" && SFX.achv) SFX.achv();
      finish(cv, onDone);
    }
    cv.onpointerdown=e=>{ drawing=true; paint(...pos(cv,e)); };
    cv.onpointermove=e=>{ if(drawing) paint(...pos(cv,e)); };
    window.addEventListener("pointerup",()=>drawing=false,{once:false});
    cv.ontouchstart=e=>{e.preventDefault(); drawing=true; paint(...pos(cv,e));};
    cv.ontouchmove=e=>{e.preventDefault(); if(drawing) paint(...pos(cv,e));};
    cv.ontouchend=()=>drawing=false;
    setProg(0);
    // דילוג לנגישות / העדפה
    actionRow([{t:"לדלג", fn:()=>{ cleanup(); if(typeof show==="function") show("world3d-screen"); if(onDone) onDone(true); }}]);
  }

  /* ---------- מיני-משחק 2: יישור מראה ---------- */
  // עוצרים סמן נע במרכז הטווח. פגיעה טובה => הצבה מדויקת.
  function playMirror(label, onDone){
    if(typeof show!=="function"){ if(onDone) onDone(true); return; }
    active="mirror";
    show("canvas-screen");
    const title=document.getElementById("canvas-title"); if(title) title.textContent="🪞 יישר את המראה";
    const desc=document.getElementById("canvas-desc"); if(desc) desc.innerHTML="הסמן נע. לחצו \"עצור\" כשהוא באזור הבוהק — שהעיר תראה את עצמה בדיוק הנכון.<br><small style='color:var(--paper-dim)'>"+esc(label||"")+"</small>";
    const cv=document.getElementById("final-canvas"); const size=fit(cv);
    const ctx=cv.getContext("2d");
    let x=0, dir=1, speed=size*0.014, stopped=false;
    const zoneC=size/2, zoneW=size*0.16; // אזור בוהק במרכז
    const rm=reduceMotion();
    if(rm) speed*=0.55; // איטי יותר לנגישות
    function draw(){
      ctx.fillStyle="#1a120d"; ctx.fillRect(0,0,size,size);
      // מסגרת מראה
      ctx.strokeStyle="#8a6428"; ctx.lineWidth=4; ctx.strokeRect(size*0.12,size*0.3,size*0.76,size*0.4);
      // אזור בוהק
      ctx.fillStyle="rgba(58,210,198,.25)"; ctx.fillRect(zoneC-zoneW/2, size*0.3, zoneW, size*0.4);
      ctx.strokeStyle="#3ad2c6"; ctx.lineWidth=2; ctx.strokeRect(zoneC-zoneW/2, size*0.3, zoneW, size*0.4);
      // סמן
      ctx.fillStyle="#ffd166"; ctx.fillRect(x-3, size*0.26, 6, size*0.48);
    }
    function step(){
      if(stopped) return;
      x+=dir*speed; if(x<=size*0.12){x=size*0.12;dir=1;} if(x>=size*0.88){x=size*0.88;dir=-1;}
      draw();
      active==="mirror" && requestAnimationFrame(step);
    }
    draw(); requestAnimationFrame(step);
    function stop(){
      if(stopped) return; stopped=true;
      const dist=Math.abs(x-zoneC);
      const hit=dist<=zoneW/2;
      draw();
      ctx.fillStyle=hit?"rgba(155,225,93,.9)":"rgba(255,107,107,.85)";
      ctx.font="bold "+Math.round(size*0.09)+"px sans-serif"; ctx.textAlign="center";
      ctx.fillText(hit?"מיושר!":"קצת עקום", size/2, size*0.9);
      if(typeof SFX!=="undefined"){ if(hit&&SFX.achv)SFX.achv(); else if(SFX.hit)SFX.hit(); }
      // גם פספוס עדיין מציב מראה — פשוט בלי בונוס
      actionRow([{t:hit?"✨ מושלם — הצב":"הצב בכל זאת", primary:true, fn:()=>{ cleanup(); if(typeof show==="function") show("world3d-screen"); if(onDone) onDone(hit); }}]);
    }
    actionRow([
      {t:"🛑 עצור", primary:true, fn:stop},
      {t:"לדלג", fn:()=>{ stopped=true; cleanup(); if(typeof show==="function") show("world3d-screen"); if(onDone) onDone(false); }},
    ]);
  }

  return {
    eye: playEye,
    mirror: playMirror,
    get active(){ return active; },
  };
})();

