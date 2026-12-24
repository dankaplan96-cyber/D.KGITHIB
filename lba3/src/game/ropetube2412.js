// GARBAGE-2412: a tube round a CatmullRomCurve3 (centripetal, open), written into a geometry's own arrays.
// The mooring rope (island.js) made a whole new TubeGeometry 30 times a second and copied its numbers over: ~800 Vector3s
// each time, 20-36 KB a frame on Citadel's street. The same arithmetic here in the same order as three's r180 (Curve's
// getLengths, getUtoTmapping, getTangent and computeFrenetFrames, CatmullRomCurve3.getPoint, TubeGeometry), on arrays
// used again: the same numbers to the last bit (tests/garbage2412.mjs compares them).
const DIV = 200, EPS = Number.EPSILON;
export class RopeTube {
  // n points in, `segs` pieces along, `rad` round (TubeGeometry(curve, segs, radius, rad, false))
  constructor(n, segs, radius, rad) {
    this.n = n; this.segs = segs; this.radius = radius; this.rad = rad;
    this.P = new Float64Array(n * 3); this.len = new Float64Array(DIV + 1); this.o = new Float64Array(3); this.u = 0;
    this.T = new Float64Array((segs + 1) * 3); this.N = new Float64Array((segs + 1) * 3); this.B = new Float64Array((segs + 1) * 3);
    this.sin = new Float64Array(rad + 1); this.cos = new Float64Array(rad + 1);
    for (let j = 0; j <= rad; j++) { const v = j / rad * Math.PI * 2; this.sin[j] = Math.sin(v); this.cos[j] = -Math.cos(v); }
  }
  // CatmullRomCurve3.getPoint(this.u) into this.o
  _point() {
    const P = this.P, n = this.n, p = (n - 1) * this.u;
    let i = Math.floor(p), w = p - i;
    if (w === 0 && i === n - 1) { i = n - 2; w = 1; }
    const b = i % n * 3, c = (i + 1) % n * 3, a = i > 0 ? (i - 1) % n * 3 : -1, d = i + 2 < n ? (i + 2) % n * 3 : -1, l = (n - 1) * 3, m = (n - 2) * 3;
    const bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c], cy = P[c + 1], cz = P[c + 2];
    let ax, ay, az, dx, dy, dz;
    if (a >= 0) { ax = P[a]; ay = P[a + 1]; az = P[a + 2]; } else { ax = P[0] - P[3] + P[0]; ay = P[1] - P[4] + P[1]; az = P[2] - P[5] + P[2]; }
    if (d >= 0) { dx = P[d]; dy = P[d + 1]; dz = P[d + 2]; } else { dx = P[l] - P[m] + P[l]; dy = P[l + 1] - P[m + 1] + P[l + 1]; dz = P[l + 2] - P[m + 2] + P[l + 2]; }
    let x = ax - bx, y = ay - by, z = az - bz, t0 = Math.pow(x * x + y * y + z * z, 0.25);
    x = bx - cx; y = by - cy; z = bz - cz; let t1 = Math.pow(x * x + y * y + z * z, 0.25);
    x = cx - dx; y = cy - dy; z = cz - dz; let t2 = Math.pow(x * x + y * y + z * z, 0.25);
    if (t1 < 1e-4) t1 = 1; if (t0 < 1e-4) t0 = t1; if (t2 < 1e-4) t2 = t1;
    const o = this.o, ww = w * w, w3 = ww * w;
    for (let k = 0; k < 3; k++) {
      const x0 = k === 0 ? ax : k === 1 ? ay : az, x1 = k === 0 ? bx : k === 1 ? by : bz, x2 = k === 0 ? cx : k === 1 ? cy : cz, x3 = k === 0 ? dx : k === 1 ? dy : dz;
      let s = (x1 - x0) / t0 - (x2 - x0) / (t0 + t1) + (x2 - x1) / t1, e = (x2 - x1) / t1 - (x3 - x1) / (t1 + t2) + (x3 - x2) / t2;
      s *= t1; e *= t1;
      o[k] = x1 + s * w + (-3 * x1 + 3 * x2 - 2 * s - e) * ww + (2 * x1 - 2 * x2 + s + e) * w3;
    }
  }
  // Curve.getUtoTmapping(this.u) into this.u
  _map() {
    const L = this.len, r = DIV + 1, q = this.u * L[r - 1];
    let i = 0, lo = 0, hi = r - 1;
    while (lo <= hi) { i = Math.floor(lo + (hi - lo) / 2); const c = L[i] - q; if (c < 0) lo = i + 1; else if (c > 0) hi = i - 1; else { hi = i; break; } }
    i = hi;
    if (L[i] === q) { this.u = i / (r - 1); return; }
    const l = L[i]; this.u = (i + (q - l) / (L[i + 1] - l)) / (r - 1);
  }
  // pts (Vector3s) → the tube's points and normals, into two Float32Arrays
  write(pts, pos, nor) {
    const { P, o, len, T, N, B, segs, rad, radius } = this;
    for (let i = 0; i < this.n; i++) { const p = pts[i]; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; }
    this.u = 0; this._point(); let x = o[0], y = o[1], z = o[2], sum = 0; len[0] = 0;
    for (let i = 1; i <= DIV; i++) { this.u = i / DIV; this._point(); const dx = o[0] - x, dy = o[1] - y, dz = o[2] - z; sum += Math.sqrt(dx * dx + dy * dy + dz * dz); len[i] = sum; x = o[0]; y = o[1]; z = o[2]; }
    for (let i = 0; i <= segs; i++) {
      this.u = i / segs; this._map(); const t = this.u;
      let t1 = t - 1e-4, t2 = t + 1e-4; if (t1 < 0) t1 = 0; if (t2 > 1) t2 = 1;
      this.u = t1; this._point(); const ax = o[0], ay = o[1], az = o[2];
      this.u = t2; this._point(); const dx = o[0] - ax, dy = o[1] - ay, dz = o[2] - az, k = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1);
      T[i * 3] = dx * k; T[i * 3 + 1] = dy * k; T[i * 3 + 2] = dz * k;
    }
    // the frames: a first normal across the tangent's smallest axis, then each turned as its tangent turns
    {
      const tx = T[0], ty = T[1], tz = T[2], X = Math.abs(tx), Y = Math.abs(ty), Z = Math.abs(tz);
      let min = Number.MAX_VALUE, nx = 0, ny = 0, nz = 0;
      if (X <= min) { min = X; nx = 1; ny = 0; nz = 0; }
      if (Y <= min) { min = Y; nx = 0; ny = 1; nz = 0; }
      if (Z <= min) { nx = 0; ny = 0; nz = 1; }
      let vx = ty * nz - tz * ny, vy = tz * nx - tx * nz, vz = tx * ny - ty * nx; const k = 1 / (Math.sqrt(vx * vx + vy * vy + vz * vz) || 1); vx *= k; vy *= k; vz *= k;
      N[0] = ty * vz - tz * vy; N[1] = tz * vx - tx * vz; N[2] = tx * vy - ty * vx;
      B[0] = ty * N[2] - tz * N[1]; B[1] = tz * N[0] - tx * N[2]; B[2] = tx * N[1] - ty * N[0];
    }
    for (let i = 1; i <= segs; i++) {
      const a = i * 3 - 3, b = i * 3, px = T[a], py = T[a + 1], pz = T[a + 2], tx = T[b], ty = T[b + 1], tz = T[b + 2];
      let nx = N[a], ny = N[a + 1], nz = N[a + 2], vx = py * tz - pz * ty, vy = pz * tx - px * tz, vz = px * ty - py * tx; const l = Math.sqrt(vx * vx + vy * vy + vz * vz);
      if (l > EPS) {
        const k = 1 / (l || 1); vx *= k; vy *= k; vz *= k;
        const dot = px * tx + py * ty + pz * tz, th = Math.acos(Math.max(-1, Math.min(1, dot))), c = Math.cos(th), s = Math.sin(th), t = 1 - c, X = t * vx, Y = t * vy, q = 1 / (0 * nx + 0 * ny + 0 * nz + 1);
        const rx = ((X * vx + c) * nx + (X * vy - s * vz) * ny + (X * vz + s * vy) * nz + 0) * q;
        const ry = ((X * vy + s * vz) * nx + (Y * vy + c) * ny + (Y * vz - s * vx) * nz + 0) * q;
        const rz = ((X * vz - s * vy) * nx + (Y * vz + s * vx) * ny + (t * vz * vz + c) * nz + 0) * q;
        nx = rx; ny = ry; nz = rz;
      }
      N[b] = nx; N[b + 1] = ny; N[b + 2] = nz;
      B[b] = ty * nz - tz * ny; B[b + 1] = tz * nx - tx * nz; B[b + 2] = tx * ny - ty * nx;
    }
    let w = 0;
    for (let i = 0; i <= segs; i++) {
      this.u = i / segs; this._map(); this._point();
      const cx = o[0], cy = o[1], cz = o[2], b = i * 3;
      for (let j = 0; j <= rad; j++, w += 3) {
        const s = this.sin[j], c = this.cos[j];
        let nx = c * N[b] + s * B[b], ny = c * N[b + 1] + s * B[b + 1], nz = c * N[b + 2] + s * B[b + 2]; const k = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nx *= k; ny *= k; nz *= k;
        nor[w] = nx; nor[w + 1] = ny; nor[w + 2] = nz;
        pos[w] = cx + radius * nx; pos[w + 1] = cy + radius * ny; pos[w + 2] = cz + radius * nz;
      }
    }
  }
}
