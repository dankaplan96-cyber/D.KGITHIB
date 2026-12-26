// DOOR-MAP (613): docs/lba-maturity/door-map.md written from the running game: every room the registry builds
// (regions.js), each room's exits and where the story lands them (Story.exitTo, read with every chapter's rooms in),
// and every outdoor door each chapter offers (Story.doors with the story at that chapter, a new game's flags).
// FAIL: an exit with no landing in any chapter (main.js EXIT-613 refuses such an exit instead of stopping the game),
// a door or an exit to a room the registry does not have.
//   SERVE=1 node tests/door-map.mjs        writes the doc (the part between its two markers; the notes after stay)
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const DOC = 'docs/lba-maturity/door-map.md';
const { browser, page } = await launch({ width: 640, height: 360 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
page.setDefaultTimeout(1800000);
const R = await page.evaluate(async () => {
  const G = game, S = G.story, RG = G.regions; G.testFreeze = true;
  const r1 = (v) => (Number.isFinite(v) ? Math.round(v * 10) / 10 : null);
  const ids = [...RG.of.keys()];
  const rooms = [], fails = [];
  for (const id of ids) { try { RG.ensure(id, 'door-map'); } catch (e) { fails.push([id, String(e.message).slice(0, 100)]); } await new Promise((r) => setTimeout(r, 0)); }
  const i0 = S.index, last = S.chapters.length - 1;
  // the outdoor doors, chapter by chapter
  const doors = new Map();
  for (let i = 0; i <= last; i++) {
    S.index = i;
    let ds = []; try { ds = S.doors() || []; } catch (e) { fails.push(['doors@' + S.chapters[i].key, String(e.message).slice(0, 100)]); }
    for (const d of ds) {
      if (!Number.isFinite(d.x) || !Number.isFinite(d.z)) continue;
      const k = [d.region || 'citadel', r1(d.x), r1(d.z), d.room || d.to || '?'].join('|');
      if (!doors.has(k)) doors.set(k, { region: d.region || 'citadel', x: r1(d.x), z: r1(d.z), y: r1(d.y), room: d.room || d.to || '?', known: !d.room || RG.has(d.room), ch: [] });
      doors.get(k).ch.push(i);
    }
  }
  // the rooms' exits, with every chapter's rooms in
  S.index = last;
  for (const id of ids) {
    const Rm = RG.built(id); if (!Rm) { rooms.push({ id, group: RG.groupOf(id), unbuilt: true, exits: [] }); continue; }
    const ex = [];
    for (const e of Rm.exits || []) {
      const row = { x: r1(e.x), z: r1(e.z), y: r1(e.y), r: r1(e.r) };
      if (e.room) { row.to = e.room; row.kind = 'room'; row.ok = RG.has(e.room); }
      else {
        row.key = e.to; let to = null, err = null;
        for (let i = last; i >= 0 && !to; i--) { S.index = i; try { to = S.exitTo(e.to); } catch (er) { err = String(er.message).slice(0, 80); } }
        S.index = last;
        if (to?.room) { row.kind = 'room'; row.to = to.room; row.ok = RG.has(to.room); }
        else if (to && Number.isFinite(to.x)) { row.kind = 'out'; row.to = RG.sceneOf?.(to.x, to.z) || 'citadel'; row.lx = r1(to.x); row.lz = r1(to.z); row.ok = true; }
        else { row.kind = 'none'; row.ok = false; row.err = err; }
      }
      ex.push(row);
    }
    rooms.push({ id, group: RG.groupOf(id), outdoor: !!Rm.outdoor, exits: ex });
  }
  S.index = i0;
  return { rooms, doors: [...doors.values()], chapters: S.chapters.map((c) => c.key), fails };
});
await browser.close();

const all = R.chapters.length;
const chs = (a) => (a.length === all ? 'all' : a.length > 6 ? `all but ${R.chapters.filter((_, i) => !a.includes(i)).join(', ')}` : a.map((i) => R.chapters[i]).join(', '));
const L = [];
L.push('<!-- generated: tests/door-map.mjs -->');
L.push(`Generated ${new Date().toISOString().slice(0, 10)} by \`SERVE=1 node tests/door-map.mjs\` from the running game: ${R.rooms.length} rooms and areas in the registry (\`regions.js\`), ${R.doors.length} outdoor doors, ${R.rooms.reduce((n, r) => n + r.exits.length, 0)} exits. Doors are read with a new game's flags at each chapter (a door that a flag opens inside a chapter shows only if that chapter offers it from its start); exits are read with every chapter's rooms in. Sealed doors that only speak are in \`DEADENDS-613.md\`. Automated runtime only (SwiftShader).`);
L.push('', '## Outdoor doors (area, x, z → room; the chapters that offer it)', '', '| from | x | z | to room | chapters |', '|---|---|---|---|---|');
for (const d of R.doors.sort((a, b) => a.region.localeCompare(b.region) || a.room.localeCompare(b.room))) L.push(`| ${d.region} | ${d.x} | ${d.z}${d.y != null ? ` (y ${d.y})` : ''} | ${d.room}${d.known ? '' : ' **(no such room)**'} | ${chs(d.ch)} |`);
L.push('', '## Room exits (room → where)', '', '| room (group) | x | z | leads to |', '|---|---|---|---|');
for (const r of R.rooms) for (const e of r.exits) L.push(`| ${r.id}${r.group && r.group !== r.id ? ` (${r.group})` : ''} | ${e.x} | ${e.z}${e.y != null ? ` (y ${e.y})` : ''} | ${e.kind === 'room' ? `room \`${e.to}\`${e.key ? ` (\`${e.key}\`)` : ''}${e.ok ? '' : ' **(no such room)**'}` : e.kind === 'out' ? `outdoors, ${e.to} (${e.lx}, ${e.lz}) (\`${e.key}\`)` : `**no landing** (\`${e.key}\`)${e.err ? ' ' + e.err : ''}`} |`);
const led = new Set([...R.doors.map((d) => d.room), ...R.rooms.flatMap((r) => r.exits.filter((e) => e.kind === 'room').map((e) => e.to))]);
const noWay = R.rooms.filter((r) => !r.outdoor && !led.has(r.id)).map((r) => r.id);
const noExit = R.rooms.filter((r) => !r.outdoor && !r.unbuilt && !r.exits.length).map((r) => r.id);
L.push('', '## Rooms with no door or exit leading to them in this reading', '', 'Reached another way: a door that a flag opens inside its chapter, a lift, a hatch, a scene, or a door table keyed by a constant (the Zeelich street homes, `ih_hall`, `dome209in`). Read in source 8.12.2026: each of the 37 listed then has a door or a scene that enters it; a new name here is to be checked by hand.', '', noWay.map((x) => '`' + x + '`').join(', ') || 'none');
L.push('', '## Rooms with no exit of their own', '', 'Left by a lift, a scene or an interactable.', '', noExit.map((x) => '`' + x + '`').join(', ') || 'none');
const outs = R.rooms.filter((r) => r.outdoor).map((r) => r.id);
L.push('', '## Outdoor areas', '', outs.map((x) => '`' + x + '`').join(', '));
if (R.fails.length) L.push('', '## Could not be read', '', ...R.fails.map(([a, b]) => `- \`${a}\`: ${b}`));
L.push('<!-- /generated -->');

const old = fs.existsSync(DOC) ? fs.readFileSync(DOC, 'utf8') : '';
const m = /<!-- generated: tests\/door-map\.mjs -->[\s\S]*<!-- \/generated -->/.exec(old);
const out = m ? old.replace(m[0], L.join('\n')) : `# Door map\n\n${L.join('\n')}\n\n---\n\n# Older notes (the map of 7-8.11.2026, kept as written; its tables are replaced by the ones above)\n\n${old.replace(/^# .*\n/, '')}`;
fs.writeFileSync(DOC, out);
console.log(`${R.rooms.length} rooms, ${R.doors.length} doors; no way in read: ${noWay.length}; no exit: ${noExit.length}`);
const none = R.rooms.flatMap((r) => r.exits.filter((e) => e.kind === 'none').map((e) => `${r.id}:${e.key}`));
const badRoom = [...R.doors.filter((d) => !d.known).map((d) => `door ${d.region}->${d.room}`), ...R.rooms.flatMap((r) => r.exits.filter((e) => e.kind === 'room' && !e.ok).map((e) => `${r.id}->${e.to}`))];
check('every exit has a landing in some chapter', !none.length, none);
check('every door and exit names a room the registry has', !badRoom.length, badRoom);
check('every room and area could be built and read', !R.fails.length, R.fails);
check('no page error', !errs.length, errs.slice(0, 3));
done();
