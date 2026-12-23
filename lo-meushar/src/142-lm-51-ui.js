/* 0.51 - one interface. The menu (five places instead of nine tabs), the map (postcards you tap to travel) and the
   small things around dialogue and battle, in the look of the title screen. All rules (moving people between front
   and back, learning, equipping, saving, travel locks) still belong to the functions that always had them. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id), h=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const E=(cls,html,tag)=>{ const e=document.createElement(tag||'div'); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };
  const click=()=>{ try{ SFX.click(); }catch(e){} };
  const B=(cls,html,fn,dis)=>{ const b=E(cls,html,'button'); b.type='button'; if(dis) b.disabled=true; b.addEventListener('click',()=>{ click(); fn&&fn(); }); return b; };
  const IC={
    journey:'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21ZM12 12a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200Z',
    crew:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20a6.500 6.500 0 0 1 13 0M16 4.300a3.500 3.500 0 0 1 0 6.400M18.500 14.200A6.500 6.500 0 0 1 21.500 20',
    bag:'M5 9h14l1 11.500H4ZM8.500 9V7a3.500 3.500 0 0 1 7 0v2M9 13.500h6',
    book:'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2ZM5 17a2 2 0 0 1 2-2h12M9 8h6',
    gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
    close:'M6 6l12 12M18 6 6 18', go:'M15 5l-7 7 7 7', lock:'M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13Z', check:'M5 12.500 10 17.500 19.500 7'
  };
  const ic=(k,c)=>'<svg class="m51-ic '+(c||'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[k]+'"/></svg>';
  const NAV=[['journey','מסע',[['quests','מסע']]],['crew','חבורה',[['party','מי איתי'],['skills','יכולות']]],['bag','תיק',[['gear','ציוד'],['inv','חפצים']]],['book','מחברת',[['gallery','סקיצות'],['achv','הישגים']]],['gear','מערכת',[['set','הגדרות'],['saves','שמירות']]]];
  const P=window.LM51P||{}, pic=k=>P[k]?'url('+P[k]+')':'linear-gradient(135deg,#5a2a7a,#23104a)';
  const face=(id,cls)=>{ const e=E('m51-face '+(cls||''),''); try{ const u=window.LM50B&&LM50B.portrait(id); if(u) e.style.backgroundImage='url('+u+')'; else e.textContent=(CHARS[id]||{}).face||'🎭'; }catch(x){ e.textContent=(CHARS[id]||{}).face||'🎭'; } return e; };
  const bar=(v,m,c)=>'<i class="m51-bar '+c+'"><b style="width:'+Math.max(0,Math.min(100,m?v/m*100:0)).toFixed(0)+'%"></b></i>';
  const card=(title,cls)=>{ const c=E('m51-card '+(cls||'')); if(title) c.appendChild(E('m51-h',title,'h3')); return c; };
  const none=t=>E('m51-none',h(t),'p');
  const ROLE={eilam:'מצייר, ומשנה את מה שהוא נוגע בו',dan:'מרגיע את כולם, בעיקר בצחוק',pablo:'מכות מהירות והפתעות לא מתוכננות',latifa:'רואה נקודות חולשה',nora:'מתקנת, מגינה, מפרקת',miko:'קסמים מתוך חלומות',andy:'שאלה אחת במקום הנכון',adi:'דוחפת לזוז',yechiel:'שירים שמחזקים',ariela:'נעלמת וחוזרת'};

  const PAGE={
    quests(b){
      let o={}; try{ o=getCurrentObjective()||{}; }catch(e){} const sc=o.scene||G.scene, here=sc===G.scene, name=(SCENES[sc]||{}).name||'';
      const c=E('m51-hero'); c.style.setProperty('--pic',pic(sc)); c.innerHTML='<small>'+(here?'ממש כאן':'ב'+(/^ה/.test(name)?name.slice(1):name))+'</small><h2>'+h(o.short||'להסתובב קצת')+'</h2>'+(o.text&&!o.text.includes(o.short)?'<p>'+h(o.text)+'</p>':'');
      c.appendChild(here?B('m51-go','חזרה לרחוב',()=>closeMenu()):B('m51-go','פתיחת המפה',()=>{ closeMenu(); openMap(); })); b.appendChild(c);
      const Q=G.quests||{}, act=Object.keys(Q).filter(q=>Q[q]==='active'&&QUESTS[q]), done=Object.keys(Q).filter(q=>Q[q]==='done'&&QUESTS[q]);
      if(act.length){ const k=card('משימות'); act.forEach(q=>{ const x=QUESTS[q], pr=q==='q_eyes'?[G.eyesPlaced||0,5]:q==='q_mirrors'?[G.mirrorsPlaced||0,4]:null; k.appendChild(E('m51-row','<span class="m51-em">'+(x.icon||'•')+'</span><div><b>'+h(x.name)+'</b><p>'+h(x.desc||'')+'</p>'+(pr?bar(pr[0],pr[1],'gold')+'<small>'+Math.min(pr[0],pr[1])+' מתוך '+pr[1]+'</small>':'')+'</div>')); }); b.appendChild(k); }
      if(G.dbt&&G.dbt.tools&&Object.keys(G.dbt.tools).length&&typeof startDBTMiniGame==='function'){ const k=card('אצל אסף'); k.appendChild(E('m51-p','שיחה קצרה לפני שממשיכים.','p')); k.appendChild(B('m51-btn','לשבת איתו',()=>{ closeMenu(); startDBTMiniGame('fred'); })); b.appendChild(k); }
      if(G.cityLog&&G.cityLog.length){ const k=card('מה מדברים בעיר'); G.cityLog.slice(0,4).forEach(e=>k.appendChild(E('m51-line',h(e.text)))); b.appendChild(k); }
      if(done.length){ const d=E('m51-card m51-done','<summary>הושלמו <em>'+done.length+'</em></summary>','details'); done.slice().reverse().forEach(q=>d.appendChild(E('m51-line',ic('check')+h(QUESTS[q].name)))); b.appendChild(d); }
    },
    party(b){
      try{ syncPartyRoles(G); }catch(e){} const act=(G.activeParty||[]).filter(i=>CHARS[i]), sup=(G.supportParty||[]).filter(i=>CHARS[i]&&!act.includes(i)), ben=(G.bench||[]).filter(i=>CHARS[i]&&!act.includes(i)&&!sup.includes(i));
      b.appendChild(E('m51-stats','<div><b>'+(G.level||1)+'</b><small>רמה</small></div><div class="w"><small>ניסיון <em>'+(G.xp||0)+' / '+(G.xpNext||0)+'</em></small>'+bar(G.xp||0,G.xpNext||1,'gold')+'<small>החרדה של אורי <em>'+Math.round(G.anxiety||0)+'%</em></small>'+bar(G.anxiety||0,100,'rose')+'</div>'));
      const one=(id,where)=>{ const c=CHARS[id], hp=(G.hp&&G.hp[id])||0, mx=maxHP(id), me=id==='eilam', mp=me?G.pigment:mpOf(id), mm=me?G.pigMax:mpMax(id), r=E('m51-hero2 '+where); r.appendChild(face(id));
        r.appendChild(E('m51-who','<b>'+h(c.name)+'</b><p>'+h(ROLE[id]||c.tag||'')+'</p><div class="m51-duo"><span>חיים <em>'+Math.round(hp)+'/'+mx+'</em>'+bar(hp,mx,'hp')+'</span><span>'+(me?'צבע':'כוח')+' <em>'+Math.round(mp||0)+'/'+(mm||0)+'</em>'+bar(mp||0,mm||1,me?'rose':'mp')+'</span></div>'));
        if(!me){ if(where==='act') r.appendChild(B('m51-mini','לנוח',()=>{ moveToSupport(id); renderMenu(); }));
          else if(where==='sup') r.appendChild(B('m51-mini on','לקרב',()=>{ if(moveToActive(id)) renderMenu(); else toast('⚔️','כבר שלושה בקרב. מישהו צריך לנוח קודם.'); }));
          else r.appendChild(B('m51-mini on','לצרף',()=>{ if((G.party||[]).length>=4){ toast('👥','החבורה מלאה כרגע.'); return; } G.bench=G.bench.filter(x=>x!==id); G.party.push(id); if((G.activeParty||[]).length<3&&(typeof combatReadyDefault!=='function'||combatReadyDefault(id))) G.activeParty.push(id); else G.supportParty.push(id); if(!(G.hp[id]>0)) G.hp[id]=maxHP(id); autosave(); renderMenu(); })); }
        return r; };
      const sec=(t,ids,w)=>{ if(!ids.length) return; b.appendChild(E('m51-sec',t,'h3')); ids.forEach(i=>b.appendChild(one(i,w))); };
      sec('בקרב',act,'act'); sec('מאחור',sup,'sup'); sec('מחכים בבית',ben,'ben');
      if(act.length===1&&!sup.length&&!ben.length) b.appendChild(none('בינתיים רק אורי. זה לא יישאר ככה.'));
    },
    skills(b){
      const ros=[...(G.party||[]),...(G.bench||[])].filter((v,i,a)=>CHARS[v]&&a.indexOf(v)===i); if(!ros.length) ros.push('eilam'); if(!ros.includes(skillTreeChar)) skillTreeChar=ros[0];
      const pk=E('m51-pick'); ros.forEach(id=>{ const x=B(id===skillTreeChar?'on':'','',()=>{ skillTreeChar=id; renderMenu(); }); x.appendChild(face(id)); x.appendChild(E('',h(CHARS[id].name),'span')); pk.appendChild(x); }); b.appendChild(pk);
      b.appendChild(E('m51-points','<b>'+(G.sp||0)+'</b> '+((G.sp||0)===1?'נקודה ללימוד':'נקודות ללימוד')+'<small>מקבלים בעליית רמה ובסיום משימות</small>'));
      const node=(icon,n,d,owned,cost,can,fn)=>{ const r=E('m51-node'+(owned?' own':'')); r.appendChild(E('m51-em',icon||'✨','span')); r.appendChild(E('','<b>'+h(n)+'</b><p>'+h(d||'')+'</p>')); r.appendChild(owned?E('m51-tick',ic('check'),'span'):B('m51-mini on',can?'ללמוד · '+cost:'חסרות נק׳',fn,!can)); return r; };
      const L=(CHARS[skillTreeChar].abil||[]).slice().sort((x,y)=>(x.lvl||0)-(y.lvl||0)), k=card('יכולות'); let hid=0;
      L.forEach(a=>{ const own=isAbilKnown(a); if(!own&&(a.lvl||0)>(G.level||1)){ hid++; return; } k.appendChild(node(a.icon,a.name,a.desc,own,abilLearnCost(a),!own&&canLearnAbil(skillTreeChar,a),()=>{ if(learnAbil(skillTreeChar,a.id)) renderMenu(); })); });
      if(hid) k.appendChild(none(hid===1?'עוד יכולת אחת תיפתח בהמשך.':'עוד '+hid+' יכולות ייפתחו בהמשך.')); b.appendChild(k);
      if(skillTreeChar==='eilam'&&typeof SKILLS!=='undefined') Object.keys(SKILLS).forEach(br=>{ const S=SKILLS[br], q=card(h(S.name)); (S.nodes||[]).forEach(nd=>{ const own=hasSkill(nd.id); if(!own&&nd.req&&!hasSkill(nd.req)) return; q.appendChild(node(S.icon,nd.name,nd.desc,own,nd.cost,(G.sp||0)>=nd.cost,()=>{ if((G.sp||0)<nd.cost||hasSkill(nd.id)) return; G.sp-=nd.cost; G.skills[nd.id]=true; toast(S.icon,'נלמד: '+nd.name); autosave(); renderMenu(); })); }); b.appendChild(q); });
    },
    gear(b){
      const S=[['tool','כלי ציור'],['wear','לבוש'],['anchor','מזכרת'],['cat','לפיץ'],['cursed','לא מומלץ']], eq=G.equipped||{}, own=Object.keys(G.gear||{}).filter(i=>G.gear[i]&&GEAR[i]), k=card('על אורי');
      S.forEach(([s,l])=>{ const g=eq[s]&&GEAR[eq[s]]; if(!g&&(s==='cursed'||s==='cat')&&!own.some(i=>GEAR[i].slot===s)) return; const r=E('m51-node'+(g?' own':' empty')); r.appendChild(E('m51-em',g?g.icon:'·','span')); r.appendChild(E('','<small>'+l+'</small><b>'+h(g?g.name:'ריק')+'</b>'+(g?'<p>'+h(g.eff||'')+'</p>':''))); if(g) r.appendChild(B('m51-mini','להוריד',()=>{ unequipGear(s); renderMenu(); })); k.appendChild(r); }); b.appendChild(k);
      const rest=own.filter(i=>!hasGearEquipped(i)), t=card('בתיק'); if(!rest.length) t.appendChild(none(own.length?'כל מה שיש לך כבר עליך.':'אין פה כלום. בשוק מוכרים, וברחוב מוצאים.')); rest.forEach(i=>{ const g=GEAR[i], r=E('m51-node'); r.appendChild(E('m51-em',g.icon,'span')); r.appendChild(E('','<b>'+h(g.name)+'</b><p>'+h(g.eff||'')+'</p><small>'+h(g.desc||'')+'</small>')); r.appendChild(B('m51-mini on','ללבוש',()=>{ equipGear(i); renderMenu(); })); t.appendChild(r); }); b.appendChild(t);
      if(typeof SYMBOL_LINKS!=='undefined'){ const on=typeof activeLinks==='function'?activeLinks():[]; const kn=SYMBOL_LINKS.filter(l=>l.pair&&l.pair.every(i=>G.gear&&G.gear[i])); if(kn.length){ const c=card('הולכים טוב ביחד'); kn.forEach(l=>c.appendChild(E('m51-node'+(on.includes(l)?' own':''),'<span class="m51-em">'+l.icon+'</span><div><b>'+h(l.name)+'</b><p>'+h(l.desc)+'</p><small>'+h(l.pair.map(i=>GEAR[i]?GEAR[i].name:'').join(' + '))+'</small></div>'+(on.includes(l)?'<span class="m51-tick">'+ic('check')+'</span>':'')))); b.appendChild(c); } }
    },
    inv(b){
      b.appendChild(E('m51-points','<b>'+(G.crystals||0)+'</b> גבישי זיכרון<small>הכסף של השוק</small>')); const k=card('חפצים'), ids=Object.keys(G.inv||{}).filter(i=>G.inv[i]>0&&ITEMS[i]); if(!ids.length) k.appendChild(none('התיק ריק. מרגלית בשוק תשמח לתקן את זה.'));
      ids.forEach(i=>{ const it=ITEMS[i]; k.appendChild(E('m51-node','<span class="m51-em">'+it.icon+'</span><div><b>'+h(it.name)+'</b><p>'+h(it.desc)+'</p></div><span class="m51-n">×'+G.inv[i]+'</span>')); }); b.appendChild(k);
    },
    gallery(b){
      const g=G.gallery||[], kn=(G.sketchbook&&G.sketchbook.entries)||{}, S=typeof SKETCH_ENTRIES!=='undefined'?SKETCH_ENTRIES:{}, ids=Object.keys(S).filter(i=>kn[i]); const k=card('ציירתי בעיר'); if(!g.length) k.appendChild(none('עוד לא ציירתי כאן כלום. מחר זה ייראה אחרת.'));
      g.forEach(e=>k.appendChild(E('m51-note','<b>'+h(e.title)+'</b><p>'+h(e.note||'')+'</p><small>'+h(e.where||'')+'</small>'))); b.appendChild(k);
      const c=card('אנשים ומקומות'); if(!ids.length) c.appendChild(none('דפים ריקים. הם יתמלאו מעצמם.')); ids.forEach(i=>{ const e=S[i]; c.appendChild(E('m51-note paper','<b>'+(e.icon||'')+' '+h(e.title)+'</b><p>'+h(e.sketch||'')+'</p>'+['eilam','dan','pablo'].filter(w=>e[w]).map(w=>'<small><i>'+h(CHARS[w].name)+':</i> '+h(e[w])+'</small>').join(''))); }); b.appendChild(c);
    },
    achv(b){
      const got=Object.keys(G.achv||{}).filter(i=>G.achv[i]&&ACHV[i]), k=card('הישגים <em>'+got.length+' / '+Object.keys(ACHV).length+'</em>'); if(!got.length) k.appendChild(none('עוד לא. גם זה סוג של שקט.')); got.forEach(i=>k.appendChild(E('m51-node own','<span class="m51-em">'+ACHV[i].icon+'</span><div><b>'+h(ACHV[i].name)+'</b><p>'+h(ACHV[i].desc||'')+'</p></div>'))); b.appendChild(k);
    }
  };
  let lastTab='', lastChar='';
  function render(){
    const scr=$('menu-screen'); if(!scr) return; let root=$('m51'); if(!root){ root=E('',''); root.id='m51'; scr.appendChild(root); scr.classList.add('m51-on'); }
    const title=!!window.__titleMenuMode, known=NAV.some(n=>n[2].some(t=>t[0]===menuTab)); if(title&&menuTab!=='saves') menuTab='set'; else if(!known) menuTab='quests';
    const nav=NAV.find(n=>n[2].some(t=>t[0]===menuTab)), old=root.querySelector('.m51-body'), keep=old&&lastTab===menuTab&&lastChar===skillTreeChar?old.scrollTop:0; lastTab=menuTab; lastChar=skillTreeChar;
    if(menuTab==='gallery') window.__newSketch=false; if(menuTab==='gear') window.__newGear=false;
    const top=E('m51-top','<h1>'+(title?'הגדרות ושמירות':nav[1])+'</h1>'); const x=B('m51-x',ic('close'),()=>closeMenu()); x.id='m51-close'; x.setAttribute('aria-label','סגירת התפריט'); if(!title) top.appendChild(E('m51-gem','<i></i>'+(G.crystals||0),'span')); top.appendChild(x);
    const kids=[top]; if(nav[2].length>1){ const s=E('m51-seg'); nav[2].forEach(([id,l])=>{ const q=B(id===menuTab?'on':'',l,()=>{ menuTab=id; renderMenu(); }); q.setAttribute('aria-pressed',String(id===menuTab)); s.appendChild(q); }); kids.push(s); }
    const body=E('m51-body'+(menuTab==='set'||menuTab==='saves'?' m51-old':'')); body.id='m51-body'; kids.push(body);
    if(!title){ const n=E('m51-nav','','nav'); NAV.forEach(([k,l,t])=>{ const q=B(nav[1]===l?'on':'',ic(k)+'<span>'+l+'</span>',()=>{ menuTab=t[0][0]; renderMenu(); }); if((l==='מחברת'&&window.__newSketch)||(l==='תיק'&&window.__newGear)) q.appendChild(E('m51-dot','','i')); n.appendChild(q); }); kids.push(n); }
    root.replaceChildren(...kids);
    try{ (PAGE[menuTab]||MENU_RENDER[menuTab])(body); }catch(e){ console.warn('[LM51 menu]',menuTab,e); body.appendChild(none('העמוד הזה לא נפתח. שאר התפריט עובד.')); }
    body.scrollTop=keep;
  }

  /* ---------- the map ---------- */
  function map(){
    const scr=$('map-screen'); if(!scr) return; let r=$('m51map'); if(!r){ r=E('',''); r.id='m51map'; scr.appendChild(r); scr.classList.add('m51-on'); }
    let o={}; try{ o=getCurrentObjective()||{}; }catch(e){} const D=Object.keys(DISTRICTS), open=D.filter(i=>districtUnlocked(i)), shut=D.length-open.length;
    const top=E('m51-top','<h1>לאן הולכים?</h1>'); const x=B('m51-x',ic('close'),()=>scr.classList.add('hidden')); x.setAttribute('aria-label','סגירת המפה'); top.appendChild(x);
    const go=id=>{ scr.classList.add('hidden'); if(DISTRICTS[id].scene===G.scene) return; if(hasFlag('res_train')) G.party.forEach(p=>G.hp[p]=maxHP(p)); enterScene(DISTRICTS[id].scene); };
    const tile=(id,big)=>{ const d=DISTRICTS[id], here=d.scene===G.scene, goal=o.scene===d.scene&&!here, c=typeof districtCompletion==='function'?districtCompletion(id):null, b=B('m51-place'+(big?' big':'')+(here?' here':'')+(goal?' goal':''),'',()=>go(id)); b.style.setProperty('--pic',pic(id)); b.dataset.place=id;
      b.innerHTML='<span class="t">'+(here?'אתם כאן':goal?'היעד שלכם':c>=100?'הושלם':'')+'</span><b>'+h(d.name)+'</b>'+(goal&&o.short?'<small>'+h(o.short)+'</small>':'')+(c!=null&&c>0&&c<100?bar(c,100,'gold'):''); return b; };
    const body=E('m51-body'), g=open.filter(i=>DISTRICTS[i].scene===o.scene&&DISTRICTS[i].scene!==G.scene), hr=open.filter(i=>DISTRICTS[i].scene===G.scene), rest=open.filter(i=>!g.includes(i)&&!hr.includes(i));
    g.forEach(i=>body.appendChild(tile(i,true))); if(!rest.length&&!g.length) hr.splice(0).forEach(i=>body.appendChild(tile(i,true))); const gr=E('m51-grid'); [...hr,...rest].forEach(i=>gr.appendChild(tile(i,false))); body.appendChild(gr);
    if(!rest.length&&!g.length) body.appendChild(none(o.short?'קודם: '+o.short+'. אחר כך ייפתחו עוד מקומות.':'עוד מקומות ייפתחו בהמשך.')); else if(shut) body.appendChild(E('m51-shut',ic('lock')+(shut===1?'עוד מקום אחד סגור':'עוד '+shut+' מקומות סגורים'),'p'));
    r.replaceChildren(top,body); scr.classList.remove('hidden');
  }

  function install(){
    if(typeof window.renderMenu!=='function'||typeof MENU_RENDER==='undefined'||!window.LM33||!window.__LM33__||typeof openMap!=='function'){ setTimeout(install,80); return; }
    if(window.LM51U) return; window.renderMenu=render; window.openMap=map; window.LM51U={render,map,PAGE};
    // dialogue: calmer controls
    const set=(id,html,al)=>{ const b=$(id); if(b){ b.innerHTML=html; b.setAttribute('aria-label',al); } };
    set('dlg-logbtn','<svg class="m51-ic" viewBox="0 0 24 24"><path d="M5 6h14M5 12h14M5 18h9"/></svg>','מה נאמר עד עכשיו'); set('dlg-skip','<svg class="m51-ic" viewBox="0 0 24 24"><path d="M18 6l-7 6 7 6M11 6l-7 6 7 6"/></svg>','להציג את כל המשפט מיד');
    const sh=document.querySelector('#combat-sheet .sheet-handle'); if(sh){ sh.textContent=''; sh.setAttribute('aria-label','סגירה'); }
  }
  const later=()=>setTimeout(install,400);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
