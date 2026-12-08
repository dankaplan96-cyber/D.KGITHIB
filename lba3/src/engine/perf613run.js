// PERF-RESEARCH-613 (the user, 8.12): the laptop's benchmark run from one address. With `?perf613run` in the address the
// run starts by itself a few seconds after a game is in play (Continue or New Game pressed: the benchmark needs a game,
// and puts it back as it was when done). It runs the routes at Balanced with the Follow camera (bench.js run613, about
// 3 minutes), shows the results screen (one table on top: a photograph is enough) and saves the same text as a file
// (lba3-perf613-<date>.txt, the browser's Downloads). `?perf613run=high` (or low / medium) runs another preset.
// Nothing here runs without the switch: no timer, no listener.
export const PERF613RUN = typeof location !== 'undefined' ? (/[?&]perf613run(?:=([a-z0-9]+))?(?:&|$)/.exec(location.search) || null) : null;
export function arm613(getGame, show) {
  if (!PERF613RUN) return;
  let since = 0, done = false;
  const id = setInterval(() => {
    const G = getGame();
    if (done || !G || !G.hero || !G.bench) return;
    const ready = G.state === 'play' && !G.cine && !G.trans && !G.gfxHold && !G.preparing && !G._loadingAreas && !G.benching && !document.hidden;
    since = ready ? since + 1 : 0;
    if (since < 6) return;   // (3 s of play first: the arrival's own work is over)
    done = true; clearInterval(id);
    const q = PERF613RUN[1] && ['low', 'medium', 'balanced', 'high'].includes(PERF613RUN[1]) ? PERF613RUN[1] : 'balanced';
    G.bench.run613({ quality: q }).then((text) => {
      if (!text) return;
      show(text);
      try {
        const a = document.createElement('a'), d = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
        a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = `lba3-perf613-${d}.txt`;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      } catch (e) { console.warn('perf613run: the file was not saved', e); }
    });
  }, 500);
}
