(function installGuidance29(){
 function place(){
  const button=document.querySelector('.lm-whatnow-fab'),hud=document.getElementById('hud3d');
  if(!button||!hud)return;
  const parent=isPhoneLayout26()?hud:document.body;
  if(button.parentNode!==parent)parent.appendChild(button);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',place,{once:true});else place();
 LM_ON_RESIZE(place);
})();