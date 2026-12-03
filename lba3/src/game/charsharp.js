// CHAR-SHARP (docs/lba-maturity/CHAR-SHARP.md; the user, 29.11: "the characters look smeared, not defined"), ON only with
// `?charsharp=1` (or `=2`, stronger) until the user approves; `?charsharp=old` (or no switch) is the previous look. Without the switch this
// module changes nothing: no shader text, no program key, no colour, no per-frame work.
//
// The people have no textures (polygon models with vertex colours: characters.js polyCharacter; the eyes and the mouth
// are small meshes with their own vertex colours), so there is nothing to raise in resolution or filter. What made them
// read soft is the shading: LBA2's ramp (characters.js LbaMaterial, CHARS-168's materials) lights every surface from one
// fixed direction, so a person facing that light is one flat fill from edge to edge, and nothing separates their outline
// from the ground behind. With the switch, in the people's own material (the same draws, no extra mesh):
//   - a CONTOUR: a thin ink line, the surface's own colour darkened, where it turns away from the camera. Its width is
//     about the same number of pixels at every distance (from the screen-space change of N·V), and it fades out where a
//     person is small on screen (the pixels a metre at their depth), so a far walker never becomes a dark smudge;
//   - FORM: the colour a little darker as the surface turns from the camera and a touch brighter where it faces it, so a
//     front-lit head or tunic still shows that it is round (the person's average brightness about the same);
//   - the EYES' tones a little apart (the iris and the pupil darker, the white cleaner).
// Twinsen and Zoé get the contour only (their colours, shading and eyes as they were; `&csform=all` for the comparison).
// Twinsen's hair is never touched: CHARS-168's material class 0 (his and Zoé's hair locks and ties, and every colour of
// theirs not surely skin or cloth; brass and gold on the others) gets neither term. The switch needs CHARS-168's
// materials (`lbaMat`); with `?chars168=old` it is off.
import { C168 } from './chars168.js';

const Q = typeof location !== 'undefined' ? location.search : '';
// (`?charsharp=2`: the same look stronger, a darker and wider line and more form, for the user to compare: uniforms only,
//  the same program)
// (the user approved 30.11: level 1 the default; ?charsharp=2 stronger, ?charsharp=old the look before)
const LEVEL = /[?&]charsharp=old\b/.test(Q) ? 0 : +((/[?&]charsharp=([12])\b/.exec(Q) || [])[1] || 1);
export const CS = {
  on: LEVEL > 0 && !/[?&]charsharp=old\b/.test(Q) && C168.on,
  level: LEVEL,
  // [contour width (× the pixel's change of N·V), the line's brightness, form: the edge's brightness, the line's floor (N·V)]
  // CONTOUR-293 (the user, 2.12, asked about the black stripes round the people: "thinner, 2" — keep it, thinner and lighter):
  // level 1's line about 0.6 as wide (3.0 → 1.9, its N·V floor 0.18 → 0.11) and half as dark (the surface's colour × 0.5, was
  // × 0.25); the form term as it was. `?contour293=old` the line before; `?charsharp=2` and `=old` as they were.
  u0: { value: LEVEL === 2 ? [4.2, 0.14, 0.68, 0.26] : /[?&]contour293=old\b/.test(Q) ? [3.0, 0.25, 0.76, 0.18] : [1.9, 0.5, 0.76, 0.11] },
  // [pixels a metre where the line is full, where it is gone, pixels a metre at 1 m (set each frame), form: the brightness
  //  where the surface faces the camera (a touch over 1: the person's average brightness kept)]
  u1: { value: [70, 34, 600, LEVEL === 2 ? 1.07 : 1.05] },
  // VISUAL-266 (the user, 1.12: stripes round Twinsen's head in a close talk shot, the camera right behind him): the line
  // is drawn where the surface turns from the camera, from the pixel's change of N·V (fwidth) and a floor on N·V; on a
  // head a metre or two from the lens the low-poly facets' N·V jumps at every edge and the floor's band is many pixels
  // wide, so the line breaks into bands across the skull and the hair. It now fades out as a person grows on screen:
  // full up to u2[0] frame heights a metre at their depth (the play camera: 0.1–0.25; a talk shot's speaker
  // about 0.33), gone by u2[1] (a head a metre and a half from the lens, a third of the frame: about 0.6). In frame
  // heights, not pixels, so the same at every resolution. [start, end, 1 / the scene pass's height (set each frame), 0];
  // `?outline266=old`: never faded (the same program: uniforms only).
  u2: { value: /[?&]outline266=old\b/.test(Q) ? [1e6, 2e6, 0, 0] : [0.32, 0.55, 1 / 540, 0] },
};
if (typeof window !== 'undefined') window.__charsharp = CS;

