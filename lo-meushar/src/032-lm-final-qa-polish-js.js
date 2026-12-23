
(function(){
  'use strict';
  if(window.__LM_FINAL_QA_POLISH__) return;
  window.__LM_FINAL_QA_POLISH__=true;

  function safe(fn, fallback){ try{return fn();}catch(e){ console.warn('[LM final QA]',e); return fallback; } }
  function E(id){ return document.getElementById(id); }
  function htmlEsc(s){ return (typeof esc==='function') ? esc(String(s==null?'':s)) : String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function has(k){ return typeof hasFlag==='function' ? hasFlag(k) : !!(window.G&&G.flags&&G.flags[k]); }
  function setFlag(k){ if(typeof flag==='function') return flag(k); if(window.G){G.flags=G.flags||{};G.flags[k]=true;} }
  function sceneTitle(scene){
    return safe(()=> (typeof sceneDistrict==='function'&&typeof districtName==='function') ? districtName(sceneDistrict(scene||G.scene)) : ((SCENES[scene||G.scene]||{}).name||scene||''), scene||'');
  }
  function ensureRuntime(){
    if(!window.G) return;
    G.experience=G.experience||{};
    G.cityLog=G.cityLog||[];
    G.dbt=G.dbt||{done:{},tools:{},contextResults:{}};
    G.discovery=G.discovery||{mapHintsSeen:{},revealedCodex:{},revealedLinks:{}};
    G.relationships=G.relationships||{};
  }
  function logCity(icon,text){
    if(!window.G) return; ensureRuntime();
    const key=icon+'|'+text;
    if(G.cityLog.some(e=>e.key===key)) return;
    G.cityLog.unshift({key,icon,text,at:Date.now(),scene:G.scene});
    G.cityLog=G.cityLog.slice(0,14);
  }

  /* 1) זרימת משחק חדש / טעינה — האשף לא נחסם ע"י WebGL, ויש fallback דו-ממדי */
  function ensure2DSceneDOM(){
    const screen=E('scene-screen'); if(!screen) return;
    if(screen.querySelector('#scene-bg') && screen.querySelector('#hotspots')) return;
    screen.innerHTML = `
      <div class="screen-hud lm-fallback-hud">
        <span class="loc"><span id="hud-loc-ic-fallback"></span><span id="hud-loc-name-fallback"></span></span>
        <span class="hud-chip">💎 <b id="hud-crystals-fallback">0</b></span>
        <span class="hud-chip">🎨 <b id="hud-pig-fallback">0/0</b></span>
        <button class="hud-btn" id="hud-map-fallback">🗺️ מפה</button>
        <button class="hud-btn" id="hud-menu-fallback">☰ תפריט</button>
      </div>
      <div id="scene-wrap">
        <div id="scene-bg"></div>
        <div id="hotspots"></div>
        <div id="scene-caption"></div>
        <div id="hs-hint">מצב תאימות: המשחק ממשיך גם אם התלת־ממד לא נטען</div>
      </div>`;
    const map=E('hud-map-fallback'), menu=E('hud-menu-fallback');
    if(map) map.addEventListener('click',()=>{ if(typeof SFX!=='undefined') SFX.click(); if(typeof openMap==='function') openMap(); });
    if(menu) menu.addEventListener('click',()=>{ if(typeof SFX!=='undefined') SFX.click(); if(typeof openMenu==='function') openMenu(); });
  }
  function refreshFallbackHUD(){
    if(!window.G) return;
    const sc=(typeof SCENES!=='undefined' && SCENES[G.scene]) ? SCENES[G.scene] : {};
    const pairs=[['hud-loc-ic-fallback',sc.icon||''],['hud-loc-name-fallback',sc.name||''],['hud-crystals-fallback',G.crystals||0],['hud-pig-fallback',(G.pigment||0)+'/'+(G.pigMax||0)]];
    pairs.forEach(([id,val])=>{ const n=E(id); if(n)n.textContent=val; });
  }
  function enterScene2DFallback(id,silent){
    if(!window.G || typeof SCENES==='undefined' || !SCENES[id]) return;
    ensure2DSceneDOM();
    document.body.classList.remove('in-combat');
    E('combat-screen').classList.remove('overlay3d');
    const sc=SCENES[id];
    G.scene=id;
    G.visited=Array.isArray(G.visited)?G.visited:[];
    if(!G.visited.includes(id)){ G.visited.push(id); if(typeof sceneDistrict==='function') setFlag('visited_'+sceneDistrict(id)); }
    const world=E('world3d-screen'); if(world) world.classList.add('hidden');
    if(typeof stop3DLoop==='function') safe(()=>stop3DLoop());
    if(E('scene-bg')) E('scene-bg').innerHTML = safe(()=> (typeof BGS!=='undefined' && BGS[sc.bg]) ? BGS[sc.bg]() : '', '');
    if(E('scene-caption')) E('scene-caption').textContent = sc.caption||'';
    if(typeof renderHotspots==='function') renderHotspots();
    if(typeof refreshHUD==='function') safe(()=>refreshHUD());
    refreshFallbackHUD();
    if(typeof show==='function') show('scene-screen');
    const screen=E('scene-screen'); if(screen) screen.classList.add('lm-2d-fallback');
    if(!silent){ if(typeof journal==='function') journal('הגעה: '+(sc.name||id)); if(typeof autosave==='function') autosave(); }
    if(typeof updateObjective==='function') safe(()=>updateObjective());
    if(typeof toast==='function' && !G._seen2DFallback){ G._seen2DFallback=true; toast('🧭','המשחק עבר למצב תאימות כדי לא להיתקע. אפשר להמשיך לשחק.'); }
  }
  const rawEnterScene = (typeof enterScene==='function') ? enterScene : null;
  if(rawEnterScene && !window.__LM_ENTER_SCENE_SAFE_FALLBACK__){
    window.__LM_ENTER_SCENE_SAFE_FALLBACK__=true;
    enterScene = function(id,silent){
      if(typeof canUse3D==='function' && !canUse3D()) return enterScene2DFallback(id,silent);
      return rawEnterScene.apply(this, arguments);
    };
  }
  const rawShow3DError=(typeof show3DLoadError==='function')?show3DLoadError:null;
  show3DLoadError=function(){
    if(window.G && G.started){
      if(typeof toast==='function') toast('🧭','התלת־ממד לא נטען, עוברים למצב תאימות.');
      return enterScene2DFallback(G.scene||'alley', true);
    }
    if(rawShow3DError) return rawShow3DError.apply(this, arguments);
  };

  const rawNewGame=(typeof newGame==='function')?newGame:null;
  if(rawNewGame && !window.__LM_NEWGAME_SAFE_FALLBACK__){
    window.__LM_NEWGAME_SAFE_FALLBACK__=true;
    newGame=function(){
      // אם 3D זמין — השתמש בשרשרת המקורית כדי לשמור על כל wrappers/pacing.
      if(!(typeof canUse3D==='function') || canUse3D()) return rawNewGame.apply(this, arguments);
      // fallback: בנה state מלא במקום להיעצר לפני G.
      G = (typeof freshState==='function') ? freshState() : {};
      G.started=true; G.colorLevel=G.colorLevel||20;
      G._legacyAbilGrandfathered=true;
      if(typeof lmEnsureGameMode==='function') safe(()=>lmEnsureGameMode(G));
      if(typeof grantGear==='function') safe(()=>grantGear('brush_pink'));
      if(typeof applySettings==='function') safe(()=>applySettings());
      if(typeof applyWorldColor==='function') safe(()=>applyWorldColor());
      enterScene2DFallback('alley', true);
      if(!G.prologueSeen && typeof playPrologue==='function') safe(()=>playPrologue()); else if(typeof dlg==='function') safe(()=>dlg('d_opening'));
      if(typeof autosave==='function') safe(()=>autosave());
    };
  }

  const rawLoadFrom=(typeof loadFrom==='function')?loadFrom:null;
  if(rawLoadFrom && !window.__LM_LOAD_SAFE_FALLBACK__){
    window.__LM_LOAD_SAFE_FALLBACK__=true;
    loadFrom=function(n){
      const raw = (typeof storGet==='function'&&typeof slotKey==='function') ? storGet(slotKey(n)) : null;
      if(!raw) return false;
      try{
        const d=JSON.parse(raw);
        if(!d||!d.state||typeof d.state!=='object') throw new Error('state ריק או פגום');
        const next=decodeSave(raw);
        G=next;
        G.started=true;
        if(typeof applySettings==='function') applySettings();
        if(typeof applyWorldColor==='function') applyWorldColor();
        if(typeof canUse3D==='function' && !canUse3D()) enterScene2DFallback(G.scene||'alley', true); else if(typeof enterScene==='function') enterScene(G.scene||'alley', true);
        if(typeof showRecap==='function') showRecap();
        return true;
      }catch(e){ console.error('load failed:',e); if(typeof modal==='function') modal('טעינה נכשלה','<p>השמירה לא נטענה בצורה תקינה.</p>',[{t:'הבנתי'}]); return false; }
    };
  }

  function patchTitleButtons(){
    const btn=E('btn-new');
    if(btn && !btn.__lmFinalPatched){
      const c=btn.cloneNode(true); c.__lmFinalPatched=true; c.disabled=false; c.title='פותח אשף הגדרות לפני התחלת המשחק';
      c.addEventListener('click',()=>{ if(typeof SFX!=='undefined') SFX.click(); if(typeof openNewGameSetup==='function') openNewGameSetup(); });
      btn.parentNode.replaceChild(c,btn);
    }
    const cont=E('btn-continue');
    if(cont && !cont.__lmFinalPatched){
      const c=cont.cloneNode(true); c.__lmFinalPatched=true;
      c.addEventListener('click',()=>{ if(typeof SFX!=='undefined') SFX.click(); if(typeof storGet==='function'&&typeof slotKey==='function'&&!storGet(slotKey('auto'))){ if(typeof modal==='function') modal('אין עדיין שמירה','<p>התחילו משחק חדש, ואז נוכל להמשיך משם.</p>',[{t:'הבנתי'}]); return; } loadFrom('auto'); });
      cont.parentNode.replaceChild(c,cont);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>setTimeout(patchTitleButtons,0)); else setTimeout(patchTitleButtons,0);
  LM_EVERY(2500, patchTitleButtons, 'title-buttons');

  /* 2) Objective ויומן: תמיד למשוך את היעד האמיתי, גם בתחילת משחק */
  const rawObjectiveDetail = (typeof lmCurrentObjectiveDetail==='function') ? lmCurrentObjectiveDetail : null;
  if(rawObjectiveDetail && !window.__LM_OBJECTIVE_DETAIL_FINAL__){
    window.__LM_OBJECTIVE_DETAIL_FINAL__=true;
    lmCurrentObjectiveDetail=function(){
      if(window.G && G.started && typeof getCurrentObjective==='function'){
        const o=safe(()=>getCurrentObjective(), null);
        if(o && o.short){
          return {title:o.short||'היעד הנוכחי', next:o.text||o.short, where:o.scene?sceneTitle(o.scene):sceneTitle(G.scene), scene:o.scene||G.scene, why:'זה הצעד הבא שמקדם את הסיפור בלי לחשוף את ההמשך.', hint:'פתח מפה — רק מה שכבר נחשף יופיע בשם.'};
        }
      }
      return rawObjectiveDetail.apply(this, arguments);
    };
  }

  /* 3) No Spoilers קשיח בטאב ציוד ועץ יכולות */
  function isOwnedGear(id){ return !!(window.G && G.gear && G.gear[id]); }
  function isEquipped(id){ return !!(typeof hasGearEquipped==='function' ? hasGearEquipped(id) : false); }
  function linkDiscovered(l){ return l && Array.isArray(l.pair) && l.pair.some(id=>isOwnedGear(id)||isEquipped(id)); }
  function renderGearNoSpoilers(body){
    const shell=document.createElement('div'); shell.className='lm-soft-shell';
    const eq=el('div','card lm-hero-card','<div class="lm-hero-title">🎒 ציוד</div><p>רק ציוד שכבר מצאת או רעיון שנפתח דרך סיפור מוצג כאן. המשחק לא חושף ציוד עתידי מראש.</p>');
    for(const [slot,label] of [['tool','🖌️ כלי'],['wear','🧥 לבוש'],['anchor','💛 עוגן'],['cat','🐈 חתולי'],['cursed','🚫 מקולל']]){
      const id=G.equipped&&G.equipped[slot];
      if(id && typeof GEAR!=='undefined' && GEAR[id]){
        const g=GEAR[id];
        const row=el('div','lm-pill-card',`${g.icon} <b>${htmlEsc(g.name)}</b><br><small>${htmlEsc(label)} · ${htmlEsc(g.eff||g.desc||'')}</small>`);
        const b=el('button','pill','הסר'); tapBtn(b,()=>{ if(typeof unequipGear==='function') unequipGear(slot); if(typeof renderMenu==='function') renderMenu(); }); row.appendChild(b); eq.appendChild(row);
      } else eq.appendChild(el('div','lm-pill-card lm-hidden-future-box',`${label}<br><small>ריק כרגע</small>`));
    }
    shell.appendChild(eq);
    if(typeof SYMBOL_LINKS!=='undefined'){
      const active=(typeof activeLinks==='function')?activeLinks():[];
      const links=el('div','card','<h3>🔗 סמלים מחוברים</h3><p style="color:var(--paper-dim);font-size:.88em">שילובים מתגלים רק אחרי שמוצאים ציוד מתאים. אין כאן רשימת ספוילרים.</p>');
      const known=SYMBOL_LINKS.filter(linkDiscovered);
      if(!known.length) links.appendChild(el('div','lm-hidden-note','עדיין לא התגלו שילובים. הם יופיעו כאן אחרי שתמצא ציוד מתאים.'));
      known.forEach(l=>{
        const on=active.includes(l);
        const names=l.pair.map(id=>GEAR&&GEAR[id]?GEAR[id].icon+' '+GEAR[id].name:'?').join(' + ');
        links.appendChild(el('div','lm-pill-card '+(on?'link-on':''),`${l.icon} <b>${htmlEsc(l.name)}</b> ${on?'<span class="pill peace">פעיל</span>':''}<br><small>${htmlEsc(names)} — ${htmlEsc(l.desc)}</small>`));
      });
      shell.appendChild(links);
    }
    const owned=Object.keys((G&&G.gear)||{}).filter(id=>typeof GEAR!=='undefined'&&GEAR[id]);
    const inv=el('div','card','<h3>מה נמצא אצלך?</h3>');
    if(!owned.length) inv.appendChild(el('div','lm-hidden-note','עוד אין ציוד. המשחק לא יציג ציוד שעדיין לא נפתח.'));
    owned.forEach(id=>{
      const g=GEAR[id];
      const row=el('div','lm-pill-card',`${g.icon} <b>${htmlEsc(g.name)}</b><br><small>${htmlEsc(g.desc||'')}</small><br><small style="color:var(--cyan)">${htmlEsc(g.eff||'')}</small>`);
      const b=el('button',isEquipped(id)?'pill peace':'pill gold',isEquipped(id)?'מצויד ✓':'הצטייד');
      if(!isEquipped(id)) tapBtn(b,()=>{ if(typeof equipGear==='function') equipGear(id); if(typeof renderMenu==='function') renderMenu(); });
      row.appendChild(b); inv.appendChild(row);
    });
    shell.appendChild(inv);
    if(G.pacing&&G.pacing.blueprints){
      const bp=Object.keys(G.pacing.blueprints).filter(id=>G.pacing.blueprints[id] && GEAR && GEAR[id] && !G.gear[id]);
      if(bp.length){ const c=el('div','card','<h3>🧭 רעיונות לציוד שנפתחו</h3>'); bp.forEach(id=>{ const g=GEAR[id]; c.appendChild(el('div','lm-pill-card',`${g.icon} <b>${htmlEsc(g.name)}</b><br><small>רעיון נפתח — חפש בשוק כשתהיה מוכן.</small>`)); }); shell.appendChild(c); }
    }
    body.appendChild(shell);
  }

  function renderSkillsNoSpoilersFinal(body){
    const shell=el('div','lm-soft-shell','');
    shell.appendChild(el('div','card lm-hero-card',`<div class="lm-hero-title">🌳 עץ יכולות</div><p>רק יכולות שנלמדו או זמינות עכשיו מוצגות בשם. יכולות עתידיות מוסתרות עד שהמשחק מגיע אליהן.</p><p><b style="color:var(--gold)">נקודות פנויות: ${G.sp||0}</b></p>`));
    const roster=(G.party||['eilam']).concat(((G.bench||[]).filter(id=>!(G.party||[]).includes(id))));
    if(typeof skillTreeChar==='undefined' || !roster.includes(skillTreeChar)) skillTreeChar=roster[0]||'eilam';
    const picker=el('div','char-picker','');
    roster.forEach(id=>{ const c=CHARS[id]; if(!c) return; const b=el('button','char-tab'+(skillTreeChar===id?' on':''),`${c.face} ${htmlEsc(c.name)}`); tapBtn(b,()=>{ skillTreeChar=id; if(typeof renderMenu==='function') renderMenu(); }); picker.appendChild(b); });
    shell.appendChild(picker);
    const c=CHARS[skillTreeChar];
    if(c&&c.abil){
      const card=el('div','card',`<h3>${c.face} ${htmlEsc(c.name)} — מסלול אישי</h3>`);
      const map=el('div','lm-skill-map',''); let hidden=0;
      c.abil.forEach(a=>{
        const owned=(typeof isAbilKnown==='function')?isAbilKnown(a):false;
        const can=(typeof canLearnAbil==='function')?canLearnAbil(skillTreeChar,a):false;
        if(!owned && !can){ hidden++; return; }
        const node=el('div','lm-skill-node '+(owned?'owned':'next'),`<b>${owned?'✅':'◻️'} ${a.icon} ${htmlEsc(a.name)}</b><br><small>${htmlEsc(a.desc||'')}</small>${!owned?`<br><small style="color:var(--gold)">${(typeof abilLearnCost==='function'?abilLearnCost(a):1)} נקודת יכולת</small>`:''}`);
        if(!owned){ const b=el('button','buy','למד'); tapBtn(b,()=>{ if(typeof learnAbil==='function' && learnAbil(skillTreeChar,a.id) && typeof renderMenu==='function') renderMenu(); }); node.appendChild(b); }
        map.appendChild(node);
      });
      if(hidden) map.appendChild(el('div','lm-skill-node hidden-future lm-hidden-future-box',`<b>🔒 ${hidden===1?'יכולת עתידית':'יכולות עתידיות'}</b><br><small>תיחשף בהמשך הסיפור/הרמה. בלי ספוילרים.</small>`));
      card.appendChild(map); shell.appendChild(card);
    }
    if(skillTreeChar==='eilam' && typeof SKILLS!=='undefined'){
      ['p','r','n'].forEach(br=>{
        const B=SKILLS[br]; if(!B) return; const card=el('div','card',`<h3>${B.icon} ${htmlEsc(B.name)}</h3>`); const map=el('div','lm-skill-map',''); let hidden=0;
        B.nodes.forEach(nd=>{
          const owned=typeof hasSkill==='function'&&hasSkill(nd.id); const reqOk=!nd.req || (typeof hasSkill==='function'&&hasSkill(nd.req)); const can=!owned&&reqOk&&(G.sp||0)>=nd.cost;
          if(!owned && !reqOk){ hidden++; return; }
          const node=el('div','lm-skill-node '+(owned?'owned':can?'next':'locked'),`<b>${owned?'✅':can?'◻️':'🔒'} ${htmlEsc(nd.name)}</b><br><small>${htmlEsc(nd.desc||'')}</small>${!owned?`<br><small style="color:var(--gold)">${nd.cost} נקודות</small>`:''}`);
          if(!owned){ const b=el('button','buy',can?'רכישה':'אין מספיק נקודות'); b.disabled=!can; tapBtn(b,()=>{G.sp-=nd.cost;G.skills[nd.id]=true;if(typeof toast==='function')toast(B.icon,'נלמד: '+nd.name);if(typeof renderMenu==='function')renderMenu();if(typeof autosave==='function')autosave();}); node.appendChild(b); }
          map.appendChild(node);
        });
        if(hidden) map.appendChild(el('div','lm-skill-node hidden-future lm-hidden-future-box','<b>🔒 המשך הענף</b><br><small>המשך הענף ייחשף אחרי התקדמות. בלי שמות עתידיים.</small>'));
        card.appendChild(map); shell.appendChild(card);
      });
    }
    body.appendChild(shell);
  }
  function patchMenuRender(){ if(typeof MENU_RENDER!=='undefined'){ MENU_RENDER.gear=renderGearNoSpoilers; MENU_RENDER.skills=renderSkillsNoSpoilersFinal; } }
  patchMenuRender(); setTimeout(patchMenuRender,0);

  /* 4) DBT כמיני־גיים עם משמעות: מצב → כלי → תגובת דמות → תוצאה */
  if(typeof startDBTMiniGame==='function' && typeof DBT_CONTEXTS!=='undefined' && typeof DBT_TOOLS!=='undefined' && !window.__LM_DBT_GAME_FINAL__){
    window.__LM_DBT_GAME_FINAL__=true;
    startDBTMiniGame=function(contextId,onDone){
      ensureRuntime(); const ctx=DBT_CONTEXTS[contextId]||DBT_CONTEXTS.fred; const best=ctx.best;
      const fitText={pause:'עוזר כשהתגובה הראשונה חזקה מדי.',facts:'עוזר כשמחשבות הופכות להוכחות.',wise:'עוזר כשצריך להחזיק שני דברים יחד.',boundary:'עוזר כשצריך משפט קצר וברור.',effective:'עוזר כשצריך לבחור מה מקדם עכשיו.'};
      let html=`<div class="lm-dbt-mini-panel"><div class="lm-dbt-situation"><b>המצב:</b><br>${htmlEsc(ctx.setup)}</div><div class="lm-dbt-result"><b>המטרה:</b><br>לבחור כלי שמקדם את השיחה בלי לתת לרגש לנהל את כל החדר.</div><div class="dbt-tool-grid">`;
      Object.keys(DBT_TOOLS).forEach(k=>{ const t=DBT_TOOLS[k]; html+=`<button class="dbt-tool-btn ${k===best?'lm-recommended':''}" data-tool="${htmlEsc(k)}"><b>${t.icon} ${htmlEsc(t.name)}</b><br><small>${htmlEsc(t.desc)}</small><span class="lm-tool-fit">${htmlEsc(fitText[k]||'')}</span></button>`; });
      html+=`</div><p class="dbt-mini-note">מיני־גיים סיפורי בלבד. לא טיפול ולא ייעוץ רפואי.</p></div>`;
      if(typeof modal==='function') modal('🧠 '+ctx.title, html, [{t:'חזרה'}]);
      setTimeout(()=>{
        document.querySelectorAll('.dbt-tool-btn').forEach(btn=>{
          tapBtn(btn,()=>{
            const tool=btn.getAttribute('data-tool'); const good=tool===best; const toolName=DBT_TOOLS[tool]?DBT_TOOLS[tool].name:'כלי';
            const modalEl=E('modal'); if(modalEl) modalEl.classList.add('hidden');
            ensureRuntime(); G.dbt.done[contextId]=true; G.dbt.tools[tool]=(G.dbt.tools[tool]||0)+1; G.dbt.contextResults[contextId]={tool,good,at:Date.now()};
            if(typeof addAnx==='function') addAnx(good?-8:-3);
            if(typeof qStart==='function') qStart('q_dbt_intro');
            if(typeof qDone==='function' && Object.keys(G.dbt.done).length>=2 && G.quests.q_dbt_intro!=='done') qDone('q_dbt_intro');
            logCity('🧠','אורי בחר '+toolName+' מול '+(ctx.title||'שיחה קשה')+'. הבחירה נרשמה במחברת.');
            if(typeof toast==='function') toast('🧠', good?'כלי מדויק: '+toolName:'כלי חלקי אבל מועיל: '+toolName, 'quest');
            const response = good ? ctx.win : ctx.miss;
            const after = good ? 'הכלי הזה יופיע כפתרון חזק יותר בשיחות דומות בהמשך.' : 'לא נתקעת. גם בחירה חלקית מקדמת את השיחה.';
            if(typeof say==='function') say([{s:'dbt',t:response},{s:'dbt',t:after}],()=>{ if(typeof onDone==='function') onDone(good,tool); if(typeof updateObjective==='function') updateObjective(); if(typeof autosave==='function') autosave(); });
            else { if(typeof onDone==='function') onDone(good,tool); if(typeof autosave==='function') autosave(); }
          });
        });
      },0);
    };
  }

  /* 5) דמויות מקבלות תפקיד ברור בסצנה/מפה */
  function patchHotspotPurposes(){
    if(typeof SCENES==='undefined') return;
    const purpose={
      dan:'💛 קשר/רמז', adi:'🎯 משימה', pablo:'🐈 כאוס', latifa:'👁️ אמת', andy_m:'🧠 כלי', andy:'🧠 כלי', shosh:'🧱 גבול', chen:'🧱 גבול', ariela:'🌹 שיחה', alisa:'💬 קשר', yechiel_robot:'🤖 רמז', yechiel_l:'🏢 משימה', former_friend:'🌾 זיכרון', kibbutz_friend:'🌾 זיכרון'
    };
    Object.values(SCENES).forEach(sc=>(sc.hotspots||[]).forEach(h=>{
      if(!h || h._lmPurposePatched) return;
      const p=purpose[h.id] || (h.kind==='fight'?'⚔️ קרב':h.kind==='shop'?'🛒 חנות':h.kind==='exit'?'🗺️ מעבר':h.kind==='mural'?'🎨 אמנות':h.kind==='ex'&&/eye|ארון|פח|שלט|mail|bin|cabinet/i.test(h.id+' '+h.label)?'👁️ אמנות':null);
      if(p && h.label && !h.label.includes('·')){ h.label = p+' · '+h.label; h._lmPurposePatched=true; }
    }));
  }
  patchHotspotPurposes();

  /* 6) פחים/ארונות חשמל — יותר אישיות, פחות פעולה גנרית */
  const surfacePersonality={
    'קופסת הצנרת בסמטה':'היא נראית כאילו כל העיר עוברת דרכה ואף אחד לא אומר לה תודה.',
    'שלט המחיר בשוק':'הוא משנה מספרים כל היום, אבל אף אחד לא רואה אותו באמת.',
    'ארון החשמל ליד השעון':'הוא מזמזם כאילו יש לו סוד, או לפחות ועד בית.',
    'פח הגג':'הוא רואה את כל הרחוב מלמעלה ומתנהג כאילו זה לא מרגש אותו.',
    'פח':'אפילו פח יכול להרגיש שקוף בעיר שמוחקת הכול.',
    'ארון':'מתכת אפורה היא הזמנה לצבע, גם אם העירייה לא מסכימה.'
  };
  if(typeof placeEye==='function' && !window.__LM_PLACE_EYE_PERSONALITY_FINAL__){
    window.__LM_PLACE_EYE_PERSONALITY_FINAL__=true;
    const rawPlaceEye=placeEye;
    placeEye=function(label, spotId){
      if(window.G && (!G.inv || !G.inv.eye_stickers || G.inv.eye_stickers<=0)){ G.inv=G.inv||{}; G.inv.eye_stickers=1; if(typeof toast==='function') toast('👁️','מדבקת חירום נמצאה בכיס. המשחק לא יתקע אותך בגלל מלאי.'); }
      const before=G&&G.eyesPlaced||0; const r=rawPlaceEye.apply(this, arguments);
      if(window.G && (G.eyesPlaced||0)>before){
        const key=Object.keys(surfacePersonality).find(k=>String(label||'').includes(k));
        const text=key?surfacePersonality[key]:'העיר קיבלה עוד עין קטנה במקום שמישהו חשב שלא יסתכלו עליו.';
        logCity('👁️', text);
        if(typeof journal==='function') journal('אמנות רחוב: '+label+' — '+text);
      }
      return r;
    };
  }

  /* 7) סיכום אזור/משימה אחרי התקדמות, בלי לעצור קרב */
  function showAreaSummary(title, lines){
    if(!window.G) return;
    const key='summary_'+title;
    if(G.experience&&G.experience[key]) return;
    G.experience=G.experience||{}; G.experience[key]=true;
    if(window.LM57W){ if(/ השתנה$/.test(title)) LM57W.stamp(title); logCity('✅',/ השתנה$/.test(title)?'הצבע חזר: '+title.replace(/ השתנה$/,''):'סיימנו: '+title); return; } // 0.57: a note on the way, not a window
    const html=`<div class="lm-area-summary-card"><b>${htmlEsc(title)}</b><div class="lm-mini-grid">${lines.map(x=>`<div class="lm-pill-card">${htmlEsc(x)}</div>`).join('')}</div></div>`;
    const inCombat=document.body.classList.contains('in-combat') || (E('combat-screen')&&!E('combat-screen').classList.contains('hidden'));
    const inDialog=E('dialog-layer') && !E('dialog-layer').classList.contains('hidden');
    if(!inCombat && !inDialog && typeof modal==='function') setTimeout(()=>modal('סיכום אזור',html,[{t:'להמשיך'}]),350);
    else if(typeof toast==='function') toast('✅',title+' — סיכום נרשם ביומן.','quest');
    logCity('✅',title+' — '+lines.join(' · '));
  }
  if(typeof qDone==='function' && !window.__LM_QDONE_SUMMARY_FINAL__){
    const rawQDone=qDone; window.__LM_QDONE_SUMMARY_FINAL__=true;
    qDone=function(id){
      const before=window.G&&G.quests&&G.quests[id];
      const r=rawQDone.apply(this, arguments);
      if(before!=='done'){
        const Q=(typeof QUESTS!=='undefined'&&QUESTS[id])?QUESTS[id]:null;
        if(Q) showAreaSummary(Q.name, ['המשימה הושלמה', 'העיר זוכרת את הפעולה', 'הצעד הבא מופיע בבאנר היעד']);
      }
      return r;
    };
  }
  if(typeof addArt==='function' && !window.__LM_ART_SUMMARY_FINAL__){
    const rawAddArt=addArt; window.__LM_ART_SUMMARY_FINAL__=true;
    addArt=function(id,amount,reason){
      const before=(typeof artLevel==='function')?artLevel(id||G.scene):0;
      const r=rawAddArt.apply(this, arguments);
      const after=(typeof artLevel==='function')?artLevel(id||G.scene):before;
      if(after>=100 && before<100) showAreaSummary(sceneTitle(id||G.scene)+' השתנה', ['האזור הגיע לנראות מלאה', 'NPCs עשויים להגיב אחרת', 'סקיצות ותגובות עיר נפתחו בלי לחשוף אזורים עתידיים']);
      return r;
    };
  }

  /* 8) תיקון טיפ הקרב הראשון אחרי בניית הקרב */
  if(typeof battle==='function' && !window.__LM_BATTLE_TIP_FINAL__){
    const rawBattle=battle; window.__LM_BATTLE_TIP_FINAL__=true;
    battle=function(){
      const r=rawBattle.apply(this, arguments);
      safe(()=>{
        if(window.CB && CB.boss && CB.boss.id==='malbin'){
          const log=E('combat-log');
          if(log) log.innerHTML = log.innerHTML.replace(/נסו 'דיבור' ו'שחזור' כדי להבין אותו[^<]*/g,'בקרב הראשון יש שלוש פעולות בלבד: דיבור, התקפה ומגן.');
        }
      });
      return r;
    };
  }

  setTimeout(()=>{ patchMenuRender(); patchHotspotPurposes(); },0);
})();
