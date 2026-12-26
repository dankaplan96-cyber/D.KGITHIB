// in-page camera mover for the trailer: CAM.move(from, to, lookFrom, lookTo, secs, fov) eases the game's camera along a
// straight line (cine mode: the rig leaves it); CAM.orbit(c, r, h, a0, a1, secs, lookY); CAM.free() gives it back
(() => {
  const C = window.CAM = { job: null };
  const ss = (t) => t * t * (3 - 2 * t);
  function tick() {
    const J = C.job, G = window.game;
    if (J && G) {
      const cam = G.camRig.camera || G.camera, k = ss(Math.min(1, (performance.now() - J.t0) / (J.secs * 1000)));
      G.camRig.cine = true;
      if (J.kind === 'move') {
        cam.position.set(J.a[0] + (J.b[0] - J.a[0]) * k, J.a[1] + (J.b[1] - J.a[1]) * k, J.a[2] + (J.b[2] - J.a[2]) * k);
        cam.lookAt(J.la[0] + (J.lb[0] - J.la[0]) * k, J.la[1] + (J.lb[1] - J.la[1]) * k, J.la[2] + (J.lb[2] - J.la[2]) * k);
      } else {
        const a = J.a0 + (J.a1 - J.a0) * k;
        cam.position.set(J.c[0] + Math.sin(a) * J.r, J.c[1] + J.h, J.c[2] + Math.cos(a) * J.r);
        cam.lookAt(J.c[0], J.c[1] + J.ly, J.c[2]);
      }
      if (J.fov) { cam.fov = J.fov; cam.updateProjectionMatrix(); }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  C.move = (a, b, la, lb, secs, fov = 50) => { C.job = { kind: 'move', a, b, la, lb, secs, fov, t0: performance.now() }; };
  C.orbit = (c, r, h, a0, a1, secs, ly = 1.2, fov = 50) => { C.job = { kind: 'orbit', c, r, h, a0, a1, secs, ly, fov, t0: performance.now() }; };
  C.free = () => { C.job = null; const G = window.game; G.camRig.cine = false; G.camRig.snap?.(); };
})();
