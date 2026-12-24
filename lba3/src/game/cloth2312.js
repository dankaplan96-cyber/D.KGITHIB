// CHARROUND-2312, cloth that shone like brass (the owner, 23.12, said yes to the people of chapters 1 to 4, Leone included, only the
// shine; ?charround2312=old-brass: as before). A person's dye is turned round the wheel (characters.js dressVariant), and one that fell
// among chars168.js's brasses had a whole tunic lit by the old shiny ramp, as metal. The people named here are cloth, skin, hair and
// metal exactly where their undyed body is: real metal keeps its shine, shapes and colours stay.
// People first met in a later chapter with the same fault are not named here (Lhamo, chapter 6, and Mrs Ardo, chapter 9, among them):
// the owner has not been asked about them.
const Q = typeof location === 'undefined' ? '' : (/[?&]charround2312=([^&#]*)/.exec(location.search || '') || [])[1] || '';
export const CLOTH2312 = { on: !/(^|,)old(-brass)?(,|$)/.test(decodeURIComponent(Q)), worn: new WeakSet() };   // (`worn`: the clothes given out here, which characters.js createCharacter knows them by)
export const CLOTH = ['leone', 'felix', 'pharmacist', 'tamu', 'cs_pim', 'tobb', 'il_zuzz', 'zr_rezz', 'pema', 'ih_brann', 'sc_in2', 'l165_teb', 'l165_teb2', 'l165_marit',
  'dg_porter', 'dg_surv', 'dg_cook', 'pl_cafe'];   // (sixteen people, Teb in all three places)

// the people's list (story.npcDefs, after the looks and dresses are given): the same clothes, marked
export function clothCast(list, dressVariant) {
  if (!CLOTH2312.on) return list;
  for (const d of list) {
    if (!d.char || !(CLOTH.includes(d.id) || CLOTH.includes(d.dressOf))) continue;
    const c = d.colors || dressVariant(d.char, d.dress); if (!Object.keys(c).length) continue;
    CLOTH2312.worn.add(d.colors = { ...c });
  }
  return list;
}
