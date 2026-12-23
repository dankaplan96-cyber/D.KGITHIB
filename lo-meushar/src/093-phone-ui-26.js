
/* Use existing menu buttons as the source of truth; selection keeps every original action. */
function isPhoneLayout26(){
 return typeof window.matchMedia==='function'
  ? window.matchMedia('(max-width:1024px),(max-width:1366px) and (pointer:coarse)').matches
  : window.innerWidth<=1024;
}
function syncPhoneMenu26(){
 const tabs=document.getElementById('menu-tabs');if(!tabs)return;
 let nav=document.getElementById('mobile-menu-navigation');
 if(!nav){
  nav=document.createElement('div');nav.id='mobile-menu-navigation';
  const label=document.createElement('label');label.htmlFor='mobile-menu-select';label.textContent='בתפריט';
  const select=document.createElement('select');select.id='mobile-menu-select';
  select.addEventListener('change',()=>{
   const buttons=Array.from(tabs.querySelectorAll('button'));
   const button=buttons[Number(select.value)];if(button&&!button.disabled)button.click();
  });
  nav.appendChild(label);nav.appendChild(select);tabs.before(nav);
 }
 const select=document.getElementById('mobile-menu-select');select.innerHTML='';
 Array.from(tabs.querySelectorAll('button')).forEach((button,index)=>{
  const option=document.createElement('option');option.value=String(index);option.textContent=button.textContent.trim();
  option.disabled=button.disabled;option.selected=button.classList.contains('on')||button.classList.contains('active');select.appendChild(option);
 });
}
function syncPhoneHud26(){
 const hud=document.getElementById('hud3d');if(!hud)return;
 /* [cleanup] world HUD reuses the combat icon system — no emoji in chrome */
 try{ if(window.CombatFullscreen&&CombatFullscreen.polish) CombatFullscreen.polish(hud); }catch(e){}
 if(!isPhoneLayout26())return;
 const height=Math.ceil(hud.getBoundingClientRect().height);
 if(height>0){const value=height+'px';if(document.documentElement.style.getPropertyValue('--phone-hud-height')!==value)document.documentElement.style.setProperty('--phone-hud-height',value);}
}
(function installPhoneUI26(){
 const stage=document.getElementById('combat-stage');
 if(stage){const close=document.createElement('button');close.id='phone-log-close';close.type='button';close.textContent='סגירת יומן';close.addEventListener('click',()=>{document.getElementById('combat-log').classList.remove('expanded');});stage.appendChild(close);}
 const render=window.renderMenu;
 if(typeof render==='function')window.renderMenu=function(){const result=render.apply(this,arguments);syncPhoneMenu26();return result;};
 const hud=window.refreshHUD;
 if(typeof hud==='function')window.refreshHUD=function(){const result=hud.apply(this,arguments);syncPhoneHud26();return result;};
 LM_ON_RESIZE(()=>{syncPhoneHud26();if(typeof scheduleBattleLayout==='function')scheduleBattleLayout();});
 LM_ON_VVRESIZE(()=>{if(typeof scheduleBattleLayout==='function')scheduleBattleLayout();});
})();
