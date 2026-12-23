
(function(){
  'use strict';
  const GAME_HE='לא מאושר';
  const LM_VERSION='0.17.0';
  const LM_VERSION_LABEL='גרסה 0.52';
  window.LM_GAME_VERSION=LM_VERSION;
  window.LM_GAME_TITLE_HE=GAME_HE;

  const PERF=window.LM_PERF={
    targetFPS:60,
    minFrameMs:1000/60,
    lastFrameStamp:0,
    fps:60,
    fpsAvg:60,
    frames:0,
    accum:0,
    lowFrames:0,
    highFrames:0,
    dpr:Math.min(window.devicePixelRatio||1,1.35),
    minDpr:.85,
    maxDpr:Math.min(window.devicePixelRatio||1,1.5),
    usePostFX:false,
    showFPS:false,
    adaptive:true,
    shadowSize:1024,
    shadowAutoUpdate:false,
    directRenderFallback:false,
    inited:false
  };

  function E(id){return document.getElementById(id)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}

  function installFpsMeter(){
    if(E('lm-fps-meter')) return E('lm-fps-meter');
    const m=document.createElement('div');
    m.id='lm-fps-meter';
    m.textContent='60 FPS';
    document.body.appendChild(m);
    return m;
  }
  function updateFpsMeter(){
    const m=E('lm-fps-meter')||installFpsMeter();
    if(!m) return;
    m.classList.toggle('on',!!PERF.showFPS);
    const fps=Math.round(PERF.fpsAvg||PERF.fps||0);
    m.textContent=fps+' FPS · DPR '+(PERF.dpr||1).toFixed(2)+(PERF.usePostFX?' · FX':' · Fast');
    m.classList.remove('good','warn','bad');
    m.classList.add(fps>=56?'good':fps>=45?'warn':'bad');
  }

  function applyRendererQuality(){
    try{
      if(typeof W3==='undefined' || !W3 || !W3.renderer) return;
      const r=W3.renderer;
      PERF.dpr=clamp(PERF.dpr,PERF.minDpr,PERF.maxDpr);
      if(typeof r.setPixelRatio==='function') r.setPixelRatio(PERF.dpr);
      if(typeof r.setSize==='function') r.setSize(window.innerWidth,window.innerHeight,false);
      if(W3.mode==='combat' && typeof scheduleBattleLayout==='function'){W3._battleViewport=null;scheduleBattleLayout();}
      if(r.shadowMap){
        r.shadowMap.enabled=true;
        if(typeof THREE!=='undefined' && THREE.PCFShadowMap!==undefined) r.shadowMap.type=THREE.PCFShadowMap;
        r.shadowMap.autoUpdate=!!PERF.shadowAutoUpdate;
        r.shadowMap.needsUpdate=true;
      }
      if(typeof POST!=='undefined') POST.on=!!PERF.usePostFX;
      document.body.classList.toggle('lm-performance-mode', true);
    }catch(e){ console.warn('[LM 0.10.2] applyRendererQuality',e); }
  }

  function optimizeSceneFor60(){
    try{
      if(typeof W3==='undefined' || !W3 || !W3.scene) return;
      let outlineCount=0, meshCount=0, shadowCasters=0;
      W3.scene.traverse(o=>{
        if(!o) return;
        if(o.isMesh){
          meshCount++;
          // קווי מתאר כפולים יפים, אבל יקרים מאוד. במסכי ביצועים הם מוסתרים כדי לשמור 60fps.
          if(o.userData && o.userData._isOutline){ o.visible=false; outlineCount++; }
          // להשאיר צללים רק על אובייקטים גדולים/חשובים; להפחית עומס מציוד קטן וחלקיקים.
          if(o.castShadow){
            const n=(o.name||'').toLowerCase();
            const tiny=(o.geometry && o.geometry.boundingSphere && o.geometry.boundingSphere.radius<.35);
            if(tiny || n.includes('spark') || n.includes('particle')) o.castShadow=false;
            else shadowCasters++;
          }
          if(o.receiveShadow && o.material && o.material.transparent && o.material.opacity<.7) o.receiveShadow=false;
          // Bundled Three r128 culls an InstancedMesh against its unit geometry,
          // not the transformed instances. Preserve its native no-cull policy.
          o.frustumCulled=!o.isInstancedMesh;
        }
        if(o.isLight && o.shadow && o.shadow.mapSize){
          o.shadow.mapSize.set(PERF.shadowSize,PERF.shadowSize);
          o.shadow.needsUpdate=true;
        }
      });
      if(typeof W3!=='undefined') W3._perfStats={meshCount,outlineCount,shadowCasters};
    }catch(e){ console.warn('[LM 0.10.2] optimizeSceneFor60',e); }
  }

  function adaptiveQualityStep(){
    if(!PERF.adaptive || typeof W3==='undefined' || !W3 || !W3.renderer) return;
    const fps=PERF.fpsAvg||60;
    if(fps<48){ PERF.lowFrames++; PERF.highFrames=0; }
    else if(fps>58){ PERF.highFrames++; PERF.lowFrames=0; }
    else { PERF.lowFrames=0; PERF.highFrames=0; }
    // אם יש ירידה מתמשכת, קודם מכבים פוסט, אחר כך מורידים DPR בהדרגה.
    if(PERF.lowFrames>=3){
      PERF.lowFrames=0;
      if(PERF.usePostFX){ PERF.usePostFX=false; }
      else if(PERF.dpr>PERF.minDpr+.05){ PERF.dpr=Math.max(PERF.minDpr, PERF.dpr-.15); }
      applyRendererQuality();
      optimizeSceneFor60();
    }
    // אם יציב מאוד, מעלים מעט חדות, אבל לא חוזרים לעומס כבד.
    if(PERF.highFrames>=8 && PERF.dpr<PERF.maxDpr-.05){
      PERF.highFrames=0;
      PERF.dpr=Math.min(PERF.maxDpr, PERF.dpr+.1);
      applyRendererQuality();
    }
  }

  function patchEngine(){
    try{
      if(window.__LM102_PERF_PATCHED__) return;
      window.__LM102_PERF_PATCHED__=true;

      // init3D: ברירת מחדל מהירה יותר — DPR מוגבל, בלי פוסט-פרוססינג כבד.
      if(typeof init3D==='function'){
        const rawInit3D=init3D;
        init3D=function(){
          const r=rawInit3D.apply(this,arguments);
          PERF.inited=true;
          applyRendererQuality();
          return r;
        };
      }

      // resize3D: לא לחזור ל-DPR גבוה אחרי שינוי גודל מסך.
      if(typeof resize3D==='function'){
        const rawResize=resize3D;
        resize3D=function(){
          const r=rawResize.apply(this,arguments);
          applyRendererQuality();
          return r;
        };
      }

      // loadEnv3D: אחרי טעינת אזור, להפחית קווי מתאר/צללים קטנים ולעדכן shadow-map פעם אחת.
      if(typeof loadEnv3D==='function'){
        const rawLoad=loadEnv3D;
        loadEnv3D=function(){
          const r=rawLoad.apply(this,arguments);
          applyRendererQuality();
          optimizeSceneFor60();
          return r;
        };
      }

      // renderWithPost: ברירת מחדל ישירה כדי להימנע מבלאום/פוסט יקר. עדיין נשאר fallback בטוח.
      if(typeof renderWithPost==='function'){
        const rawRenderWithPost=renderWithPost;
        renderWithPost=function(){
          try{
            if(typeof W3!=='undefined' && W3 && W3.renderer && W3.scene && W3.camera){
              if(!PERF.usePostFX || typeof POST==='undefined' || !POST.on){
                W3.renderer.render(W3.scene,W3.camera);
                return;
              }
            }
          }catch(e){}
          return rawRenderWithPost.apply(this,arguments);
        };
      }

      // animate3D: יעד 60FPS, לא לרנדר 120 פעמים בשנייה במסכים מהירים, ומדידה אדפטיבית.
      if(typeof animate3D==='function'){
        animate3D=function(ts){
          try{
            if(typeof W3==='undefined' || !W3) return;
            W3.raf=requestAnimationFrame(animate3D);
            const now=ts || performance.now();
            if(PERF.lastFrameStamp && now-PERF.lastFrameStamp < PERF.minFrameMs*.82){
              return; // throttle למסכי 90/120Hz כדי לשמור על קצב 60fps יציב
            }
            const frameMs=PERF.lastFrameStamp ? Math.max(1, now-PERF.lastFrameStamp) : PERF.minFrameMs;
            PERF.lastFrameStamp=now;
            PERF.fps=1000/frameMs;
            PERF.accum+=frameMs; PERF.frames++;
            if(PERF.accum>=1000){
              const inst=PERF.frames*1000/PERF.accum;
              PERF.fpsAvg=PERF.fpsAvg*.65 + inst*.35;
              PERF.frames=0; PERF.accum=0;
              adaptiveQualityStep();
              updateFpsMeter();
            }
            const dt=Math.min((typeof W3.clock!=='undefined' && W3.clock && typeof W3.clock.getDelta==='function') ? W3.clock.getDelta() : frameMs/1000, .05);
            W3.t2=(W3.t2||0)+dt;
            if(W3.mode==='explore'){
              if(typeof updatePlayer==='function') updatePlayer(dt);
              if(typeof updateCamera==='function') updateCamera(dt);
            }
            if(typeof animate3DBody==='function') animate3DBody(dt);
            if(typeof renderWithPost==='function') renderWithPost();
          }catch(e){
            if(typeof W3!=='undefined' && W3 && !W3._loggedErr){ W3._loggedErr=true; console.error('animate3D error (loop continues):', e); }
          }
        };
      }

      // start3DLoop: מאפס מדידת זמן כדי שלא תהיה קפיצה גדולה בתחילת משחק/אחרי תפריט.
      if(typeof start3DLoop==='function'){
        start3DLoop=function(){
          if(typeof W3==='undefined' || !W3) return;
          if(!W3.raf){
            PERF.lastFrameStamp=0;
            if(W3.clock && typeof W3.clock.getDelta==='function') W3.clock.getDelta();
            animate3D();
          }
        };
      }

      // Debug קל: F9 מציג/מסתיר מד FPS.
      window.addEventListener('keydown',function(e){
        if(e.key==='F9'){
          PERF.showFPS=!PERF.showFPS;
          updateFpsMeter();
          e.preventDefault();
        }
      });
    }catch(e){ console.warn('[LM 0.10.2] patchEngine',e); }
  }

  function patchLabels(){
    try{
      LM_SET_TITLE();
      const vb=E('version-badge'); if(vb) vb.textContent=GAME_HE+' · '+LM_VERSION_LABEL;
      const pill=E('lm-version-pill');
      if(pill) pill.innerHTML='<span>🎮</span><b>'+esc(GAME_HE)+'</b><span>'+esc(LM_VERSION_LABEL)+'</span>';
      /* [fix] title subtitle has ONE owner (lm-013-lifecycle); superseded writer removed */
    }catch(e){}
  }

  function ready(){
    patchEngine();
    patchLabels();
    installFpsMeter();
    updateFpsMeter();
    // לוודא שאם ה-3D כבר עלה לפני הסקריפט הזה — עדיין מחילים אופטימיזציה.
    setTimeout(function(){ applyRendererQuality(); optimizeSceneFor60(); },250);
    setTimeout(function(){ applyRendererQuality(); optimizeSceneFor60(); },1200);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ready, {once:true}); else ready();
})();
