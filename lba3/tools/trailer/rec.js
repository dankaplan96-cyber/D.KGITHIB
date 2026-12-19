// in-page recorder for the trailer: a 2D canvas (W×H) that each frame takes the game's WebGL canvas and draws the titles
// and the subtitles over it; its stream with the game's audio (the AudioContext's out, as the speakers get it) into one
// MediaRecorder (VP9 + Opus). window.REC = { start(), stop() → download, title(text, sub, secs), caption(text, secs) }
(() => {
  const W = 1280, H = 720, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const R = window.REC = { titles: [], on: false, chunks: [] };
  const ease = (t) => Math.max(0, Math.min(1, t));
  R.title = (text, sub = '', secs = 4, big = true) => R.titles.push({ text, sub, t0: performance.now(), secs: secs * 1000, big });
  R.caption = (text, secs = 3.5) => R.titles.push({ text, sub: '', t0: performance.now(), secs: secs * 1000, big: false, cap: true });
  R.fade = 0;   // (0 clear .. 1 black)
  function frame() {
    if (!R.on) return;
    const gl = document.querySelector('canvas#game') || [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    try { x.drawImage(gl, 0, 0, W, H); } catch (e) {}
    const now = performance.now();
    // the subtitles: the game's own dialogue box, read from the page
    const d = document.querySelector('#dialog');
    if (d && !d.classList.contains('hidden')) {
      const name = d.querySelector('.name')?.textContent || '', text = (d.querySelector('.text')?.textContent || '').trim();
      if (text) {
        x.font = '600 26px Rubik, system-ui, sans-serif'; const words = text.split(' '), lines = []; let l = '';
        for (const w of words) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > W * 0.7) { lines.push(l); l = w; } else l = t; } lines.push(l);
        const bh = 40 + lines.length * 34, by = H - bh - 36;
        x.fillStyle = 'rgba(10,14,22,0.72)'; x.fillRect(W * 0.12, by, W * 0.76, bh);
        x.fillStyle = '#ffd27a'; x.font = '700 22px Rubik, system-ui, sans-serif'; x.fillText(name, W * 0.12 + 22, by + 30);
        x.fillStyle = '#ffffff'; x.font = '600 26px Rubik, system-ui, sans-serif'; lines.forEach((s, i) => x.fillText(s, W * 0.12 + 22, by + 62 + i * 34));
      }
    }
    // the titles and captions, faded in and out
    R.titles = R.titles.filter((T) => now - T.t0 < T.secs);
    for (const T of R.titles) {
      const k = (now - T.t0) / T.secs, a = Math.min(ease(k / 0.18), ease((1 - k) / 0.2));
      x.save(); x.globalAlpha = a; x.textAlign = 'center';
      if (T.cap) {
        x.font = '700 34px Rubik, system-ui, sans-serif'; x.shadowColor = 'rgba(0,0,0,0.8)'; x.shadowBlur = 12; x.fillStyle = '#fff6e0';
        x.fillText(T.text, W / 2, H * 0.86);
      } else {
        x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, H * 0.34, W, H * 0.3);
        x.shadowColor = 'rgba(0,0,0,0.8)'; x.shadowBlur = 18; x.fillStyle = '#ffffff'; x.font = `800 ${T.big ? 84 : 56}px Rubik, system-ui, sans-serif`;
        x.fillText(T.text, W / 2, H * 0.5);
        if (T.sub) { x.font = '600 30px Rubik, system-ui, sans-serif'; x.fillStyle = '#ffd27a'; x.fillText(T.sub, W / 2, H * 0.5 + 54); }
      }
      x.restore();
    }
    if (R.fade > 0) { x.fillStyle = `rgba(0,0,0,${R.fade})`; x.fillRect(0, 0, W, H); }
    requestAnimationFrame(frame);
  }
  R.start = () => {
    const A = window.game?.audio, ctx = A?.ctx;
    const vs = cv.captureStream(30), tracks = [...vs.getVideoTracks()];
    if (ctx && A.out) { const dst = ctx.createMediaStreamDestination(); A.out.connect(dst); tracks.push(...dst.stream.getAudioTracks()); R.dst = dst; }
    const ms = new MediaStream(tracks);
    R.mr = new MediaRecorder(ms, { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 9e6, audioBitsPerSecond: 160000 });
    R.mr.ondataavailable = (e) => { if (e.data.size) R.chunks.push(e.data); };
    R.on = true; requestAnimationFrame(frame); R.mr.start(1000); R.t0 = performance.now();
    return { audio: tracks.length > 1 };
  };
  R.stop = () => new Promise((res) => { R.mr.onstop = () => { R.on = false; const b = new Blob(R.chunks, { type: 'video/webm' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'trailer.webm'; document.body.appendChild(a); a.click(); res(b.size); }; R.mr.stop(); });
})();
