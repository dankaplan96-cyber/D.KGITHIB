// PKGCUT-2312 (registry row 464): what tools/itch-build.mjs leaves out of the itch zip: files the game asks for only with
// an `?…=old` switch, which nobody can give it on itch (the page there takes no switches). The repository, the web
// version and the desktop build keep them all. Sizes and the search behind the list: docs/lba-maturity/PKGSIZE-2312.md.
// tests/itchcut2312.mjs plays the default game from saves of early to late chapters and fails if it asks for one.
export const LEAVE_OUT = [
  { re: /^assets\/poly\/\w+_o120\.json$/, only: '?grobo120=old' },
  { re: /^assets\/poly\/p68\w+_f0\.json$/, only: '?islandfaces=old, ?ondineface=old' },
  { re: /^assets\/poly\/\w+_act0\.json$/, only: '?acting=old' },
  { re: /^assets\/poly\/arthur_a175\.json$/, only: '?arthur104=old' },
  { re: /^assets\/poly\/kit148\.json$/, only: 'nothing' },
  { re: /^assets\/poly\/twinsen-sleeve(hem|old)\.json$/, only: '?sleeve=' },
  { re: /^assets\/music\/(main_theme|village|island|desert_isle|zeelich)\.mp3$/, only: '?music208=old' },
  { re: /^assets\/music\/(opening|opening188|opening_nb)\.mp3$/, only: '?opening=' },
  { re: /^assets\/voice\/.+\.(ogg|mp3)$/, only: '?voicelab (not in the itch build)' },   // (its manifest stays: the English voices read it)
];
export const leftOut = (file) => LEAVE_OUT.find((r) => r.re.test(file)) || null;
