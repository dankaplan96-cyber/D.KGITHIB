
/* Presentation shell: fullscreen, wake lock, haptics, background lifecycle.
   No game state, no save fields, no new render loops. */
(function(){
  var doc=document, root=doc.documentElement;

  /* ---- haptics ---- */
  window.LM_HAPTIC=function(pattern){
    try{
      if(typeof G!=='undefined'&&G&&G.settings&&G.settings.haptics===false)return;
      if(!navigator.vibrate)return;
      navigator.vibrate(pattern||10);
    }catch(e){}
  };
  doc.addEventListener('pointerdown',function(e){
    if(e.pointerType!=='touch')return;
    if(e.target&&e.target.closest&&e.target.closest('button,[role="button"]'))window.LM_HAPTIC(8);
  },{passive:true});

  /* ---- fullscreen ---- */
  function fsActive(){return !!(doc.fullscreenElement||doc.webkitFullscreenElement);}
  window.LM_FULLSCREEN=function(){
    try{
      if(fsActive()){(doc.exitFullscreen||doc.webkitExitFullscreen||function(){}).call(doc);return;}
      var req=root.requestFullscreen||root.webkitRequestFullscreen;
      if(req)req.call(root);
    }catch(e){}
    requestWake();
  };
  function label(){return fsActive()?'\u2b1b יציאה ממסך מלא':'\u2b1b מסך מלא';}
  function addButton(){
    if(doc.getElementById('btn-fullscreen'))return;
    var after=doc.getElementById('btn-settings-title');if(!after)return;
    if(!(root.requestFullscreen||root.webkitRequestFullscreen))return;
    var b=doc.createElement('button');
    b.className='menu-btn';b.id='btn-fullscreen';b.type='button';b.textContent=label();
    b.addEventListener('click',function(){window.LM_FULLSCREEN();});
    after.insertAdjacentElement('afterend',b);
  }
  doc.addEventListener('fullscreenchange',function(){
    var b=doc.getElementById('btn-fullscreen');if(b)b.textContent=label();
  });

  /* ---- wake lock ---- */
  var lock=null;
  function requestWake(){
    try{
      if(!navigator.wakeLock||lock||doc.hidden)return;
      navigator.wakeLock.request('screen').then(function(l){
        lock=l; l.addEventListener('release',function(){lock=null;});
      }).catch(function(){});
    }catch(e){}
  }
  function releaseWake(){try{if(lock)lock.release();}catch(e){}lock=null;}
  doc.addEventListener('pointerdown',function(){requestWake();},{once:true,passive:true});

  /* ---- background lifecycle (autosave already handled by lm-013-lifecycle) ---- */
  doc.addEventListener('visibilitychange',function(){
    var c=null;try{c=(typeof SFX!=='undefined'&&SFX.ctx)?SFX.ctx():null;}catch(e){}
    if(doc.hidden){
      releaseWake();
      try{if(c&&c.state==='running')c.suspend();}catch(e){}
    }else{
      requestWake();
      try{if(c&&c.state==='suspended')c.resume();}catch(e){}
    }
  });

  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',addButton,{once:true});
  else addButton();
})();
