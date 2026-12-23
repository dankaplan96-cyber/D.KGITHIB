
/* Presentation only: retain each original button and its listeners, regroup after rendering. */
(function combatDock19(){
 const get=id=>document.getElementById(id);
 const panel=get('commands-panel'),menu=get('combat-menu'),sub=get('sub-menu');
 if(!panel||!menu||!sub)return;
 panel.appendChild(sub);panel.appendChild(get('target-prompt'));
 get('party-panel').appendChild(get('combat-hud-row'));
 menu.setAttribute('aria-label','פעולות הקרב');
 sub.setAttribute('aria-label','בחירת פעולה');
 get('combat-log').setAttribute('role','log');
 get('log-toggle').setAttribute('aria-label','מידע על האויבים ויומן הקרב');get('log-toggle').title='מידע ויומן';
 // Reuse the battle controller's scheduler rather than maintaining a second gate.
 const refreshLayout=scheduleBattleLayout;
 function decorate(){
  const buttons=Array.from(menu.children).filter(b=>b.classList.contains('cmd-btn'));
  const hints={talk:'מילים לפני כוח',attack:'פגיעה ישירה',defend:'צמצום הפגיעה הבאה'};
  const keys=['talk','attack','defend'];
  // 0.51: once creation is open it is a fourth main command, not something hidden under "more"
  const ci=buttons.findIndex((b,i)=>i>2&&/יצירה/.test(b.textContent)&&!/פתרון/.test(b.textContent)); if(ci>3) buttons.splice(3,0,buttons.splice(ci,1)[0]);
  const main=ci>2?4:3; if(main===4){ hints.create='היכולות המיוחדות'; keys.push('create'); menu.insertBefore(buttons[3],buttons[2].nextSibling); }
  buttons.slice(0,main).forEach((b,i)=>{
   b.dataset.core=keys[i];
   const label=document.createElement('span');label.textContent=b.textContent;
   const hint=document.createElement('span');hint.className='c19-hint';hint.textContent=hints[keys[i]];
   b.textContent='';b.appendChild(label);b.appendChild(hint);
  });
  if(typeof CombatFullscreen!=='undefined')CombatFullscreen.commands(buttons.slice(main));
  refreshLayout();
 }
 const commands=window.showCommands;
 window.showCommands=function(){menu.classList.remove('b25-paged');const result=commands.apply(this,arguments);if(!CB.ended)decorate();return result;};
 const submenu=window.subMenu;
 window.subMenu=function(){
  const result=submenu.apply(this,arguments);
  const buttons=Array.from(sub.children).filter(n=>n.tagName==='BUTTON');
  /* The fullscreen bottom sheet scrolls the existing option buttons. */
  refreshLayout();return result;
 };
 // Reflow follows existing UI events; no polling and no observers.
 panel.addEventListener('click',refreshLayout);panel.addEventListener('focusin',refreshLayout);
 panel.addEventListener('focusout',refreshLayout);get('log-toggle').addEventListener('click',refreshLayout);
})();

