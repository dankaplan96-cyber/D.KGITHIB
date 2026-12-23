/* Holds the front gate until the 3D city is built, then hands over to the game's own start. */
(() => {
  window.__hero = () => hero;
  const gate = document.getElementById('boot-gate'), txt = gate.querySelector('.gate-text'), open = [gate.onclick, gate.ontouchstart], ready = txt.textContent;
  txt.textContent = 'בונה את העיר…'; let done = false;
  gate.addEventListener('click', e => { if (!done) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  gate.addEventListener('touchstart', e => { if (!done) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  gate.addEventListener('pointerdown', e => { if (!done) e.stopImmediatePropagation(); }, true); void open;
  window.d3Ready = () => { done = true; txt.textContent = ready; };
  window.d3Fail = () => { done = true; txt.textContent = 'המכשיר לא פתח תלת ממד. הקש כדי לשחק בגרסה הרגילה.'; };
})();
