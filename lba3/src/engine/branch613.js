// SHADER-BRANCH (task #4, the shader branch scan; docs/lba-maturity/SHADER-BRANCH.md): texture reads with an implicit
// LOD inside a branch. Direct3D's compiler cannot keep a branch that holds a gradient (implicit-LOD) sample, so ANGLE's
// HLSL runs every such branch's whole body on every pixel (renderer.js, PERF-GPU: measured there on the output pass).
// Here the same reads are given their gradients from outside the branch (textureGrad: the same LOD, the same texels),
// so the branch stays a real one and its body runs only where its condition holds:
//   water  the storm's two painted reads (a uniform's branch: never taken on a clear day, yet read on every pixel);
//          the seabed block (weed, pebbles, two caustic reads): skipped where the water is opaque (the open sea)
//   sky    the cloud ceiling's second read (only where there is cloud); the cirrus read (only when there is cirrus)
// `?shbranch=old`: the shaders as they were. A passage not found leaves the shader as it was (a warning, no error).
export const SHB613 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('shbranch') !== 'old'; } catch { return true; } })();
const swap = (s, pairs, what) => {
  if (!SHB613) return s;
  let out = s;
  for (const [a, b] of pairs) { if (!out.includes(a)) { console.warn('SHADER-BRANCH: ' + what + ' passage not found, left as it was: ' + a.slice(0, 50)); return s; } out = out.replace(a, b); }
  return out;
};
export const waterBranch613 = (fs) => swap(fs, [
  [`  if (uStorm > 0.001) {
    vec2 suv = vWorld.xz * 0.05;
    vec3 s1 = texture2D(uSea, suv + vec2(uTime * 0.012, uTime * 0.007)).rgb;
    vec3 s2 = texture2D(uSea, suv * 1.6 + vec2(-uTime * 0.009, uTime * 0.013)).rgb;`,
   `  vec2 suv = vWorld.xz * 0.05, sgx = dFdx(suv), sgy = dFdy(suv);
  if (uStorm > 0.001) {
    vec3 s1 = textureGrad(uSea, suv + vec2(uTime * 0.012, uTime * 0.007), sgx, sgy).rgb;
    vec3 s2 = textureGrad(uSea, suv * 1.6 + vec2(-uTime * 0.009, uTime * 0.013), sgx * 1.6, sgy * 1.6).rgb;`],
  [`  float under = 1.0 - alpha;
  if (under > 0.01) {`,
   `  float under = 1.0 - alpha;
  vec2 cgp = bed * 0.32, cgx = dFdx(cgp), cgy = dFdy(cgp);
  if (under > 0.01) {`],
  [`      float c1 = texture2D(uCaus, cp + vec2(uTime * 0.031, uTime * 0.017)).r;
      float c2 = texture2D(uCaus, cp * 1.37 + vec2(-uTime * 0.022, uTime * 0.027) + 0.37).r;`,
   `      float c1 = textureGrad(uCaus, cp + vec2(uTime * 0.031, uTime * 0.017), cgx, cgy).r;
      float c2 = textureGrad(uCaus, cp * 1.37 + vec2(-uTime * 0.022, uTime * 0.027) + 0.37, cgx * 1.37, cgy * 1.37).r;`],
], 'water');
export const skyBranch613 = (fs) => swap(swap(fs, [
  [`  if ( cl > 0.004 ) {
    float t1 = texture2D( uTex, uv + normalize( ls.xz + vec2( 1e-4 ) ) * 0.04 ).r;`,
   `  vec2 sbx = dFdx( uv ), sby = dFdy( uv );
  if ( cl > 0.004 ) {
    float t1 = textureGrad( uTex, uv + normalize( ls.xz + vec2( 1e-4 ) ) * 0.04, sbx, sby ).r;`],
], 'sky ceiling'), [
  [`  if ( D1.w > 0.004 ) {
    vec2 cu = d.xz / ( h + 0.3 ) * vec2( 0.09, 0.7 ) + vec2( uOff.x * 0.5 + 0.13, uOff.y * 0.3 );
    float ci = texture2D( uTex, cu ).r;`,
   `  vec2 cu = d.xz / ( h + 0.3 ) * vec2( 0.09, 0.7 ) + vec2( uOff.x * 0.5 + 0.13, uOff.y * 0.3 ), cux = dFdx( cu ), cuy = dFdy( cu );
  if ( D1.w > 0.004 ) {
    float ci = textureGrad( uTex, cu, cux, cuy ).r;`],
], 'sky cirrus');
