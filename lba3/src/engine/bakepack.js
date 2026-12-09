// LOAD-613 (the user on a phone hotspot, 9.12): the geometry bake (assets/bake.bin, tools/bake.mjs; ~10 MB, the largest
// file the start waits for) reordered so it compresses better on the way: itch.io sends its files gzipped, and the
// bake's 16-bit positions and indices gzip poorly as they lie. Per entry, the positions are written as differences
// along each axis and the indices as differences from the one before, each split into its low and high bytes; the
// normals, colours and skin weights as they are. Nothing is lost: unpackBake gives back bake.bin byte for byte
// (tools/itch-build.mjs checks the round trip before it ships assets/bake.pack). Only the itch build ships the pack
// (window.LBA_BAKE_PACK); the other builds and `?load613=old` load bake.bin as before.
// Layout: 'BL3P' (u32 LE 0x50334c42), the bake's length (u32 LE), the bake's own head (u32 length + JSON) unchanged,
// then per entry: pos, nor, col, [si, sw], idx.
export const PACK_MAGIC = 0x50334c42;

const head = (u8) => {
  const hl = u8[0] | (u8[1] << 8) | (u8[2] << 16) | (u8[3] * 16777216);
  return { hl, h: JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))) };
};
const u32 = (u8, o) => u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16) | (u8[o + 3] * 16777216);

// bake.bin (Uint8Array) -> the pack (Uint8Array)
export function packBake(bin) {
  const { hl, h } = head(bin), base = 4 + hl;
  let size = 8 + base;
  for (const e of h.entries) size += e.n * 12 + (e.si != null ? e.n * 8 : 0) + e.ni * (e.big ? 4 : 2);
  const out = new Uint8Array(size);
  out.set([0x42, 0x4c, 0x33, 0x50]);
  const L = bin.length; out[4] = L & 255; out[5] = (L >>> 8) & 255; out[6] = (L >>> 16) & 255; out[7] = (L >>> 24) & 255;
  out.set(bin.subarray(0, base), 8);
  let o = 8 + base;
  const raw = (at, len) => { out.set(bin.subarray(base + at, base + at + len), o); o += len; };
  for (const e of h.entries) {
    const n3 = e.n * 3, p = base + e.pos;
    for (let i = 0; i < n3; i++) {
      const v = bin[p + 2 * i] | (bin[p + 2 * i + 1] << 8), w = i >= 3 ? bin[p + 2 * i - 6] | (bin[p + 2 * i - 5] << 8) : 0, d = (v - w) & 0xffff;
      out[o + i] = d & 255; out[o + n3 + i] = d >>> 8;
    }
    o += n3 * 2;
    raw(e.nor, n3); raw(e.col, n3);
    if (e.si != null) { raw(e.si, e.n * 4); raw(e.sw, e.n * 4); }
    const W = e.big ? 4 : 2, q = base + e.idx, ni = e.ni;
    let prev = 0;
    for (let i = 0; i < ni; i++) {
      const v = W === 4 ? u32(bin, q + 4 * i) >>> 0 : bin[q + 2 * i] | (bin[q + 2 * i + 1] << 8);
      const d = W === 4 ? (v - prev) >>> 0 : (v - prev) & 0xffff; prev = v;
      for (let b = 0; b < W; b++) out[o + b * ni + i] = (d >>> (8 * b)) & 255;
    }
    o += ni * W;
  }
  if (o !== size) throw new Error('bake pack: size');
  return out;
}

// the pack (ArrayBuffer) -> bake.bin's bytes (ArrayBuffer); null when it is not a pack (bake.bin itself)
export function unpackBake(ab) {
  const src = new Uint8Array(ab);
  if (src.length < 12 || u32(src, 0) >>> 0 !== PACK_MAGIC) return null;
  const L = u32(src, 4) >>> 0, { hl, h } = head(src.subarray(8)), base = 4 + hl;
  const out = new Uint8Array(L);
  out.set(src.subarray(8, 8 + base));
  let o = 8 + base;
  const raw = (at, len) => { if (o + len > src.length || base + at + len > L) throw new Error('bake pack: short'); out.set(src.subarray(o, o + len), base + at); o += len; };
  for (const e of h.entries) {
    const n3 = e.n * 3, p = base + e.pos;
    if (o + n3 * 2 > src.length || p + n3 * 2 > L) throw new Error('bake pack: short');
    for (let i = 0, x = 0, y = 0, z = 0; i < n3; i += 3) {   // (x, y, z: the vertex before's, per axis)
      x = (x + (src[o + i] | (src[o + n3 + i] << 8))) & 0xffff; out[p + 2 * i] = x & 255; out[p + 2 * i + 1] = x >>> 8;
      y = (y + (src[o + i + 1] | (src[o + n3 + i + 1] << 8))) & 0xffff; out[p + 2 * i + 2] = y & 255; out[p + 2 * i + 3] = y >>> 8;
      z = (z + (src[o + i + 2] | (src[o + n3 + i + 2] << 8))) & 0xffff; out[p + 2 * i + 4] = z & 255; out[p + 2 * i + 5] = z >>> 8;
    }
    o += n3 * 2;
    raw(e.nor, n3); raw(e.col, n3);
    if (e.si != null) { raw(e.si, e.n * 4); raw(e.sw, e.n * 4); }
    const W = e.big ? 4 : 2, q = base + e.idx, ni = e.ni;
    if (o + ni * W > src.length || q + ni * W > L) throw new Error('bake pack: short');
    if (W === 2) {
      for (let i = 0, v = 0; i < ni; i++) { v = (v + (src[o + i] | (src[o + ni + i] << 8))) & 0xffff; out[q + 2 * i] = v & 255; out[q + 2 * i + 1] = v >>> 8; }
    } else {
      for (let i = 0, v = 0; i < ni; i++) {
        v = (v + (src[o + i] | (src[o + ni + i] << 8) | (src[o + 2 * ni + i] << 16) | (src[o + 3 * ni + i] << 24))) | 0;   // (mod 2^32)
        out[q + 4 * i] = v & 255; out[q + 4 * i + 1] = (v >>> 8) & 255; out[q + 4 * i + 2] = (v >>> 16) & 255; out[q + 4 * i + 3] = v >>> 24;
      }
    }
    o += ni * W;
  }
  if (o !== src.length) throw new Error('bake pack: length');
  return out.buffer;
}
