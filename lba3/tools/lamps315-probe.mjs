// LAMPS-315 probe: every outdoor area, the sky pinned at each hour; what of its lamps is lit. Per area and hour: the
// light pool's real lights lit (and how strong), the lamp term's lamps, the halos and pools shown, and the glowing
// materials of the area — those the lamp rule follows the hour with (bulbs) and every other glowing one (`other`, the
// strongest first), with its height over the ground and its place.
//   SERVE=1 node tools/lamps315-probe.mjs [query]      AREAS=world,zeelich,...  SKIES=dawn,morning,noon,...  Q=high  OUT=file.json
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const QUERY = process.argv[2] || '';
const SKIES = (process.env.SKIES || 'dawn,morning,noon,golden,sunset,dusk,night').split(',');
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript((q) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q, qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} }, process.env.Q || 'high');
await open(page, '?nocine' + (QUERY ? '&' + QUERY : ''));
await menu(page, 'new');
// (the open-air areas: Citadel's island — its town, harbour, spaceport — and every region built `outdoor`; the rooms are
//  built lazily, so they are named here, not found)
const OUTDOOR = 'world,zeelich,desert,hamalayi,p68,ballastra,bl_arches,bl_gardens,isle_otringal,isle_knartas,isle_mosquibee,isle_celebration,isle_undergas,isle_platform,isle_liftdock,isle_orchard,isle_oldwatch';
const areas = (process.env.AREAS || OUTDOOR).split(',');
const out = {};
for (const area of areas) {
  for (const sky of SKIES) {
    const r = await ev(([area, sky, NB]) => {
      const G = game; P.settle();
      if (area === 'world') { if (G.room) G.exitRoom({ x: -42, z: -4, a: 0 }, true, true); }
      else if (G.room?.id !== area) { try { G.enterRoom(area, null, true, true); } catch (e) { return { err: String(e) }; } }
      window.__ls.sky.pin(sky);
      for (let i = 0; i < 40; i++) G.step(1 / 30);
      const root = G.room ? G.room.group : G.world.root;
      const lit = G.lightPool.lights.filter((l) => l.intensity > 0.05).map((l) => [+l.intensity.toFixed(2), +l.position.x.toFixed(1), +l.position.y.toFixed(1), +l.position.z.toFixed(1)]);
      const info = window.__ls.info();
      let halos = null, pools = null, far = null;
      root.traverse((o) => { if (o.name === 'lampHalos') halos = o; if (o.name === 'lampPools') pools = o; if (o.material?.name === 'lamps272-far') far = o; });
      const gy = (x, z) => { try { const y = G.physics.groundAt(x, z, 60); return Number.isFinite(y) ? y : 0; } catch { return 0; } };
      const v = new root.position.constructor(), seen = new Map();
      root.traverse((o) => {
        if (!o.isMesh || !o.geometry?.attributes?.position) return;
        for (let p = o; p; p = p.parent) if (!p.visible) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m || seen.has(m) || !m.emissive) continue;
          const e = (m.emissive.r + m.emissive.g + m.emissive.b) / 3 * (m.emissiveIntensity ?? 1);
          if (!(e > 0.004) && m.userData.e289 == null) continue;   // (a lamp's glass the rule has put out: listed too)
          if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
          v.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
          seen.set(m, { m, name: m.name || o.name || '?', e: +e.toFixed(3), dimmed: m.userData.e289 != null, e289: m.userData.e289, h: +(v.y - gy(v.x, v.z)).toFixed(1), at: [+v.x.toFixed(1), +v.z.toFixed(1)], col: '#' + m.emissive.getHexString(), map: !!m.emissiveMap, r: +o.geometry.boundingSphere.radius.toFixed(1) });
        }
      });
      // (every real light of the area that the light pool would light now — anywhere in the area, not only near him: a
      //  builder's light, a lamp marker — with its strength as the pool gives it: intensity × gain (lk))
      const inRoot = (o) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
      const srcs = G.lightPool.sources.filter((s) => inRoot(s) && s.intensity > 0 && (s.userData.lk ?? 1) > 0 && !s.userData.off315).map((s) => { s.getWorldPosition(v); return `${s.name || (s.userData.lamp252 ? 'marker' : 'light')}:${+(s.intensity * (s.userData.lk ?? 1)).toFixed(2)}@${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)}`; });
      // (the street lamps' blue globes, LAMPS-315: their glass and glow now)
      const globes = new Set(); root.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m?.userData?.g315 || (m?.emissive && m.emissive.getHex() === 0x3a8cff)) globes.add(m); });
      const allG = new Set([...globes].filter((m) => m.userData.g315));
      const globe = [...globes].slice(0, 1).map((m) => `glass #${m.color.getHexString()} glow #${m.emissive.getHexString()} × ${+m.emissiveIntensity.toFixed(3)}`)[0] ?? null;
      const all = [...seen.values()];
      const bulbs = all.filter((x) => x.dimmed), other = all.filter((x) => !x.dimmed).sort((a, b) => b.e - a.e);
      return {
        room: G.room?.id ?? 'world', sky: info.sky, lampsGain: info.lamps, pools: info.pools, lit, srcN: srcs.length, srcs: srcs.slice(0, 10), globe, term: window.__lamp252?.n?.() ?? 0,
        halosShown: !!halos?.visible, poolsShown: !!pools?.visible, farShown: !!far?.visible,
        // (the glass the lamp rule follows the hour with: its glow now / as made, colour, height over the ground, place)
        bulbs: [...new Set(bulbs.map((b) => `${b.name}:${b.e}/${b.e289}${b.col}${allG.has(b.m) ? ' g315' : ''} h${b.h}@${b.at}`))].slice(0, NB),
        other: other.filter((b) => b.e > 0.004).slice(0, 12).map((b) => `${b.name}:${b.e}${b.col} h${b.h} r${b.r}@${b.at}${b.map ? ' map' : ''}`),
      };
    }, [area, sky, +(process.env.NB || 14)]);
    out[area + ':' + sky] = r;
    console.log(area, sky, JSON.stringify(r));
  }
}
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
await browser.close();
