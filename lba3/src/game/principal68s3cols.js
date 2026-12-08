// #68 stage 3 (principal68s3.js): the colliders and spots of PROPS-138's and DRESS-139's Citadel kits, copied from
// assets/poly/props138_citadel.json and dress139_citadel.json by tools/p68-s3-cols.mjs (as principal68s2cols.js).
// k: the kit; c: boxes [x, y, z, w, h, d, ry]; s: spots [x, y, z, (dir)].
export const KCOL3 = {
  radio: {k:138,c:[[0,0,0,0.34,0.24,0.16,0]],s:{}},
  well: {k:138,c:[[0,0,0,2.5,0.78,2.5,0]],s:{water:[0,0.62,0],bucket:[0.1,0.98,0]}},
  wellWater: {k:138,c:[],s:{}},
  flowerPot: {k:138,c:[[0,0,0,0.44,0.34,0.44,0]],s:{}},
  windowBox: {k:138,c:[],s:{wall:[0,0.08,-0.11]}},
  heatPost: {k:138,c:[[0,0,0,0.5,1.8,0.5,0]],s:{gem:[0,1.82,0]}},
  awningPole: {k:138,c:[],s:{corner:[0,1.9,0]}},
  cartBench: {k:138,c:[[0,0,0,1.9,0.49,0.42,0]],s:{seat:[0,0.49,0]}},
  cartPost: {k:138,c:[[0,0,0,0.22,2.4,0.22,0]],s:{board:[0,1.92,0]}},
  fencePost: {k:138,c:[],s:{}},
  bitt: {k:138,c:[[0,0,0,0.62,0.34,0.3,0]],s:{rope:[0.18,0.22,0]}},
  fishIce: {k:139,c:[[0,0,0,0.8,0.14,0.5,0]],s:{}},
  breadTray: {k:139,c:[[0,0,0,0.7,0.12,0.45,0]],s:{}},
  fruitCrates: {k:139,c:[[0,0,0,0.6,0.58,0.42,0]],s:{}},
  flowerBuckets: {k:139,c:[[0,0,-0.15,0.9,0.5,0.65,0]],s:{}},
  netFrame: {k:139,c:[[-1.2,0,0,0.12,1.9,0.12,0],[1.2,0,0,0.12,1.9,0.12,0]],s:{}},
  newsBench: {k:139,c:[[0,0,-0.02,1.6,0.9,0.5,0]],s:{seat:[0.3,0.45,0]}},
  cafeTable: {k:139,c:[[0,0,0,0.7,0.74,0.7,0],[-0.6,0,0,0.4,0.46,0.4,0],[0.6,0,0,0.4,0.46,0.4,0]],s:{}},
  menuBoard: {k:139,c:[[0,0,0,0.55,0.95,0.4,0]],s:{}},
  posterColumn: {k:139,c:[[0,0,0,1,2.9,1,0]],s:{}},
  milkCans: {k:139,c:[[0,0,0.1,0.6,0.6,0.5,0]],s:{}},
  bottleCrate: {k:139,c:[[0,0,0,0.36,0.22,0.24,0]],s:{}},
  broomBucket: {k:139,c:[[0,0,0,0.3,0.3,0.3,0]],s:{wall:[0.3,1.2,-0.25]}},
  washTub: {k:139,c:[[0,0,0,0.74,0.32,0.74,0]],s:{}},
};
