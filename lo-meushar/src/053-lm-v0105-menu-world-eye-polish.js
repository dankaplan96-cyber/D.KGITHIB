
/*
  לא מאושר — גרסה 0.10.5
  עדכון: Menu / Eye Minigame / Open World Polish
  מטרה: פחות רשימות, יותר בלוקים ברורים, מיני-משחק עין מעניין יותר, ועולם פתוח חי ומכוון יותר.
*/
(function(){
  'use strict';
  const GAME_HE='לא מאושר';
  const VERSION='0.17.0';
  const LABEL='גרסה 0.38 — סאונד חלק ופתיחה כסרט';

  const $id = id => document.getElementById(id);
  const qsa = sel => Array.prototype.slice.call(document.querySelectorAll(sel));
  const hx = s => (typeof esc==='function' ? esc(String(s??'')) : String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])));
  function div(cls, html){ const d=document.createElement('div'); if(cls)d.className=cls; if(html!=null)d.innerHTML=html; return d; }
  function btn(cls, html, fn){ const b=document.createElement('button'); b.className=cls||''; b.innerHTML=html; b.type='button'; if(fn){ if(typeof tapBtn==='function') tapBtn(b,fn); else b.addEventListener('click',fn); } return b; }
  function toastSoft(icon,msg){ try{ if(typeof toast==='function') toast(icon,msg); }catch(e){} }
  function saveSoft(){ try{ if(typeof autosave==='function') autosave(); }catch(e){} }

  function setVersion(){
    LM_SET_TITLE();
    const vb=$id('version-badge'); if(vb) vb.textContent=GAME_HE+' · '+LABEL;
    const pill=$id('lm-version-pill'); if(pill) pill.innerHTML='<span>🎮</span><b>'+GAME_HE+'</b><span>'+LABEL+'</span>';
    /* [fix] title subtitle has ONE owner (lm-013-lifecycle); superseded writer removed */
  }

  /* ---------- CSS: תפריטים כבלוק מרכזי, עגולים, בלי קצוות מסך ---------- */
  function injectCSS(){
    if($id('lm-v0105-css')) return;
    const style=document.createElement('style'); style.id='lm-v0105-css';
    style.textContent = `
      #menu-screen:not(:where(#combat-screen,#combat-screen *)){background:radial-gradient(1000px 640px at 50% 0%,rgba(255,79,163,.12),rgba(10,7,5,.95) 55%),rgba(10,7,5,.98)!important;padding:24px!important;align-items:center!important;justify-content:center!important;}
      #menu-tabs:not(:where(#combat-screen,#combat-screen *)){width:min(1180px,calc(100vw - 48px));margin:0 auto 10px!important;padding:10px!important;border:1px solid rgba(201,154,75,.22)!important;background:rgba(18,13,9,.74)!important;border-radius:28px!important;gap:8px!important;justify-content:center!important;box-shadow:0 18px 50px rgba(0,0,0,.35)!important;}
      .tab-btn:not(:where(#combat-screen,#combat-screen *)){border-radius:999px!important;border:1px solid rgba(201,154,75,.38)!important;background:rgba(42,31,23,.82)!important;padding:10px 15px!important;color:var(--paper-dim)!important;min-height:42px!important;display:flex!important;align-items:center!important;gap:6px!important;}
      .tab-btn.on:not(:where(#combat-screen,#combat-screen *)){background:linear-gradient(135deg,rgba(255,79,163,.28),rgba(255,209,102,.16))!important;color:var(--paper)!important;border-color:var(--gold)!important;box-shadow:0 0 0 3px rgba(255,209,102,.10),0 8px 24px rgba(0,0,0,.26)!important;}
      #menu-body:not(:where(#combat-screen,#combat-screen *)){width:min(1180px,calc(100vw - 48px));height:min(78vh,760px);margin:0 auto!important;padding:22px!important;overflow:auto!important;border-radius:34px!important;border:1.5px solid rgba(201,154,75,.38)!important;background:linear-gradient(180deg,rgba(42,31,23,.90),rgba(19,13,9,.92))!important;box-shadow:0 22px 70px rgba(0,0,0,.55)!important;}
      #menu-body>*:not(:where(#combat-screen,#combat-screen *)){max-width:1060px!important;}
      .lm-menu-head:not(:where(#combat-screen,#combat-screen *)){display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin:0 auto 18px;}
      .lm-menu-title:not(:where(#combat-screen,#combat-screen *)){font-family:'Suez One','Heebo',serif;font-size:1.32rem;color:var(--gold);margin:0;}
      .lm-menu-sub:not(:where(#combat-screen,#combat-screen *)){color:var(--paper-dim);font-size:.92rem;line-height:1.55;max-width:680px;margin:4px 0 0;}
      .lm-soft-grid:not(:where(#combat-screen,#combat-screen *)){display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;align-items:stretch;}
      .lm-hero-card:not(:where(#combat-screen,#combat-screen *)),.lm-card:not(:where(#combat-screen,#combat-screen *)){border-radius:28px!important;border:1.5px solid rgba(201,154,75,.32)!important;background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(0,0,0,.12)),rgba(32,23,17,.78)!important;box-shadow:0 10px 26px rgba(0,0,0,.30)!important;padding:18px!important;position:relative;overflow:hidden;}
      .lm-hero-card:not(:where(#combat-screen,#combat-screen *))::before,.lm-card:not(:where(#combat-screen,#combat-screen *))::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(360px 180px at 80% -20%,rgba(255,79,163,.13),transparent 65%);}
      .lm-hero-card:not(:where(#combat-screen,#combat-screen *)){display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;min-height:132px;}
      .lm-face:not(:where(#combat-screen,#combat-screen *)){width:72px;height:72px;border-radius:26px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,209,102,.5);display:grid;place-items:center;font-size:36px;box-shadow:inset 0 0 20px rgba(255,255,255,.04);}
      .lm-card h3:not(:where(#combat-screen,#combat-screen *)),.lm-hero-card h3:not(:where(#combat-screen,#combat-screen *)){margin:0 0 6px;color:var(--paper);font-size:1.08rem;}
      .lm-role:not(:where(#combat-screen,#combat-screen *)){color:var(--cyan);font-size:.86rem;font-weight:700;}
      .lm-muted:not(:where(#combat-screen,#combat-screen *)){color:var(--paper-dim);font-size:.88rem;line-height:1.5;}
      .lm-action-row:not(:where(#combat-screen,#combat-screen *)){display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;}
      .lm-pill-btn:not(:where(#combat-screen,#combat-screen *)),.lm-pill:not(:where(#combat-screen,#combat-screen *)){border-radius:999px!important;border:1.4px solid rgba(201,154,75,.45)!important;background:rgba(15,11,8,.55)!important;color:var(--paper)!important;padding:8px 13px!important;font-size:.86rem!important;display:inline-flex!important;align-items:center!important;gap:6px!important;}
      .lm-pill-btn.primary:not(:where(#combat-screen,#combat-screen *)){border-color:var(--pink)!important;color:var(--pink)!important;background:rgba(255,79,163,.08)!important;}
      .lm-pill-btn.good:not(:where(#combat-screen,#combat-screen *)){border-color:var(--lime)!important;color:var(--lime)!important;background:rgba(155,225,93,.07)!important;}
      .lm-next-card:not(:where(#combat-screen,#combat-screen *)){border-color:rgba(255,79,163,.55)!important;background:linear-gradient(180deg,rgba(255,79,163,.12),rgba(0,0,0,.1)),rgba(32,23,17,.88)!important;}
      .lm-tree:not(:where(#combat-screen,#combat-screen *)){position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px;margin-top:14px;}
      .lm-node:not(:where(#combat-screen,#combat-screen *)){min-height:132px;border-radius:26px;border:1.5px solid rgba(201,154,75,.34);background:rgba(11,8,6,.36);padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;}
      .lm-node.owned:not(:where(#combat-screen,#combat-screen *)){border-color:rgba(155,225,93,.55);background:rgba(155,225,93,.075);}
      .lm-node.next:not(:where(#combat-screen,#combat-screen *)){border-color:rgba(255,209,102,.72);box-shadow:0 0 0 3px rgba(255,209,102,.08);}
      .lm-node.hidden-future:not(:where(#combat-screen,#combat-screen *)){opacity:.82;border-style:dashed;}
      .lm-setting-grid:not(:where(#combat-screen,#combat-screen *)){display:grid;grid-template-columns:minmax(0,1fr);gap:8px;}
      .lm-setting-tile:not(:where(#combat-screen,#combat-screen *)){border-radius:26px;border:1.5px solid rgba(201,154,75,.34);background:rgba(14,10,7,.42);padding:8px 12px;min-height:56px;display:flex;flex-direction:column;justify-content:center;gap:6px;color:inherit;font:inherit;}
      .lm-setting-tile h3{margin:0;font-size:16px;}
      button.lm-setting-tile{flex-direction:row;align-items:center;justify-content:space-between;text-align:start;}
      .lm-settings-pages{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;}
      .lm-settings-pages button,.lm-segments button{min-height:48px;}
      .lm-settings-page-label{font-size:14px;text-align:center;}
      .lm-segments:not(:where(#combat-screen,#combat-screen *)){display:flex;gap:8px;flex-wrap:wrap;}
      .lm-segments button:not(:where(#combat-screen,#combat-screen *)){border-radius:999px;border:1.3px solid rgba(201,154,75,.42);background:rgba(0,0,0,.2);padding:8px 12px;color:var(--paper-dim);}
      .lm-segments button.on:not(:where(#combat-screen,#combat-screen *)){border-color:var(--gold);color:var(--gold);background:rgba(255,209,102,.10);}
      .lm-toggle:not(:where(#combat-screen,#combat-screen *)){display:flex;align-items:center;justify-content:space-between;gap:12px;}
      .lm-switch:not(:where(#combat-screen,#combat-screen *)){width:54px;height:30px;border-radius:999px;border:1.4px solid rgba(201,154,75,.42);background:rgba(0,0,0,.35);position:relative;flex:0 0 auto;}
      .lm-switch i:not(:where(#combat-screen,#combat-screen *)){position:absolute;right:3px;top:3px;width:22px;height:22px;border-radius:50%;background:var(--paper-dim);transition:.15s;}
      .lm-switch.on:not(:where(#combat-screen,#combat-screen *)){background:rgba(155,225,93,.25);border-color:var(--lime);}.lm-switch.on i:not(:where(#combat-screen,#combat-screen *)){transform:translateX(-24px);background:var(--lime);}
      .lm-quest-now:not(:where(#combat-screen,#combat-screen *)){border-radius:30px;background:linear-gradient(135deg,rgba(58,210,198,.12),rgba(255,79,163,.10)),rgba(11,8,6,.45);border:1.5px solid rgba(58,210,198,.45);padding:18px;margin-bottom:16px;}
      .lm-divider:not(:where(#combat-screen,#combat-screen *)){height:1px;background:linear-gradient(90deg,transparent,rgba(201,154,75,.35),transparent);margin:16px 0;}
      .lm-eye-step:not(:where(#combat-screen,#combat-screen *)){font-weight:800;color:var(--gold);margin-top:8px}.lm-eye-mini-copy:not(:where(#combat-screen,#combat-screen *)){color:var(--paper-dim);font-size:.9em;line-height:1.55;text-align:center;margin:0 18px 8px;max-width:560px}.lm-eye-score:not(:where(#combat-screen,#combat-screen *)){font-family:'Suez One','Heebo',serif;color:var(--pink);font-size:1.1em;text-align:center;margin:8px 0;}
      #canvas-screen.lm-eye-upgrade:not(:where(#combat-screen,#combat-screen *)){background:radial-gradient(900px 560px at 50% 30%,rgba(255,79,163,.16),rgba(22,18,14,.98) 65%)!important;color:var(--paper)!important;z-index:130!important;}
      #canvas-screen.lm-eye-upgrade #final-canvas:not(:where(#combat-screen,#combat-screen *)){border-radius:32px!important;border:2px solid rgba(255,209,102,.6)!important;background:#1d1512!important;box-shadow:0 20px 60px rgba(0,0,0,.55),0 0 0 8px rgba(255,255,255,.025)!important;}
      #lm-eye-actions:not(:where(#combat-screen,#combat-screen *)){display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}.lm-eye-btn:not(:where(#combat-screen,#combat-screen *)){border-radius:999px;border:1.5px solid var(--brass-d);padding:11px 18px;background:rgba(32,23,17,.9);color:var(--paper);}.lm-eye-btn.primary:not(:where(#combat-screen,#combat-screen *)){border-color:var(--pink);color:var(--pink);box-shadow:0 0 18px rgba(255,79,163,.20)}
      #lm-world-cue:not(:where(#combat-screen,#combat-screen *)){position:fixed;top:86px;right:50%;transform:translateX(50%) translateY(-8px);z-index:18;max-width:min(620px,88vw);background:rgba(18,12,9,.84);backdrop-filter:blur(10px);border:1.5px solid rgba(255,209,102,.45);border-radius:24px;padding:12px 18px;box-shadow:0 10px 32px rgba(0,0,0,.38);opacity:0;pointer-events:none;transition:.35s;text-align:center;color:var(--paper);}
      #lm-world-cue.show:not(:where(#combat-screen,#combat-screen *)){opacity:1;transform:translateX(50%) translateY(0)}#lm-world-cue b:not(:where(#combat-screen,#combat-screen *)){color:var(--gold)}#lm-world-cue small:not(:where(#combat-screen,#combat-screen *)){display:block;color:var(--paper-dim);margin-top:3px;line-height:1.45}
      #lm-context-card:not(:where(#combat-screen,#combat-screen *)){position:fixed;right:18px;bottom:132px;z-index:17;max-width:300px;background:rgba(18,12,9,.78);backdrop-filter:blur(10px);border:1.5px solid rgba(201,154,75,.42);border-radius:24px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,.38);opacity:0;transform:translateY(10px);transition:.22s;pointer-events:none}#lm-context-card.show:not(:where(#combat-screen,#combat-screen *)){opacity:1;transform:translateY(0)}#lm-context-card b:not(:where(#combat-screen,#combat-screen *)){color:var(--gold)}#lm-context-card small:not(:where(#combat-screen,#combat-screen *)){display:block;color:var(--paper-dim);margin-top:4px;line-height:1.4}
      @media(max-width:700px){#menu-screen:not(:where(#combat-screen,#combat-screen *)){padding:10px!important}#menu-tabs:not(:where(#combat-screen,#combat-screen *)),#menu-body:not(:where(#combat-screen,#combat-screen *)){width:calc(100vw - 20px)!important}.tab-btn:not(:where(#combat-screen,#combat-screen *)){font-size:.8rem!important;padding:9px 11px!important}#menu-body:not(:where(#combat-screen,#combat-screen *)){height:82vh!important;border-radius:24px!important;padding:14px!important}.lm-hero-card:not(:where(#combat-screen,#combat-screen *)){grid-template-columns:1fr;text-align:center}.lm-face:not(:where(#combat-screen,#combat-screen *)){margin:auto}#lm-context-card:not(:where(#combat-screen,#combat-screen *)){left:12px;right:12px;bottom:110px;max-width:none}.lm-menu-head:not(:where(#combat-screen,#combat-screen *)){flex-direction:column}.lm-setting-grid:not(:where(#combat-screen,#combat-screen *)){grid-template-columns:1fr}.lm-tree:not(:where(#combat-screen,#combat-screen *)){grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);
  }

  /* ---------- תפריטים: פחות רשימות, יותר מסכים שמסבירים את עצמם ---------- */
  // One title per tab; descriptions that repeat the tab purpose were removed.
  const MENU_META={
    quests:'מה עכשיו?',
    party:'דמויות',
    skills:'יכולות',
    inv:'תיק',
    gear:'ציוד',
    gallery:'סקיצות',
    saves:'שמירות',
    set:'הגדרות',
    codex:'מילון',
    achv:'הישגים'
  };
  const FRIENDLY_TABS=[['quests','🎯 מה עכשיו'],['party','👥 דמויות'],['skills','🌱 יכולות'],['inv','🎒 תיק'],['gear','🧷 ציוד'],['gallery','📓 סקיצות'],['set','⚙️ הגדרות'],['saves','💾 שמירות'],['achv','🏆 הישגים']];

  function renderMenuHeader(body){
    const title=MENU_META[menuTab]||'תפריט';
    const head=div('lm-menu-head', `<div><h2 class="lm-menu-title">${hx(title)}</h2></div>`);
    const close=btn('lm-pill-btn','✕ סגור',()=>{ try{ closeMenu(); }catch(e){ $id('menu-screen')?.classList.add('hidden'); } });
    head.appendChild(close); body.appendChild(head);
  }
  function installMenuUX(){
    if(typeof MENU_RENDER==='undefined') return;
    var lmMenuRenderCore=function(){
      const tabs=$id('menu-tabs'), body=$id('menu-body'); if(!tabs||!body) return;
      // מהמסך הראשי — רק הגדרות ושמירות (לא תוכן ספציפי לשמירה)
      const SHOWN = window.__titleMenuMode ? [['set','⚙️ הגדרות'],['saves','💾 שמירות']] : FRIENDLY_TABS;
      if(window.__titleMenuMode && menuTab!=='set' && menuTab!=='saves') menuTab='set';
      else if(!SHOWN.some(t=>t[0]===menuTab)) menuTab = window.__titleMenuMode ? 'set' : 'quests';
      tabs.innerHTML='';
      SHOWN.forEach(([id,label])=>{
        const b=btn('tab-btn'+(menuTab===id?' on':''),label,()=>{menuTab=id; renderMenu();});
        if((id==='gallery'&&window.__newSketch)||(id==='gear'&&window.__newGear)) b.appendChild(div('tab-badge',''));
        tabs.appendChild(b);
      });
      if(menuTab==='gallery') window.__newSketch=false;
      if(menuTab==='gear') window.__newGear=false;
      body.innerHTML=''; renderMenuHeader(body);
      const fn=MENU_RENDER[menuTab] || MENU_RENDER.quests || MENU_RENDER.party;
      try{ fn(body); }catch(e){ body.appendChild(div('lm-card',`<h3>משהו בתפריט נתקע</h3><p class="lm-muted">${hx(e.message||e)}</p>`)); }
    };
    window.renderMenu=function(){
      const r=lmMenuRenderCore.apply(this,arguments);
      LM_AFTER_RENDER_MENU_HOOKS.forEach(function(fn){ try{ fn(); }catch(e){ console.warn('[menu hook]',e); } });
      return r;
    };

    MENU_RENDER.party=function(body){
      if(typeof syncPartyRoles==='function') try{ syncPartyRoles(G); }catch(e){}
      const roles={
        eilam:['יוצר שינוי בעולם','הפעולות שלו צובעות, מסמנות ומשנות את העיר.'],
        dan:['עוגן ציני','מוריד חרדה, מחזיק את אורי במקום כשכולם מושכים אותו החוצה.'],
        pablo:['כאוס מתגמל','לפעמים הורס, לפעמים מוצא משהו. תמיד בטוח שזה לא הוא.'],
        latifa:['אמת וחולשות','רואה מה כולם מנסים להסתיר. הכוח שלה: Blowjaga.'],
        andy:['כלי DBT','שואל שאלה אחת טובה במקום נאום שלם.'],
        adi:['דחיפה לפעולה','אומרת את הדבר שלא נעים לשמוע, ואז פתאום זזים.'],
        shosh:['גבולות מול אשמה','מלמדת את המשחק להציב גבול בלי להפוך הכול לקרב.'],
        chen:['מרחב אישי','רוצה להיכנס. המשחק מלמד שלא כל קרבה חייבת להיכנס עכשיו.'],
        ariela:['חוסר ודאות','נעלמת, חוזרת, ומשאירה שאלה לא פתורה.']
      };
      const all=[...(G.activeParty||[]),...(G.supportParty||[]),...(G.bench||[])].filter((v,i,a)=>v&&a.indexOf(v)===i);
      const grid=div('lm-soft-grid');
      all.forEach(id=>{
        const c=CHARS[id]; if(!c) return;
        const active=(G.activeParty||[]).includes(id), support=(G.supportParty||[]).includes(id);
        const [role,desc]=roles[id]||[c.tag||'דמות', 'יש לה תפקיד בסיפור, אבל היא עוד לא נפתחה לגמרי.'];
        const hp=(G.hp&&G.hp[id])||0;
        const max=(typeof maxHP==='function')?maxHP(id):hp;
        const card=div('lm-hero-card',`<div class="lm-face">${c.face}</div><div><h3>${hx(c.name)}</h3><div class="lm-role">${hx(role)}</div><p class="lm-muted">${hx(desc)}</p><div class="lm-action-row"><span class="lm-pill">${active?'⚔️ פעיל':support?'🧠 תמיכה':'🪑 ספסל'}</span><span class="lm-pill">❤️ ${hp}/${max}</span><span class="lm-pill">${hasFlag&&hasFlag('bond_'+id)?'שיחה אישית נפתחה':'עוד לא דיברתם באמת'}</span></div></div>`);
        const row=div('lm-action-row');
        if(!active){ row.appendChild(btn('lm-pill-btn primary','העבר לפעילים',()=>{ if(typeof moveToActive==='function' && moveToActive(id)){ toastSoft('🔄',c.name+' נכנס להרכב.'); renderMenu(); }})); }
        if(active && id!=='eilam'){ row.appendChild(btn('lm-pill-btn','לתמיכה',()=>{ if(typeof moveToSupport==='function'){ moveToSupport(id); renderMenu(); }})); }
        card.querySelector('div:last-child').appendChild(row);
        grid.appendChild(card);
      });
      body.appendChild(grid);
    };

    MENU_RENDER.skills=function(body){
      const roster=[...((G.party||[])),...((G.bench||[]).filter(id=>!(G.party||[]).includes(id)))].filter((v,i,a)=>v&&a.indexOf(v)===i);
      if(!roster.length) roster.push('eilam');
      if(!roster.includes(skillTreeChar)) skillTreeChar=roster[0];
      const picker=div('lm-action-row');
      roster.forEach(id=>{ const c=CHARS[id]; if(!c)return; picker.appendChild(btn('lm-pill-btn'+(skillTreeChar===id?' primary':''),`${c.face} ${hx(c.name)}`,()=>{skillTreeChar=id; renderMenu();})); });
      body.appendChild(picker);
      const c=CHARS[skillTreeChar]||CHARS.eilam;
      body.appendChild(div('lm-card',`<h3>${c.face} השביל של ${hx(c.name)}</h3><p class="lm-muted">המשחק מציג רק את מה שכבר למדת ואת הצעד הבא. העתיד נשאר נסתר כדי לא להרוס את ההפתעה.</p><span class="lm-pill">נקודות פנויות: ${G.sp||0}</span></div>`));
      const tree=div('lm-tree');
      const abils=(c.abil||[]).slice().sort((a,b)=>(a.lvl||0)-(b.lvl||0));
      const known=abils.filter(a=>typeof isAbilKnown==='function' && isAbilKnown(a));
      const next=abils.find(a=>!(typeof isAbilKnown==='function' && isAbilKnown(a)) && (!a.lvl || a.lvl<=((G.level||1)+1)));
      known.slice(-4).forEach(a=>tree.appendChild(div('lm-node owned',`<div><b>${a.icon||'✨'} ${hx(a.name)}</b><p class="lm-muted">${hx(a.desc||'כבר שלך.')}</p></div><span class="lm-pill good">נלמד</span>`)));
      if(next){
        const cost=(typeof abilLearnCost==='function')?abilLearnCost(next):1;
        const can=(typeof canLearnAbil==='function')?canLearnAbil(skillTreeChar,next):((G.sp||0)>=cost);
        const node=div('lm-node next',`<div><b>${next.icon||'✨'} ${hx(next.name)}</b><p class="lm-muted">${hx(next.desc||'הצעד הבא של הדמות הזאת.')}</p><span class="lm-pill">עלות: ${cost}</span></div>`);
        node.appendChild(btn('lm-pill-btn primary',can?'ללמוד':'עדיין לא',()=>{ if(typeof learnAbil==='function' && learnAbil(skillTreeChar,next.id)) renderMenu(); }));
        tree.appendChild(node);
      }
      tree.appendChild(div('lm-node hidden-future',`<div><b>עוד משהו בהמשך</b><p class="lm-muted">יכולת עתידית תיחשף רק כשהסיפור יגיע לשם.</p></div><span class="lm-pill">נסתר</span>`));
      body.appendChild(tree);

      if(skillTreeChar==='eilam' && typeof SKILLS!=='undefined'){
        const passive=div('lm-soft-grid');
        Object.keys(SKILLS).forEach(br=>{
          const B=SKILLS[br]; const nextNode=(B.nodes||[]).find(nd=>!(typeof hasSkill==='function'&&hasSkill(nd.id)) && (!nd.req || hasSkill(nd.req)));
          passive.appendChild(div('lm-card',`<h3>${B.icon} ${hx(B.name)}</h3><p class="lm-muted">${nextNode?hx(nextNode.name+' — '+nextNode.desc):'הענף הזה שקט כרגע.'}</p>${nextNode?`<button class="lm-pill-btn primary" data-passive="${hx(nextNode.id)}">רכישה (${nextNode.cost})</button>`:'<span class="lm-pill good">אין צעד זמין</span>'}`));
        });
        body.appendChild(div('lm-divider'));
        body.appendChild(passive);
        passive.querySelectorAll('[data-passive]').forEach(b=>{ b.addEventListener('click',()=>{ const id=b.getAttribute('data-passive'); for(const br in SKILLS){ const nd=(SKILLS[br].nodes||[]).find(x=>x.id===id); if(nd){ if((G.sp||0)<nd.cost){ toastSoft('⚠️','אין מספיק נקודות.'); return; } G.sp-=nd.cost; G.skills[id]=true; toastSoft(SKILLS[br].icon,'נלמד: '+nd.name); saveSoft(); renderMenu(); } } }); });
      }
    };

    MENU_RENDER.set=function(body){
      const S=G.settings||(G.settings={});
      function commit(key,value,rerender){S[key]=value;try{applySettings();}catch(e){}saveSoft();if(rerender!==false)renderMenu();}
      function section(title){ body.appendChild(div('lm-menu-sub lm39-sec',hx(title))); const g=div('lm-setting-grid'); body.appendChild(g); return g; }
      function toggle(grid,key,title,invert){
        const on=invert?S[key]!==false:!!S[key];
        const tile=btn('lm-setting-tile','',()=>commit(key,!on));
        tile.setAttribute('role','switch'); tile.setAttribute('aria-checked',String(on)); tile.setAttribute('aria-pressed',String(on));
        tile.innerHTML='<span>'+hx(title)+'</span><strong class="lm39-switch'+(on?' on':'')+'">'+(on?'פעיל':'כבוי')+'</strong>';
        grid.appendChild(tile);
      }
      function segment(grid,title,key,options,value){
        const tile=div('lm-setting-tile','<h3>'+hx(title)+'</h3>'),row=div('lm-segments');
        options.forEach(([v,label])=>{const b=btn(v===value?'on':'',label,()=>commit(key,v));b.setAttribute('aria-pressed',String(v===value));row.appendChild(b);});
        tile.appendChild(row);grid.appendChild(tile);
      }
      function slider(grid,title,key,def){
        const v=S[key]==null?def:S[key], tile=div('lm-setting-tile lm39-slider','<span>'+hx(title)+'</span><strong>'+v+'%</strong>');
        const r=document.createElement('input'); r.type='range'; r.min='0'; r.max='100'; r.step='5'; r.value=String(v); r.setAttribute('aria-label',title);
        r.addEventListener('input',()=>{ S[key]=+r.value; tile.querySelector('strong').textContent=r.value+'%'; });
        r.addEventListener('change',()=>commit(key,+r.value,false));
        tile.appendChild(r); grid.appendChild(tile);
      }
      let g=section('🔊 קול ורטט');
      toggle(g,'music','מוזיקה'); slider(g,'עוצמת מוזיקה','musicVolume',70);
      toggle(g,'sfx','צלילי משחק'); slider(g,'עוצמת צלילים','sfxVolume',70);
      toggle(g,'haptics','רטט בלחיצה',true);
      g=section('👁️ תצוגה');
      segment(g,'גודל טקסט','fontScale',[[.9,'קטן'],[1,'רגיל'],[1.15,'גדול'],[1.3,'ענק']],S.fontScale||1);
      toggle(g,'highContrast','ניגודיות גבוהה'); toggle(g,'bigTargets','כפתורים גדולים');
      g=section('🎬 תנועה');
      toggle(g,'joystick','ג׳ויסטיק תנועה',true); toggle(g,'reduceMotion','הפחתת אנימציות'); toggle(g,'screenShake','רעידות מסך',true);
      g=section('🎮 משחק');
      segment(g,'רמזים','hints',[['off','כבוי'],['gentle','רגיל'],['full','מלא']],S.hints||'gentle');
      toggle(g,'skipMinigames','דילוג על מיני־משחקים'); toggle(g,'combatTutorials','הדרכת קרב'); toggle(g,'timing','תזמון בקרב',true);
      body.appendChild(div('lm39-about','<b>לא מאושר</b> · MEA Studio · גרסה 0.50'));
    };

    MENU_RENDER.quests=function(body){
      let obj={text:'מצא את הדבר הבא שעושה לך קצת רעש בעין.', short:'חפש נקודה זוהרת', scene:G.scene};
      try{ if(typeof getCurrentObjective==='function') obj=getCurrentObjective(); }catch(e){}
      body.appendChild(div('lm-quest-now',`<h3>🎯 עכשיו</h3><p>${hx(obj.text||obj.short||'חפש נקודה זוהרת קרובה.')}</p><div class="lm-action-row"><span class="lm-pill">מיקום: ${hx((SCENES[obj.scene]||SCENES[G.scene]||{}).name||'כאן')}</span><span class="lm-pill">רמז: להתקרב לנקודה עד שמופיע שם הפעולה</span></div></div>`));
      const active=Object.keys(G.quests||{}).filter(id=>G.quests[id]==='active');
      const done=Object.keys(G.quests||{}).filter(id=>G.quests[id]==='done');
      if(active.length){ body.appendChild(div('lm-menu-sub','משימות פעילות')); const grid=div('lm-soft-grid'); active.forEach(id=>{ const q=QUESTS[id]||{name:id,desc:''}; grid.appendChild(div('lm-card',`<h3>${hx(q.name)}</h3><p class="lm-muted">${hx(q.desc||'משימה פעילה.')}</p><span class="lm-pill">פתוחה</span>`)); }); body.appendChild(grid); }
      if(done.length){ body.appendChild(div('lm-divider')); body.appendChild(div('lm-menu-sub','דברים שכבר נסגרו')); const grid=div('lm-soft-grid'); done.slice(-8).reverse().forEach(id=>{ const q=QUESTS[id]||{name:id}; grid.appendChild(div('lm-card',`<h3>${hx(q.name)}</h3><p class="lm-muted">זה כבר קרה. העיר לא בדיוק התנצלה, אבל היא זזה.</p><span class="lm-pill good">הושלם</span>`)); }); body.appendChild(grid); }
    };
  }

  /* ---------- מיני־משחק העין: בחירת מקום + טיימינג, במקום גרירה משעממת ---------- */
  function clearEyeActions(){ const old=$id('lm-eye-actions'); if(old) old.remove(); }
  function setEyeActions(buttons){
    clearEyeActions(); const row=document.createElement('div'); row.id='lm-eye-actions';
    buttons.forEach(b=>row.appendChild(btn('lm-eye-btn'+(b.primary?' primary':''),b.t,b.fn)));
    const scr=$id('canvas-screen'); if(scr) scr.appendChild(row);
  }
  function drawEyeSurface(ctx,size,phase,choice,pupilX,score){
    ctx.clearRect(0,0,size,size);
    const grd=ctx.createLinearGradient(0,0,size,size); grd.addColorStop(0,'#2a1819'); grd.addColorStop(1,'#11100f'); ctx.fillStyle=grd; ctx.fillRect(0,0,size,size);
    // wall/bin texture
    ctx.globalAlpha=.35; ctx.strokeStyle='#5a3a2d'; ctx.lineWidth=2; for(let y=30;y<size;y+=38){ ctx.beginPath(); ctx.moveTo(20,y); ctx.bezierCurveTo(size*.3,y+12,size*.55,y-8,size-20,y+8); ctx.stroke(); } ctx.globalAlpha=1;
    const spots=[{x:.32,y:.46,name:'שקט',bonus:60},{x:.5,y:.40,name:'בול באמצע',bonus:72},{x:.68,y:.50,name:'אמיץ',bonus:66}];
    spots.forEach((s,i)=>{ const x=s.x*size,y=s.y*size; ctx.beginPath(); ctx.arc(x,y,34,0,Math.PI*2); ctx.fillStyle=i===choice?'rgba(255,79,163,.35)':'rgba(255,255,255,.06)'; ctx.fill(); ctx.strokeStyle=i===choice?'#ff4fa3':'#8a6428'; ctx.lineWidth=i===choice?4:2; ctx.stroke(); ctx.fillStyle=i===choice?'#ffd166':'#c9bda2'; ctx.font='bold 16px Heebo'; ctx.textAlign='center'; ctx.fillText(s.name,x,y+55); });
    const anchor=spots[Math.max(0, choice??1)]; const cx=anchor.x*size, cy=anchor.y*size;
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(-0.12); ctx.beginPath(); ctx.ellipse(0,0,88,48,0,0,Math.PI*2); ctx.strokeStyle='rgba(255,79,163,.9)'; ctx.lineWidth=7; ctx.stroke(); ctx.fillStyle='rgba(255,79,163,.06)'; ctx.fill();
    if(phase>=2){ const px=(pupilX-.5)*118; ctx.beginPath(); ctx.arc(px,0,23,0,Math.PI*2); ctx.fillStyle='#f5e8d0'; ctx.fill(); ctx.beginPath(); ctx.arc(px,0,10,0,Math.PI*2); ctx.fillStyle='#15100d'; ctx.fill(); ctx.beginPath(); ctx.arc(px-6,-6,4,0,Math.PI*2); ctx.fillStyle='#3ad2c6'; ctx.fill(); }
    ctx.restore();
    if(score!=null){ ctx.fillStyle='#ff4fa3'; ctx.font='bold 22px Heebo'; ctx.textAlign='center'; ctx.fillText('דיוק: '+score+'%', size/2, size-24); }
  }
  function playEyeUpgrade(label,onDone){
    if(typeof show!=='function'){ onDone&&onDone(true); return; }
    show('canvas-screen');
    const scr=$id('canvas-screen'); if(scr) scr.classList.add('lm-eye-upgrade');
    const title=$id('canvas-title'); if(title) title.textContent='👁️ איפה העין תשב?';
    const desc=$id('canvas-desc'); if(desc) desc.innerHTML='<p class="lm-eye-mini-copy">בחר מקום על המשטח, ואז עצור את האישון ברגע הנכון. זה קצר, אבל מרגיש כמו פעולה — לא רק לחיצה.</p><p class="lm-eye-mini-copy"><b>'+hx(label||'העיר')+'</b></p>';
    const cv=$id('final-canvas'); if(!cv){ onDone&&onDone(false); return; }
    const size=Math.min((innerWidth||900)*0.75,(innerHeight||700)*0.55,520); cv.width=size; cv.height=size;
    const ctx=cv.getContext('2d'); let phase=1, choice=null, t=0, raf=null, stopped=false, score=null;
    function render(){ drawEyeSurface(ctx,size,phase,choice,t,score); }
    function loop(){ if(stopped)return; t=(Math.sin(performance.now()/360)+1)/2; render(); raf=requestAnimationFrame(loop); }
    render();
    cv.onclick=e=>{
      if(phase!==1) return;
      const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)*(cv.width/r.width), y=(e.clientY-r.top)*(cv.height/r.height);
      const anchors=[{x:.32,y:.46},{x:.5,y:.40},{x:.68,y:.50}];
      let best=0,bd=1e9; anchors.forEach((a,i)=>{ const d=Math.hypot(x-a.x*size,y-a.y*size); if(d<bd){bd=d;best=i;} }); choice=best; render();
      setEyeActions([{t:'לכוון אישון',primary:true,fn:()=>{ phase=2; stopped=false; if(title)title.textContent='👁️ עצור את המבט'; if(desc)desc.innerHTML='<p class="lm-eye-mini-copy">כשהאישון קרוב למרכז — לחץ. לא צריך מושלם. צריך שזה יסתכל חזרה.</p>'; setEyeActions([{t:'הדבק עכשיו',primary:true,fn:stop},{t:'חזור למיקום',fn:()=>{cancelAnimationFrame(raf); phase=1; stopped=true; score=null; choice=null; render(); setStartButtons();}}]); loop(); }}]);
    };
    function setStartButtons(){ setEyeActions([{t:'בחרתי מקום — ממשיכים',primary:true,fn:()=>{ if(choice==null) choice=1; phase=2; stopped=false; if(title)title.textContent='👁️ עצור את המבט'; if(desc)desc.innerHTML='<p class="lm-eye-mini-copy">כשהאישון קרוב למרכז — לחץ. לא צריך מושלם. צריך שזה יסתכל חזרה.</p>'; setEyeActions([{t:'הדבק עכשיו',primary:true,fn:stop},{t:'חזור למיקום',fn:()=>{cancelAnimationFrame(raf); phase=1; stopped=true; score=null; choice=null; render(); setStartButtons();}}]); loop(); }},{t:'דלג והדבק',fn:()=>finish(false)}]); }
    function stop(){ if(phase!==2)return; stopped=true; cancelAnimationFrame(raf); const dist=Math.abs(t-.5); score=Math.max(48, Math.round(100-dist*140 + (choice===1?6:0))); render(); if(title) title.textContent=score>=76?'העין תפסה מקום':'העין קצת עקומה. זה גם משהו.'; if(desc) desc.innerHTML='<p class="lm-eye-mini-copy">'+(score>=76?'מישהו יעבור פה מחר ויחשוב שהוא מדמיין.':'זה לא מושלם, אבל זה שלך. והעיר כבר ראתה.')+'</p><div class="lm-eye-score">דיוק '+score+'%</div>'; setEyeActions([{t:'להשאיר אותה שם',primary:true,fn:()=>finish(score>=70)}]); }
    function finish(good){ clearEyeActions(); if(scr) scr.classList.remove('lm-eye-upgrade'); try{ show('world3d-screen'); }catch(e){} onDone&&onDone(!!good); }
    setStartButtons();
  }
  function installEyeGame(){
    window.placeEye=function(label,spotId){
      try{ if(!G.inv.eye_stickers || G.inv.eye_stickers<=0){ G.inv.eye_stickers=1; toastSoft('👁️','מצאת מדבקת עין מקופלת בכיס. ברור שזה יערה.'); } }catch(e){}
      if(G.settings && G.settings.skipMinigames){ if(typeof finishEye==='function') return finishEye(label,false,spotId); }
      playEyeUpgrade(label, good=>{ if(typeof finishEye==='function') finishEye(label,good,spotId); });
    };
  }

  /* ---------- עולם פתוח: יותר כוונה, יותר אופי, פחות ״מה זאת הנקודה הזאת״ ---------- */
  const SCENE_VIBE={
    alley:['סמטת הציורים','כאן לא צריך להבין הכול. רק למצוא נקודה אחת ולהתחיל.'],
    market:['השוק','כל דבר פה עושה רעש. גם הדברים שמעמידים פנים שלא.'],
    clock:['מגדל השעון','מקום שבו גם הזמן מבקש אישור בכתב.'],
    roof:['גני הגגות','למעלה העיר נראית פחות בטוחה בעצמה.'],
    factory:['בית הדפוס','כאן כל טעות יוצאת ב־300 עותקים.'],
    kibbutz:['הקיבוץ שלא הזמין','לא כל מקום שפעם היה בית עדיין יודע לפתוח דלת.'],
    answerhood:['השכונה שמתחילה לענות','ככל שמדביקים יותר עיניים, העיר מפסיקה לשתוק.'],
    answerwall:['קיר ההדים','הפעם הקיר לא רק מקבל צבע. הוא עונה.']
  };
  function kindDetail(it){
    const id=(it&& (it.hid||it.hotspotId||''))||''; const k=it&&it.kind;
    if(id.indexOf('eyespot')===0) return ['נקודת אמנות','כאן אפשר להדביק עין. אם זה מצליח — האזור ירגיש קצת פחות מת.'];
    if(id.indexOf('mirrorspot')===0) return ['מראה','מקום שמחזיר לעיר את הפרצוף שלה.'];
    if(k==='talk') return ['שיחה','דמות עם קול משלה. לפעמים רמז, לפעמים גבול, לפעמים סתם אמת לא נוחה.'];
    if(k==='fight') return ['עימות','לא תמיד חייבים לנצח בכוח. דיבור והגנה הם חלק מהקרב.'];
    if(k==='exit') return ['מעבר','פותח מפה או אזור אחר.'];
    if(k==='shop') return ['חנות','לא חייבים לקנות הכול. ציוד אמור לשנות סגנון, לא להציף.'];
    return ['חקירה','משהו קטן בעיר מבקש שתשים לב אליו.'];
  }
  function showWorldCue(title, body){
    let c=$id('lm-world-cue'); if(!c){ c=document.createElement('div'); c.id='lm-world-cue'; document.body.appendChild(c); }
    c.innerHTML='<b>'+hx(title)+'</b><small>'+hx(body)+'</small>'; c.classList.add('show'); clearTimeout(c._t); c._t=setTimeout(()=>c.classList.remove('show'),5200);
  }
  function installWorldDepth(){
    if(typeof enterScene==='function' && !window.__LM_V0105_ENTER_PATCH){ window.__LM_V0105_ENTER_PATCH=true; const rawEnter=enterScene; window.enterScene=function(id,silent){ const r=rawEnter.apply(this,arguments); setTimeout(()=>{ const v=SCENE_VIBE[id]||[(SCENES[id]||{}).name||'העיר',(SCENES[id]||{}).caption||'חפש משהו שמבקש תשומת לב.']; if(!silent) showWorldCue(v[0],v[1]); },450); return r; }; }
    if(typeof finishEye==='function' && !window.__LM_V0105_EYE_FINISH_PATCH){ window.__LM_V0105_EYE_FINISH_PATCH=true; const rawFinish=finishEye; window.finishEye=function(label,good,spotId){ const before=(G.eyesPlaced||0); const r=rawFinish.apply(this,arguments); setTimeout(()=>{ showWorldCue(good?'זה התיישב בול':'העין נשארה שם', good?'העיר לא מחאה כפיים. היא רק נהייתה טיפה פחות עיוורת.':'היא קצת עקומה, אבל גם העיר לא סימטרית.'); },350); return r; }; }
  }

  function ready(){
    injectCSS(); setVersion(); installMenuUX(); installEyeGame(); installWorldDepth();
    // אם התפריט פתוח בזמן הטעינה — רענן אותו בעיצוב החדש
    try{ if(!$id('menu-screen')?.classList.contains('hidden')) renderMenu(); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();
