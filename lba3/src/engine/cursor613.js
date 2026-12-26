// CURSOR-613 (the user, 7.12, with a picture of the system arrow over the quay: "make sure the mouse pointer disappears
// in the game and shows only when it is touched, and better in a look that fits the game, not a generic one"):
//  1. the pointer hides after IDLE_MS without mouse movement, at once when a key or a pad button is pressed, and comes
//     back on the next mouse movement (a touch screen has no pointer: nothing to do there);
//  2. while it shows, it is the game's own: a gold arrow with a dark outline (the menus' gold, the HUD's ink), a
//     brighter one with a small spark over what can be clicked. Drawn as SVG in data URLs: no file to load.
// The map's grab / grabbing hands stay (their own rules are more specific). `?cursor613=old`: the system pointer, always
// shown, as before.
export const CURSOR613 = typeof location === 'undefined' || !/[?&]cursor613=old\b/.test(location.search);
export const IDLE_MS = 2000;

const svg = (fill, spark) => {
  const s = `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>`
    + `<path d='M3 2 L3 22 L8.5 17 L12.5 26 L16 24.4 L12.2 15.6 L19.5 15.2 Z' fill='${fill}' stroke='#1a1208' stroke-width='2' stroke-linejoin='round'/>`
    + `<path d='M5.2 6 L5.2 17 L8.4 14' fill='none' stroke='#fff6d0' stroke-width='1.3' stroke-linecap='round' opacity='0.85'/>`
    + (spark ? `<path d='M22 2.5 L23.2 6 L26.5 7.2 L23.2 8.4 L22 12 L20.8 8.4 L17.5 7.2 L20.8 6 Z' fill='#fff2a8' stroke='#1a1208' stroke-width='1'/>` : '')
    + `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(s)}") 3 2`;
};

export function installCursor613(doc = typeof document !== 'undefined' ? document : null) {
  if (!CURSOR613 || !doc || doc.documentElement.classList.contains('cur613')) return null;
  const root = doc.documentElement;
  const arrow = svg('#f0c040', false), hand = svg('#ffd860', true);
  const style = doc.createElement('style');
  style.id = 'cursor613';
  style.textContent = `
html.cur613, html.cur613 body { cursor: ${arrow}, default; }
html.cur613 :is(button, a, [data-act], .seg button, input[type=range], .beh, label, select) { cursor: ${hand}, pointer; }
html.cur613 :is(button:disabled, .inv-pager button:disabled) { cursor: ${arrow}, default; }
html.cur613.cur-idle, html.cur613.cur-idle * { cursor: none !important; }`;
  doc.head.appendChild(style);
  root.classList.add('cur613');
  let t = 0;
  const hide = () => { clearTimeout(t); root.classList.add('cur-idle'); };
  const show = () => { root.classList.remove('cur-idle'); clearTimeout(t); t = setTimeout(hide, IDLE_MS); };
  const onMove = (e) => { if (e.pointerType && e.pointerType !== 'mouse') return; if (e.movementX === 0 && e.movementY === 0 && e.type === 'pointermove') return; show(); };
  doc.addEventListener('pointermove', onMove, { passive: true });
  doc.addEventListener('pointerdown', onMove, { passive: true });
  doc.addEventListener('wheel', show, { passive: true });
  doc.addEventListener('keydown', hide, { passive: true });
  // a pad in use: hide (polled cheaply, only while the pointer shows)
  const padPoll = () => {
    if (!root.classList.contains('cur-idle') && typeof navigator !== 'undefined' && navigator.getGamepads) {
      for (const p of navigator.getGamepads()) if (p && p.buttons.some((b) => b.pressed)) { hide(); break; }
    }
    setTimeout(padPoll, 250);
  };
  padPoll();
  hide();   // (hidden until the mouse is touched)
  return { show, hide };
}
