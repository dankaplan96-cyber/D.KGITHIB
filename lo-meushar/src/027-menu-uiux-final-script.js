
/* Menu UX enhancer — keeps game logic intact, only improves menu presentation. */
(function(){
  // Menu headings are owned by renderMenuHeader; retain skill-tree polish only.
  function polishSkillTree(){
    document.querySelectorAll('#menu-body .skill-branch').forEach((branch,bi)=>{
      branch.classList.add('ux-tree-board');
      branch.querySelectorAll('.skill-node').forEach((node,i)=>{
        node.classList.add('ux-tree-node');
        node.style.setProperty('--node-index',i);
        node.title=node.classList.contains('owned')?'נלמד':node.classList.contains('locked')?'נעול':'זמין ללמידה';
      });
    });
  }
  function applyMenuUx(){
    try{
      const scr=document.getElementById('menu-screen');
      if(scr) scr.classList.add('ux-menu-polished');
      polishSkillTree();
    }catch(e){ console.warn('menu ux polish skipped',e); }
  }
  if(!window.__menuUxWrapped){
    window.__menuUxWrapped=true;
    LM_AFTER_RENDER_MENU(function(){ setTimeout(applyMenuUx,0); });
  }
  document.addEventListener('DOMContentLoaded',()=>setTimeout(applyMenuUx,50));
})();
