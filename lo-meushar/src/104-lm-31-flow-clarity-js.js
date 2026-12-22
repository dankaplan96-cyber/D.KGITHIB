
/* גרסה 0.30.0 — זרימה, בהירות וחיות.
   שכבה נפרדת: אין שינוי במצב המשחק, אין שדות שמירה חדשים,
   ואין לולאת רינדור נוספת — הכול נתלה על animate3DBody הקיים. */
(function(){
  'use strict';
  if(window.__LM31__) return;
  window.__LM31__=true;
  var safe=function(fn){ try{ return fn(); }catch(e){ console.warn('[LM 0.30.0]',e); } };

  // battleLater remains the sole scheduler: never bypass an open dialogue or background pause.

  /* Enter מקדם דיאלוג ופתיחה קולנועית — כפי שכתוב על המסך
     ("אפשר ללחוץ על המסך או על Enter כדי להתקדם"). קודם זה פשוט לא עבד. */
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter')return;
    if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
    var focused=document.activeElement;
    var onButton=!!(focused&&focused.closest&&focused.closest('button,a,[role="button"]'));
    var cin=document.getElementById('lm-cinematic-opening');
    if(cin&&cin.classList.contains('on')){
      if(onButton&&cin.contains(focused))return;   // כפתור ממוקד — הפעלה רגילה
      var next=cin.querySelector('.lm-cin-advance');
      if(next){ e.preventDefault(); e.stopImmediatePropagation(); next.click(); }
      return;
    }
    var dl=document.getElementById('dialog-layer');
    if(!dl||dl.classList.contains('hidden'))return;
    if(onButton)return;
    if(typeof dlgAdvance==='function'){ e.preventDefault(); e.stopImmediatePropagation(); dlgAdvance(); }
  },true);

  /* ============================================================
     2. ניקוי כיתובים בעולם הפתוח
     לכל דבר בעולם היו עד חמישה כיתובים במקביל: באנר מטרה, שלט מרחף
     בתלת-ממד, "👉 <שם>" ליד הכפתור, כרטיס הקשר, ובועת רמז.
     כאן נשאר אחד לכל תפקיד: המטרה למעלה, מה שמתחת ליד — למטה.
     ============================================================ */
  // "👁️ אמנות · עיניים על ארון חשמל" → "עיניים על ארון חשמל"
  var LEAD_ICON=/^[\s‏‎]*(?:[←-⇿⌀-➿⬀-⯿️‍⭐♠-♨]|[\uD800-\uDBFF][\uDC00-\uDFFF])+[\s‏‎]*/;
  function cleanLabel(raw){
    var s=String(raw==null?'':raw).trim();
    s=s.replace(LEAD_ICON,'');
    s=s.replace(/^[^·]{1,14}·\s*/,'');   // קידומת-קטגוריה: "אמנות · ", "כאוס · "
    s=s.replace(LEAD_ICON,'');
    return s.trim()||String(raw||'').trim();
  }
  window.LM_CLEAN_LABEL=cleanLabel;

  // מנקה שמות נקודות עניין פעם אחת לסצנה — מתקן את כל הצרכנים ביחד.
  function tidyInteractables(){
    if(typeof W3==='undefined'||!W3||!W3.interactables)return;
    W3.interactables.forEach(function(it){
      if(!it||it._lm31)return;
      it._lm31=true;
      it._rawLabel=it.label;
      it.label=cleanLabel(it.label);
    });
  }
  var sceneEntries=0;
  function installSceneHook(){
    if(typeof window.buildScene3DInteractables!=='function'||window.__LM31_BUILD__)return;
    window.__LM31_BUILD__=true;
    var raw=window.buildScene3DInteractables;
    window.buildScene3DInteractables=function(){
      var r=raw.apply(this,arguments);
      sceneEntries++;
      safe(tidyInteractables);
      return r;
    };
  }

  /* רמז הבקרה ("לחצו על מקום כדי ללכת לשם") נחוץ בהתחלה, לא בכל כניסה לאזור. */
  function tidyMoveHint(){
    if(sceneEntries<=3)return;
    var mh=document.getElementById('move-hint');
    if(mh&&mh.style.opacity!=='0')mh.style.opacity='0';
  }

  /* בועת הרמז מדברת על היעד הנוכחי — במקום משפט כללי שלא קשור אליו.
     הבאנר אומר "מה", הבועה אומרת "איפה". */
  function installContextHint(){
    if(typeof window.contextHint!=='function'||window.__LM31_HINT__)return;
    window.__LM31_HINT__=true;
    var raw=window.contextHint;
    window.contextHint=function(){
      try{
        var o=(typeof getCurrentObjective==='function')?getCurrentObjective():null;
        if(o){
          var here=(typeof G!=='undefined'&&G.scene===o.scene);
          var name=(typeof SCENES!=='undefined'&&SCENES[o.scene]&&SCENES[o.scene].name)||'';
          if(!here&&name)return 'היעד הבא נמצא ב'+name+'. פתחו את המפה (M) ועברו לשם.';
          var hit=null;
          (typeof W3!=='undefined'&&W3.interactables||[]).forEach(function(i){
            if(!hit&&(i.hid||i.id||i.hotspotId)===o.hotspot)hit=i;
          });
          if(hit&&hit.label)return 'חפשו את עמוד האור של '+hit.label+' — הוא מסומן בעולם.';
          return 'חפשו בעולם את הנקודה הזוהרת המסומנת.';
        }
      }catch(e){}
      return raw.apply(this,arguments);
    };
  }

  /* השלט המרחף בתלת-ממד מופיע בדיוק עבור אותה נקודה שהכיתוב למטה
     כבר מתאר, ובאמצע המסך. מורידים אותו. */
  function hideWorldSigns(){
    if(typeof W3==='undefined'||!W3||!W3.interactables)return;
    W3.interactables.forEach(function(it){
      if(it&&it.labelSprite&&it.labelSprite.visible)it.labelSprite.visible=false;
    });
  }

  /* בועת הרמז: רק כשאין על מה להסתכל, ולא חוזרת על המטרה. נעלמת אחרי 8 שניות. */
  function tidyHintBubble(){
    var b=document.getElementById('hint-bubble');
    if(!b)return;
    if(!b.classList.contains('show')){
      if(b._lm31t){ clearTimeout(b._lm31t); b._lm31t=null; }
      return;
    }
    // כתובית הסצנה והבועה חלקו את אותה פינה והתנגשו זו בזו
    var cap=document.getElementById('scene-caption3d');
    var cue=document.getElementById('lm-world-cue');
    if((cap&&parseFloat(getComputedStyle(cap).opacity)>0.05)||(cue&&cue.classList.contains('show'))){
      b.classList.remove('show'); return;
    }
    var near=(typeof nearest!=='undefined'&&nearest);
    var obj=document.getElementById('objective-text');
    var norm=function(s){ return String(s||'').replace(/^💡\s*/,'').replace(/[\s.·—]+/g,'').trim(); };
    var objTxt=norm(obj?obj.textContent:'');
    var txt=norm(b.textContent);
    // מוסתר כשעומדים על נקודה, או כשהוא אומר בדיוק מה שכבר כתוב בבאנר המטרה
    if(near||(objTxt&&txt&&objTxt===txt)){ b.classList.remove('show'); return; }
    if(!b._lm31t)b._lm31t=setTimeout(function(){ b.classList.remove('show'); b._lm31t=null; },8000);
  }

  /* באנר המטרה נעלם כשעומדים בדיוק על היעד שהוא מתאר. */
  function tidyObjectiveBanner(){
    var banner=document.getElementById('objective-banner');
    if(!banner)return;
    var atTarget=false;
    safe(function(){
      if(typeof nearest==='undefined'||!nearest)return;
      if(typeof getCurrentObjective!=='function')return;
      var o=getCurrentObjective(); if(!o||!o.hotspot)return;
      var hid=nearest.hid||nearest.id||nearest.hotspotId||'';
      atTarget=!!(hid&&o.hotspot===hid);
    });
    var want=atTarget?'0':'';
    if(banner.style.opacity!==want){
      banner.style.opacity=want;
      banner.style.pointerEvents=atTarget?'none':'';
    }
  }

  /* טוסטים: בלי ערימות, בלי כפילויות, ובלי חזרה על באנר המטרה. */
  function installToastTidy(){
    if(typeof window.toast!=='function'||window.__LM31_TOAST__)return;
    window.__LM31_TOAST__=true;
    var raw=window.toast, recent=[];
    window.toast=function(icon,text,cls){
      var t=String(text==null?'':text), now=Date.now();
      recent=recent.filter(function(r){ return now-r.at<6000; });
      if(recent.some(function(r){ return r.t===t; }))return;
      var obj=document.getElementById('objective-text');
      var objTxt=obj?String(obj.textContent||'').trim():'';
      if(objTxt&&t&&t.indexOf(objTxt)>=0)return;
      recent.push({t:t,at:now});
      var box=document.getElementById('toasts');
      while(box&&box.children.length>=2)box.firstChild.remove();
      return raw.call(this,icon,t,cls);
    };
  }

  /* ============================================================
     3. חיות בעולם הפתוח — נשימה, העברת משקל, מבט, והליכה עם קפיץ
     מחליף את lmIdleLife. אותם מפרקים ואותן נקודות עיגון; רק בעוצמה
     שאפשר לראות. הקודמת הזיזה את הגו ב-2.8% בלבד — כלומר פיקסל.
     ============================================================ */
  var Pose=new WeakMap();
  function baseOf(actor,p){
    var s=Pose.get(actor);
    if(!s){
      s={ x:actor.position.x, z:actor.position.z, phase:0, t:Math.random()*20, blend:0,
          torsoY:p.torso.position.y, torsoZ:p.torso.rotation.z, torsoX:p.torso.rotation.x,
          torsoScale:p.torso.scale.clone(),
          outlines:[p.torso,p.head].filter(function(part){return !!part.userData._outline;}).map(function(part){
            return {part:part,outline:part.userData._outline,ratio:part.userData._outline.scale.clone().divide(part.scale)};
          }),
          headY:p.head.position.y, headRY:p.head.rotation.y, headRX:p.head.rotation.x, headRZ:p.head.rotation.z,
          armLY:p.armL.position.y, armRY:p.armR.position.y,
          armLZ:p.armL.rotation.z, armRZ:p.armR.rotation.z,
          fidgetIn:3+Math.random()*6, fidget:0 };
      Pose.set(actor,s);
    }
    return s;
  }
  // Outlines are sibling meshes, so local head/torso motion must be copied explicitly.
  function syncPoseOutlines(s){
    s.outlines.forEach(function(o){
      o.outline.position.copy(o.part.position);
      o.outline.quaternion.copy(o.part.quaternion);
      o.outline.scale.copy(o.part.scale).multiply(o.ratio);
    });
  }
  function lmIdleLife31(dt){
    if(typeof W3==='undefined'||!W3||W3.mode!=='explore'||!W3.scene)return;
    var step=Math.min(.05,Math.max(0,(typeof dt==='number'&&isFinite(dt))?dt:0));
    var still=!!(typeof LivingFX!=='undefined'&&LivingFX.reduced&&LivingFX.reduced());
    var actors=new Set();
    if(W3.player)actors.add(W3.player);
    (W3.interactables||[]).forEach(function(it){
      if(!it||!it.group)return;
      it.group.children.forEach(function(c){ if(c&&c.userData&&c.userData.parts)actors.add(c); });
    });
    (W3.npcs||[]).forEach(function(n){ if(n)actors.add(n.group||n); });

    actors.forEach(function(actor){
      var p=actor.userData&&actor.userData.parts; if(!p)return;
      if(!p.torso||!p.head||!p.armL||!p.armR||!p.legL||!p.legR)return;
      var s=baseOf(actor,p);

      var travel=Math.hypot(actor.position.x-s.x, actor.position.z-s.z);
      s.x=actor.position.x; s.z=actor.position.z; s.t+=step;
      var moving=travel>.001&&travel<2;
      s.blend+=((moving&&!still?1:0)-s.blend)*(1-Math.exp(-14*step));
      if(moving)s.phase+=travel*1.5;

      if(still){
        p.legL.rotation.x=0; p.legR.rotation.x=0;
        p.armL.rotation.x=0; p.armR.rotation.x=0;
        p.armL.rotation.z=s.armLZ; p.armR.rotation.z=s.armRZ;
        p.armL.position.y=s.armLY; p.armR.position.y=s.armRY;
        p.torso.scale.copy(s.torsoScale);
        p.torso.position.y=s.torsoY; p.torso.rotation.z=s.torsoZ; p.torso.rotation.x=s.torsoX;
        p.head.position.y=s.headY;
        p.head.rotation.x=s.headRX; p.head.rotation.y=s.headRY; p.head.rotation.z=s.headRZ;
        syncPoseOutlines(s);
        return;
      }

      var walk=s.blend, idle=1-walk;
      var breath=Math.sin(s.t*1.55);                 // ~15 נשימות בדקה
      var lift=breath*0.035*idle;                    // פלג הגוף העליון עולה ויורד
      var sway=Math.sin(s.t*0.62);                   // העברת משקל איטית

      s.fidgetIn-=step;
      if(s.fidgetIn<=0){ s.fidget=1; s.fidgetIn=6+Math.random()*7; }
      if(s.fidget>0)s.fidget=Math.max(0,s.fidget-step/1.1);
      var glance=Math.sin((1-s.fidget)*Math.PI)*0.30*idle;   // מדי כמה שניות מסתכל הצידה

      var gait=Math.sin(s.phase)*0.62*walk;
      var bounce=Math.abs(Math.sin(s.phase))*0.055*walk;
      var up=lift+bounce;

      p.legL.rotation.x=gait;
      p.legR.rotation.x=-gait;

      p.armL.rotation.x=-gait*0.78 + Math.sin(s.t*1.15)*0.085*idle;
      p.armR.rotation.x= gait*0.78 - Math.sin(s.t*1.15+0.5)*0.085*idle;
      p.armL.rotation.z=s.armLZ + (0.055+breath*0.045)*idle;
      p.armR.rotation.z=s.armRZ - (0.055+breath*0.045)*idle;
      p.armL.position.y=s.armLY+up;
      p.armR.position.y=s.armRY+up;

      p.torso.scale.set(s.torsoScale.x*(1-breath*0.022*idle), s.torsoScale.y*(1+breath*0.060*idle), s.torsoScale.z*(1-breath*0.018*idle));
      p.torso.position.y=s.torsoY+up;
      p.torso.rotation.z=s.torsoZ + sway*0.050*idle;
      p.torso.rotation.x=s.torsoX + 0.11*walk;       // רכינה קדימה בהליכה

      p.head.position.y=s.headY+up;
      p.head.rotation.y=s.headRY + Math.sin(s.t*0.47)*0.13*idle + glance;
      p.head.rotation.x=s.headRX + Math.sin(s.t*0.33)*0.045*idle - 0.085*walk;
      p.head.rotation.z=s.headRZ - sway*0.038*idle;
      syncPoseOutlines(s);
      // רק מפרקים: מיקומי העולם, נקודות העניין וההתנגשויות לא משתנים.
    });
  }
  function installIdleLife(){
    if(window.__LM31_IDLE__||typeof window.lmIdleLife!=='function')return;
    window.__LM31_IDLE__=true;
    window.lmIdleLife=lmIdleLife31;
  }

  /* ============================================================
     חיבור לפריים הקיים — בלי לולאה נוספת
     ============================================================ */
  function installFrameHook(){
    if(typeof window.animate3DBody!=='function'||window.__LM31_FRAME__)return;
    window.__LM31_FRAME__=true;
    var raw=window.animate3DBody, n=0;
    window.animate3DBody=function(dt){
      var r=raw.apply(this,arguments);
      safe(hideWorldSigns);               // חייב לרוץ אחרי מי שמדליק אותם
      if((++n & 3)===0){                  // שאר עבודת ה-UI: כל פריים רביעי
        safe(tidyHintBubble);
        safe(tidyObjectiveBanner);
        safe(tidyMoveHint);
      }
      return r;
    };
  }

  function installAll(){
    safe(installSceneHook); safe(installToastTidy);
    safe(installContextHint); safe(installIdleLife); safe(installFrameHook);
  }
  function ready(){
    installAll(); safe(tidyInteractables);
    // This last readiness handler runs after boot and all earlier title enhancements.
    const reveal=()=>document.documentElement.removeAttribute('data-lm-boot');
    if(document.fonts&&document.fonts.ready){
      Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1000))]).then(reveal,reveal);
    }else reveal();
    // הפונקציות נבנות בסקריפטים שונים; ניסיון חוזר קצר מכסה סדר טעינה
    var tries=0, iv=setInterval(function(){
      installAll();
      if(++tries>25)clearInterval(iv);
    },300);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});
  else ready();
})();
