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

/* 0.50 - graphics memory. The old scene cleaner only frees what is still attached when a district closes, so everything
   that was swapped out earlier (names, bubbles, props rebuilt by later layers) stayed on the graphics card for good:
   about 60 shapes and 19 pictures per trip. Note every upload; a moment after each scene change free whatever the
   current scene no longer uses. Freeing is safe: three.js uploads again anything that turns out to be needed. */
(function(){
  if(typeof THREE==='undefined'||typeof window.LM_DISPOSE_SCENE!=='function') return;
  const up=new Set(), D=THREE.EventDispatcher.prototype, add=D.addEventListener, rem=D.removeEventListener;
  const mine=o=>o.isBufferGeometry||o.isTexture||o.isInstancedMesh;
  D.addEventListener=function(t){ if(t==='dispose'&&mine(this)) up.add(this); return add.apply(this,arguments); };
  D.removeEventListener=function(t){ if(t==='dispose') up.delete(this); return rem.apply(this,arguments); };
  let timer=0;
  function sweep(){
    timer=0; if(typeof W3==='undefined'||!W3.scene) return 0;
    const live=new Set(), tex=v=>{ if(v&&v.isTexture) live.add(v); };
    W3.scene.traverse(o=>{ live.add(o); if(o.geometry) live.add(o.geometry); if(o.skeleton) tex(o.skeleton.boneTexture);
      [].concat(o.material||[]).forEach(m=>{ for(const k in m) tex(m[k]); if(m.uniforms) for(const k in m.uniforms) tex(m.uniforms[k]&&m.uniforms[k].value); }); });
    tex(W3.scene.background); tex(W3.scene.environment);
    let n=0; Array.from(up).forEach(r=>{ if(live.has(r)) return; try{ r.dispose?r.dispose():r.dispatchEvent({type:'dispose'}); n++; }catch(e){} up.delete(r); });
    return n;
  }
  const raw=window.LM_DISPOSE_SCENE;
  window.LM_DISPOSE_SCENE=function(){ const r=raw.apply(this,arguments); clearTimeout(timer); timer=setTimeout(sweep,1500); return r; };
  window.LM50MEM={sweep,held:()=>up.size};
})();
