/* 0.50 — one colour pipeline for the whole game.
   The renderer writes sRGB, but every hex colour (material, vertex, instance, emissive) was fed
   in as if it were already linear, so everything outside battle came out lifted, pink and flat.
   Battle used to convert its own objects after the fact. Here the conversion sits in three's
   shaders, so it holds for every material in every scene, including ones created mid-play.
   Canvas textures are painted in sRGB, so they are tagged that way by default. */
(function(){
  'use strict';
  if(typeof THREE==='undefined'||THREE.__lm50) return; THREE.__lm50=true;
  const LIN='vec3 lm50Lin(vec3 c){ return pow(max(c,vec3(0.0)),vec3(2.2)); }\n';
  Object.keys(THREE.ShaderLib).forEach(k=>{
    const s=THREE.ShaderLib[k]; if(!s||!s.fragmentShader||s.fragmentShader.indexOf('vec4 diffuseColor = vec4( diffuse, opacity );')<0) return;
    s.fragmentShader=LIN+s.fragmentShader
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( lm50Lin(diffuse), opacity );')
      .replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = lm50Lin(emissive);')
      .replace('#include <color_fragment>','#if defined( USE_COLOR_ALPHA )\n diffuseColor *= vec4(lm50Lin(vColor.rgb),vColor.a);\n#elif defined( USE_COLOR )\n diffuseColor.rgb *= lm50Lin(vColor);\n#endif');
  });
  // anime light: every lamp falls in a lit side and a shaded side with a clean edge, on people and on the city alike
  const k='lights_physical_pars_fragment', src=THREE.ShaderChunk[k], out=src.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float dotNL0 = dot( geometry.normal, directLight.direction ); float dotNL = smoothstep( .02, .11, dotNL0 ) * ( .6 + .4 * saturate( dotNL0 ) );');
  if(out===src) console.warn('[LM50] toon ramp not applied'); THREE.ShaderChunk[k]=out;
  const Raw=THREE.CanvasTexture;
  THREE.CanvasTexture=class extends Raw{ constructor(...a){ super(...a); this.encoding=THREE.sRGBEncoding; } };
})();
