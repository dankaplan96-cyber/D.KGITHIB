// LIFE-165 phase A (docs/lba-maturity/LIFE-165.md; the owner 17.12: "people + one thing to do"): life in the rooms
// ROOMS-161 rebuilt at LBA2's size. Not a chapter: the director (index.js) asks it beside the other residents' modules.
//   - the people (life165data.js PEOPLE): three new ones (Pava, Marit, Orla) and the cast's indoor selves in a second
//     room, each only while their room is the scene and their chapter window is open; an indoor self only while the
//     person is nowhere else in the world. Their lines follow the chapter (Citadel's dry · hot · home) or Kesh's state
//     (story/kesh.js lifePhase), as the residents' do;
//   - a few lines more for the people already there (the Hacienda's owner, Hedda, Luc once on the gallery), taken in turn
//     with their own;
//   - each room's ONE thing to do (life165data.js THINGS, and BU-70's tour map and altar), small finds handed to the
//     person they belong to (the boot to Old Fennet, the ticket and the token to Odo, the spanner to Nell, the honey's
//     word to the pharmacist, the overdue fine to Merrow);
//   - the island homes' small meanings (THIN): one look each, keyed to the islands' own favours.
// Not here (LIFE-165 phase B): the four quests and the mini-bosses. Their flags (l165_hc*, l165_bu*, l165_of*, l165_sm*,
// l165_b_*) are never set here; nothing here blocks them.
// Flags: only `l165_` ones (life165data.js FLAGS). `?life165=old` (or ?rooms161=old): nothing of this exists.
// Cost: the people are present only in their room while it is the scene (offscene.js rests them otherwise); the few small
// props are made the first time their room is entered; the reads are a list per room.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { LIFE165_ON } from '../life165.js';
import { PEOPLE, THINGS, THIN } from '../life165data.js';
import { cellWorld } from '../temple161plan.js';
import { IH } from '../ihomes.js';
import { MAT, rbox, cyl, torus, sphere } from '../props.js';
import { boxOf } from '../said2612.js';   // (SPOKEN-2612: whose words a reading box holds)
import '../text/life165.js';

const THIN1912 = typeof location === 'undefined' || !/[?&]thin1912=old\b/.test(location.search);
const THIN_OF = new Map(THIN.map(([room, pieces, key]) => [room, { pieces, key }]));
const PAY = { boot: 3, bird: 5, spanner: 10, slot: 3, cabinet: 6, tray: 2 };
const SIP = 3;   // life back from a drink at a tap or a barrel, once per visit

