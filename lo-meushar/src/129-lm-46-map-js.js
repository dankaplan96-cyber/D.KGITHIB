
/* 0.46 — the map: with eighteen places on it, several stations sat on top of each other in the
   upper corner and their names were unreadable. After the map draws, the nodes are spread apart
   just enough not to overlap, staying as close as possible to where they were. */
(function(){
  'use strict';
  function relax(wrap){
    const nodes=[...wrap.querySelectorAll('.map-node')]; if(nodes.length<2) return; const W=wrap.clientWidth, H=wrap.clientHeight; if(!W||!H) return;
    const nw=Math.min(108,W*.29), nh=Math.min(112,H*.185);
    const P=nodes.map(n=>{ const x=parseFloat(n.style.insetInlineStart), y=parseFloat(n.style.top); return {n,x:isNaN(x)?50:x/100*W,y:isNaN(y)?50:y/100*H,ox:0,oy:0}; }); P.forEach(p=>{ p.ox=p.x; p.oy=p.y; });
    for(let it=0;it<260;it++){ let moved=false;
      for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const a=P[i], b=P[j]; let dx=(b.x-a.x)/nw, dy=(b.y-a.y)/nh; const d=Math.hypot(dx,dy);
        if(d<1){ if(d<1e-3){ dx=.7; dy=.7; } const push=(1-d)/2*.6, ux=dx/(d||1), uy=dy/(d||1); a.x-=ux*push*nw; a.y-=uy*push*nh; b.x+=ux*push*nw; b.y+=uy*push*nh; moved=true; } }
      P.forEach(p=>{ p.x+=(p.ox-p.x)*.01; p.y+=(p.oy-p.y)*.01; p.x=Math.max(nw*.62,Math.min(W-nw*.62,p.x)); p.y=Math.max(nh*.35,Math.min(H-nh*.6,p.y)); });
      if(!moved) break; }
    P.forEach(p=>{ p.n.style.insetInlineStart=(p.x/W*100).toFixed(2)+'%'; p.n.style.top=(p.y/H*100).toFixed(2)+'%'; });
  }
  function install(){
    const wrap=document.getElementById('map-wrap'); if(!wrap){ setTimeout(install,200); return; }
    let pend=0; const run=()=>{ cancelAnimationFrame(pend); pend=requestAnimationFrame(()=>{ try{ relax(wrap); }catch(e){} }); };
    new MutationObserver(run).observe(wrap,{childList:true});
    window.LM46MAP={relax:()=>relax(wrap)};
  }
  const later=()=>setTimeout(install,0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
