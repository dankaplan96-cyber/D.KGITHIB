
(function(){
  'use strict';
  if(window.__LM_EXPERIENCE_DEPTH_NOSPOILERS__) return;
  window.__LM_EXPERIENCE_DEPTH_NOSPOILERS__ = true;

  function lmSafe(fn){ try{return fn();}catch(e){ console.warn('[LM UX pass]', e); return null; } }
  function lmEnsure(){
    if(!window.G) return;
    G.experience = G.experience || {};
    G.cityLog = G.cityLog || [];
    G.relationships = G.relationships || {};
    G.discovery = G.discovery || { mapHintsSeen:{}, revealedCodex:{} };
    G.dbt = G.dbt || {done:{}, tools:{}};
  }
  function lmLogCity(icon, text){
    if(!window.G) return;
    lmEnsure();
    const key = icon+'|'+text;
    if(G.cityLog.some(e=>e.key===key)) return;
    G.cityLog.unshift({key, icon, text, at:Date.now(), scene:G.scene});
    G.cityLog = G.cityLog.slice(0,10);
  }
  function lmSceneName(scene){
    if(typeof sceneDistrict==='function' && typeof districtName==='function') return districtName(sceneDistrict(scene||G.scene));
    return scene||'';
  }
  function lmOpenMapTo(scene){
    const targetScene = scene || (lmCurrentObjectiveDetail().scene);
    if(typeof openMap==='function') openMap();
    if(targetScene && typeof toast==='function') setTimeout(()=>toast('🧭','חפש במפה את היעד: '+lmSceneName(targetScene)),150);
  }
  window.lmOpenMapTo = lmOpenMapTo;

  function lmCurrentObjectiveDetail(){
    if(typeof storyObjectiveDetail17==='function')return storyObjectiveDetail17();
    if(!window.G) return {title:'עדיין לא התחיל', next:'לחץ על משחק חדש והתחל את הסיפור.', where:'מסך פתיחה', hint:'אפשר לשנות הגדרות לפני ההתחלה.'};
    lmEnsure();
    if(!G.started) return {title:'לפני שנכנסים לעיר', next:'התחל משחק חדש ובחר את סגנון החוויה.', where:'מסך פתיחה', hint:'הבחירות הן נגישות וקצב — לא ספוילרים.'};
    if(!hasFlag('beat_malbin')) return {title:'הקיר הראשון', next:'גש לקיר הגדול בסמטה והתמודד עם סיד — מוחק הצבע.', where:'סמטת הציורים', scene:'alley', why:'זה הקרב שמלמד דיבור, התקפה והגנה.', hint:'בקרב הראשון אין צורך במערכות מתקדמות.'};
    if(G.quests && G.quests.q_eyes==='active' && (G.eyesPlaced||0)<5) return {title:'העין הראשונה מתפשטת', next:'הדבק עיניים על פחים, ארונות חשמל ושלטים.', where:'השוק או הסמטה', scene:(G.scene==='market'?'market':'alley'), why:'כל עין משנה את הנראות של העיר ופותחת תגובות חדשות.', hint:'חפש סימון 👁️. אם חסרה מדבקה, המשחק ימצא פתרון ולא יתקע.'};
    if(G.quests && G.quests.q_art_surfaces==='active') return {title:'עיר שמתחילה להסתכל בחזרה', next:'מצא עוד משטחי אמנות אמיתיים: פחים, ארונות חשמל, תיבות דואר ושלטים.', where:'אזורים שכבר פתוחים', scene:G.scene, why:'פעולות אמנות בונות את העיר ולא רק נותנות פרס.', hint:'אין צורך לקנות ציוד בשביל זה.'};
    if(G.quests && G.quests.q_mirrors==='active' && (G.mirrorsPlaced||0)<4) return {title:'המראות', next:'הצב מראות בנקודות המתאימות כדי לגרום לעיר לראות את עצמה.', where:'שוק/סמטה/אזורים פתוחים', scene:G.scene, why:'מראות פותחות תגובות ודיאלוגים אחרים.', hint:'חפש סימון 🪞.'};
    if(G.quests && G.quests.q_dbt_intro==='active') return {title:'כלים של אסף', next:'השתמש בכלי DBT בשיחה קשה אחת נוספת.', where:'דמויות משפחה/קיבוץ/אפר', scene:G.scene, why:'הכלים משנים דיאלוגים ומורידים חרדה — לא עוד כפתור קרב.', hint:'לא כל רגש הוא פקודה.'};
    if(G.quests && G.quests.q_kibbutz==='active'){
      if(!hasFlag('kibbutz_friend_spoken')) return {title:'הקיבוץ שלא הזמין', next:'דבר עם הגיל.', where:'הקיבוץ', scene:'kibbutz', why:'המטרה היא לא לקבל אישור מהקבוצה, אלא לצאת משם שלם יותר.', hint:'נסה כלי DBT אם השיחה נתקעת.'};
      if(!hasFlag('res_kibbutz_group')) return {title:'הקבוצה', next:'פגוש את הקבוצה והשתמש בדיבור/DBT לפני כוח.', where:'הקיבוץ', scene:'kibbutz', why:'זה בוס רגשי, לא רק קרב HP.', hint:'גבול קצר יכול להיות חזק יותר מהתקפה.'};
    }
    if(typeof getCurrentObjective==='function'){
      const o=getCurrentObjective();
      if(o) return {title:o.short||'היעד הנוכחי', next:o.text||'המשך לפי הסימון במפה.', where:o.scene?lmSceneName(o.scene):lmSceneName(G.scene), scene:o.scene||G.scene, why:'זה הצעד הבא שמקדם את הסיפור בלי לחשוף את ההמשך.', hint:'פתח מפה — רק אזורים שכבר נחשפו יופיעו בשם.'};
    }
    const active=Object.keys(G.quests||{}).find(q=>G.quests[q]==='active' && QUESTS[q]);
    if(active){ const Q=QUESTS[active]; return {title:Q.name, next:Q.hint||Q.desc||'בדוק את האזור הנוכחי ודבר עם דמויות שסומנו.', where:lmSceneName(G.scene), scene:G.scene, why:'משימה פעילה שכבר פתחת.', hint:'דמויות רקע לא יופיעו כמטרה אם אין להן המשך.'}; }
    return {title:'העיר פתוחה', next:'חפש סימון פעיל במפה או דבר עם רון לקבלת כיוון.', where:lmSceneName(G.scene), scene:G.scene, why:'אין כרגע משימה דחופה — אפשר להעמיק בעיר.', hint:'לחיצה על היעד מציגה פירוט.'};
  }
  window.lmCurrentObjectiveDetail = lmCurrentObjectiveDetail;

  function lmShowWhatNow(){
    if(typeof STORY17!=='undefined' && window.lmShowWhatNow!==lmShowWhatNow)return window.lmShowWhatNow();
    const o=lmCurrentObjectiveDetail();
    const html = `<div class="lm-hero-card">
      <div class="lm-hero-title">🧭 ${esc(o.title||'מה עכשיו?')}</div>
      <div class="lm-next-step"><b>הצעד הבא:</b><br>${esc(o.next||'המשך לחקור.')}</div>
      <div class="lm-mini-grid">
        <div class="lm-pill-card"><b>📍 איפה?</b><br><small>${esc(o.where||lmSceneName(G&&G.scene))}</small></div>
        <div class="lm-pill-card"><b>למה זה חשוב?</b><br><small>${esc(o.why||'זה מקדם את המשחק בלי לחשוף את מה שיגיע אחר כך.')}</small></div>
        <div class="lm-pill-card"><b>💡 רמז</b><br><small>${esc(o.hint||'חפש נקודה פעילה או דמות עם תפקיד.')}</small></div>
      </div>
    </div>`;
    if(typeof modal==='function') modal('מה עכשיו?', html, [{t:'פתח מפה', primary:true, fn:()=>lmOpenMapTo(o.scene)}, {t:'סגור'}]);
    else alert((o.title||'מה עכשיו?')+'\n'+(o.next||''));
  }
  window.lmShowWhatNow = lmShowWhatNow;

  // Objective detail is opened from the objective banner or the existing quest menu.
  // No floating duplicate button and no periodic recreation task.

  function lmQuestSteps(q){
    const steps=[];
    if(q==='q_eyes'){
      steps.push({t:'לקבל מיערה את העין הראשונה', done:G.quests.q_eyes==='active'||G.quests.q_eyes==='done'||(G.eyesPlaced||0)>0});
      steps.push({t:'להדביק עיניים על משטחי רחוב', now:G.quests.q_eyes==='active'&&(G.eyesPlaced||0)<5, done:(G.eyesPlaced||0)>=5});
      steps.push({t:'לתת לעיר להגיב למה שהשתנה', done:G.quests.q_eyes==='done'});
    } else if(q==='q_mirrors'){
      steps.push({t:'למצוא משטח מתאים למראה', done:(G.mirrorsPlaced||0)>0});
      steps.push({t:'להציב 4 מראות בעיר', now:G.quests.q_mirrors==='active'&&(G.mirrorsPlaced||0)<4, done:(G.mirrorsPlaced||0)>=4});
      steps.push({t:'לחזור לדמות שנתנה את הכיוון', done:G.quests.q_mirrors==='done'});
    } else if(q==='q_art_surfaces'){
      steps.push({t:'למצוא פח/ארון חשמל/שלט עם סימון 👁️', now:true});
      steps.push({t:'להשאיר עקבות בעיר בלי לקבל ציוד מוקדם מדי', done:G.quests.q_art_surfaces==='done'});
    } else if(q==='q_dbt_intro'){
      const count=Object.keys((G.dbt&&G.dbt.done)||{}).length;
      steps.push({t:'להשתמש בכלי DBT ראשון בשיחה קשה', done:count>=1});
      steps.push({t:'להשתמש בכלי נוסף בהקשר אחר', now:count<2, done:count>=2});
    } else if(q==='q_kibbutz'){
      steps.push({t:'לקרוא את לוח המודעות בלי להפוך אותו לגזר דין', done:hasFlag('kibbutz_dining_seen')||hasFlag('kibbutz_friend_spoken')});
      steps.push({t:'לדבר עם גיל', now:!hasFlag('kibbutz_friend_spoken'), done:hasFlag('kibbutz_friend_spoken')});
      steps.push({t:'לפגוש את הקבוצה עם גבול, לא עם בקשת אישור', now:hasFlag('kibbutz_friend_spoken')&&!hasFlag('res_kibbutz_group'), done:hasFlag('res_kibbutz_group')});
    }
    return steps;
  }
  function lmStepHTML(steps){
    if(!steps || !steps.length) return '';
    return `<div class="lm-step-list">${steps.map((s,i)=>`<div class="lm-step ${s.done?'done':s.now?'now':''}"><span class="dot">${s.done?'✓':s.now?'•':i+1}</span><span>${esc(s.t)}</span></div>`).join('')}</div>`;
  }

  function lmKnownCharPurpose(){
    const data = [
      ['dan','רון','עוגן רגשי, רמזים וכיוון כשלא ברור מה הצעד הבא.'],
      ['adi','יערה','פותחת את פעולת העיניים ודוחפת אמת בלי פילטר.'],
      ['andy','אסף','פותח כלי DBT ושיחות שמורידות חרדה.'],
      ['shosh','דליה','משימת גבול סביב אשמה ופסיביות.'],
      ['chen','סיון','משימת גבול סביב הצטרפות ודריסת מרחב.'],
      ['ariela','דפנה','משימת היעדרות וחוסר ודאות.'],
      ['pablo','פיץ','כאוס שימושי, תגובות והפתעות קטנות.'],
      ['latifa','ניקס','חשיפת אמת וחולשות.']
    ];
    return data.filter(([id])=> (typeof inParty==='function'&&inParty(id)) || hasFlag('met_'+id) || hasFlag('bond_'+id));
  }

  function lmRenderSmartQuests(body){
    lmEnsure();
    const shell=el('div','lm-soft-shell','');
    const o=lmCurrentObjectiveDetail();
    const hero=el('div','card lm-hero-card',`<div class="lm-hero-title">🧭 ${esc(o.title)}</div>
      <div class="lm-next-step"><b>הצעד הבא:</b><br>${esc(o.next)}</div>
      <div class="lm-mini-grid">
        <div class="lm-pill-card"><b>📍 מיקום</b><br><small>${esc(o.where||'')}</small></div>
        <div class="lm-pill-card"><b>משמעות</b><br><small>${esc(o.why||'מוביל את המשחק בלי לחשוף את ההמשך.')}</small></div>
        <div class="lm-pill-card"><b>רמז</b><br><small>${esc(o.hint||'חפש סימון פעיל או דמות עם תפקיד.')}</small></div>
      </div>`);
    const ar=el('div','lm-action-row','');
    const bm=el('button','primary','פתח מפה'); tapBtn(bm,()=>lmOpenMapTo(o.scene)); ar.appendChild(bm);
    hero.appendChild(ar); shell.appendChild(hero);

    const active=Object.keys(G.quests||{}).filter(q=>G.quests[q]==='active' && QUESTS[q]);
    const qCard=el('div','card','<h3>📓 משימות שנפתחו</h3>');
    if(!active.length) qCard.appendChild(el('div','lm-hidden-note','אין כרגע משימה פעילה. המשחק לא יציג מראש משימות עתידיות.'));
    active.forEach(q=>{
      const Q=QUESTS[q];
      let progress='';
      if(q==='q_eyes') progress=` <span class="pill">${G.eyesPlaced||0}/5</span>`;
      if(q==='q_mirrors') progress=` <span class="pill">${G.mirrorsPlaced||0}/4</span>`;
      const item=el('div','lm-pill-card',`<b>${Q.icon} ${esc(Q.name)}</b>${progress}<br><small>${esc(Q.desc||'')}</small>${lmStepHTML(lmQuestSteps(q))}`);
      qCard.appendChild(item);
    });
    shell.appendChild(qCard);

    const chars=lmKnownCharPurpose();
    if(chars.length){
      const c=el('div','card','<h3>💬 עם מי יש סיבה לדבר?</h3>');
      const grid=el('div','lm-mini-grid','');
      chars.forEach(([id,name,purpose])=>grid.appendChild(el('div','lm-pill-card',`<b>${esc(name)}</b><br><small>${esc(purpose)}</small>`)));
      c.appendChild(grid); shell.appendChild(c);
    }
    if(G.dbt && (Object.keys(G.dbt.done||{}).length || hasFlag('met_andy') || (typeof inParty==='function'&&inParty('andy')))){
      const d=el('div','card','<h3>🧠 כלי DBT שנפתחו</h3><p style="color:var(--paper-dim);font-size:.88em">כלים קצרים שמשנים שיחה. זה לא טיפול, אלא מכניקה סיפורית של בחירה.</p>');
      const tools = (typeof DBT_TOOLS!=='undefined') ? DBT_TOOLS : {};
      Object.keys(tools).forEach(k=>{
        const learned=(G.dbt.tools&&G.dbt.tools[k]);
        d.appendChild(el('span','lm-dbt-tool '+(learned?'learned':''),`${tools[k].icon} ${esc(tools[k].name)}${learned?' ✓':''}`));
      });
      const practice=el('div','lm-action-row','');
      const btn=el('button','primary','תרגול קצר עם אסף');
      tapBtn(btn,()=>{ if(typeof startDBTMiniGame==='function') startDBTMiniGame('fred'); });
      practice.appendChild(btn); d.appendChild(practice); shell.appendChild(d);
    }
    if(G.cityLog && G.cityLog.length){
      const cl=el('div','card','<h3>🏙️ העיר מגיבה</h3>');
      const feed=el('div','lm-city-feed','');
      G.cityLog.slice(0,5).forEach(e=>feed.appendChild(el('div','lm-event',`${e.icon||'🏙️'} ${esc(e.text)}`)));
      cl.appendChild(feed); shell.appendChild(cl);
    }
    const done=Object.keys(G.quests||{}).filter(q=>G.quests[q]==='done' && QUESTS[q]);
    if(done.length){
      const d=el('div','card','<h3>✅ דברים שכבר קרו</h3>');
      done.slice(0,6).forEach(q=>{ const Q=QUESTS[q]; d.appendChild(el('div','lm-pill-card',`${Q.icon} <b>${esc(Q.name)}</b><br><small>הושלם</small>`)); });
      if(done.length>6) d.appendChild(el('div','lm-hidden-note',`ועוד ${done.length-6} משימות הושלמו. לא מוצגות כאן רשימות ענק.`));
      shell.appendChild(d);
    }
    body.appendChild(shell);
  }

  function lmIsSpoilerSketch(id){
    const known=(G.sketchbook&&G.sketchbook.entries&&G.sketchbook.entries[id]);
    return !known;
  }
  function lmRenderGalleryNoSpoilers(body){
    lmEnsure();
    const shell=el('div','lm-soft-shell','');
    const intro=el('div','card lm-hero-card','<div class="lm-hero-title">🖼️ הסקצ׳בוק של אורי</div><p>רק דברים שכבר פגשת, ציירת או הבנת יופיעו כאן. שום אזור, בוס או דמות עתידיים לא נחשפים מראש.</p>');
    shell.appendChild(intro);
    const gal=G.gallery||[];
    const gcard=el('div','card','<h3>🎨 עקבות שהשארת בעיר</h3>');
    if(!gal.length) gcard.appendChild(el('div','lm-hidden-note','עוד אין עקבות. הדבק עין, הצב מראה או שנה פינה בעיר.'));
    gal.forEach(e=>gcard.appendChild(el('div','lm-pill-card',`<b>${esc(e.title)}</b><br><small style="font-style:italic">${esc(e.note||'')}</small><br><small>📍 ${esc(e.where||'')}</small>`)));
    shell.appendChild(gcard);
    if(typeof SKETCH_ENTRIES!=='undefined'){
      const known=(G.sketchbook&&G.sketchbook.entries)||{};
      const ids=Object.keys(SKETCH_ENTRIES).filter(id=>known[id]);
      const sk=el('div','card','<h3>📓 סקיצות שנפתחו</h3>');
      if(!ids.length) sk.appendChild(el('div','lm-hidden-note','דפים ריקים מחכים לדברים שעוד תפגשו בדרך.'));
      ids.forEach(id=>{ const e=SKETCH_ENTRIES[id]; sk.appendChild(el('div','sketch-entry',`<div class="sketch-head">${e.icon} <b>${esc(e.title)}</b> <small>· ${esc(e.type||'')}</small></div><div class="sketch-body"><p style="font-style:italic">"${esc(e.sketch||'')}"</p>${e.eilam?`<p style="color:var(--cyan);font-size:.85em">🎨 אורי: ${esc(e.eilam)}</p>`:''}${e.dan?`<p style="color:var(--red);font-size:.85em">❤️ רון: ${esc(e.dan)}</p>`:''}</div>`)); });
      shell.appendChild(sk);
    }
    if(G.cityLog&&G.cityLog.length){
      const cl=el('div','card','<h3>🏙️ תגובות עיר</h3>');
      G.cityLog.slice(0,8).forEach(e=>cl.appendChild(el('div','lm-pill-card',`${e.icon||'🏙️'} ${esc(e.text)}`)));
      shell.appendChild(cl);
    }
    body.appendChild(shell);
  }

  function lmRenderSkillsNoSpoilers(body){
    const shell=el('div','lm-soft-shell','');
    shell.appendChild(el('div','card lm-hero-card',`<div class="lm-hero-title">🌳 עץ יכולות</div><p>העץ מציג רק את מה שאתה יודע ואת הצעד הבא. יכולות עתידיות מוסתרות כדי לא לחשוף מה מחכה בהמשך.</p><p><b style="color:var(--gold)">נקודות פנויות: ${G.sp||0}</b></p>`));
    const roster=(G.party||['eilam']).concat((G.bench||[]).filter(id=>!(G.party||[]).includes(id)));
    if(!roster.includes(skillTreeChar)) skillTreeChar=roster[0]||'eilam';
    const picker=el('div','char-picker','');
    roster.forEach(id=>{ const c=CHARS[id]; if(!c) return; const b=el('button','char-tab'+(skillTreeChar===id?' on':''),`${c.face} ${esc(c.name)}`); tapBtn(b,()=>{skillTreeChar=id; renderMenu();}); picker.appendChild(b); });
    shell.appendChild(picker);
    const c=CHARS[skillTreeChar];
    if(c && c.abil){
      const card=el('div','card',`<h3>${c.face} ${esc(c.name)} — מסלול פעיל</h3>`);
      const map=el('div','lm-skill-map','');
      let lastKnown=-1;
      c.abil.forEach((a,i)=>{ if(isAbilKnown(a)) lastKnown=i; });
      const revealUntil=Math.min(c.abil.length-1, Math.max(0,lastKnown+1));
      c.abil.forEach((a,i)=>{
        if(i>revealUntil) return;
        const owned=isAbilKnown(a), can=canLearnAbil(skillTreeChar,a), cost=abilLearnCost(a);
        const node=el('div','lm-skill-node '+(owned?'owned':can?'next':''),`<b>${owned?'✅':can?'◻️':'🔒'} ${a.icon} ${esc(a.name)}</b><br><small>${esc(a.desc)}</small>${!owned?`<br><small style="color:var(--gold)">${cost} נקודת יכולת</small>`:''}`);
        if(!owned){ const b=el('button','buy',can?'למד':'נעול כרגע'); b.disabled=!can; tapBtn(b,()=>{ if(learnAbil(skillTreeChar,a.id)) renderMenu(); }); node.appendChild(b); }
        map.appendChild(node);
      });
      if(revealUntil < c.abil.length-1) map.appendChild(el('div','lm-skill-node hidden-future','<b>🔒 יכולת עתידית</b><br><small>תיחשף כשתתקדם בסיפור או ברמה. בלי ספוילרים.</small>'));
      card.appendChild(map); shell.appendChild(card);
    }
    if(skillTreeChar==='eilam' && typeof SKILLS!=='undefined'){
      ['p','r','n'].forEach(br=>{
        const B=SKILLS[br]; if(!B) return;
        const card=el('div','card',`<h3>${B.icon} ${esc(B.name)}</h3>`);
        const map=el('div','lm-skill-map','');
        let shown=0;
        B.nodes.forEach((nd,i)=>{
          const owned=hasSkill(nd.id), reqOk=!nd.req||hasSkill(nd.req), can=!owned&&reqOk&&(G.sp||0)>=nd.cost;
          const visible=owned || reqOk || shown<1;
          if(!visible) return;
          shown++;
          const node=el('div','lm-skill-node '+(owned?'owned':can?'next':''),`<b>${owned?'✅':reqOk?'◻️':'🔒'} ${esc(nd.name)}</b><br><small>${esc(nd.desc)}</small><br><small style="color:var(--gold)">${nd.cost} נק'</small>`);
          if(!owned){ const b=el('button','buy',can?'רכישה':'נעול כרגע'); b.disabled=!can; tapBtn(b,()=>{G.sp-=nd.cost; G.skills[nd.id]=true; if(typeof toast==='function') toast(B.icon,'נלמד: '+nd.name); autosave(); renderMenu();}); node.appendChild(b); }
          map.appendChild(node);
        });
        map.appendChild(el('div','lm-skill-node hidden-future','<b>🔒 המשך הענף</b><br><small>יופיע בהמשך ולא מראש.</small>'));
        card.appendChild(map); shell.appendChild(card);
      });
    }
    body.appendChild(shell);
  }

  function lmRenderCodexNoSpoilers(body){
    const shell=el('div','lm-soft-shell','');
    shell.appendChild(el('div','card lm-hero-card','<div class="lm-hero-title">🏛️ קודקס</div><p>הקודקס מציג רק מושגים ודמויות שכבר נחשפו. אין רשימת בוסים או אזורים עתידיים.</p>'));
    const basics=el('div','card','<h3>📖 מושגים שכדאי לדעת עכשיו</h3>');
    const entries=[['💬 דיבור','פעולה שיכולה לחשוף חולשה, להוריד חרדה או לשנות שיחה.'],['🛡️ הגנה','פעולה בטוחה כשלא ברור מה לעשות.'],['👁️ עיניים','אמנות רחוב שמשנה את תגובת העיר.'],['🧠 DBT','כלים סיפוריים לשיחות קשות, אחרי שפוגשים את אסף.']];
    entries.forEach(([t,d])=>basics.appendChild(el('div','lm-pill-card',`<b>${esc(t)}</b><br><small>${esc(d)}</small>`)));
    shell.appendChild(basics);
    const chars=lmKnownCharPurpose();
    if(chars.length){ const c=el('div','card','<h3>👥 דמויות שנחשפו</h3>'); chars.forEach(([id,name,p])=>c.appendChild(el('div','lm-pill-card',`<b>${esc(name)}</b><br><small>${esc(p)}</small>`))); shell.appendChild(c); }
    const beaten=Object.keys(G.bosses||{}).filter(id=>BOSSES&&BOSSES[id]);
    if(beaten.length){ const b=el('div','card','<h3>🎭 בוסים שכבר פגשת</h3>'); beaten.forEach(id=>{ const bo=BOSSES[id]; b.appendChild(el('div','lm-pill-card',`${bo.icon} <b>${esc(bo.name)}</b><br><small>${esc(bo.theme||'')}</small>`)); }); shell.appendChild(b); }
    shell.appendChild(el('div','lm-hidden-note','דברים עתידיים לא מוצגים כאן. הם יופיעו אחרי שתפגוש אותם במשחק.'));
    body.appendChild(shell);
  }

  function lmRenderAchievementsNoSpoilers(body){
    const shell=el('div','lm-soft-shell','');
    const c=el('div','card lm-hero-card','<div class="lm-hero-title">🏆 הישגים</div><p>הישגים נסתרים נחשפים רק ברגע שמשיגים אותם.</p>');
    shell.appendChild(c);
    const got=Object.keys((G&&G.achv)||{}).filter(id=>G.achv[id]&&ACHV&&ACHV[id]);
    const list=el('div','card','<h3>הושגו</h3>');
    if(!got.length) list.appendChild(el('div','lm-hidden-note','עוד אין הישגים.')); else got.forEach(id=>{ const a=ACHV[id]; list.appendChild(el('div','lm-pill-card',`${a.icon} <b>${esc(a.name)}</b><br><small>${esc(a.desc||'')}</small>`)); });
    shell.appendChild(list);
    shell.appendChild(el('div','lm-hidden-note','הישגים נוספים קיימים, אבל ייחשפו רק כשתשיג אותם.'));
    body.appendChild(shell);
  }

  function lmPatchMenu(){
    if(typeof MENU_RENDER==='undefined') return;
    MENU_RENDER.quests = lmRenderSmartQuests;
    MENU_RENDER.gallery = lmRenderGalleryNoSpoilers;
    MENU_RENDER.skills = lmRenderSkillsNoSpoilers;
    MENU_RENDER.codex = lmRenderCodexNoSpoilers;
    MENU_RENDER.achv = lmRenderAchievementsNoSpoilers;
  }
  lmPatchMenu();

  if(typeof openMap==='function' && !window.__LM_NOSPOILER_MAP__){
    window.__LM_NOSPOILER_MAP__=true;
    const rawDistrictUnlocked = (typeof districtUnlocked==='function') ? districtUnlocked : null;
    openMap = function(){
      const wrap=document.getElementById('map-wrap'); if(!wrap) return;
      wrap.innerHTML=''; lmEnsure();
      const obj=(typeof lmCurrentObjectiveDetail==='function')?lmCurrentObjectiveDetail():null;
      let firstHiddenShown=false;
      for(const id in DISTRICTS){
        const d=DISTRICTS[id];
        const unlocked=rawDistrictUnlocked ? rawDistrictUnlocked(id) : (!d.req || hasFlag(d.req));
        const visited=G.visited && G.visited.includes(d.scene);
        const current=(G.scene===d.scene);
        const objective=obj&&obj.scene===d.scene;
        if(!unlocked && !visited && !objective){
          if(firstHiddenShown) continue;
          firstHiddenShown=true;
          const node=el('div','map-node lm-secret-map-node','');
          node.style.insetInlineStart='18%'; node.style.top='18%';
          node.innerHTML='<button disabled aria-label="אזור לא ידוע">❔</button><div class="mname">אזור לא ידוע</div><div class="msub locked">ימשיך להיחשף דרך הסיפור</div>';
          wrap.appendChild(node);
          continue;
        }
        const node=el('div','map-node'+(current?' current':'')+(objective&&!current?' objective':''),'');
        node.style.insetInlineStart=(100-d.x)+'%'; node.style.top=d.y+'%';
        const comp=(typeof districtCompletion==='function')?districtCompletion(id):null;
        const art=(typeof artLevel==='function')?artLevel(id):0;
        node.innerHTML=`<button ${unlocked?'':'disabled'} aria-label="${esc(unlocked||visited?d.name:'אזור לא ידוע')}">${unlocked||visited?d.icon:'❔'}</button>
          ${current?'<span class="badge here">📍</span>':''}${objective&&!current?'<span class="badge quest">🎯</span>':''}
          <div class="mname">${esc(unlocked||visited?d.name:'אזור לא ידוע')}</div>
          ${current?'<div class="msub">אתה כאן</div>':objective?'<div class="msub objtext">🎯 היעד שלך</div>':comp!=null?`<div class="msub">${comp}% הושלם</div>`:''}
          ${art>0?`<div class="msub art">🎨 נראות ${art}%</div>`:''}`;
        if(unlocked||visited) tapBtn(node.querySelector('button'),()=>{ if(typeof SFX!=='undefined') SFX.click(); document.getElementById('map-screen').classList.add('hidden'); if(typeof enterScene==='function') enterScene(d.scene); });
        wrap.appendChild(node);
      }
      document.getElementById('map-screen').classList.remove('hidden');
    };
  }

  if(typeof openShop==='function' && !window.__LM_NOSPOILER_SHOP__){
    window.__LM_NOSPOILER_SHOP__=true;
    openShop = function(vendorId){
      if(!vendorId){ if(typeof openMarket==='function') return openMarket(); return; }
      const v=VENDORS[vendorId]; if(!v){ if(typeof openMarket==='function') return openMarket(); return; }
      let html=`<p style="color:var(--paper-dim)">${v.icon} <b>${esc(v.name)}</b><br><small>${esc(v.hello)}</small></p><p style="color:var(--gold)">💎 גבישי זיכרון: <b id="shop-cr">${G.crystals}</b></p><div id="shop-list"></div><p class="lm-hidden-note">מלאי עתידי לא מוצג מראש. דברים חדשים יופיעו רק כשייפתחו באמת.</p>`;
      modal('🛒 '+v.name, html, [{t:'להתראות'}]);
      const list=document.getElementById('shop-list'); if(!list) return;
      const gearIds=Object.keys(GEAR).filter(id=>GEAR[id].vendor===vendorId && (G.gear[id] || (GEAR[id].reqLevel||1)<=G.level || (G.pacing&&G.pacing.blueprints&&G.pacing.blueprints[id])));
      gearIds.sort((a,b)=>(GEAR[a].reqLevel||1)-(GEAR[b].reqLevel||1));
      if(!gearIds.length) list.appendChild(el('div','lm-hidden-note','עוד אין כאן משהו שמתאים לשלב הנוכחי.'));
      gearIds.forEach(id=>{
        const g=GEAR[id], owned=!!G.gear[id], locked=(g.reqLevel||1)>G.level;
        const row=el('div','row shop-item'+(locked?' locked':''),`<span>${g.icon} <b>${esc(g.name)}</b>${owned?' <span class="pill peace">יש לך</span>':''}<br><small style="color:var(--paper-dim)">${esc(g.eff||g.desc||'')}</small>${locked?`<br><small style="color:var(--gold)">רעיון נפתח — יהיה זמין ברמה ${g.reqLevel}</small>`:''}</span>`);
        if(!owned && !locked){ const b=el('button','pill gold','💎 '+(g.price||0)); tapBtn(b,()=>{ if(G.crystals<(g.price||0)){toast('💸',v.poor);return;} G.crystals-=g.price||0; grantGear(id); document.getElementById('shop-cr').textContent=G.crystals; toast('✅','נרכש: '+g.name); refreshHUD(); autosave(); openShop(vendorId); }); row.appendChild(b); }
        list.appendChild(row);
      });
    };
  }

  // Wrap city/art reactions so art actions feel meaningful.
  if(typeof addArt==='function' && !window.__LM_ART_REACTION_WRAP__){
    window.__LM_ART_REACTION_WRAP__=true;
    const rawAddArt=addArt;
    addArt=function(id, amount, reason){
      const before=(typeof artLevel==='function')?artLevel(id||G.scene):0;
      const r=rawAddArt.apply(this, arguments);
      const after=(typeof artLevel==='function')?artLevel(id||G.scene):before;
      if(after>before){
        if(after>=25 && before<25) lmLogCity('👀','אנשים התחילו לשים לב ב'+districtName(id||G.scene)+'.');
        if(after>=50 && before<50) lmLogCity('🏙️',districtName(id||G.scene)+' כבר לא נראה כמו קודם.');
        if(after>=75 && before<75) lmLogCity('✨','העיר מגיבה לעבודה של אורי במקום לשתוק.');
      }
      return r;
    };
  }
  if(typeof placeEye==='function' && !window.__LM_PLACE_EYE_FEEDBACK__){
    window.__LM_PLACE_EYE_FEEDBACK__=true;
    const rawPlaceEye=placeEye;
    placeEye=function(label, spotId){
      const before=G.eyesPlaced||0;
      const r=rawPlaceEye.apply(this, arguments);
      if((G.eyesPlaced||0)>before){
        lmLogCity('👁️','עין חדשה נשארה על '+label+'. מישהו יעבור ליד ויעמיד פנים שלא ראה.');
        if(typeof addGallery==='function') addGallery({title:'עין על '+label, where:lmSceneName(G.scene), note:'לא יצירת מופת. סימן. לפעמים זה יותר חזק.', effect:'העיר מגיבה מעט יותר'});
      }
      return r;
    };
  }

  // Add a few extra art surfaces only if they are not already present.
  function lmPush(sceneId, hs, pos){
    if(typeof SCENES==='undefined'||!SCENES[sceneId]) return;
    if(!SCENES[sceneId].hotspots.some(h=>h.id===hs.id)) SCENES[sceneId].hotspots.push(hs);
    if(typeof HOT3D!=='undefined' && pos){ HOT3D[sceneId]=HOT3D[sceneId]||{}; HOT3D[sceneId][hs.id]=pos; }
  }
  function lmSurfaceCond(id){ return !hasFlag('placed_eye_'+G.scene+'_'+id) && (G.quests.q_eyes==='active'||G.quests.q_eyes==='done'||G.quests.q_art_surfaces==='active'); }
  function lmSurface(label,id){ if(typeof lmPlaceArtSurface==='function') return lmPlaceArtSurface(label,id); if(!G.inv.eye_stickers) G.inv.eye_stickers=1; return placeEye(label,id); }
  lmPush('alley',{id:'eyespot_pipebox_v3',x:62,y:68,icon:'👁️',label:'קופסת צנרת עיוורת',kind:'ex',cond:()=>lmSurfaceCond('eyespot_pipebox_v3'),run(){lmSurface('קופסת הצנרת בסמטה','eyespot_pipebox_v3');}},[6,5]);
  lmPush('market',{id:'eyespot_price_sign_v3',x:26,y:28,icon:'👁️',label:'שלט מחיר שלא מסתכל',kind:'ex',cond:()=>lmSurfaceCond('eyespot_price_sign_v3'),run(){lmSurface('שלט המחיר בשוק','eyespot_price_sign_v3');}},[-6,-6]);
  lmPush('clock',{id:'eyespot_clock_cabinet_v3',x:74,y:62,icon:'👁️',label:'ארון חשמל ליד השעון',kind:'ex',cond:()=>lmSurfaceCond('eyespot_clock_cabinet_v3'),run(){lmSurface('ארון החשמל ליד השעון','eyespot_clock_cabinet_v3');}},[7,4]);
  lmPush('roof',{id:'eyespot_roof_bin_v3',x:20,y:70,icon:'👁️',label:'פח גג שמסתכל למטה',kind:'ex',cond:()=>lmSurfaceCond('eyespot_roof_bin_v3'),run(){lmSurface('פח הגג','eyespot_roof_bin_v3');}},[-8,5]);

  // DBT aftermath logging: the tool should have a narrative consequence.
  if(typeof startDBTMiniGame==='function' && !window.__LM_DBT_AFTER_WRAP__){
    window.__LM_DBT_AFTER_WRAP__=true;
    const rawDBT=startDBTMiniGame;
    startDBTMiniGame=function(contextId,onDone){
      return rawDBT.call(this, contextId, function(good, tool){
        const toolName=(typeof DBT_TOOLS!=='undefined'&&DBT_TOOLS[tool])?DBT_TOOLS[tool].name:'כלי';
        lmLogCity('🧠','אורי השתמש ב'+toolName+'. השיחה לא נפתרה בקסם, אבל היא לא ניהלה אותו.');
        if(typeof onDone==='function') onDone(good, tool);
      });
    };
  }

  // Objective banner should be useful but not spoil future structure.
  if(typeof updateObjective==='function' && !window.__LM_OBJECTIVE_NOSPOILER__){
    window.__LM_OBJECTIVE_NOSPOILER__=true;
    const rawUpdateObjective=updateObjective;
    updateObjective=function(){
      const r=rawUpdateObjective.apply(this, arguments);
      const t=document.getElementById('objective-text');
      if(t && G && G.started){ const o=lmCurrentObjectiveDetail(); t.textContent=o.next || t.textContent; }
      return r;
    };
  }

  // Reapply menu patch after late scripts/wrappers if needed.
  setTimeout(()=>{lmPatchMenu(); lmEnsure();},0);
})();
