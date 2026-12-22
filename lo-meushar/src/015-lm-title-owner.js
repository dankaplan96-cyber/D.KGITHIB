
/* Single owner for document.title. All former writers call LM_SET_TITLE(). */
(function(){
  var GAME='לא מאושר';
  var LABEL='גרסה 0.38 — סאונד חלק ופתיחה כסרט';
  var TITLE=GAME+' — '+LABEL;
  window.LM_GAME_TITLE=TITLE;
  window.LM_SET_TITLE=function(t){
    var next=(typeof t==='string'&&t)?t:window.LM_GAME_TITLE;
    if(document.title!==next)document.title=next;
    return next;
  };
})();
