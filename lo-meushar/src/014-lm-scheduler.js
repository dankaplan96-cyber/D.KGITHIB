
/* Single master interval for periodic maintenance tasks.
   A task that throws 5 times is dropped. The master stops when no tasks remain. */
(function(){
  var tasks=[], id=null, TICK=200;
  function tick(){
    var now=Date.now(), i;
    for(i=tasks.length-1;i>=0;i--){
      var t=tasks[i];
      if(now-t.last < t.ms) continue;
      t.last=now;
      try{ t.fn(); }
      catch(e){
        t.errors++;
        console.warn('[LM_EVERY]', t.name, e);
        if(t.errors>=5){ console.warn('[LM_EVERY] dropping task', t.name); tasks.splice(i,1); }
      }
    }
    if(!tasks.length){ clearInterval(id); id=null; }
  }
  window.LM_EVERY=function(ms, fn, name){
    if(typeof fn!=='function') return function(){};
    var t={ms:Math.max(TICK,ms|0), fn:fn, name:name||'task', last:Date.now(), errors:0};
    tasks.push(t);
    if(id===null) id=setInterval(tick, TICK);
    return function stop(){ var k=tasks.indexOf(t); if(k>=0) tasks.splice(k,1); };
  };
  window.LM_EVERY_TASKS=function(){ return tasks.map(function(t){return t.name+'@'+t.ms;}); };

  /* --- GPU resource disposal for detached scene subtrees ---
     Three.js removes objects from the graph but never frees their GPU buffers.
     Clearing the scene on every district load and every battle leaked ~358
     geometries per cycle. Two guards keep this safe:
       1. roots still referenced by the game (player, party, foes) are skipped;
       2. geometries/materials still used anywhere in the live scene are skipped,
          because clones share them. */
  window.LM_DISPOSE_SCENE=function(scene, keepRoots){
    if(!scene||!scene.children) return 0;
    var detached=[], keep=new Set(keepRoots||[]);
    for(var i=scene.children.length-1;i>=0;i--){
      var c=scene.children[i];
      scene.remove(c);
      if(!keep.has(c)) detached.push(c);
    }
    var MAPS=['map','normalMap','emissiveMap','alphaMap','aoMap','roughnessMap',
              'metalnessMap','envMap','lightMap','bumpMap','specularMap'];
    /* textures held in a long-lived cache are never ours to free */
    var cachedTex=new Set();
    try{
      if(typeof WorldArt16!=='undefined'&&WorldArt16){
        if(WorldArt16.textures&&WorldArt16.textures.forEach)
          WorldArt16.textures.forEach(function(t){ if(t) cachedTex.add(t); });
        if(WorldArt16.owned&&WorldArt16.owned.forEach)
          WorldArt16.owned.forEach(function(r){ if(r&&r.isTexture) cachedTex.add(r); });
      }
    }catch(e){}
    var live=new Set();
    scene.traverse(function(o){
      if(o.geometry) live.add(o.geometry.uuid);
      var m=o.material; if(m){ (Array.isArray(m)?m:[m]).forEach(function(x){ if(x) live.add(x.uuid); }); }
    });
    keep.forEach(function(r){ if(r&&r.traverse) r.traverse(function(o){
      if(o.geometry) live.add(o.geometry.uuid);
      var m=o.material; if(m){ (Array.isArray(m)?m:[m]).forEach(function(x){ if(x) live.add(x.uuid); }); }
    }); });
    var freed=0;
    detached.forEach(function(root){
      if(!root.traverse) return;
      root.traverse(function(o){
        try{
          if(o.geometry && !live.has(o.geometry.uuid) && o.geometry.dispose){ o.geometry.dispose(); freed++; }
          var m=o.material;
          if(m){ (Array.isArray(m)?m:[m]).forEach(function(x){
            if(!x || live.has(x.uuid)) return;
            /* Texture maps are freed, EXCEPT the ones stoneTexture16 keeps in its
               permanent WorldArt16.textures cache - those are handed to later scenes
               and must outlive any single district. */
            MAPS.forEach(function(k){
              var t=x[k];
              if(t && t.dispose && !cachedTex.has(t)) t.dispose();
            });
            if(x.dispose) x.dispose();
          }); }
        }catch(e){}
      });
    });
    return freed;
  };

  /* --- single resize fan-out, rAF-coalesced, original registration order --- */
  var winFns=[], vvFns=[], pending=false, pendingVV=false;
  function run(list){ for(var i=0;i<list.length;i++){ try{ list[i](); }catch(e){ console.warn('[LM_ON_RESIZE]',e); } } }
  window.LM_ON_RESIZE=function(fn){
    if(typeof fn!=='function')return;
    winFns.push(fn);
    if(winFns.length===1){
      window.addEventListener('resize',function(){
        if(pending)return; pending=true;
        requestAnimationFrame(function(){ pending=false; run(winFns); });
      });
    }
  };
  /* --- renderMenu after-hooks --------------------------------------------
     installMenuUX() (later in the file) assigns window.renderMenu wholesale,
     which silently discarded three earlier "wrap renderMenu" scripts that
     ran before it (menu polish, a pacing note, character role badges) -
     their setTimeout(...) calls never fired again, and none of them noticed.
     Hooks registered here are consulted at CALL TIME by whichever function
     currently owns window.renderMenu, so registration order no longer
     matters. */
  window.LM_AFTER_RENDER_MENU_HOOKS=[];
  window.LM_AFTER_RENDER_MENU=function(fn){
    if(typeof fn==='function') LM_AFTER_RENDER_MENU_HOOKS.push(fn);
  };

  window.LM_ON_VVRESIZE=function(fn){
    if(typeof fn!=='function'||!window.visualViewport)return;
    vvFns.push(fn);
    if(vvFns.length===1){
      window.visualViewport.addEventListener('resize',function(){
        if(pendingVV)return; pendingVV=true;
        requestAnimationFrame(function(){ pendingVV=false; run(vvFns); });
      });
    }
  };
})();