export class Life165 extends ChapterBase {
  constructor(story) { super(story); this.visit = 0; this._props = {}; this._at = {}; this._n = {}; this._hid = new Set(); }
  get on() { return LIFE165_ON; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  ck() { return this.story.cur?.key; }
  from(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  kp() { return this.story.kesh?.open ? this.story.kesh.lifePhase() : null; }
  // Citadel's talk, as story/citizens.js: before the water, the water hot (chapter 2), the evacuation, the party
  town() {
    const i = this.story.index, f = this.f, k = this.ck();
    if (i === 0 || (i === 1 && !f.c1_water)) return 'dry';
    if (i === 1) return 'hot';
    if (k === 'evacuation') return 'evac';
    if (k === 'home') return 'home';
    return null;
  }
  has(k) { return t(k) !== k; }
  // ---------------------------------------------------------------- where
  R(room) { return this.game.regions?.built?.(room) || null; }
  world(room, spec) {
    if (spec.cell) return cellWorld(room, spec.cell[0], spec.cell[1]);
    const R = this.R(room), c = R && (R.center || R.group?.position);
    return c ? { x: c.x + spec.at[0], z: c.z + spec.at[1] } : null;
  }
  open(P) {
    if (P.ch) { const a = this.ix(P.ch[0]), b = P.ch[1] == null ? Infinity : this.ix(P.ch[1]), i = this.story.index; if (a < 0 || i < a || i > b) return false; }
    if (P.when === 'notEvac') return this.ck() !== 'evacuation';
    if (P.when) return !!this.f[P.when];
    return true;
  }
  // a person's place now: their room the scene, their window open, the original nowhere else (an indoor self)
  spotFor(id) {
    const P = PEOPLE[id], g = this.game;
    if (!this.on || !P || g.room?.id !== P.room || !this.open(P)) return null;
    if (P.kind === 'twin') { const o = this.npc(P.of); if (!o || (o.present && !(P.borrow && this.away(o)))) return null; }
    const w = this.world(P.room, P);
    return w ? { x: w.x, z: w.z, a: P.a, anim: P.anim || null, track: null } : null;
  }
  // (an original that may be borrowed: in another scene (offscene.js's 60 m) and in no conversation)
  away(o) {
    const c = this.game.room?.center; if (!c || o.talking) return false;
    return Math.hypot(o.pos.x - c.x, o.pos.z - c.z) > 60;
  }
  // ---------------------------------------------------------------- the people
  npcDefs() {
    if (!this.on) return [];
    const out = [], g = this.game;
    for (const [id, P] of Object.entries(PEOPLE)) {
      const w = this.R(P.room) ? this.world(P.room, P) : null, at = w ? { x: w.x, z: w.z, angle: P.a } : { x: 0, z: 0, angle: 0, pending: true };
      if (P.kind === 'own') { out.push({ id, name: 'n_' + id, char: P.char, color: P.color, dress: 0, colors: P.colors, ...(P.kit ? { kit: P.kit } : {}), ...at }); continue; }
      // (an indoor self: the original's body and dress, index.js DRESS-1 dressOf; made once the original exists)
      const o = g.npcs?.find((n) => n.def.id === P.of)?.def;
      if (!o) continue;
      out.push({ id, name: o.name || 'n_' + P.of, char: o.char, color: o.color, dress: 0, dressOf: P.of, ...(o.look ? { look: o.look } : {}), ...(o.colors ? { colors: o.colors } : {}), ...(o.kit ? { kit: o.kit } : {}), ...(o.tint ? { tint: o.tint } : {}), ...at });
    }
    return out;
  }
  place(id) { if (!PEOPLE[id]) return undefined; const s = this.spotFor(id); return s && this.clear(s); }
  // the room just entered (or left): our people there are placed, the others put away; props made on a first visit
  recast() {
    const g = this.game;
    if (!this.on || !g.npcs) return;
    this.giveBack();   // (any way out of the room — a trapdoor to the next room, a load, a fall — gives them back first)
    if (Object.keys(PEOPLE).some((id) => !g.npcs.some((n) => n.def.id === id) && (PEOPLE[id].kind === 'own' || g.npcs.some((n) => n.def.id === PEOPLE[id].of)))) g.addActors?.();
    for (const n of g.npcs) {
      if (!PEOPLE[n.def.id]) continue;
      const P = PEOPLE[n.def.id], p = this.spotFor(n.def.id), s = p && this.clear(p);
      n.setPresent(!!s); n.placed = s;
      if (s) n.placeAt(s);
      // (a borrowed original steps out of its own scene while its indoor self is here: one person in one place)
      if (s && P.borrow) { const o = this.npc(P.of); if (o?.present) { o.setPresent(false); this._hid.add(o); } }
    }
  }
  // (the borrowed originals back, as they were, when he leaves the room)
  giveBack() { for (const o of this._hid) if (!o.present) o.setPresent(true); this._hid.clear(); }
  // a spot checked against the room as it stands (its colliders are on while he is in it): on its floor, not in a piece,
  // clear of the ways out; otherwise the nearest such spot round it (within 2 m), or the spot as given
  clear(p) {
    const g = this.game, R = g.room, ph = g.physics;
    if (!R || !ph) return p;
    const ok = (x, z) => {
      if (g.onRoomFloor && !g.onRoomFloor(R, { x, z })) return false;
      const y = ph.groundAt(x, z, 50);
      if (!Number.isFinite(y) || ph.blockedAt?.(x, z, y + 0.3, 0.3)) return false;
      return !(R.exits || []).some((e) => Math.hypot(e.x - x, e.z - z) < 1.5);
    };
    if (ok(p.x, p.z)) return p;
    for (let r = 0.4; r <= 2.0; r += 0.4) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (ok(x, z)) return { ...p, x, z }; }
    return p;
  }
  onEnterRoom(id) {
    if (!this.on) return;
    this.visit++;
    this._at = {};
    this.props(id);
    if (id === 'bu_craft' && this.f.l165_cactus === 1 && this._watered !== this.visit) this.f.l165_cactus = 2;   // (watered on an earlier visit: it has flowered)
    this.showProps(id);
    this.recast();
  }
  onExitRoom() { if (this.on) { this._at = {}; this.giveBack(); for (const n of this.game.npcs || []) if (PEOPLE[n.def.id]) n.setPresent(false); } }
  applyFlags() { if (this.on && this.game.room) { this.showProps(this.game.room.id); } }
  update() {
    const g = this.game, f = this.f;
    if (!this.on || g.state !== 'play' || g.trans || g.room?.id !== 'tavern' || f.l165_lucGal) return;
    const R = g.room, c = R.center, h = g.hero.pos, luc = this.npc('luc');
    // (Luc, once, the first time Twinsen is up on the gallery: TAVERN161's gallery behind its face, 3.2 m up)
    if (h.y - (c.y || 0) > 2.4 && h.z - c.z < -4.7 && luc?.present) { f.l165_lucGal = true; this.chain([['luc', 'l165_luc_gallery']]); }
  }
  // ---------------------------------------------------------------- talk
  say1(npc, key, done) {   // (one line from one of ours: an indoor self speaks under the original's name)
    const g = this.game;
    npc.engage?.(); npc.talking = true;
    g.say(npc.def.name, [t(key)], () => { npc.talking = false; npc.release?.(); done?.(); }, npc);
    return true;
  }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  // gifts and finds handed over: asked first (index.js talk), after the chapter's own pending talk
  giftFirst(npc) {
    if (!this.on || !this.able()) return false;
    const id = npc?.def?.id, f = this.f, g = this.game;
    const pay = (flag, n, lines) => { if (this.ownFirst(npc)) return true; this.chain(lines, () => { f[flag] = true; this.coins(n); g.save(false); }); return true; };
    if (id === 'ih_hcfenn' && f.l165_boot && !f.l165_bootDone) return pay('l165_bootDone', PAY.boot, [['hero', 'l165_boot_give'], [id, 'l165_fennet_boot1'], [id, 'l165_fennet_boot2']]);
    if (id === 'bu_odo' && f.l165_bird && !f.l165_birdPaid) return pay('l165_birdPaid', PAY.bird, [['hero', 'l165_bird_give'], [id, 'l165_odo_refund']]);
    if (id === 'bu_odo' && f.l165_slot && !f.l165_slotPaid) return pay('l165_slotPaid', PAY.slot, [['hero', 'l165_slot_tell'], [id, 'l165_odo_slot']]);
    if (id === 'nell' && f.l165_spanner && !f.l165_spannerPaid) return pay('l165_spannerPaid', PAY.spanner, [['hero', 'l165_spanner_give'], [id, 'l165_nell_spanner']]);
    if (id === 'pharmacist' && f.l165_honey && !f.l165_honeyUsed) {
      if (this.ownFirst(npc)) return true;
      this.chain([['hero', 'l165_honey_tell'], [id, 'l165_pharm_honey']], () => { f.l165_honeyUsed = true; const h = g.hero; h.hp = h.maxHp; g.audio.play('heal'); g.hud.stats?.(h); g.save(false); });
      return true;
    }
    return false;
  }
  // our people, and the lines more for those already there (index.js talkRest, after the chapter's own)
  talkFirst(npc) {
    if (!this.on || !this.able()) return false;
    const id = npc?.def?.id, P = PEOPLE[id], f = this.f;
    // (a pair: the one marked first sets it up, the other answers, whoever was addressed)
    if (P?.pair) { const o = this.npc(P.pair); if (o?.present) { const [a, b] = P.first ? [id, P.pair] : [P.pair, id], n = this.turn(a) % 2; this.chain([[a, `${a}_${n}`], [b, `${b}_${n}`]]); return true; } }
    if (P) return this.say1(npc, this.lineOf(id, P), null);
    // the Hacienda's owner (Kesh's dry and steam), Hedda in chapter 2: every other talk, theirs between; the chapter's own
    // pending talk first (TALK-ORDER)
    if (['ih_hacowner', 'hedda', 'bersimon', 'wim'].includes(id) && this.ownFirst(npc)) return true;
    if (id === 'ih_hacowner') { const k = this.kp(); if ((k === 'dry' || k === 'steam') && this.turn(id) % 2 === 0) { this.chain([[id, 'l165_owner_' + k]]); return true; } }
    if (id === 'hedda' && this.town() === 'hot' && this.turn(id) % 2 === 0) { this.chain([[id, 'l165_hedda_hot']]); return true; }
    if (id === 'bersimon' && f.l165_rainjar && !f.l165_rainjarSaid) { this.chain([[id, 'l165_bersimon_jar']], () => { f.l165_rainjarSaid = true; this.game.save(false); }); return true; }
    if (id === 'wim' && f.l165_pitch && this.turn(id) % 3 === 0) { this.chain([[id, 'l165_wim_after']]); return true; }
    return false;
  }
  lineOf(id, P) {
    const n = this.turn(id), alt = `${id}_2`;
    if (P.kind === 'twin' || P.lines === 'list') { const L = [`${id}_0`, `${id}_1`].filter((k) => this.has(k)); return L[n % L.length]; }
    if (n % 2 && this.has(alt)) return alt;
    if (P.lines === 'kesh') {
      const k = this.kp() || 'dry';
      if (this.has(`${id}_${k}`)) return `${id}_${k}`;
      return ['dry', 'wet'].includes(k) ? `${id}_dry` : this.has(`${id}_after`) ? `${id}_after` : `${id}_dry`;
    }
    const s = this.town();
    return s && this.has(`${id}_${s}`) ? `${id}_${s}` : `${id}_0`;
  }
  coins(n) { const g = this.game, h = g.hero; h.coins += n; g.audio.play('coin'); g.hud.toast('l165_toast_kash', { n }); g.hud.stats?.(h); }
  // ---------------------------------------------------------------- the things
  thingsHere() {
    const rid = this.game.room?.id;
    if (!rid) return null;
    if (this._at.rid === rid) return this._at.list;
    const list = [];
    for (const T of THINGS[rid] || []) { const w = this.world(rid, T); if (w) list.push({ ...T, x: w.x, z: w.z }); }
    const th = THIN_OF.get(rid);
    let merge = null;
    if (th) { const p = this.pieceOf(rid, th.pieces); if (p) list.push({ id: 'thin', key: th.key, x: p.x, z: p.z, r: Math.max(p.hx ?? 0.5, p.hz ?? 0.5) + 0.95, label: 'p_look' }); else merge = th.key; }
    this._at = { rid, list, merge };
    return list;
  }
  // (the piece a thin room's meaning is read at: never one of its two looks' pieces (the first two placed, ihomes.js
  //  lookAt), whose prompt it would take; the preferred kinds first. None left: null, and the meaning follows the room's
  //  own look instead)
  // (SUITE-1912, `?thin1912=old`: nor a piece so near a look's standing spot that its wider ring takes that look's prompt,
  //  as it did in ih_mosquibee_m15_28 and ih_kesh_house1)
  pieceOf(rid, names) {
    const looks = THIN1912 ? IH[rid]?.looks || [] : [];
    const clear = (q) => looks.every((l) => Math.hypot((q.x ?? 0) - l.x, (q.z ?? 0) - l.z) > 2.2);
    const rest = (IH[rid]?.placed || []).slice(2).filter(clear);
    for (const nm of names) { const p = rest.find((q) => q.name === nm); if (p) return p; }
    return rest[0] || null;
  }
  interactables(consider, dist) {
    if (!this.on || !this.able()) return;
    const list = this.thingsHere(); if (!list?.length) return;
    const g = this.game, h = g.hero.pos, ph = g.physics;
    for (const T of list) {
      if (!this.offered(T)) continue;
      if (T.cell) { const y = ph.groundAt(T.x, T.z, h.y + 1.0); if (!Number.isFinite(y) || Math.abs(y - h.y) > 1.2) continue; }   // (a temple room's other level)
      consider(dist(T.x, T.z), T.r, { kind: 'l165', id: T.id, key: T.key, x: T.x, z: T.z, label: T.label });
    }
  }
  offered(T) {
    const f = this.f;
    switch (T.id) {
      case 'boot': return !f.l165_boot;
      case 'guardtable': return true;
      case 'spanner': return !f.l165_spanner;
      case 'pitch': return !f.l165_pitch;
      case 'cabinet': return true;
      default: return true;
    }
  }
  read(keys, done) { const g = this.game; g.audio.play('paper'); g.say(boxOf(keys), keys.map((k) => t(k)), done, boxOf(keys) ? g.hero : null); return true; }
  look(keys, done) { this.game.say('n_hero', keys.map((k) => t(k)), done, this.game.hero); return true; }
  interact(it) {
    if (!this.on) return false;
    // (BU-70's own reads in the upper hall and at the altar: the tour map's chalk and the brass bird's ticket)
    if (it?.kind === 'bu70_read') return this.temple(it);
    // (a thin room with no third piece: its meaning after the room's own look, ihomes.js lookAt(placed[0], rid))
    if (it?.kind === 'ihlook' && this.able() && it.key === this.game.room?.id) { this.thingsHere(); const k = this._at.merge; if (k) return this.thin(k, t(this.story.ihomes.lookKey(it.key))); }
    if (it?.kind !== 'l165') return false;
    const g = this.game, f = this.f, h = g.hero, rid = g.room?.id;
    const near = (id) => { const n = this.npc(id); return n?.present && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 14 ? n : null; };
    const save = () => g.save(false);
    switch (it.id) {
      case 'thin': return this.thin(it.key);
      // ---- the Hacienda
      case 'notice': f.l165_notice = true; return this.read(['l165_notice']);
      case 'boot': h.act?.('pickup', 0.8, null, 0.4); g.audio.play('put'); f.l165_boot = true; this.showProps(rid); save(); return this.look([f.l165_notice ? 'l165_boot_take' : 'l165_boot_take0']);
      case 'valve': {
        const k = this.kp();
        g.audio.play('valve');
        if (k === 'dry' || !k) return this.look(['l165_valve_dry']);
        const first = !f.l165_tap; f.l165_tap = true;
        const drink = h.hp < h.maxHp && this._sip !== this.visit + ':' + rid;
        if (drink) { this._sip = this.visit + ':' + rid; h.hp = Math.min(h.maxHp, h.hp + SIP); g.audio.play('heal'); g.hud.stats?.(h); }
        g.audio.play('waterRun');
        const tam = near('ih_hcmirra');
        if (first && tam) { this.chain([['hero', 'l165_valve_pour'], ['ih_hcmirra', 'l165_tamsin_tap']], save); return true; }
        return this.look([drink ? 'l165_valve_drink' : 'l165_valve_pour2'], save);
      }
      case 'toolboard':
        if (f.l165_ckey && !f.l165_locker) {
          f.l165_locker = true; g.audio.play('chest');
          h.mp = h.mpMax; g.audio.play('heal'); g.hud.stats?.(h); g.hud.toast('l165_toast_magic');
          return this.read(['l165_locker_open', 'l165_locker_note'], save);
        }
        return this.look([f.l165_locker ? 'l165_toolboard_done' : 'l165_toolboard']);
      case 'guardtable':
        if (!f.l165_ckey) { f.l165_ckey = true; g.audio.play('put'); this.showProps(rid); save(); return this.read(['l165_slate', 'l165_ckey_take']); }
        return this.read(['l165_slate']);
      // ---- the Temple
      case 'spanner': f.l165_spanner = true; g.audio.play('put'); this.showProps(rid); save(); return this.look(['l165_spanner_take']);
      case 'cactus':
        if (f.l165_cactus === 2) return this.look(['l165_cactus_flower']);
        if (f.l165_cactus === 1) return this.look(['l165_cactus_wait']);
        f.l165_cactus = 1; this._watered = this.visit; g.audio.play('waterRun'); save();
        return this.look(['l165_cactus_water']);
      case 'ladder':
        if (f.l165_token && !f.l165_slot) { f.l165_slot = true; g.audio.play('clunk'); save(); return this.read(['l165_ladder_slot', 'l165_ladder_jam']); }
        return this.read([f.l165_slot ? 'l165_ladder_jammed' : 'l165_ladder']);
      // ---- Citadel
      case 'model': { const k = this.town(); return this.look([k === 'dry' ? 'l165_model_dry' : k === 'hot' ? 'l165_model_hot' : k === 'home' ? 'l165_model_home' : 'l165_model']); }   // (the town's water as its people have it: citizens.js)
      case 'cork': return this.look(['l165_cork', this.ck() === 'home' ? 'l165_cork_home' : 'l165_cork_gap']);
      case 'rolls': f.l165_roll = true; save(); return this.read(['l165_rolls', 'l165_rolls_pump']);
      case 'pitch': {
        f.l165_pitch = true; h.act?.('pickup', 0.8, null, 0.4); g.audio.play('put'); save();
        if (near('wim')) { this.chain([['hero', 'l165_pitch_give'], ['wim', 'l165_wim_pitch']]); return true; }
        return this.look(['l165_pitch_alone']);
      }
      case 'cabinet':
        g.audio.play('thump');
        if (f.l165_cabinet) return this.look(['l165_cabinet_done']);
        f.l165_cabinet = true; this.coins(PAY.cabinet); save();
        if (near('luc')) { this.chain([['hero', 'l165_cabinet_kick'], ['luc', 'l165_luc_tips']]); return true; }
        return this.read(['l165_cabinet_kick']);
      case 'timetable': return this.read([this.ck() === 'steam' ? 'l165_timetable_steam' : 'l165_timetable']);
      case 'books': f.l165_primer = true; save(); return this.look(['l165_books']);
      case 'page': f.l165_page = true; save(); return this.read([f.l165_primer ? 'l165_page_primer' : 'l165_page']);
      case 'honey':
        if (f.l165_honeyUsed) return this.look(['l165_honey_done']);
        f.l165_honey = true; save(); return this.look(['l165_honey']);
      case 'prices': return this.read(['l165_prices', ...(f.l_coupler ? ['l165_prices_odile'] : [])]);
      // ---- Port Ludo and Kesh
      case 'tally': return this.read(['l165_tally']);
      case 'boots': return this.look([this.ck() === 'steam' ? 'l165_boots_storm' : 'l165_boots']);
      case 'booth': {
        const leya = near('ih_leya');
        if (f.l165_ticket || !leya) return this.look([f.l165_ticket ? 'l165_booth_have' : 'l165_booth_empty']);
        if (h.coins < 1) { g.audio.play('deny'); this.chain([['ih_leya', 'l165_leya_broke']]); return true; }
        this.chain([['ih_leya', 'l165_leya_sell'], ['ih_leya', this.ck() === 'home' ? 'l165_leya_real' : 'l165_leya_punch']], () => { f.l165_ticket = true; h.coins -= 1; g.audio.play('coin'); g.hud.stats?.(h); save(); });
        return true;
      }
      // ---- the School, the Library
      case 'tarp': f.l165_rainjar = true; save(); return this.read(['l165_tarp']);
      case 'returns': {
        if (f.l165_fine) return this.read(['l165_returns_paid']);
        if (h.coins < 1) return this.read(['l165_returns', 'l165_returns_broke']);
        const m = near('p68_merrow');
        const pay = () => { f.l165_fine = true; h.coins -= 1; g.audio.play('coin'); g.hud.stats?.(h); save(); };
        if (m) { this.chain([['hero', 'l165_returns'], ['p68_merrow', 'l165_merrow_fine']], pay); return true; }
        return this.read(['l165_returns', 'l165_returns_tin'], pay);
      }
    }
    return false;
  }
  temple(it) {
    const f = this.f, g = this.game;
    if (it.id === 'bu_map' && this.story.bu?.down && !f.l165_map) {
      const odo = this.npc('bu_odo');
      const done = () => { f.l165_map = true; f.l165_token = true; g.audio.play('chest'); g.save(false); };
      if (odo?.present) { this.chain([['bu_odo', 'l165_odo_chalk'], ['narrator', 'l165_map_drawn'], ['bu_odo', 'l165_odo_token']], done); return true; }
      return this.read(['l165_map_drawn'], done);
    }
    if (it.id === 'bu_map' && f.l165_map) return this.read(['l165_map_done']);
    if (it.id === 'bu161_altar' && !f.l165_bird) { f.l165_bird = true; g.save(false); return this.read(['bu161_altar', 'l165_bird_ticket']); }
    return false;
  }
  thin(key, pre) {
    const f = this.f, g = this.game, h = g.hero, ck = this.ck();
    const pick = (k) => (pre ? (g.say('n_hero', [pre, t(k)], null, h), true) : this.look([k]));
    switch (key) {
      case 'l165_t_family': return pick(ck === 'evacuation' || ck === 'council' ? 'l165_t_family_gone' : key);
      case 'l165_t_lifts': return pick(this.from('council') ? 'l165_t_lifts_c9' : key);
      case 'l165_t_horn': { g.audio.play('horn'); const r = () => this.read(['l165_t_horn', 'l165_t_horn_ulla']); if (pre) { g.say('n_hero', [pre], r, h); return true; } return r(); }
      case 'l165_t_store': return pick(this.from('dig') ? 'l165_t_store_gone' : key);
      case 'l165_t_vote': return pick(this.story.index > this.ix('council') && this.ix('council') >= 0 ? 'l165_t_vote_after' : key);
      case 'l165_t_cups': return pick(this.story.index > this.ix('council') && this.ix('council') >= 0 ? 'l165_t_cups_after' : key);
      case 'l165_t_form':
        if (f.l165_tray) return pick('l165_t_form_again');
        f.l165_tray = true; this.coins(PAY.tray); g.save(false); return pick(key);
      case 'l165_t_glass':
        if (f.l165_glass) return pick('l165_t_glass_have');
        if (h.coins < 1) return pick('l165_t_glass_broke');
        f.l165_glass = true; h.coins -= 1; g.audio.play('coin'); g.hud.stats?.(h); g.save(false); return pick(key);
      case 'l165_t_smoke': {
        const rid = g.room?.id, drink = h.hp < h.maxHp && this._sip !== this.visit + ':' + rid;
        if (drink) { this._sip = this.visit + ':' + rid; h.hp = Math.min(h.maxHp, h.hp + SIP); g.audio.play('heal'); g.hud.stats?.(h); }
        return pick(drink ? 'l165_t_smoke_drink' : key);
      }
      case 'l165_t_drawing': return pick(f.pp_light ? 'l165_t_drawing_lit' : key);
      case 'l165_t_hall': return pick(f.pp_light ? 'l165_t_hall_done' : key);
      case 'l165_t_chapel': return pick(f.pp_bell ? 'l165_t_chapel_rung' : key);
      case 'l165_t_loom': return pick(f.k_fit || f.k_done ? 'l165_t_loom_gone' : key);
      case 'l165_t_pegs': return pick(ck === 'pass' || ck === 'network' ? 'l165_t_pegs_out' : key);
    }
    return pick(key);
  }
  // ---------------------------------------------------------------- the inventory
  items() {
    if (!this.on) return [];
    const f = this.f, out = [];
    if (f.l165_boot && !f.l165_bootDone) out.push({ id: 'l165_boot', icon: 'cloth' });
    if (f.l165_ckey && !f.l165_locker) out.push({ id: 'l165_ckey', icon: 'key' });
    if (f.l165_token) out.push({ id: 'l165_token', icon: 'part' });
    if (f.l165_bird && !f.l165_birdPaid) out.push({ id: 'l165_oldticket', icon: 'ticket' });
    if (f.l165_spanner && !f.l165_spannerPaid) out.push({ id: 'l165_spanner', icon: 'part' });
    if (f.l165_ticket) out.push({ id: 'l165_ticket', icon: 'ticket' });
    if (f.l165_glass) out.push({ id: 'l165_glass', icon: 'jar' });
    return out;
  }
  // ---------------------------------------------------------------- the small props (made on a first visit)
  props(rid) {
    const R = this.game.room?.id === rid ? this.game.room : null;
    if (!R?.group || this._props[rid]?._g === R.group) return;
    const P = (this._props[rid] = { _g: R.group }), G = R.group, gp = G.position, ph = this.game.physics;
    const add = (name, wx, wz, y, build) => { const o = new THREE.Group(); o.position.set(wx - gp.x, y, wz - gp.z); build(o); o.name = 'l165_' + name; G.add(o); P[name] = o; };
    const m = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); return me; };
    for (const T of THINGS[rid] || []) {
      if (!T.prop) continue;
      const w = this.world(rid, T); if (!w) continue;
      if (T.prop === 'boot') add('boot', w.x + 0.45, w.z + 0.2, 0, (o) => {   // (under the long table, on its side)
        const lea = MAT.paint('#6a4026', 0.85);
        o.add(m(rbox(0.16, 0.12, 0.34, 0.04), lea, 0, 0.06, 0), m(rbox(0.15, 0.28, 0.15, 0.04), lea, 0, 0.2, -0.1, 0, 0, 0.0));
        o.rotation.z = Math.PI / 2; o.position.y = 0.09;
      });
      if (T.prop === 'ckey') add('ckey', w.x + 0.2, w.z - 0.05, 0.25 + 0.79, (o) => {   // (on the guard's table, on the landing's deck)
        const br = MAT.brass(); o.add(m(torus(0.045, 0.012, 6, 14), br, 0, 0.012, 0, Math.PI / 2), m(rbox(0.16, 0.018, 0.025, 0.005), br, 0.12, 0.012, 0));
      });
      if (T.prop === 'spanner') { const y = ph?.groundAt?.(w.x, w.z, 30); add('spanner', w.x, w.z, (Number.isFinite(y) ? y : 0) + 0.02, (o) => {
        const st = MAT.steel(); o.add(m(rbox(0.46, 0.025, 0.06, 0.01), st, 0, 0, 0), m(torus(0.06, 0.018, 6, 12), st, 0.25, 0, 0, Math.PI / 2), m(torus(0.05, 0.018, 6, 12), st, -0.25, 0, 0, Math.PI / 2));
        o.rotation.y = 0.6;
      }); }
      if (T.prop === 'flower') { const y = ph?.groundAt?.(w.x + 0.6, w.z, 30); add('flower', w.x, w.z, (Number.isFinite(y) ? y : 0) + 1.06, (o) => {
        o.add(m(sphere(0.07, 8, 6), MAT.paint('#f070a8', 0.5), 0, 0.03, 0), m(sphere(0.035, 6, 4), MAT.paint('#ffe060', 0.5), 0, 0.08, 0), m(cyl(0.012, 0.012, 0.08, 5), MAT.paint('#5a8a3a', 0.8), 0, -0.02, 0));
      }); }
      if (T.prop === 'page') add('page', w.x + 0.1, w.z - 0.9, 0.805, (o) => {   // (the primer's torn page on the long table)
        o.add(m(rbox(0.22, 0.004, 0.3, 0.001), MAT.paint('#efe2c0', 0.9), 0, 0, 0, 0, 0.3));
      });
    }
  }
  showProps(rid) {
    const P = this._props[rid]; if (!P) return;
    const f = this.f;
    if (P.boot) P.boot.visible = !f.l165_boot;
    if (P.ckey) P.ckey.visible = !f.l165_ckey;
    if (P.spanner) P.spanner.visible = !f.l165_spanner;
    if (P.flower) P.flower.visible = f.l165_cactus === 2;
  }
}
