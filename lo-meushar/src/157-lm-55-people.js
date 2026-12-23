/* 0.55 — everybody with a name has a body and a face.
   Until now a dozen characters of the story were an icon over an empty spot, and in conversation an emoji. Each of them
   is dressed here; the bins, signs and machines that talk are photographed from their own models; and the street folk
   get a portrait of exactly the person you are standing next to. */
(function(){
  'use strict';
  const P={}; window.LM55P=P;
  const S=(id,skin,shirt,pants,hair,accent,look,style,more)=>{ if(typeof CHAR_SPECS==='undefined'||CHAR_SPECS[id]) return; CHAR_SPECS[id]=Object.assign({id,skin,shirt,pants,hair,accent,look:Object.assign({feet:'shoe'},look),style:Object.assign({hair},style)},more||{}); };
  S('daniel',0xdcae88,0x2d2546,0x1e1a2c,0x221634,0x9a7af0,{hair:'slick',top:'tee',feet:'boot',tee:0x3a2c5e},{tip:0x9a7af0,eye:0x8a5ad8,eye2:0xd8b8ff,cape:0x4a3f8b,glow:0xc09aff,gear:['scarf','bracer','pouches','greaves']},{beard:true});
  S('liron',0xe6bc96,0x4f8fae,0x2a4052,0x1f4a72,0x8ae0ff,{hair:'side',top:'uniform',feet:'boot'},{tip:0x7ad8ff,eye:0x2a90c0,eye2:0xb0f0ff,cape:0x2a6a8a,trim:0xf0c050,glow:0x8af0ff,gear:['tails','pauldron','bracer']},{});
  S('orot',0xe8c09a,0xc98544,0x4a3222,0x7a3a1c,0xffd08a,{hair:'bun',top:'jacket',feet:'shoe',lash:true},{tip:0xffb05a,eye:0x3a9a7a,eye2:0xb0ffd8,cape:0x2f7a6a,glow:0xffd08a,gear:['halfcape','pouches','bracer']},{glasses:true});
  S('orot2',0xc89468,0x3f7f76,0x2c3a40,0x1c1a24,0x9af0d0,{hair:'short',top:'vest',feet:'boot'},{tip:0x4ac0a8,eye:0xc07a28,cape:0xb0703a,glow:0x9af0d0,gear:['ranger','pouches','greaves']},{beard:true});
  S('zehava',0xecc8a8,0xe8a24a,0x7a4a3a,0xf2e8f0,0xffd9a0,{hair:'bun',top:'cardigan',feet:'shoe',lash:true},{tip:0xffc4dc,eye:0x5a8ad0,cape:0xc05a7a,glow:0xffe0a0,gear:['skirt','cape']},{glasses:true});
  S('alisa',0xf0c6a2,0xf08a68,0x5a3440,0xc8502a,0xffd0b0,{hair:'bob',top:'cardigan',feet:'shoe',lash:true},{tip:0xffa87a,eye:0x3aa06a,eye2:0xc0ffb0,cape:0xffc4a0,glow:0xffd0a0,gear:['scarf','skirt','bracer']},{});
  S('yechiel_l',0xd8a47c,0xb8924e,0x4a3a2c,0x8a8078,0xf0d08a,{hair:'bald',top:'vest',feet:'shoe'},{tip:0xc8c0b0,eye:0x6a5a30,cape:0x7a3a2a,glow:0xffd070,gear:['halfcape','pouches']},{beard:true,glasses:true});
  S('clerk106',0xeac4a4,0x86a6b8,0x3e5060,0x9a6a8a,0xd8ecff,{hair:'bun',top:'cardigan',feet:'shoe',lash:true},{tip:0xe0b0d0,eye:0x4a7ac0,cape:0x4a6a8a,trim:0xd8e4f0,glow:0xa0e0ff,gear:['skirt','bracer']},{glasses:true});
  S('moked',0xdab08a,0x5a7a9a,0x2e3c4c,0x3a2a4a,0xffb0a0,{hair:'messy',top:'uniform',feet:'boot'},{tip:0x9a7ac8,eye:0xd06a3a,cape:0x9a3a4a,trim:0xe0e6f0,glow:0xff7a6a,gear:['scarf','bracer']},{});
  S('archivist',0xe6cab4,0xa494c6,0x463c60,0xd8d0ec,0xe0d0ff,{hair:'long',top:'cardigan',feet:'shoe',lash:true},{tip:0x9a80e0,eye:0x7a5ad0,eye2:0xe0c8ff,cape:0x5a4a92,glow:0xc8b0ff,gear:['elf','cape','skirt']},{glasses:true});
  S('signexam',0xc89a74,0x5aa088,0x2e4a44,0x2a5a4a,0xc0ffe0,{hair:'pony',top:'vest',feet:'boot',lash:true},{tip:0x8affc0,eye:0x2a9a7a,cape:0x2a6a5a,glow:0x9affd0,gear:['goggles','pouches','bracer']},{});
  S('client_s',0xe0b48c,0xc2a05e,0x3a3226,0x2c2430,0xffe29a,{hair:'slick',top:'jacket',feet:'shoe'},{tip:0xb08a4a,eye:0xb07a20,cape:0x5a4a2a,trim:0xffe29a,glow:0xffe08a,gear:['tails','bracer']},{glasses:true});
  S('shiftmgr',0xc48e64,0x2f86ac,0x27323e,0x18283a,0x7ae0ff,{hair:'short',top:'apron',feet:'boot',gloves:0x2a3040},{tip:0x5ac8f0,eye:0x1f90c8,cape:0xf0c040,glow:0x7af0ff,gear:['goggles','pouches','bracer','greaves']},{beard:true});
  S('notus',0xd9b8a0,0x9aa8bc,0x3a4456,0x5a6476,0xd0dcf0,{hair:'side',top:'jacket',feet:'shoe'},{tip:0xb0bcd0,eye:0x7a8aa0,cape:0x4a5870,trim:0xe8eef8,glow:0xd0e0ff,gear:['tails','halfcape']},{glasses:true});
  S('former',0xdeb48e,0x7e9c58,0x4a4030,0x6a4420,0xe0f0a0,{hair:'messy',top:'flannel',feet:'boot',tee:0xf0e6c8},{tip:0xd8a04a,eye:0x5a8a30,eye2:0xe0f0a0,cape:0x8a6a34,glow:0xe0f090,gear:['scarf','bracer','pouches']},{});
  S('child',0xf2cca8,0xffc23d,0x4a62b0,0x8a3a6a,0xfff0a0,{hair:'pony',top:'tee',feet:'sneaker',lash:true},{tip:0xff8ac8,eye:0x2ab0a0,eye2:0xc0fff0,cape:0xff6aa8,glow:0xfff0a0,gear:['scarf','skirt']},{small:true});

  /* ---------- who stands at which spot ---------- */
  const WHO={reception:'clerk106',moked_booth:'moked',archive_worker:'archivist',client_sp:'client_s',shift_desk:'shiftmgr',notus_desk:'notus',former_friend:'former',ch4_child:'child',answerwall_dan:'dan',answerwall_pablo:'pablo'};
  const CROWD={orot:[['orot',-.42,.1,.25],['orot2',.5,-.1,-.3]], family_moment:[['shosh',0,.15,0],['hanan',-1,-.25,.5],['piris',1,-.2,-.5],['chen',-.45,-1,.2]], quiet_people:[['rafi',0,0,.2],['shirley',-1,-.3,.6],['andy',1,-.35,-.5]], story_ch4_close:[['dan',-.5,0,.4],['pablo',.6,.1,-.4]]};
  P.has=hid=>!!(WHO[hid]||CROWD[hid]);
  P.stand=function(hid){ if(typeof buildChar!=='function') return null; const l=CROWD[hid]; if(!l){ const w=WHO[hid]; if(!w||!CHAR_SPECS[w]) return null; const m=buildChar(CHAR_SPECS[w]); m.rotation.y=Math.PI; return m; }
    const g=new THREE.Group(); l.forEach(([k,x,z,ry],i)=>{ const c=CHAR_SPECS[k]; if(!c) return; const m=buildChar(c); m.position.set(x,0,z); m.rotation.y=ry; g.add(m); if(hid==='quiet_people'&&m.userData.parts&&m.userData.parts.head) m.userData.parts.head.rotation.x=.25; }); return g; };

  /* ---------- faces ---------- */
  const EYE=(g,x,y,z,s,rx)=>g.add(LM55.one('eye',{x,y,z,s,rx:rx||0,shadow:false})), LIP=(g,y,z,s,rx)=>g.add(LM55.one('lips',{y,z,s,rx:rx||0,shadow:false}));
  const bin=pal=>()=>{ const g=LM55.one('bin',{pal}); EYE(g,-.24,.86,.5,.34,-.1); EYE(g,.24,.86,.5,.34,-.1); LIP(g,.45,.47,.42,-.1); return g; };
  function on(n,ey,dx,s,lip,o){ return ()=>{ o=o||{}; const g=LM55.one(n,{pal:o.pal}), b=LM55.size(n), top=b.max?b.max.y:b[1][1], z=(o.z!=null?o.z:(b.max?b.max.z:b[1][2]))+.02; EYE(g,-dx,top*ey,z,s); EYE(g,dx,top*ey,z,s); LIP(g,top*lip,z,s*1.2); if(o.r){ const f=new THREE.Group(); f.position.set(0,top*(ey+lip)/2-.06,z); g.add(f); g.userData.focus50=f; g.userData.focR54=o.r; } return g; }; }
  const THING={ bin1:bin({CLOTH:0x3fa06a,PLATE_D:0x2a6a4a}), oldbin:bin({CLOTH:0x9a7a4a,PLATE_D:0x6a4a2a}), newbin:bin({CLOTH:0x4ac8b8,PLATE_D:0x2a8a88}), formalbin:bin({CLOTH:0x6a86a8,PLATE_D:0x3f546e}),
    jsign:on('board',.74,.3,.42,.5,{pal:{CLOTH:0xc83a4a,PLATE:0xd84050},r:.95}), busstop:on('stop',.56,.24,.4,.38,{r:.95,z:.1}), lm45_bus:on('stop',.56,.24,.4,.38,{r:.95,z:.1}), press:on('press',.62,.3,.46,.36,{}), urgent:on('board',.74,.3,.42,.5,{pal:{CLOTH:0xc83a4a},r:.95}), board_k:on('board',.74,.3,.42,.5,{r:.95}), dining:on('helm',.55,.16,.26,.24,{r:.5}), city_voice:on('cottage',.5,.42,.7,.3,{}) };
  const BOSS={group:'boss:kibbutz_group',choir:'boss:citychoir',keeper:'boss:bridge_keeper',bridge_v:'mob:echo_note'}, SAME={dbt:'andy'}, BG={daniel:0x2c2250,liron:0x1d4258,orot:0x4a3018,alisa:0x5a2a28,yechiel_l:0x46341c,clerk106:0x28405a,moked:0x4a2430,archivist:0x322858,shiftmgr:0x16384c,notus:0x2c3648,former:0x33401e,child:0x5a2a50,client_s:0x43341a,zehava:0x5a2f3c,signexam:0x1c4438};
  const FOLK={};
  // the key of a portrait for whoever is speaking; null: nothing special to add
  P.key=function(id){ if(!id||id==='n') return null; if(id==='client_s'&&typeof W3!=='undefined'&&W3.mode==='combat') return 'boss:client'; if(SAME[id]) return SAME[id]; if(BOSS[id]) return BOSS[id]; if(THING[id]&&window.LM55&&LM55.ready()) return 'x:'+id;
    if(/^lm[45]5_/.test(id)&&window.LM52W&&LM52W.body){ let g=null; try{ g=LM52W.body(id); }catch(e){} for(let n=0;n<3&&g&&!g.userData.spec55;n++) g=g.parent; const s=g&&g.userData.spec55; if(s){ const k=id+'_'+((s[3]&&s[3].shirt)||0).toString(16); FOLK[k]=s; FOLK[id]=k; return 'x:'+k; } if(FOLK[id]) return 'x:'+FOLK[id]; } return null; };
  P.make=function(k){ if(THING[k]) return {make:THING[k],person:false,bg:0x33305e}; const s=FOLK[k]; if(Array.isArray(s)) return {make:()=>LM45.api.person(...s),person:true,bg:new THREE.Color((s[3]&&s[3].shirt)||0x4a5a8a).lerp(new THREE.Color(0x201838),.62).getHex()}; return null; };
  P.bg=k=>BG[k];
})();
