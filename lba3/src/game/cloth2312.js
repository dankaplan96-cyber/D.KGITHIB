// CHARROUND-2312, cloth that shone like brass (the owner, 23.12, said yes to the people of chapters 1 to 4, Leone included, only the
// shine; ?charround2312=old-brass: as before). A person's dye is turned round the wheel (characters.js dressVariant), and one that fell
// among chars168.js's brasses had a whole tunic lit by the old shiny ramp, as metal. The people named here are cloth, skin, hair and
// metal exactly where their undyed body is: real metal keeps its shine, shapes and colours stay.
// LATER  the same for people first met after chapter 4 (the owner's yes of 24.12; ?charround2312=old-laterbrass: they as before). Everybody
//        of those chapters who wears, dyed, a body that can shine wrongly is named, a clean dress too (the docker Gideon's): DRESS-1's numbers
//        go by the cast's order and move when somebody joins it.
// BEES   the same for the six Mosquibees whose dyed upper body shone (?charround2312=old-beebrass: they as before).
// Left as they are: the Wannies' miners' helmets shine when dyed (zo_marl, zo_tull, ug_gauge, pf_miner1, pf_miner2), which is right for a helmet.
const Q = typeof location === 'undefined' ? '' : (/[?&]charround2312=([^&#]*)/.exec(location.search || '') || [])[1] || '';
export const CLOTH2312 = { on: !/(^|,)old(-brass)?(,|$)/.test(decodeURIComponent(Q)), later: !/(^|,)old-laterbrass(,|$)/.test(decodeURIComponent(Q)), bees: !/(^|,)old-beebrass(,|$)/.test(decodeURIComponent(Q)), worn: new WeakSet() };   // (`worn`: the clothes given out here, which characters.js createCharacter knows them by)
export const CLOTH = ['leone', 'felix', 'pharmacist', 'tamu', 'cs_pim', 'tobb', 'il_zuzz', 'zr_rezz', 'pema', 'ih_brann', 'sc_in2', 'l165_teb', 'l165_teb2', 'l165_marit',
  'dg_porter', 'dg_surv', 'dg_cook', 'pl_cafe'];   // (sixteen people, Teb in all three places)
export const LATER = ['lh_mira', 'hl_lhamo', 'zc_petit', 'qc_matto', 'dp_tolli', 'bl_wenna', 'bl_corvin', 'bl_sorrel', 'bl_nuna', 'bl_jory',
  'p68_milo', 'p68_fiddler', 'p68_swing', 'p68_walker', 'p68_millhand', 'p68_haymaker', 'p68_docker2'];   // (sixteen people, Lhamo in both places)
export const BEES = ['hs_worker1', 'ld_load2', 'mb_tend2', 'mq_guard1', 'mq_guard2', 'lf_queue'];   // (Zizi, Bzick, Bzett, the Queen's two guards, the ferry's passenger)

// the people's list (story.npcDefs, after the looks and dresses are given): the same clothes, marked
export function clothCast(list, dressVariant) {
  if (!CLOTH2312.on) return list;
  const who = [...CLOTH, ...(CLOTH2312.later ? LATER : []), ...(CLOTH2312.bees ? BEES : [])];
  for (const d of list) {
    if (!d.char || !(who.includes(d.id) || who.includes(d.dressOf))) continue;
    const c = d.colors || dressVariant(d.char, d.dress); if (!Object.keys(c).length) continue;
    CLOTH2312.worn.add(d.colors = { ...c });
  }
  return list;
}