const PARS = '\nuniform vec4 uCs0;\nuniform vec4 uCs1;\nuniform vec4 uCs2;\nuniform float uCsForm;\n';
// after the ramp and lightspec's lamps and second sun (their `lsAdd` is on the same colour: an edge stays dark at dusk);
// the hurt flash (emissive) is left out. In uniform control flow (fwidth).
const MAIN = `
	{
		float csC = dot( normal, normalize( vViewPosition ) );
		float csA = saturate( csC );
		float csW = clamp( fwidth( csC ), 1e-4, 0.15 );
		float csPx = uCs1.z / max( vViewPosition.z, 0.05 );
		float csNear = smoothstep( uCs1.y, uCs1.x, csPx ) * ( 1.0 - smoothstep( uCs2.x, uCs2.y, csPx * uCs2.z ) );
		float csKeep = step( 0.5, vLbaMat );
		float csLine = max( 1.0 - smoothstep( csW * uCs0.x * 0.45, csW * uCs0.x, csA ), 1.0 - smoothstep( uCs0.w * 0.5, uCs0.w + 1e-4, csA ) ) * csNear * csKeep;
		float csForm = mix( 1.0, mix( uCs0.z, uCs1.w, smoothstep( 0.05, 0.8, csA ) ), csKeep * uCsForm );
		outgoingLight = ( outgoingLight - totalEmissiveRadiance ) * csForm * mix( 1.0, uCs0.y, csLine ) + totalEmissiveRadiance;
	}
`;
// onBeforeCompile's part, last (after LbaMaterial's own replacements, CHARS-168's and lightspec's); `mat.csForm`: the
// material's own { value } (0: the contour only, Twinsen and Zoé: formFor)
export function shaderCS(sh, mat) {
  if (!/#include <opaque_fragment>/.test(sh.fragmentShader) || !/vLbaMat/.test(sh.fragmentShader)) { console.warn('charsharp: the people\'s shader not as expected; the contour is off'); return; }
  sh.uniforms.uCs0 = CS.u0; sh.uniforms.uCs1 = CS.u1; sh.uniforms.uCs2 = CS.u2; sh.uniforms.uCsForm = mat.csForm;
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + PARS).replace('#include <opaque_fragment>', MAIN + '#include <opaque_fragment>');
}

// Twinsen and Zoé (the user's approved pair) get the contour only: their colours, their shading and their eyes as they
// were. `&csform=all` gives them the form and the eyes' tones too, for the user to compare (a question, CHAR-SHARP.md).
const PAIR = new Set(['twinsen', 'twinsen_fig', 'zoe']);
CS.pairAll = /[?&]csform=all\b/.test(Q);
export const formFor = (name) => (PAIR.has(name) && !CS.pairAll ? 0 : 1);
// the eyes' vertex colours (cast_poly.py: the white, the iris, the pupil, the lid's ring): the darks darker, the white
// cleaner. Returns the list itself when off, and for Twinsen and Zoé.
export function eyeTone(col, name) {
  if (!CS.on || !formFor(name)) return col;
  const out = col.slice();
  for (let i = 0; i < out.length; i += 3) {
    const r = out[i], g = out[i + 1], b = out[i + 2], l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const k = l < 0.4 ? 0.72 : l > 0.75 ? 1.04 : 1;
    out[i] = Math.min(255, Math.round(r * k)); out[i + 1] = Math.min(255, Math.round(g * k)); out[i + 2] = Math.min(255, Math.round(b * k));
  }
  return out;
}

// each drawn frame (chars168.js frame): the pixels a metre at 1 m for the scene pass's height
export function frame(G) {
  if (!CS.on) return;
  const R = G.renderer, cam = G.camera;
  if (!R?.renderer || !cam) return;
  const h = R.renderer.domElement.height * (R.effScale ? R.effScale() : 1);
  CS.u1.value[2] = (cam.projectionMatrix.elements[5] * h) / 2;
  if (CS.u2.value[0] < 1e5) CS.u2.value[2] = 1 / Math.max(1, h);   // (VISUAL-266: pixels → frame heights)
}
CS.frame = frame;
// (run after CHARS-168's own per-frame work, which main.js calls before each drawn frame; switch off: not wrapped)
if (CS.on) { const f168 = C168.frame; C168.frame = (G, ...a) => { f168(G, ...a); frame(G); }; }
CS.info = () => ({ on: CS.on, u0: [...CS.u0.value], u1: CS.u1.value.map((v) => +v.toFixed(1)), u2: CS.u2.value.map((v) => +v.toFixed(4)) });
