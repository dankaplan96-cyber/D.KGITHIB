
/* World art pass: shared textures, instanced architectural trim, no observers. */
const WorldArt16={textures:new Map(),owned:new Set(),seed:173};
function artRandom16(){let n=WorldArt16.seed; n^=n<<13;n^=n>>>17;n^=n<<5;WorldArt16.seed=n;return (n>>>0)/4294967296;}
function ownArt16(resource){WorldArt16.owned.add(resource);return resource;}
function clearArt16(){WorldArt16.owned.forEach(r=>r.dispose());WorldArt16.owned.clear();}
function stoneTexture16(kind){
 if(WorldArt16.textures.has(kind))return WorldArt16.textures.get(kind);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return null;
 const paving=kind==='paving';const rowH=paving?64:85.3333,brickW=paving?128:170.6667;
 c.fillStyle=paving?'#4b4843':'#635c51';c.fillRect(0,0,512,512);
 // Deterministic masonry; the same asset is reused throughout the world.
 let state=71;const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
 for(let row=0;row<512/rowH;row++)for(let col=-1;col<5;col++){
  const x=col*brickW+(row%2)*brickW/2,y=row*rowH;
  const v=Math.floor((paving?133:183)+rand()*28);
  // Jerusalem limestone: every block its own honey, rose or grey, with a chiselled margin
  const warm=paving?[-8,-16]:[[-14,-40],[-20,-52],[-8,-26],[-24,-46]][Math.floor(rand()*4)],vv=v+(paving?0:Math.floor(rand()*26)-4);
  c.fillStyle=`rgb(${vv},${vv+warm[0]},${vv+warm[1]})`;c.fillRect(x+2,y+2,brickW-4,rowH-4);
  if(!paving){c.strokeStyle='rgba(60,44,28,.16)';c.lineWidth=2;c.strokeRect(x+9,y+9,brickW-18,rowH-18);for(let k=0;k<26;k++){c.fillStyle=rand()>.5?'rgba(255,244,220,.13)':'rgba(70,48,30,.12)';const px=x+12+rand()*(brickW-30),py=y+12+rand()*(rowH-26);c.fillRect(px,py,3+rand()*12,2+rand()*5);}}
  c.fillStyle='rgba(255,244,214,.22)';c.fillRect(x+3,y+3,brickW-6,2);
  c.fillStyle='rgba(26,24,20,.24)';c.fillRect(x+3,y+rowH-5,brickW-6,3);
  for(let k=0;k<65;k++){c.fillStyle=rand()>.5?'rgba(255,242,218,.09)':'rgba(26,23,20,.08)';c.fillRect(x+4+rand()*(brickW-8),y+4+rand()*(rowH-8),1+rand()*5,1+rand()*2);}
 }
 const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.encoding=THREE.sRGBEncoding;
 tex.anisotropy=Math.min(4,W3.renderer?.capabilities?.getMaxAnisotropy?.()||1);
 WorldArt16.textures.set(kind,tex);return tex;
}
function tiledStone16(kind,x,y){
 const base=stoneTexture16(kind);if(!base)return null;
 const tex=ownArt16(base.clone());tex.needsUpdate=true;tex.repeat.set(x,y);return tex;
}
function facade16(b,w,h,d,color){
 b.name='Detailed city facade';
 // The new facade replaces the legacy flat window overlays.
 b.children.slice(1).forEach(child=>{child.visible=false;});
 const tint=new THREE.Color(color).lerp(new THREE.Color(0xe2c9a0),.78);
 const wall=ownArt16(new THREE.MeshStandardMaterial({color:tint,map:tiledStone16('wall',Math.max(w,d)/4,h/3),roughness:.93}));
 // This replaces only the building body; roof and gameplay meshes retain their materials.
 b.material=wall;
 const trim=ownArt16(new THREE.MeshStandardMaterial({color:0xcdb48c,roughness:.9}));
 const iron=ownArt16(new THREE.MeshStandardMaterial({color:0x273a40,roughness:.7,metalness:.45}));
 const shutter=ownArt16(new THREE.MeshStandardMaterial({color:new THREE.Color(color).lerp(new THREE.Color(0x385a59),.6),roughness:.88}));
 const amber=ownArt16(new THREE.MeshStandardMaterial({color:0xd6b579,emissive:0xffb35a,emissiveIntensity:.95,roughness:.4}));
 const dark=ownArt16(new THREE.MeshStandardMaterial({color:0x202c30,roughness:.85}));
 const groups=new Map([[trim,[]],[iron,[]],[shutter,[]],[amber,[]],[dark,[]]]);
 function part(material,x,y,z,sx,sy,sz,rz=0){groups.get(material).push({x,y,z,sx,sy,sz,rz});}
 const front=d/2+.09;
 part(trim,0,-h/2+.25,0,w+.15,.5,d+.15);
 part(trim,0,h/2-.2,0,w+.35,.22,d+.35);
 // Arched entrance is shallow and stays inside the existing obstacle footprint.
 part(dark,0,-h/2+1.05,front,.98,2.1,.07);
 [-.64,.64].forEach(x=>part(trim,x,-h/2+1,front,.22,2,.14));
 for(let i=0;i<9;i++){const a=(i+.5)*Math.PI/9;part(trim,Math.cos(a)*.64,-h/2+2+Math.sin(a)*.64,front,.25,.25,.15,a);}
 part(iron,.29,-h/2+1.05,front+.07,.055,.2,.08);
 for(let y=3.7;y<h-.8;y+=2.5){
  part(trim,0,y-h/2-.78,front,w,.11,.23);
  for(let x=-w/2+1.1;x<w/2-.6;x+=2.05){
   part(dark,x,y-h/2,front,.94,1.35,.1);
   part(artRandom16()>.36?amber:dark,x,y-h/2,front+.055,.7,1.1,.06);
   [-.55,.55].forEach(dx=>{part(shutter,x+dx,y-h/2,front+.09,.27,1.3,.11);for(let n=0;n<4;n++)part(iron,x+dx,y-h/2-.4+n*.25,front+.15,.23,.035,.035);});
   part(trim,x,y-h/2-.7,front+.08,1.3,.14,.3);
   part(iron,x,y-h/2,front+.1,.045,1.12,.05);
   if(y<4&&w>5){
    part(trim,x,y-h/2-.76,front+.38,1.42,.16,.85);
    part(iron,x,y-h/2-.12,front+.8,1.42,.065,.055);
    for(let n=0;n<6;n++)part(iron,x-.65+n*.26,y-h/2-.4,front+.8,.035,.66,.035);
     // One small planter per facade, using the existing trim/shutter batches.
     // Deterministic: does not consume world RNG or affect collision footprints.
     if(x===-w/2+1.1){
       part(trim,x,y-h/2-.57,front+.43,.6,.22,.27);
       part(shutter,x-.17,y-h/2-.36,front+.43,.19,.26,.21,-.25);
       part(shutter,x+.02,y-h/2-.31,front+.43,.2,.34,.22,.1);
       part(shutter,x+.19,y-h/2-.39,front+.43,.17,.22,.19,.3);
     }
   }
  }
 }
 // Side windows make rotating the camera reveal actual finished facades.
 [-1,1].forEach(side=>{for(let y=2;y<h-1;y+=2.7)for(let z=-d/2+1.1;z<d/2-.5;z+=2.2){
  part(dark,side*(w/2+.03),y-h/2,z,.08,1.2,.8);
  part(shutter,side*(w/2+.08),y-h/2,z,.08,1.05,.65);
  part(trim,side*(w/2+.12),y-h/2-.65,z,.28,.12,1.1);
 }});
 const geo=ownArt16(new THREE.BoxGeometry(1,1,1)),dummy=new THREE.Object3D();
 groups.forEach((parts,material)=>{if(!parts.length)return;const mesh=new THREE.InstancedMesh(geo,material,parts.length);
 parts.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.sx,p.sy,p.sz);dummy.rotation.set(0,0,p.rz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
 mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;b.add(mesh);
 });
 return b;
}
const buildingBefore16=building;
building=function(x,z,w,h,d,color,rot){return facade16(buildingBefore16(x,z,w,h,d,color,rot),w,h,d,color);};
// Alley atmosphere: static, shared batches; no lights, text, RNG, or gameplay objects.
function dressAlleyDetails16(){
 if(!W3.scene||W3.scene.getObjectByName('Alley architectural details'))return;
 const buildings=[];
 W3.scene.traverse(o=>{if(o.name==='Detailed city facade')buildings.push(o);});
 if(!buildings.length)return;
 W3.scene.updateMatrixWorld(true);
 const group=new THREE.Group();group.name='Alley architectural details';
 const geo=ownArt16(new THREE.BoxGeometry(1,1,1));
 const colors=[0x507f78,0xb76c70,0xd1b98e];
 const batches=colors.map(color=>({material:ownArt16(new THREE.MeshStandardMaterial({color,roughness:.95})),matrices:[]}));
 const item=new THREE.Object3D();
 function piece(b,palette,x,y,z,sx,sy,sz,rz=0){
  item.position.set(x,y,z);item.scale.set(sx,sy,sz);item.rotation.set(0,0,rz);item.updateMatrix();
  batches[palette].matrices.push(new THREE.Matrix4().multiplyMatrices(b.matrixWorld,item.matrix));
 }
 buildings.slice(0,6).forEach((b,index)=>{
  const p=b.geometry.parameters,w=p.width,h=p.height,d=p.depth;
  if(![w,h,d].every(Number.isFinite))return;
  const front=d/2+.15,accent=index%2;
  // Alternating cloth strips above the entrance; lowest edge stays above head height.
  for(let j=0;j<5;j++){
   piece(b,j%2?2:accent,(j-2)*.42,-h/2+2.92,front+.38,.42,.09,.94);
   piece(b,j%2?2:accent,(j-2)*.42,-h/2+2.8,front+.84,.42,.24,.06);
  }
  // Small painted geometric mural beside the door; shallow enough to avoid the path.
  const mx=-w/2+1.15,my=-h/2+1.2;
  piece(b,2,mx,my,front,.98,1.24,.035);
  piece(b,accent,mx-.13,my+.16,front+.035,.16,.68,.035,-.48);
  piece(b,1-accent,mx+.15,my-.11,front+.038,.17,.65,.035,.5);
  piece(b,accent,mx+.22,my+.35,front+.04,.19,.19,.035,.3);
  // Roof parapet and a modest service box, inside the building footprint.
  piece(b,2,0,h/2+.65,-d/2+.16,w,.36,.2);
  piece(b,accent,w*.24,h/2+.9,-d*.2,.85,.8,.72);
  piece(b,2,w*.24,h/2+1.34,-d*.2,.96,.08,.8);
 });
 batches.forEach(batch=>{
  if(!batch.matrices.length)return;
  const mesh=new THREE.InstancedMesh(geo,batch.material,batch.matrices.length);
  batch.matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
  mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;
  mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);
 });
 W3.scene.add(group);
}
// Street-scale props, batched once; collision footprints use the existing solver.
function dressAlleyStreet16(id='alley'){
 if(window.LM55&&LM55.own&&LM55.own(id))return;
 const themes={market:['stall','crates','plant'],clock:['bench','plant','crates'],roof:['plant','bench','plant'],factory:['machine','crates','machine'],station:['bench','crates','plant'],under:['crystal','ruin','crystal'],reservoir:['crystal','ruin','crystal'],cityhall_low:['shelf','bench','plant'],trash_archive:['crates','shelf','crates'],baryohai:['plant','bench','plant'],printshop:['machine','shelf','crates'],fredroom:['shelf','bench','crates'],notmydept:['shelf','bench','plant'],bridge:['ruin','plant','ruin'],citytalk:['stall','bench','plant'],answerwall:['plant','bench','ruin']};
 if(id!=='alley'&&!themes[id])return;
 if(!W3.scene||W3.scene.getObjectByName('Alley street furniture'))return;
 const root=new THREE.Group();root.name='Alley street furniture';
 const geo=ownArt16(new THREE.BoxGeometry(1,1,1));
 const batches=[0x876047,0x34444b,0x577b58,0xc99572].map(color=>({material:ownArt16(new THREE.MeshStandardMaterial({color,roughness:.94})),items:[]}));
 const dummy=new THREE.Object3D();
 const sites=[[-16,-11,'bench'],[16,-12,'stall'],[-16,1,'plant'],[17,3,'bench'],[-16,15,'crates'],[16,15,'plant'],[-6,15,'bench'],[6,15,'crates'],[0,-15,'plant']];
 if(id!=='alley'){
   sites.length=0;
   // Clear margins around the story corridor; each district uses its own prop mix.
   [[-5,12],[5,12],[-16,1],[16,3],[-16,12],[16,12],[-16,-13],[16,-13],[0,-16]].forEach(([x,z],i)=>sites.push([x,z,themes[id][i%themes[id].length]]));
 }
 const spots=typeof HOT3D!=='undefined'?Object.values(HOT3D[id]||{}):[];
 const accepted=[];
 for(const [x,z,kind] of sites){
  const hw=kind==='stall'?1.5:kind==='bench'?1.5:1,hd=kind==='stall'?1.2:.85;
  if(W3.colliders.some(c=>Math.abs(c.x-x)<c.hw+hw+.8&&Math.abs(c.z-z)<c.hd+hd+.8))continue;
  if(spots.some(p=>Array.isArray(p)&&Math.hypot(p[0]-x,p[1]-z)<Math.hypot(hw,hd)+3.2))continue;
  if(window.LM55&&LM55.ready()){ // sculpted, not boxes
   root.userData.bt=root.userData.bt||new LM55.Batch(root); const bt=root.userData.bt, ry=(Math.abs(x)>10?(x>0?-Math.PI/2:Math.PI/2):0), T={bench:['bench',1.1],plant:['planter',1.35],crates:['crates',1.05],shelf:['shelf',.8],machine:['press',.85],crystal:['crystals',1.05],ruin:['pillar',.9],stall:['cart',1.05]}[kind];
   bt.put(T[0],x,z,{ry:ry+(T[0]==='crates'?.4:0),s:T[1],shadow:true,ink:true,pal:kind==='plant'?LM55.foliage():null}); W3.colliders.push({x,z,hw,hd});accepted.push({x,z,kind,hw,hd}); continue;
  }
  function box(color,dx,y,dz,sx,sy,sz,rz=0){
   dummy.position.set(x+dx,y,z+dz);dummy.rotation.set(0,0,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batches[color].items.push(dummy.matrix.clone());
  }
  if(kind==='bench'){
   for(let j=0;j<3;j++)box(0,0,.62,(j-1)*.23,2.8,.13,.2);
   box(0,0,1.13,-.38,2.8,.62,.12);
   [-1.05,1.05].forEach(dx=>{box(1,dx,.28,0,.14,.55,.68);box(1,dx,.98,-.4,.1,1.2,.1);});
  }else if(kind==='plant'){
   box(3,0,.34,0,1.45,.68,1.3);box(0,0,.69,0,1.22,.08,1.1);
   box(2,-.3,1.08,0,.7,.8,.75,-.12);box(2,.28,1.24,.08,.72,1.05,.72,.16);box(2,0,1.5,-.16,.58,.64,.6);
  }else if(kind==='crates'){
   [[-.48,.38,0],[.45,.36,.12],[.42,1.02,.1]].forEach(([dx,y,dz])=>{box(0,dx,y,dz,.8,.64,.78);box(3,dx,y+.25,dz+.41,.84,.09,.06);box(3,dx,y-.23,dz+.41,.84,.09,.06);});
  }else if(kind==='shelf'){
   for(const dx of [-.7,.7])box(0,dx,1.05,0,.12,2.1,.85);
   for(const y of [.15,.95,1.75]){box(0,0,y,0,1.5,.12,.9);for(let j=0;j<3;j++)box(j%2?3:2,(j-1)*.42,y+.24,0,.34,.36,.65);}
  }else if(kind==='machine'){
   box(1,0,.7,0,1.5,1.4,1.25);box(3,0,1.48,0,1.65,.16,1.35);
   box(2,0,1.07,.64,.65,.4,.04);box(1,.5,1.9,-.35,.2,.8,.2);box(3,-.48,.35,.65,.27,.27,.08);
  }else if(kind==='crystal'){
   box(1,0,.15,0,1.5,.3,1.3);box(2,-.3,.9,0,.35,1.6,.38,-.2);box(3,.26,.65,.12,.3,1.1,.3,.25);
  }else if(kind==='ruin'){
   box(1,0,.2,0,1.55,.4,1.25);box(3,-.25,.65,0,.7,.5,.7);box(1,.3,1.1,0,.55,.45,.6,.16);
  }else{
   box(0,0,.52,0,2.65,1.04,1.45);box(3,0,1.08,0,2.95,.14,1.8);
   [-1.25,1.25].forEach(dx=>box(1,dx,1.7,-.64,.1,3.2,.1));
   for(let j=0;j<6;j++)box(j%2?3:2,(j-2.5)*.5,3.28,0,.5,.12,2.2);
   for(let j=0;j<4;j++)box(j%2?3:2,(j-1.5)*.45,1.28,.05,.3,.3,.35);
  }
  W3.colliders.push({x,z,hw,hd});accepted.push({x,z,kind,hw,hd});
 }
  // Low perimeter rail: visible boundary, using the existing furniture batches.
  const boundary=alleyBounds16();
  function rail(x,y,z,sx,sy,sz){
    dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batches[1].items.push(dummy.matrix.clone());
  }
  for(const sign of (id==='alley'?[-1,1]:[])){
    for(const y of [.55,1.05]){
      rail(0,y,sign*(boundary.z+.65),2*boundary.x+1.3,.1,.12);
      rail(sign*(boundary.x+.65),y,0,.12,.1,2*boundary.z+1.3);
    }
    for(let x=-boundary.x;x<=boundary.x;x+=4)rail(x,.6,sign*(boundary.z+.65),.16,1.2,.16);
    for(let z=-boundary.z;z<=boundary.z;z+=4)rail(sign*(boundary.x+.65),.6,z,.16,1.2,.16);
  }
 if(root.userData.bt)root.userData.bt.done();
 batches.forEach(b=>{if(!b.items.length)return;const mesh=new THREE.InstancedMesh(geo,b.material,b.items.length);b.items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh);});
 root.userData.sites=accepted;W3.scene.add(root);
}
function dressWorld16(id){
  if(id==='alley')dressAlleyDetails16();
  dressAlleyStreet16(id);
 const cfg=ENV3D[id]||ENV3D.alley;
 if(W3.ground){
  const ground=ownArt16(new THREE.MeshStandardMaterial({color:new THREE.Color(cfg.ground).lerp(new THREE.Color(0xafa38c),.42),map:tiledStone16('paving',22,22),roughness:.92,metalness:.04}));
  W3.ground.material=ground;
 }
 W3.scene.fog=new THREE.Fog(cfg.fog,29,88);
 if(W3.renderer)W3.renderer.toneMappingExposure=1.16;
 const skyline=new THREE.Group();skyline.name='Distant city skyline';
 const geo=ownArt16(new THREE.BoxGeometry(1,1,1));
 const material=ownArt16(new THREE.MeshStandardMaterial({color:new THREE.Color(cfg.fog).lerp(new THREE.Color(0x817f82),.32),roughness:1}));
 const blocks=new THREE.InstancedMesh(geo,material,52),o=new THREE.Object3D();
 for(let i=0;i<52;i++){
  const a=i/52*Math.PI*2,r=43+artRandom16()*6,height=5+artRandom16()*14;
  o.position.set(Math.cos(a)*r,height/2-1,Math.sin(a)*r);o.rotation.set(0,-a,0);o.scale.set(3+artRandom16()*4,height,3+artRandom16()*4);o.updateMatrix();blocks.setMatrixAt(i,o.matrix);
 }
 blocks.instanceMatrix.needsUpdate=true;skyline.add(blocks);W3.scene.add(skyline);
 // Rooftop pennants and suspended lanterns: clear of walkable paths and hotspots.
 if(['alley','market','baryohai','trash_archive'].includes(id)){
  const festive=new THREE.Group();festive.name='Rooftop lantern garlands';
  const points=[];for(let i=0;i<=32;i++){const x=-9+i*18/32;points.push(new THREE.Vector3(x,7.6-.95*(1-(x/9)**2),-3));}
  const lineGeo=ownArt16(new THREE.BufferGeometry().setFromPoints(points));const lineMat=ownArt16(new THREE.LineBasicMaterial({color:0x32333b}));festive.add(new THREE.Line(lineGeo,lineMat));
  const lanternGeo=ownArt16(new THREE.SphereGeometry(.17,8,6));
  const lampMat=ownArt16(new THREE.MeshBasicMaterial({color:0xffd393}));
  for(let i=0;i<11;i++){const x=-8+i*1.6,y=7.6-.95*(1-(x/9)**2);const lamp=new THREE.Mesh(lanternGeo,lampMat);lamp.scale.y=1.4;lamp.position.set(x,y-.22,-3);festive.add(lamp);}
  W3.scene.add(festive);
 }
}
const loadBefore16=loadEnv3D;
loadEnv3D=function(id){
 clearArt16();WorldArt16.seed=173;for(const c of id)WorldArt16.seed=(WorldArt16.seed*31+c.charCodeAt(0))|0;
 const result=loadBefore16.apply(this,arguments);dressWorld16(id);return result;
};
const combatBefore16=enterCombat3D;
enterCombat3D=function(){clearArt16();return combatBefore16.apply(this,arguments);};

