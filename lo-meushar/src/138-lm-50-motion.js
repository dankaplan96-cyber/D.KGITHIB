/* 0.50 — how people move. Until now a blow was a slide across the floor with one arm swinging.
   Here every body on the cast rig gets a real pose: a spine that bends and twists and carries the
   head and arms with it, feet that are planted (two-bone IK), and clips made of anticipation,
   strike and follow-through. Each hero fights in a way of their own; creatures without a skeleton
   get squash and stretch. The blow lands exactly when the timing ring closes. */
(function(){
  'use strict';
  const PI=Math.PI, sin=Math.sin, cos=Math.cos, clamp=(v,a,b)=>v<a?a:v>b?b:v, c01=v=>clamp(v,0,1);
  const eo=t=>1-Math.pow(1-c01(t),3), ei=t=>{ t=c01(t); return t*t*t; }, io=t=>{ t=c01(t); return t*t*(3-2*t); };
  /* ---------- a pose is 34 numbers ---------- */
  const F={hip:0,hr:3,sp:6,hd:9,aL:12,eL:15,aR:16,eR:19,wR:20,wL:23,fL:26,fR:30}, SZ={hip:3,hr:3,sp:3,hd:3,aL:3,eL:1,aR:3,eR:1,wR:3,wL:3,fL:4,fR:4}, N=34;
  function P(o,base){ const a=base?Float32Array.from(base):new Float32Array(N); for(const k in o){ const v=o[k]; if(SZ[k]===1) a[F[k]]=v; else for(let i=0;i<v.length;i++) a[F[k]+i]=v[i]; } return a; }
  const mix=(a,b,t,o)=>{ for(let i=0;i<N;i++) o[i]=a[i]+(b[i]-a[i])*t; return o; };
  const tmpA=new Float32Array(N), tmpB=new Float32Array(N), tmpC=new Float32Array(N);
  /* hip: offset of the pelvis; hr: its turn; sp: spine bend/twist/lean; hd: head; a/e/w: shoulder, elbow, wrist; f: foot x,lift,z,pitch.
     Negative shoulder x swings the arm forward; positive twist takes the right shoulder back. */
  const ST={
    brush:P({hip:[0,-.09,0],hr:[.04,.3,0],sp:[.1,.12,0],hd:[0,-.38,0],aL:[-.45,.25,-.3],eL:1.15,aR:[-.5,-.1,.32],eR:1.15,fL:[-.05,0,.2,0],fR:[.09,0,-.2,0]}),
    box:P({hip:[0,-.12,0],hr:[.05,.35,0],sp:[.16,.1,0],hd:[-.05,-.4,0],aL:[-1.0,.35,.05],eL:1.75,aR:[-.65,-.3,.1],eR:2.0,fL:[-.05,0,.2,0],fR:[.09,0,-.2,0]}),
    cat:P({hip:[0,-.12,.02],hr:[.1,.25,0],sp:[.3,.1,0],hd:[-.3,-.3,0],aL:[-.7,.2,-.4],eL:.9,aR:[-.35,-.2,.5],eR:1.1,fL:[-.06,0,.16,0],fR:[.08,0,-.14,0]}),
    mystic:P({hip:[.03,-.04,0],hr:[0,.3,.05],sp:[0,.1,-.06],hd:[-.02,-.35,.06],aL:[.05,0,-.35],eL:.5,aR:[-1.05,-.35,.25],eR:1.5,wR:[-.4,0,0],fL:[-.02,0,.13,0],fR:[.05,0,-.1,0]}),
    heavy:P({hip:[0,-.1,0],hr:[.03,.35,0],sp:[.08,.12,0],hd:[-.02,-.4,0],aL:[-.35,.2,-.35],eL:.8,aR:[-.95,-.15,.35],eR:2.25,fL:[-.08,0,.2,0],fR:[.12,0,-.2,0]}),
    dream:P({hip:[0,-.03,0],hr:[0,.15,0],sp:[.06,0,0],hd:[-.05,-.15,.05],aL:[-.75,.55,.12],eL:1.45,aR:[-.75,-.55,-.12],eR:1.45,fL:[.02,0,.06,0],fR:[-.02,0,-.05,0]}),
    poet:P({hip:[0,-.02,0],hr:[0,.25,0],sp:[-.05,.05,0],hd:[-.03,-.25,0],aL:[.35,.5,-.25],eL:1.3,aR:[-.7,-.2,.2],eR:1.35,fL:[-.03,0,.1,0],fR:[.06,0,-.08,0]}),
    plain:P({hip:[0,-.07,0],hr:[.03,.25,0],sp:[.12,.05,0],hd:[-.04,-.25,0],aL:[-.5,.25,-.15],eL:1.2,aR:[-.45,-.2,.2],eR:1.3,fL:[-.04,0,.16,0],fR:[.07,0,-.16,0]}),
    foe:P({hip:[0,-.05,0],hr:[.04,.2,0],sp:[.2,.05,0],hd:[-.12,-.2,0],aL:[-.2,0,-.28],eL:.55,aR:[-.45,-.1,.3],eR:.9,fL:[-.05,0,.14,0],fR:[.08,0,-.13,0]})};
  const GUARD=P({hip:[0,-.2,-.03],hr:[.05,.2,0],sp:[.28,0,0],hd:[-.1,-.15,0],aL:[-1.25,.75,.2],eL:1.75,aR:[-1.2,-.75,-.2],eR:1.75,fL:[-.08,0,.2,0],fR:[.1,0,-.22,0]});
  const HURT=P({hip:[0,-.05,-.1],hr:[-.1,.1,0],sp:[-.45,.25,.1],hd:[-.45,.2,.1],aL:[-.6,0,-1.1],eL:.6,aR:[-.4,0,1.2],eR:.7,fL:[-.05,.02,.12,-.2],fR:[.09,0,-.34,0]});
  const KO=P({hip:[0,-.55,-.1],hr:[.15,0,0],sp:[.62,.12,.05],hd:[.55,.1,.05],aL:[-.45,.1,-.12],eL:.2,aR:[-.5,-.1,.1],eR:.25,fL:[-.05,.04,-.38,1.25],fR:[.05,.04,-.4,1.25]});
  const TIRED=P({hip:[0,-.12,-.05],sp:[.5,.1,0],hd:[-.2,-.1,0],aL:[-.85,.1,-.1],eL:.35});
  const CASTUP=P({hip:[0,.0,0],sp:[-.2,0,0],hd:[-.3,-.1,0],aL:[-2.5,0,-.45],eL:.35,aR:[-2.5,0,.45],eR:.35,fL:[-.05,0,.1,0],fR:[.08,0,-.12,0]});
  const CASTIN=P({hip:[0,-.12,0],sp:[.28,0,0],hd:[.1,0,0],aL:[-.9,.7,.1],eL:1.7,aR:[-.9,-.7,-.1],eR:1.7,fL:[-.05,0,.1,0],fR:[.08,0,-.12,0]});
  const THROW=P({hip:[0,-.12,.1],hr:[.1,-.2,0],sp:[.25,-.4,0],hd:[-.2,.3,0],aL:[-.1,0,-.6],eL:.7,aR:[-1.5,-.1,.05],eR:.08,wR:[-.5,0,0],fL:[-.05,0,.3,0],fR:[.1,.02,-.3,.4]});

  /* ---------- who fights how ---------- */
  const HERO={
    eilam:{st:'brush',col:0xff4fa3,mode:'leap',h:.95,trail:1,back:'hop',
      wind:P({hip:[0,.04,-.05],hr:[0,.4,0],sp:[-.35,.45,0],hd:[.1,-.6,0],aL:[-2.5,.2,.25],eL:1.0,aR:[-2.75,-.1,.15],eR:.95,wR:[-.5,0,0],fL:[-.05,.3,.05,.3],fR:[.08,.2,-.28,.7]}),
      hit:P({hip:[0,-.28,.05],hr:[.15,-.35,0],sp:[.62,-.45,0],hd:[-.4,.5,0],aL:[-.7,.2,.15],eL:.3,aR:[-.85,.1,-.5],eR:.15,wR:[.2,0,0],fL:[-.08,0,.36,0],fR:[.12,.03,-.4,.5]}),
      follow:P({hip:[0,-.3,.06],hr:[.15,-.5,0],sp:[.5,-.85,.05],hd:[-.35,.9,0],aL:[-.2,0,-.6],eL:.6,aR:[-.35,.3,-.75],eR:.25,fL:[-.08,0,.36,0],fR:[.12,.05,-.42,.6]}),
      win:P({hip:[.03,-.02,0],hr:[0,-.2,.04],sp:[-.12,-.1,0],hd:[-.15,.1,0],aL:[.35,.6,-.75],eL:1.75,aR:[-2.85,0,.28],eR:.18,wR:[1.5,0,0],fL:[-.06,0,.06,0],fR:[.1,0,-.06,0]})},
    dan:{st:'box',col:0xff6b6b,mode:'run',trail:.55,fist:true,back:'step',
      wind:P({hip:[0,-.2,-.06],hr:[.05,.7,0],sp:[.12,.75,.05],hd:[-.05,-1.1,0],aL:[-1.2,.3,0],eL:1.5,aR:[.35,-.2,.55],eR:2.05,fL:[-.06,0,.26,0],fR:[.1,0,-.26,0]}),
      hit:P({hip:[0,-.1,.14],hr:[.1,-.55,0],sp:[.22,-.6,-.05],hd:[-.1,1.0,0],aL:[-.7,.3,-.1],eL:2.0,aR:[-1.62,.0,-.05],eR:.06,fL:[-.06,0,.3,0],fR:[.08,.04,-.36,.8]}),
      follow:P({hip:[0,-.02,.12],hr:[0,-.8,0],sp:[-.12,-.6,0],hd:[-.1,1.1,0],aL:[-.6,.3,-.2],eL:1.9,aR:[-2.5,.2,-.1],eR:.7,fL:[-.06,0,.28,0],fR:[.08,.1,-.28,1]}),
      win:P({hip:[0,-.01,0],hr:[0,0,.03],sp:[-.08,0,0],hd:[0,.15,.06],aL:[-.62,.95,.3],eL:1.75,aR:[-.7,-.95,-.3],eR:1.75,fL:[-.08,0,.03,0],fR:[.1,0,-.03,0]})},
    pablo:{st:'cat',col:0xffd166,mode:'pounce',h:1.25,trail:.9,claw:true,back:'flip',
      wind:P({hip:[0,.05,0],hr:[.3,0,0],sp:[-.35,0,0],hd:[-.35,0,0],aL:[-2.7,0,-.35],eL:.7,aR:[-2.7,0,.35],eR:.7,fL:[-.05,.25,-.2,.8],fR:[.05,.3,-.3,.9]}),
      hit:P({hip:[0,-.2,.05],hr:[.4,0,0],sp:[.7,0,0],hd:[-.6,0,0],aL:[-.6,.2,.35],eL:.3,aR:[-.6,-.2,-.35],eR:.3,fL:[-.08,.1,.12,0],fR:[.08,.1,-.1,.4]}),
      follow:P({hip:[0,-.32,0],hr:[.3,0,0],sp:[.55,.3,0],hd:[-.55,-.3,0],aL:[.1,0,-.6],eL:.6,aR:[.1,0,.6],eR:.6,fL:[-.1,0,.14,0],fR:[.1,0,-.14,.2]}),
      win:P({hip:[0,-.03,0],hr:[0,.1,-.04],sp:[-.15,0,.05],hd:[-.1,-.1,-.15],aL:[.3,.6,-.7],eL:1.7,aR:[-1.5,-.7,.1],eR:2.1,wR:[.6,0,0],fL:[-.05,0,.05,0],fR:[.07,0,0,0]})},
    latifa:{st:'mystic',col:0xb28dff,mode:'blink',trail:.9,claw:true,spin:2,back:'blink',
      wind:P({hip:[0,-.18,0],hr:[.1,.8,0],sp:[.2,.8,0],hd:[-.1,-1.2,0],aL:[-.9,.6,.2],eL:1.6,aR:[.4,0,.7],eR:.7,fL:[-.05,0,.14,0],fR:[.08,0,-.16,.2]}),
      hit:P({hip:[0,-.05,.05],hr:[0,-.5,0],sp:[.1,-.6,0],hd:[-.1,.8,0],aL:[-.2,0,-1.2],eL:.3,aR:[-1.45,.2,.1],eR:.1,fL:[-.05,0,.2,0],fR:[.1,.35,-.2,.8]}),
      follow:P({hip:[.02,-.02,0],hr:[0,-.8,0],sp:[-.05,-.6,0],hd:[-.1,1.0,0],aL:[-.1,0,-.7],eL:.5,aR:[-1.9,.2,.3],eR:.6,fL:[-.02,0,.14,0],fR:[.05,.05,-.2,.6]}),
      win:P({hip:[.05,-.02,0],hr:[0,.35,.07],sp:[-.05,.1,-.1],hd:[0,-.4,.12],aL:[.35,.6,-.7],eL:1.7,aR:[-1.35,-.6,.2],eR:1.9,wR:[-.5,0,0],fL:[0,0,.12,0],fR:[.03,0,-.06,0]})},
    nora:{st:'heavy',col:0x3ad2c6,mode:'run',trail:1.05,spin:1,back:'step',
      wind:P({hip:[0,-.16,-.08],hr:[0,.8,0],sp:[.05,.9,.05],hd:[-.05,-1.2,0],aL:[-1.3,.7,.3],eL:.9,aR:[-1.3,-.6,.95],eR:.7,fL:[-.1,0,.28,0],fR:[.14,0,-.3,0]}),
      hit:P({hip:[0,-.18,.08],hr:[.08,-.5,0],sp:[.28,-.6,0],hd:[-.15,.9,0],aL:[-1.2,.3,.35],eL:.5,aR:[-1.35,.1,-.25],eR:.08,fL:[-.1,0,.34,0],fR:[.14,.02,-.34,.4]}),
      follow:P({hip:[0,-.2,.05],hr:[.08,-.9,0],sp:[.3,-.95,0],hd:[-.15,1.3,0],aL:[-.6,.2,-.5],eL:.6,aR:[-1.0,.4,-1.0],eR:.3,fL:[-.1,0,.32,0],fR:[.14,.05,-.32,.7]}),
      win:P({hip:[.03,-.02,0],hr:[0,0,.05],sp:[-.08,0,-.04],hd:[0,.1,0],aL:[.35,.6,-.75],eL:1.75,aR:[-.95,-.15,.35],eR:2.25,fL:[-.1,0,.04,0],fR:[.12,0,-.04,0]})},
    miko:{st:'dream',col:0x9be15d,mode:'float',shot:'star',
      wind:P({hip:[0,.02,0],hr:[-.05,0,0],sp:[-.3,0,0],hd:[-.25,0,0],aL:[-2.2,0,-.8],eL:.25,aR:[-2.2,0,.8],eR:.25,fL:[-.02,.1,-.12,.8],fR:[.02,.14,-.2,.9]}),hit:THROW,
      follow:P({hip:[0,.0,.05],sp:[.1,0,0],hd:[-.15,0,0],aL:[-1.4,.2,.05],eL:.15,aR:[-1.4,-.2,-.05],eR:.15,fL:[0,.05,0,.6],fR:[0,.08,-.12,.8]}),
      win:P({hip:[0,0,0],sp:[-.1,0,0],hd:[-.1,0,.08],aL:[-2.7,0,-.3],eL:.3,aR:[-2.7,0,.3],eR:.3,fL:[-.02,0,0,0],fR:[.02,0,0,0]})},
    yechiel:{st:'poet',col:0xe0b050,mode:'stand',shot:'note',
      wind:P({hip:[0,0,-.04],hr:[0,.3,0],sp:[-.25,.4,0],hd:[-.2,-.5,0],aL:[.3,.5,-.3],eL:1.2,aR:[-2.1,-.3,.6],eR:1.0,fL:[-.04,0,.12,0],fR:[.08,0,-.14,0]}),hit:THROW,
      follow:P({hip:[0,-.06,0],hr:[.1,0,0],sp:[.55,0,0],hd:[-.1,0,0],aL:[.3,.5,-.3],eL:1.2,aR:[-.9,-.9,.3],eR:1.6,fL:[-.03,0,.16,0],fR:[.06,0,-.12,0]}),
      win:P({hip:[0,-.05,0],sp:[.15,0,0],hd:[-.1,0,0],aL:[.3,.5,-.3],eL:1.2,aR:[-1.7,-.2,.7],eR:.4,fL:[-.03,0,.12,0],fR:[.06,0,-.1,0]})},
    andy:{st:'plain',col:0x7fb3d5,mode:'stand',shot:'star'}
  };
  HERO.andy.wind=HERO.yechiel.wind; HERO.andy.hit=THROW; HERO.andy.follow=HERO.miko.follow; HERO.andy.win=HERO.dan.win;
  const FOE={st:'foe',col:0xff6b6b,mode:'run',trail:.7,fist:true,back:'step',
    wind:P({hip:[0,.0,-.08],hr:[0,.5,0],sp:[-.3,.5,0],hd:[.1,-.8,0],aL:[-.8,.2,-.3],eL:.8,aR:[-2.6,-.1,.45],eR:.8,fL:[-.05,.05,.22,-.2],fR:[.1,0,-.24,0]}),
    hit:P({hip:[0,-.22,.1],hr:[.15,-.4,0],sp:[.55,-.5,0],hd:[-.3,.6,0],aL:[.2,0,-.7],eL:.5,aR:[-1.0,.1,-.2],eR:.12,fL:[-.05,0,.34,0],fR:[.1,.03,-.34,.6]}),
    follow:P({hip:[0,-.2,.08],hr:[.1,-.6,0],sp:[.5,-.7,0],hd:[-.3,.8,0],aL:[.1,0,-.6],eL:.5,aR:[-.3,.2,-.5],eR:.3,fL:[-.05,0,.32,0],fR:[.1,.04,-.34,.6]})};

  /* ---------- writing a pose onto the joints ---------- */
  const qS=new THREE.Quaternion(), qP=new THREE.Quaternion(), qL=new THREE.Quaternion(), E=new THREE.Euler(), V=new THREE.Vector3(), W=new THREE.Vector3(), PO=new THREE.Vector3(), ID=new THREE.Quaternion();
  function rest(g){ const u=g.userData; if(u.rest50) return u.rest50; const p=u.parts, R={}; ['torso','head','armL','armR','pelvis','legL','legR'].forEach(k=>R[k]=p[k].position.clone()); R.tl=-p.kneeL.position.y; R.sl=-p.ankleL.position.y; R.k=u.ffx&&u.ffx.cat?.78:1; R.waist=R.pelvis.y+.02; return u.rest50=R; }
  function leg(hip,knee,ankle,R,hx,hy,hz,ax,ay,az,pitch,yaw){
    const a=R.tl, b=R.sl; let dx=ax-hx, dy=ay-hy, dz=az-hz; let D=Math.hypot(dx,dy,dz); const M=(a+b)*.9985; if(D>M){ const s=M/D; dx*=s; dy*=s; dz*=s; D=M; } D=Math.max(D,Math.abs(a-b)+.05);
    const ck=clamp((D*D-a*a-b*b)/(2*a*b),-1,1), k=Math.acos(ck), q=a+b*ck, s=b*Math.sqrt(1-ck*ck), f=Math.asin(clamp(dx/q,-1,1)), y1=-q*cos(f), z1=-s; let th=Math.atan2(dz,dy)-Math.atan2(z1,y1); if(th>PI) th-=2*PI; else if(th<-PI) th+=2*PI; // the coat reads this angle: it must not jump a full turn
    hip.position.set(hx,hy,hz); hip.rotation.set(th,0,f); knee.rotation.set(k,0,0); ankle.rotation.set(-(th+k)+pitch,yaw,-f); }
  function write(g,o){
    const p=g.userData.parts, R=rest(g), K=R.k, i=F;
    PO.set(R.pelvis.x+o[0]*K,R.pelvis.y+o[1]*K,R.pelvis.z+o[2]*K);
    E.set(o[3],o[4],o[5],'YXZ'); qP.setFromEuler(E); p.pelvis.position.copy(PO); p.pelvis.quaternion.copy(qP);
    E.set(o[6],o[7],o[8],'YXZ'); qS.setFromEuler(E).premultiply(qP);
    const carry=(j,r)=>{ V.set(r.x-R.pelvis.x,r.y-R.waist,r.z-R.pelvis.z).applyQuaternion(qS); j.position.set(PO.x+V.x,PO.y+(R.waist-R.pelvis.y)+V.y,PO.z+V.z); };
    carry(p.torso,R.torso); p.torso.quaternion.copy(qS); p.torso.scale.set(1,1,1);
    carry(p.head,R.head); qL.copy(ID).slerp(qS,.45); E.set(o[9],o[10],o[11],'YXZ'); p.head.quaternion.setFromEuler(E).premultiply(qL);
    const arm=(j,r,e,h,a,el,w)=>{ carry(j,r); E.set(o[a],o[a+1],o[a+2],'XYZ'); j.quaternion.setFromEuler(E).premultiply(qS); e.rotation.set(-o[el],0,0); h.rotation.set(o[w],o[w+1],o[w+2]); };
    arm(p.armL,R.armL,p.elbowL,p.handL,i.aL,i.eL,i.wL); arm(p.armR,R.armR,p.elbowR,p.handR,i.aR,i.eR,i.wR);
    const fl=(hip,kn,an,r,f)=>{ V.set(r.x-R.pelvis.x,r.y-R.pelvis.y,r.z-R.pelvis.z).applyQuaternion(qP).add(PO); const pt=o[f+3]; leg(hip,kn,an,R,V.x,V.y,V.z,r.x+o[f]*K,r.y-R.tl-R.sl+o[f+1]*K+Math.max(0,sin(pt))*.1*K,r.z+o[f+2]*K,pt,0); };
    fl(p.legL,p.kneeL,p.ankleL,R.legL,F.fL); fl(p.legR,p.kneeR,p.ankleR,R.legR,F.fR); }

  /* ---------- cycles ---------- */
  /* 0.51 - a real gait. Each foot is planted for part of the cycle and travels back exactly as fast as the body
     moves on, so nothing slides; then it peels off the toes, the heel kicks up, the knee drives through. A walk
     always has a foot down and vaults over it; a run has a moment in the air and lands into a bend.
     ph 0 = the left heel strikes. amt 0 stroll .. 1 full run. */
  /* 0.56 - slower, longer steps. A stroll used to take five and a half steps a second, like a wind-up toy; now the
     step grows with the speed first and only then quickens: about three a second in a stroll, four and a half flat out. */
  const pace=v=>Math.pow(c01((v-.9)/6.5),.7), stride=a=>.28+.24*a, duty=a=>.62-.42*a+.11*a*a, wave=(q,c,w)=>{ q=Math.abs(q-c)/w; return q<1?.5+.5*cos(PI*q):0; };
  function run(ph,amt,o,lean){
    const S=stride(amt), d=duty(amt), TAU=PI*2, u0=ph/TAU-Math.floor(ph/TAU);
    const foot=(f,u,side)=>{ u-=Math.floor(u); let z,y=0,pt;
      if(u<d){ const q=u/d; z=S*(1-2*q); pt=q<.18?-.34*(1-q/.18)*(1-.45*amt):q>.52?ei((q-.52)/.48)*(.62+.3*amt):0; }
      else { const q=(u-d)/(1-d), m=-2*S/d*(1-d)*.42, q2=q*q, q3=q2*q; z=(2*q3-3*q2+1)*-S+(q3-2*q2+q)*m+(-2*q3+3*q2)*S+(q3-q2)*m;
        y=(.085+.05*amt)*sin(PI*q)+.34*amt*wave(q,.34,.42); pt=(.62+.3*amt)*(1-io(q/.75))+(.55*amt)*wave(q,.28,.34)-.34*(1-.45*amt)*io((q-.6)/.4); }
      o[f]=side*(.012+.03*amt); o[f+1]=y; o[f+2]=z-.02-.07*amt; o[f+3]=pt; };
    foot(F.fL,u0,1); foot(F.fR,u0+.5,-1);
    const a=TAU*(u0-d/2), tw=cos(TAU*u0-.25), arm=cos(TAU*u0-.45), el=cos(TAU*u0-.95), up=cos(2*a); // up: +1 when a foot is right under the hips
    o[0]=-cos(a)*(.028-.012*amt); o[1]=-.045-.065*amt+up*(.026-.092*amt); o[2]=.02*amt;
    o[3]=.03+.09*amt; o[4]=-tw*(.12+.16*amt); o[5]=cos(a)*(.045+.02*amt);
    o[6]=.04+(lean==null?.15:lean)*amt+up*.03*amt; o[7]=tw*(.24+.2*amt); o[8]=-cos(a)*(.03+.02*amt);
    o[9]=-.02-.13*amt-up*.03*amt; o[10]=-tw*(.09+.06*amt); o[11]=0;
    const A=.40+.42*amt; o[12]=arm*A+.06*amt; o[13]=.25*amt*c01(-arm); o[14]=-.1-.09*amt; o[15]=.22+1.2*amt-el*(.12+.3*amt);
    o[16]=-arm*A+.06*amt; o[17]=-.25*amt*c01(arm); o[18]=.1+.09*amt; o[19]=.22+1.2*amt+el*(.12+.3*amt); for(let k=20;k<26;k++) o[k]=0; return o; }
  function breathe(o,t,s,amt){ const b=sin(t*1.9+s), w=sin(t*.8+s*1.7); o[1]+=b*.012*amt; o[6]+=b*.03*amt; o[9]-=b*.025*amt; o[12]+=b*.05*amt; o[16]+=sin(t*1.9+s-.5)*.05*amt; o[0]+=w*.018*amt; o[8]-=w*.025*amt; o[10]+=sin(t*.55+s)*.08*amt; return o; }

  /* ---------- state per body ---------- */
  const U=new WeakMap(); function st(g){ let s=U.get(g); if(!s){ s={cur:null,seed:Math.random()*6,ph:0,rate:12,clip:null,t:0}; U.set(g,s); } return s; }
  const rigOf=m=>{ if(!m) return null; const u=m.userData; if(u.rig50!==undefined) return u.rig50; let r=null; if(u.parts&&u.parts.kneeL&&u.cast50) r=m; else m.traverse(o=>{ if(!r&&o.userData.parts&&o.userData.parts.kneeL&&o.userData.cast50) r=o; }); return u.rig50=r; };
  const idOf=m=>{ for(const k in CB3.allyMeshes) if(CB3.allyMeshes[k]===m) return k; return null; };
  const combat=()=>typeof W3!=='undefined'&&W3.mode==='combat'&&typeof CB!=='undefined';
  const still=()=>!!(typeof LivingFX!=='undefined'&&LivingFX.reduced());

  /* ---------- effects: a ribbon of paint, a thrown light, dust ---------- */
  const RB=26; let ribbon=null;
  function mkRibbon(){ const g=new THREE.BufferGeometry(), ix=[]; g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RB*6),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(RB*8),4)); for(let i=0;i<RB-1;i++) ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2); g.setIndex(ix);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide})); m.material.vertexAlphas=true; m.frustumCulled=false; m.renderOrder=5; return m; }
  function ribbonStart(col){ if(!ribbon) ribbon={mesh:mkRibbon(),pts:[]}; if(ribbon.mesh.parent!==W3.scene) W3.scene.add(ribbon.mesh); ribbon.pts=[]; ribbon.col=new THREE.Color(col); ribbon.on=true; }
  function ribbonStep(dt){ if(!ribbon||!ribbon.mesh.parent) return; const R=ribbon; R.pts.forEach(p=>p.age+=dt); while(R.pts.length&&R.pts[0].age>.34) R.pts.shift(); while(R.pts.length>RB) R.pts.shift(); const P0=R.mesh.geometry.attributes.position, C0=R.mesh.geometry.attributes.color, n=R.pts.length; R.mesh.visible=n>1; if(n<2) return;
    for(let i=0;i<RB;i++){ const p=R.pts[Math.min(i,n-1)], k=1-p.age/.34, a=i<n?k*k*.92:0, e=1-k; const mx=(p.a.x+p.b.x)/2,my=(p.a.y+p.b.y)/2,mz=(p.a.z+p.b.z)/2, w=.25+.75*k; P0.setXYZ(i*2,mx+(p.a.x-mx)*w,my+(p.a.y-my)*w-e*.12,mz+(p.a.z-mz)*w); P0.setXYZ(i*2+1,mx+(p.b.x-mx)*w,my+(p.b.y-my)*w-e*.12,mz+(p.b.z-mz)*w); C0.setXYZW(i*2,R.col.r*1.15,R.col.g*1.15,R.col.b*1.15,a*.35); C0.setXYZW(i*2+1,Math.min(1,R.col.r*1.1+.08),R.col.g*1.1+.08,R.col.b*1.1+.08,a); }
    P0.needsUpdate=C0.needsUpdate=true; }
  function sample(g,H){ if(!ribbon) return; const p=g.userData.parts, F0=g.userData.ffx, w=F0&&F0.weapon; const a=new THREE.Vector3(), b=new THREE.Vector3(); if(w&&w.visible&&!H.fist&&!H.claw){ a.set(0,.05,0); b.set(0,w.userData.tip||.46,0); w.localToWorld(a); w.localToWorld(b); } else { a.set(0,.05,0); b.set(0,-.24,0); p.handR.localToWorld(a); p.handR.localToWorld(b); } const L=ribbon.pts[ribbon.pts.length-1]; if(L&&L.b.distanceTo(b)<.03) return; ribbon.pts.push({a,b,age:0}); }
  function puff(x,z,n,col,sz){ sz=sz||1; if(!W3.scene||still()) return; for(let i=0;i<(n||2);i++){ const m=new THREE.Mesh(new THREE.CircleGeometry(.2,10),new THREE.MeshBasicMaterial({color:col||0xcfc6b8,transparent:true,opacity:.45*sz,depthWrite:false})); const a=Math.random()*6.28; m.position.set(x+cos(a)*.2,.12,z+sin(a)*.2); if(W3.camera) m.quaternion.copy(W3.camera.quaternion); LivingFX.add(m,.45,(f,t)=>{ f.node.scale.setScalar((.6+t*1.8)*sz); f.node.position.y=.12+t*.35; f.node.position.x+=cos(a)*.006; f.node.material.opacity=.45*sz*(1-t); }); } }
  const starG=()=>{ const s=new THREE.Shape(); for(let i=0;i<10;i++){ const r=i%2?.08:.19, a=i/10*PI*2+PI/2; s[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r); } return new THREE.ShapeGeometry(s); };
  const noteG=()=>{ const s=new THREE.Shape(); s.moveTo(.06,-.16); s.lineTo(.06,.26); s.lineTo(.24,.16); s.lineTo(.24,.06); s.lineTo(.11,.13); s.lineTo(.11,-.18); s.absellipse(0,-.18,.11,.08,0,PI*2,false,.3); return new THREE.ShapeGeometry(s); };
  function shoot(g,target,kind,col,ms){ if(!target||still()) return; const from=new THREE.Vector3(), to=new THREE.Vector3(); g.userData.parts.handR.getWorldPosition(from); target.getWorldPosition(to); to.y+=(target.userData.battleHeight||2.3)*.5; const n=kind==='note'?4:3;
    for(let i=0;i<n;i++){ const m=new THREE.Mesh(kind==='note'?noteG():starG(),new THREE.MeshBasicMaterial({color:i?new THREE.Color(col).lerp(new THREE.Color(0xffffff),.25*i):0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide})); m.renderOrder=6; m.position.copy(from); const off=(i-(n-1)/2)*1.3, d=i*.07; LivingFX.add(m,ms/1000+d,(f,t)=>{ const u=c01((t*(ms/1000+d)-d)/(ms/1000)), e=u*u*(3-2*u); f.node.position.lerpVectors(from,to,e); f.node.position.y+=sin(u*PI)*(.6+off*.5); f.node.position.z+=sin(u*PI)*off; if(W3.camera) f.node.quaternion.copy(W3.camera.quaternion); f.node.rotateZ(t*7+i); f.node.scale.setScalar(.7+sin(u*PI)*.7); f.node.material.opacity=u>.96?0:1; }); } }

  /* ---------- queueing ---------- */
  let freeze=0; const nowS=()=>performance.now()/1000;
  function restore(m,a){ m.position.x=a.x; m.position.z=a.z; m.rotation.set(a.rx,a.ry,a.rz); m.scale.set(a.sx,a.sy,a.sz); }
  function queue(m,kind,target,o){ o=o||{};
    if(!m||!combat()||still()) return; if(kind==='attack'&&o.enemy) kind='foeAttack'; const old=CombatMotion23.get(m), busy=k=>k==='attack'||k==='foeAttack'||k==='limit'||k==='cast'||k==='death';
    if(old&&!o.force){ if(old.kind==='death'||(busy(old.kind)&&kind!=='death'&&kind!=='victory')) return; if(kind==='hit'&&old.kind==='hit'&&old.t<.12) return; }
    if(kind==='hit'&&!o.force&&!CB3.foeMeshes.includes(m)&&!idOf(m)) return;
    if(old) restore(m,old);
    m.rotation.order='YXZ'; const rig=rigOf(m), id=idOf(m), H=id?HERO[id]||HERO.andy:FOE, a={kind,epoch:CB.epoch,t:0,rig,H,id,o,target,x:m.position.x,z:m.position.z,ry:m.rotation.y,rx:0,rz:0,sx:m.scale.x,sy:m.scale.y,sz:m.scale.z,big:(m.userData.battleHeight||2.3)>2.9};
    const pace=typeof battlePace==='function'?battlePace():1; a.C=Math.max(.3,o.contact||(kind==='attack'?.46:.6)*pace);
    if(target){ const dx=target.position.x-a.x, dz=target.position.z-a.z, L=Math.hypot(dx,dz)||1, wide=Math.max(m.userData.battleHeight||0,target.userData.battleHeight||0)>3?.7:0; const stop=Math.max(0,L-((kind==='foeAttack'?1.5:1.2)+wide)); a.dx=dx/L; a.dz=dz/L; a.L=stop; a.face=Math.atan2(dx,dz); }
    else { const f=a.ry; a.dx=sin(f); a.dz=cos(f); a.L=0; a.face=a.ry; }
    a.dur=kind==='attack'||kind==='foeAttack'?a.C+.2+(a.L?.62:.35):kind==='hit'?(o.force?.8:.46):kind==='cast'?a.C+.45:kind==='guard'?.5:kind==='parry'?.55:kind==='victory'?1.0:kind==='limit'?1.15:kind==='death'?1.05:kind==='charge'||kind==='brace'?1.1:.5;
    CombatMotion23.set(m,a); const D=window.LM_FF7&&LM_FF7.DIR, mood=(x,ms)=>{ const q=rig&&rig.userData.ffx; if(q&&q.mood) q.mood(x,ms); };
    if(kind==='attack'||kind==='foeAttack'||kind==='limit') mood('mad',a.dur*1000); if(kind==='hit') mood('hurt',900); if(kind==='victory') mood('happy',9000); if(kind==='cast') mood('happy',a.dur*900);
    if(D&&target&&(kind==='attack'||(kind==='foeAttack'&&!o.wide))){ const mid=target.position.clone(); mid.x-=a.dx*.7; mid.z-=a.dz*.7; mid.y=1.25; D.focus={point:mid,amt:kind==='attack'?.62:.5,eye:kind==='attack'?.52:.42,dur:a.C+.95,t0:nowS()}; }
    if(kind==='hit'){ freeze=nowS()+(o.force?.12:.075); if(D&&!document.body.classList.contains('no-shake')) D.shake=Math.max(D.shake,o.force?.8:.45); }
  }
  /* ---------- playing ---------- */
  function land(m,a){ a.fired=true; const S=window.LM_FF7_STING; if(S) S.slash(); const T=a.target; if(T&&typeof LivingFX!=='undefined') LivingFX.ring(T.position.x,1.3,T.position.z,a.kind==='foeAttack'?0xff6b6b:a.H.col,true); const D=window.LM_FF7&&LM_FF7.DIR; if(D&&!document.body.classList.contains('no-shake')) D.shake=Math.max(D.shake,a.big?.8:.45); }
  function bodyAttack(m,a,g){ // a hero or a human foe
    const H=a.H, C=a.C, t=a.t, s=st(g), o=tmpC, S=ST[H.st], ranged=H.mode==='float'||H.mode==='stand'; let q=0, y=0;
    const A=C*(H.mode==='pounce'?.42:.55), WN=C*.86, back=C+.2, B=a.dur-back;
    if(ranged){ if(t<WN){ mix(S,H.wind,eo(t/(WN*.8)),o); if(!a.shot&&t>C*.55){ a.shot=true; shoot(g,a.target,H.shot,H.col,(C-t)*1000); } } else if(t<C){ mix(H.wind,H.hit,ei((t-WN)/(C-WN)),o); } else if(t<back) mix(H.hit,H.follow,eo((t-C)/.2),o); else mix(H.follow,S,io((t-back)/B),o); if(H.mode==='float') y=.75*(t<C?eo(t/(C*.7)):1-io((t-C)/(a.dur-C))); m.rotation.y=a.face; }
    else if(H.mode==='blink'){ const k=.3*C, k2=.62*C, v=t<k?1-ei(t/k):t<k2?.03:eo((t-k2)/.12); q=t<(k+k2)/2?0:1; if(t<k) mix(S,H.wind,eo(t/k),o); else if(t<WN) o.set(H.wind); else if(t<C) mix(H.wind,H.hit,ei((t-WN)/(C-WN)),o); else mix(H.hit,H.follow,eo((t-C)/.2),o);
      let vv=v; if(t>back){ const u=(t-back)/B; vv=u<.35?1-ei(u/.35):u<.55?.03:eo((u-.55)/.4); if(u>.45){ q=0; mix(H.follow,S,1,o); } } m.scale.set(a.sx*(2-vv)*(vv<.1?.2:1),a.sy*Math.max(.03,vv),a.sz*(2-vv)*(vv<.1?.2:1)); if(vv<.1&&!a['p'+q]){ a['p'+q]=1; puff(m.position.x,m.position.z,3,0x8a66d9); } y=(1-vv)*.0; m.rotation.y=a.face+(t>WN&&t<C?ei((t-WN)/(C-WN))*PI*2*(H.spin||0):0); if(t>back+B*.5) m.rotation.y=a.ry; }
    else {
      m.rotation.y=a.face;
      if(H.mode==='pounce'){ if(t<A){ const u=t/A; mix(S,P0C,eo(u*1.4),o); } else { const u=(t-A)/(C-A); q=u<1?u:1; y=u<1?sin(PI*Math.min(1,u*.98))*H.h:0; if(t<C) (u<.62?mix(P0C,H.wind,eo(u/.4),o):mix(H.wind,H.hit,ei((u-.62)/.38),o)); } if(!a.d1&&t>A){ a.d1=1; puff(a.x,a.z,2); } }
      else { const u=c01(t/A), e=u*u*(3-2*u)*.35+u*.65, lp=H.mode==='leap'; q=lp?(t<A?e*.62:.62+.38*c01((t-A)/(C-A))):e; s.ph=(t<A?u:1)*(a.L*.62/.52)*PI*.5+PI*.1;
        if(t<A){ run(s.ph,.95,tmpA); mix(S,tmpA,c01(t/.1),o); if(H.st==='brush'||H.st==='heavy') for(let k=16;k<23;k++) o[k]=S[k]*.8+o[k]*.2; if(Math.floor(s.ph/PI)!==a.stp){ a.stp=Math.floor(s.ph/PI); puff(m.position.x,m.position.z,1); } }
        else if(t<WN){ run(s.ph,.95,tmpA); mix(tmpA,H.wind,eo((t-A)/((WN-A)*.75)),o); if(H.spin) m.rotation.y=a.face+io((t-A)/(WN-A))*.5; }
        else if(t<C){ mix(H.wind,H.hit,ei((t-WN)/(C-WN)),o); if(H.spin) m.rotation.y=a.face+.5-io((t-WN)/(C-WN))*(PI*2*H.spin+.5); }
        if(lp&&t>A&&t<C) y=sin(PI*(t-A)/(C-A))*H.h; if(lp&&!a.d1&&t>A){ a.d1=1; puff(m.position.x,m.position.z,2); } }
      if(t>=C&&t<back){ q=1; mix(H.hit,H.follow,eo((t-C)/.2),o); if(!a.d2&&(H.mode==='leap'||H.mode==='pounce')){ a.d2=1; puff(m.position.x,m.position.z,3); } }
      else if(t>=back){ const u=c01((t-back)/B); q=1-io(u); if(H.back==='flip'){ y=sin(PI*u)*1.35; const th=-PI*2*io(u*1.05); m.rotation.x=th; y+=.75*(1-cos(th)); a.fx=.75*sin(th); mix(H.follow,u<.7?TUCK:S,u<.7?eo(u/.25):io((u-.7)/.3),o); } else if(H.back==='hop'){ y=sin(PI*u)*.55; mix(H.follow,u<.72?HOP:S,u<.72?eo(u/.3):io((u-.72)/.28),o); } else { run(-u*a.L*2.1,.45,tmpA,-.5); mix(H.follow,tmpA,c01(u/.2),tmpB); mix(tmpB,S,io((u-.75)/.25),o); } m.rotation.y=a.face+(a.ry-a.face)*io(u*1.5); }
    }
    m.position.x=a.x+a.dx*(a.L*q-(a.fx||0)); m.position.z=a.z+a.dz*(a.L*q-(a.fx||0)); m.position.y+=y;
    if(H.trail&&t>WN-.05&&!a.rib){ a.rib=true; ribbonStart(H.col); } a.ribbon=a.rib&&t<C+.16;
    if(!a.fired&&t>=C) land(m,a); s.want=o; s.rate=t>WN-.02&&t<C+.1?60:26; }
  const P0C=P({hip:[0,-.42,-.06],hr:[.35,0,0],sp:[.55,0,0],hd:[-.75,0,0],aL:[.3,0,-.45],eL:.6,aR:[.3,0,.45],eR:.6,fL:[-.08,0,.12,0],fR:[.08,0,-.12,.3]});
  const TUCK=P({hip:[0,0,0],hr:[.5,0,0],sp:[.7,0,0],hd:[.4,0,0],aL:[-1.2,.3,.1],eL:1.2,aR:[-1.2,-.3,-.1],eR:1.2,fL:[0,.42,.25,.2],fR:[0,.42,.2,.2]});
  const HOP=P({hip:[0,-.02,0],hr:[.1,.2,0],sp:[.25,.1,0],hd:[-.2,-.2,0],aL:[-.6,0,-.9],eL:.5,aR:[-.6,0,.8],eR:.6,fL:[-.04,.18,.2,.2],fR:[.06,.24,-.1,.6]});
  function creature(m,a){ // no skeleton: weight is all in the squash, the lean and the arc
    const C=a.C, t=a.t, sq=(k)=>m.scale.set(a.sx*(1-k*.5),a.sy*(1+k),a.sz*(1-k*.5)); const w=a.o.style; m.rotation.y=a.face;
    if(w==='sweep'){ if(t<C*.6){ const u=eo(t/(C*.6)); sq(-.18*sin(u*PI)+.1*u); m.position.y+=u*1.3; m.rotation.x=-.18*u; } else if(t<C){ const u=ei((t-C*.6)/(C*.4)); sq(.14*(1-u)); m.position.y+=1.3*(1-u); m.rotation.x=-.18+.35*u; } else { const u=(t-C)/(a.dur-C); sq(-.3*Math.exp(-u*5)*cos(u*14)); m.rotation.x=.17*(1-io(u)); if(!a.d1){ a.d1=1; for(let i=0;i<3;i++) setTimeout(()=>{ if(combat()) LivingFX.ring(m.position.x,.2+i*.02,m.position.z,0xff8a5c); },i*70); puff(m.position.x,m.position.z,4); } } a.L=0; }
    else if(w==='fear'){ const u=t/C; if(t<C){ const e=eo(u); m.scale.set(a.sx*(1+.22*e),a.sy*(1+.26*e),a.sz*(1+.22*e)); m.rotation.z=sin(t*46)*.035*e; m.rotation.x=.12*e; if(u>.45&&!a.d1){ a.d1=1; for(let i=0;i<3;i++) setTimeout(()=>{ if(combat()) LivingFX.ring(m.position.x+a.dx*i*.9,1.4,m.position.z+a.dz*i*.9,0x9a6bff,true); },i*90); } } else { const v=1-io((t-C)/(a.dur-C)); m.scale.set(a.sx*(1+.22*v),a.sy*(1+.26*v),a.sz*(1+.22*v)); m.rotation.x=.12*v; } a.L=0; }
    else { const A=C*.45, back=C+.16, B=a.dur-back; let q=0; if(t<A){ const u=eo(t/A); sq(-.2*u); q=-.1*u; m.rotation.x=-.22*u; } else if(t<C){ const u=(t-A)/(C-A), e=u*u; q=-.1+1.1*e; sq(-.2+.42*Math.min(1,u*2)-.1*u); m.rotation.x=-.22+.62*io(u); m.position.y+=sin(PI*u)*(a.big?.5:.8); } else if(t<back){ const u=(t-C)/.16; q=1; sq(-.24*(1-u)); m.rotation.x=.4*(1-u*.4); } else { const u=c01((t-back)/B); q=1-io(u); m.rotation.x=.24*(1-io(u*1.6)); m.position.y+=Math.abs(sin(PI*2*u))*(1-u)*.5; sq(.08*sin(u*PI*4)*(1-u)); m.rotation.y=a.face+(a.ry-a.face)*io(u); } m.position.x=a.x+a.dx*a.L*q; m.position.z=a.z+a.dz*a.L*q; }
    if(!a.fired&&t>=C) land(m,a); }

  function step(dt){
    const d=Math.min(Math.max(dt||0,0),.05), modal=document.hidden||['modal','dialog-layer'].some(i=>{ const n=document.getElementById(i); return n&&!n.classList.contains('hidden'); }), held=nowS()<freeze;
    const wall=nowS();
    for(const [m,a] of CombatMotion23){
      if(a.epoch!==CB.epoch||!combat()||still()){ restore(m,a); CombatMotion23.delete(m); continue; }
      if(!modal&&(!held||a.kind==='death'||(a.kind==='attack'||a.kind==='foeAttack')&&a.t<a.C)){ // blows follow the wall clock, so they meet the ring even when frames drop
        const real=a.last?Math.min(.12,wall-a.last):d; a.t+=(a.kind==='attack'||a.kind==='foeAttack')&&a.t<a.C?real:d; } a.last=wall;
      if(a.t>=a.dur){ restore(m,a); CombatMotion23.delete(m); if(a.kind==='death'){ m.visible=false; m.userData.ff7Gone=true; } continue; }
      const g=a.rig, t=a.t, u=t/a.dur; if(g){ st(g).want=null; }
      if(a.kind==='attack'||a.kind==='foeAttack'){ if(g&&!(a.o.style==='sweep'||a.o.style==='fear')) bodyAttack(m,a,g); else if(g){ foeCast(m,a,g); } else creature(m,a); }
      else if(a.kind==='cast'){ const s=st(g||m), C=a.C, S=ST[a.H.st]; m.rotation.y=a.ry; if(g){ if(t<C*.6) mix(S,CASTIN,eo(t/(C*.45)),tmpC); else if(t<C+.2) mix(CASTIN,CASTUP,eo((t-C*.6)/(C*.35)),tmpC); else mix(CASTUP,S,io((t-C-.2)/(a.dur-C-.2)),tmpC); s.want=tmpC; s.rate=24; } m.position.y+=sin(PI*c01((t-C*.5)/(a.dur-C*.5)))*.22; if(!a.fired&&t>C*.6){ a.fired=true; LivingFX.ring(m.position.x,.2,m.position.z,a.H.col); burst3D(m.position.x,2.1,m.position.z,a.H.col,14); (a.o.targets||[]).forEach(x=>{ if(x&&x!==m) shoot(g||m,x,'star',a.H.col,Math.max(160,(C-t)*1000)); }); } }
      else if(a.kind==='hit'){ const f=a.o.force?1.9:1, k=t<.09?eo(t/.09):1-io((t-.09)/(a.dur-.09)); m.position.x=a.x-sin(a.ry)*.42*f*k; m.position.z=a.z-cos(a.ry)*.42*f*k; if(g){ mix(ST[a.H.st],HURT,k,tmpC); st(g).want=tmpC; st(g).rate=40; } else { const q=t<.08?t/.08:Math.exp(-(t-.08)*7)*cos((t-.08)*20); m.scale.set(a.sx*(1+.16*q),a.sy*(1-.2*q),a.sz*(1+.16*q)); m.rotation.x=-.3*k*f; m.rotation.z=sin(t*30)*.06*k; } }
      else if(a.kind==='guard'||a.kind==='parry'){ if(g){ const s=st(g); if(a.kind==='parry'){ const v=t<.1?eo(t/.1):1-io((t-.1)/(a.dur-.1)); mix(GUARD,a.H.follow||HURT,v,tmpC); m.position.x=a.x+a.dx*.5*v; m.position.z=a.z+a.dz*.5*v; } else mix(ST[a.H.st],GUARD,eo(u*2.5),tmpC); s.want=tmpC; s.rate=34; } }
      else if(a.kind==='victory'){ const j=c01(t/.75); m.position.y+=sin(PI*j)*.85; m.rotation.y=a.ry+io(j)*PI*2+turnCam(m,a)*io(u); if(g){ const s=st(g); if(j<1) mix(P0C,CASTUP,eo(j*2.5),tmpC); else mix(CASTUP,a.H.win||CASTUP,io((t-.75)/.25),tmpC); s.want=tmpC; s.rate=26; } if(u>.97) m.userData.won50=a.ry+turnCam(m,a); }
      else if(a.kind==='limit'){ m.position.y+=sin(PI*u)*1.9; m.rotation.y=a.ry+io(u)*PI*4; if(g){ mix(P0C,CASTUP,eo(u*3),tmpC); st(g).want=tmpC; st(g).rate=26; } if(!a.d1&&u>.4){ a.d1=1; burst3D(m.position.x,3.2,m.position.z,a.H.col,22); } }
      else if(a.kind==='charge'||a.kind==='brace'){ const k=sin(PI*u); if(g){ mix(ST.foe,a.kind==='charge'?CASTIN:GUARD,eo(u*3)*(1-io((u-.8)/.2)),tmpC); st(g).want=tmpC; st(g).rate=18; } else m.scale.set(a.sx*(1+.14*k),a.sy*(1-.2*k),a.sz*(1+.14*k)); if(a.kind==='charge'){ m.rotation.z=sin(t*50)*.04*k; const n=Math.floor(u*4); if(n!==a.n){ a.n=n; LivingFX.ring(m.position.x,.15,m.position.z,0xffb14a); } } }
      else if(a.kind==='death'){ m.visible=true; if(g){ mix(HURT,KO,io(u*2),tmpC); st(g).want=tmpC; st(g).rate=16; m.position.x=a.x-sin(a.ry)*.5*eo(u*2); m.rotation.y=a.ry+sin(u*9)*.12*(1-u); } else { const q=u<.25?-.25*eo(u/.25):-.25+.5*io((u-.25)/.3); m.scale.set(a.sx*(1-q*.5),a.sy*(1+q),a.sz*(1-q*.5)); m.rotation.z=sin(u*16)*.22*(1-u); m.rotation.x=-.35*eo(u*2); }
        if(u>.58){ const k=Math.max(.02,1-io((u-.58)/.42)); m.scale.set(m.scale.x*k*(g?1:1),m.scale.y*k,m.scale.z*k); if(!a.d1){ a.d1=1; const h=(m.userData.battleHeight||2.3)*.5; [0xff4fa3,0x45c8e8,0xffd166].forEach((c,i)=>burst3D(m.position.x,h+i*.25,m.position.z,c,14)); LivingFX.ring(m.position.x,.2,m.position.z,0xffffff); } } if(g) m.scale.set(u>.58?m.scale.x:a.sx,u>.58?m.scale.y:a.sy,u>.58?m.scale.z:a.sz); }
      if(a.kind==='death'&&g&&u>.58){ const k=Math.max(.02,1-io((u-.58)/.42)); m.scale.set(a.sx*k,a.sy*k,a.sz*k); }
    }
    // everyone who is not the target gives the blow some room
    let hitT=null; for(const [,a] of CombatMotion23) if(a.kind==='foeAttack'&&!a.o.wide&&a.t<a.C+.25) hitT=a.target;
    for(const id in CB3.allyMeshes){ const m=CB3.allyMeshes[id]; if(!m||CombatMotion23.has(m)) continue; const w=u50(m), want=hitT&&hitT!==m?.95:0, nx=w.v+(want-w.v)*(1-Math.exp(-d*9)), dv=nx-w.v; w.v=nx; m.position.x-=sin(m.rotation.y)*dv; m.position.z-=cos(m.rotation.y)*dv; }
    // a foe that is gathering strength trembles until it lets go
    (CB.foes||[]).forEach(f=>{ const m=f._mesh; if(m&&f._charged&&f.alive&&!CombatMotion23.has(m)){ m.rotation.z+=sin(nowS()*38)*.022; if((m.userData.ch50=(m.userData.ch50||0)+d)>.9){ m.userData.ch50=0; LivingFX.ring(m.position.x,.15,m.position.z,0xffb14a); } } });
    ribbonStep(d);
  }
  const u50=m=>m.userData.bk50||(m.userData.bk50={v:0});
  const turnCam=(m,a)=>{ if(a.tc!=null) return a.tc; const c=W3.camera.position; let r=Math.atan2(c.x-m.position.x,c.z-m.position.z)-a.ry; while(r>PI) r-=2*PI; while(r<-PI) r+=2*PI; return a.tc=r*.75; };
  function foeCast(m,a,g){ const s=st(g), t=a.t, C=a.C; m.rotation.y=a.face; if(a.o.style==='fear'){ if(t<C) mix(ST.foe,CASTUP,eo(t/(C*.7)),tmpC); else mix(CASTUP,ST.foe,io((t-C)/(a.dur-C)),tmpC); m.position.y+=.15*sin(PI*c01(t/C)); if(!a.d1&&t>C*.45){ a.d1=1; for(let i=0;i<3;i++) setTimeout(()=>{ if(combat()) LivingFX.ring(m.position.x+a.dx*i*.9,1.4,m.position.z+a.dz*i*.9,0x9a6bff,true); },i*90); } }
    else { if(t<C*.75){ mix(ST.foe,FOE.wind,eo(t/(C*.5)),tmpC); m.position.y+=sin(PI*c01(t/(C*.95)))*.9; } else if(t<C){ mix(FOE.wind,FOE.hit,ei((t-C*.75)/(C*.25)),tmpC); m.position.y+=sin(PI*c01(t/(C*.95)))*.9; } else { mix(FOE.hit,ST.foe,io((t-C-.15)/(a.dur-C-.15)),tmpC); if(!a.d1){ a.d1=1; for(let i=0;i<3;i++) setTimeout(()=>{ if(combat()) LivingFX.ring(m.position.x,.2+i*.02,m.position.z,0xff8a5c); },i*70); puff(m.position.x,m.position.z,4); } } }
    if(!a.fired&&t>=C) land(m,a); s.want=tmpC; s.rate=30; }

  /* ---------- every frame, after the older animation has had its say ---------- */
  let last=0;
  /* ---------- the same body, out in the city ---------- */
  const STAND=[
    P({hip:[.03,-.012,0],hr:[0,.06,.05],sp:[.02,-.05,-.06],hd:[0,0,.03],aL:[.06,0,-.16],eL:.28,aR:[.02,0,.17],eR:.3,fL:[-.03,0,.07,0],fR:[.02,0,-.02,0]}),
    P({hip:[-.03,-.012,0],hr:[0,-.08,-.05],sp:[0,.05,.06],hd:[0,0,-.03],aL:[.3,.55,-.72],eL:1.72,aR:[.05,0,.16],eR:.3,fL:[-.03,0,0,0],fR:[.05,0,.08,0]}),
    P({hip:[0,-.008,0],sp:[-.05,0,0],hd:[.03,0,0],aL:[-.62,.95,.3],eL:1.75,aR:[-.7,-.95,-.3],eR:1.75,fL:[-.05,0,.02,0],fR:[.06,0,-.02,0]}),
    P({hip:[0,-.008,0],sp:[-.06,0,0],hd:[.02,0,0],aL:[.42,.35,-.06],eL:.55,aR:[.42,-.35,.06],eR:.55,fL:[-.02,0,.03,0],fR:[.03,0,-.02,0]}),
    P({hip:[.02,-.01,0],hr:[0,.05,.03],sp:[.06,0,-.03],hd:[.06,0,0],aL:[.18,.3,-.2],eL:.75,aR:[.18,-.3,.2],eR:.75,fL:[-.03,0,.05,0],fR:[.03,0,-.03,0]}),
    P({hip:[-.02,-.01,0],hr:[0,0,-.03],sp:[-.03,0,.03],hd:[-.02,0,.05],aL:[.3,.55,-.7],eL:1.72,aR:[.3,-.55,.7],eR:1.72,fL:[-.06,0,.02,0],fR:[.06,0,-.02,0]})];
  const CATSTAND=P({hip:[0,-.03,0],sp:[.1,0,0],hd:[-.08,0,0],aL:[-.1,0,-.2],eL:.45,aR:[-.1,0,.2],eR:.45,fL:[-.02,0,.05,0],fR:[.02,0,-.03,0]});
  const SIT=P({hip:[0,0,0],sp:[.12,0,0],hd:[.1,0,0],aL:[-.75,.25,0],eL:.8,aR:[-.75,-.25,0],eR:.8,fL:[-.03,.4,.44,0],fR:[.03,.4,.46,0]});
  // small private moments while standing: p is held for d seconds, f keeps it alive
  const FID=[
    {d:2.8,r:1,p:P({hip:[0,.02,0],sp:[-.2,0,0],hd:[-.3,0,0],aL:[-2.9,0,-.3],eL:.5,aR:[-2.9,0,.3],eR:.5,fL:[-.03,0,.03,0],fR:[.03,0,-.02,0]}),f:(w,t,k)=>{ w[8]+=sin(t*2.2)*.12*k; w[1]+=.02*k; }}, // stretch
    {d:2.6,r:9,p:P({hip:[.02,-.01,0],sp:[.03,.05,.04],hd:[.1,-.1,.16],aL:[.05,0,-.14],eL:.3,aR:[-2.35,-.35,.35],eR:2.2,fL:[-.03,0,.05,0],fR:[.03,0,-.03,0]}),f:(w,t,k)=>{ w[F.eR]+=sin(t)*.13*k; }}, // scratches his head
    {d:3.2,r:1,p:P({hip:[-.02,-.01,0],hr:[0,.2,0],sp:[.02,.25,0],hd:[-.12,.35,0],aL:[.05,0,-.14],eL:.3,aR:[-1.75,-.75,.1],eR:2.0,fL:[-.03,0,.07,0],fR:[.03,0,-.04,0]}),f:(w,t,k)=>{ w[10]+=sin(t*1.5)*.45*k; }}, // hand over the eyes, looking far
    {d:2.6,r:1,p:P({hip:[.03,-.01,0],hr:[0,0,.05],sp:[.08,0,-.05],hd:[.28,.12,0],aL:[-.95,.75,.1],eL:1.35,aR:[-.7,-.5,-.1],eR:1.6,fL:[-.03,0,.06,0],fR:[.03,0,-.02,0]}),f:(w,t,k)=>{ w[F.wL]+=sin(t*3)*.1*k; }}, // looks at his hands and the paint on them
    {d:2.4,r:7,p:P({hip:[.035,-.012,0],hr:[0,0,.06],sp:[0,0,-.06],hd:[.04,.1,0],aL:[.32,.55,-.72],eL:1.72,aR:[.32,-.55,.72],eR:1.72,fL:[-.03,0,.02,0],fR:[.05,0,.12,0]}),f:(w,t,k)=>{ const b=Math.max(0,sin(t)); w[F.fR+1]+=.02*b*k; w[F.fR+3]-=.3*b*k; }}, // taps a foot
    {d:2.2,r:8,p:P({hip:[0,-.03,0],sp:[.05,0,0],hd:[-.05,0,0],aL:[-.5,.2,-.5],eL:1.6,aR:[-.5,-.2,.5],eR:1.6,fL:[-.05,0,.04,0],fR:[.05,0,-.04,0]}),f:(w,t,k)=>{ const b=Math.abs(sin(t)); w[1]+=.035*b*k; w[F.fL+3]+=.35*b*k; w[F.fR+3]+=.35*b*k; w[7]+=sin(t)*.12*k; }}]; // bounces on his toes
  const CATFID=[
    {d:3.2,r:7,p:P({hip:[0,-.03,0],sp:[.22,0,0],hd:[.3,-.25,.2],aL:[-.1,0,-.2],eL:.45,aR:[-1.9,-.6,-.1],eR:2.2,fL:[-.02,0,.05,0],fR:[.02,0,-.03,0]}),f:(w,t,k)=>{ w[9]+=sin(t)*.16*k; w[F.eR]+=sin(t)*.12*k; }}, // washes a paw
    {d:2.6,r:1,p:P({hip:[0,-.12,-.12],sp:[.75,0,0],hd:[-.7,0,0],aL:[-2.3,0,-.1],eL:.1,aR:[-2.3,0,.1],eR:.1,fL:[-.03,0,.04,0],fR:[.03,0,-.04,0]}),f:(w,t,k)=>{ w[5]+=sin(t*5)*.07*k; }}, // a long cat stretch
    {d:2.4,r:5,p:P({hip:[0,-.05,0],sp:[.2,.1,0],hd:[-.15,.5,.15],aL:[-.35,0,-.25],eL:.9,aR:[-.35,0,.25],eR:.9,fL:[-.03,0,.09,0],fR:[.03,0,-.05,0]}),f:(w,t,k)=>{ w[10]+=(sin(t*.5)>0?-.9:0)*k; }}]; // heard something
  const V2=new THREE.Vector3(), PP=new THREE.Vector3();
  function readArm(s,k,j){ const e=s['x'+k]||(s['x'+k]={x:0,z:0,lx:null}), r=j.rotation; if(e.lx===null||Math.abs(r.x-e.lx)>1e-4||Math.abs(r.z-e.lz)>1e-4){ e.x=r.x; e.z=r.z; e.own=Math.abs(r.x)>.2||Math.abs(r.z)>.55; } return e; }
  function city(rigs,dt,n){
    if(!W3.player||still()||document.body.classList.contains('lm-cinematic-active')||document.body.classList.contains('lm35-op')) return; W3.player.getWorldPosition(PP);
    rigs.forEach(g=>{ if(!g.visible||!g.userData.cast50||!g.parent) return; const s=st(g), hero=g===W3.player; g.getWorldPosition(V2); if(!hero&&Math.hypot(V2.x-PP.x,V2.z-PP.z)>30) return; const p=g.userData.parts, u=g.userData, cat=u.ffx.cat, w=tmpB;
      const eL=readArm(s,'L',p.armL), eR=readArm(s,'R',p.armR), hr=p.head.rotation, hy=s.hl!=null&&Math.abs(hr.y-s.hl)<1e-4?s.hy||0:(s.hy=clamp(hr.y,-.9,.9));
      const L=s.lp, mv=L?Math.hypot(V2.x-L.x,V2.z-L.z):0; if(L) L.copy(V2); else s.lp=V2.clone(); const v=mv>1.5?0:mv/Math.max(dt,.004); s.v=(s.v||0)+(v-(s.v||0))*(1-Math.exp(-dt*(v>(s.v||0)?16:11))); if(s.v<.02) s.v=0;
      const ry=u.yaw50; u.yaw50=g.rotation.y; let turn=ry==null?0:g.rotation.y-ry; while(turn>PI) turn-=2*PI; while(turn<-PI) turn+=2*PI; s.turn=(s.turn||0)+(clamp(turn/Math.max(dt,.004),-6,6)-(s.turn||0))*(1-Math.exp(-dt*8));
      if(u.lm45sit){ if(g.position.y<-.5) return; w.set(SIT); breathe(w,n,s.seed,.8); w[10]+=hy; }
      else { if(s.kind==null) s.kind=hero?0:Math.floor(((Math.abs(V2.x*7.3+V2.z*3.1)+(u.spec50||0))%1)*STAND.length); const base=cat?CATSTAND:STAND[s.kind]; w.set(base); breathe(w,n,s.seed,1); w[9]+=.05*sin(n*.33+s.seed); w[10]=hy+.06*sin(n*.47+s.seed);
        // now and then: a stretch, a look around, a shift of weight
        s.fi=(s.fi==null?3+s.seed:s.fi)-dt; if(s.fi<0){ s.fi=(hero?5:7)+Math.random()*8; s.fk=Math.floor(Math.random()*3); s.fp=null; s.ft=s.fd=1.6; if(Math.random()<.62&&!(s.xL&&(s.xL.own||s.xR.own))){ const Q=cat?CATFID:FID; s.fp=Q[Math.floor(Math.random()*Q.length)]; s.ft=s.fd=s.fp.d; } } if(s.ft>0&&s.v<.2){ s.ft-=dt; const q=1-s.ft/(s.fd||1.6), k=s.fp?io(q/.22)*io((1-q)/.22):sin(PI*c01(q)); if(s.fp){ mix(w,s.fp.p,k,w); if(s.fp.f) s.fp.f(w,n*s.fp.r,k); } else if(s.fk===0) w[10]+=.75*k*(s.seed>3?1:-1); else if(s.fk===1){ w[9]-=.25*k; w[6]-=.14*k; w[F.aL+2]-=.3*k; w[F.aR+2]+=.3*k; } else { w[0]*=1-2*k; w[8]*=1-2*k; w[5]*=1-2*k; } }
        const m=c01((s.v-.12)/.9); if(m>0){ const sc=(g.scale.x||1)*(cat?.78:1), am=pace(s.v/sc); s.ph+=Math.min(30,PI*2*s.v*duty(am)/(2*stride(am)*sc))*dt; run(s.ph,am,tmpA); gait(u,s,am,tmpA,cat); tmpA[8]-=clamp(s.turn*.06,-.3,.3)*(.4+.6*am); tmpA[5]-=clamp(s.turn*.02,-.1,.1)*am; tmpA[10]+=clamp(s.turn*.1,-.5,.5); mix(w,tmpA,m,w); if(hero){ const st2=Math.floor(s.ph/PI); if(st2!==s.stp){ s.stp=st2; if(am>.8) puff(V2.x-sin(g.rotation.y)*.3,V2.z-cos(g.rotation.y)*.3,1,0,.32); } } }
        // weight: leaning into the start, digging in to stop, and rocking once before standing still
        { const ac=clamp((s.v-(s.pv==null?s.v:s.pv))/Math.max(dt,.004),-40,40); s.pv=s.v; s.ac=(s.ac||0)+(ac-(s.ac||0))*(1-Math.exp(-dt*14)); const h=Math.min(dt,.033); s.lv=(s.lv||0)+((clamp(s.ac*.017,-.34,.26)-(s.ln||0))*150-(s.lv||0)*13)*h; s.ln=(s.ln||0)+s.lv*h;
          const L0=s.ln; w[3]+=L0*.45; w[6]+=L0*.75; w[9]-=L0*.55; if(L0<-.03){ const b=c01(-L0*3.2); w[1]-=.1*b; w[F.fL+2]+=.2*b; w[F.fR+2]-=.07*b; w[F.aL+2]-=.4*b; w[F.aR+2]+=.4*b; w[F.aL]-=.3*b; w[F.aR]-=.3*b; } } }
      if(!hero){ if(eL.own){ w[F.aL]=eL.x; w[F.aL+1]=0; w[F.aL+2]=eL.z; w[F.eL]=.35+Math.max(0,-eL.x)*.45; } if(eR.own){ w[F.aR]=eR.x; w[F.aR+1]=0; w[F.aR+2]=eR.z; w[F.eR]=.35+Math.max(0,-eR.x)*.45; } if(eL.own||eR.own){ w[7]*=.3; } }
      talk(g,s,w,n,hero);
      if(!s.cur||!s.city){ s.cur=Float32Array.from(w); s.city=true; } else { const k=1-Math.exp(-(s.v>.3?46:s.ln&&Math.abs(s.ln)>.02?20:9)*dt); const kf=k+(1-k)*c01((s.v-.3)/.8); for(let i=0;i<N;i++) s.cur[i]+=(w[i]-s.cur[i])*(i>=F.fL||i<3?kf:k); } // feet follow the ground exactly
      write(g,s.cur); eL.lx=p.armL.rotation.x; eL.lz=p.armL.rotation.z; eR.lx=p.armR.rotation.x; eR.lz=p.armR.rotation.z; s.hl=hr.y; }); }
  // whoever is speaking uses their hands and mouth
  function talk(g,s,w,n,hero){ const D=typeof Dlg!=='undefined'?Dlg:null, sp=D&&D.typing&&D.steps&&D.steps[D.i]&&D.steps[D.i].s, F0=g.userData.ffx; let on=false; if(sp&&s.v<.2){ if(hero) on=sp==='eilam'; else if(sp!=='eilam'&&sp!=='n'){ if(near.sp!==sp||near.i!==D.i){ near.sp=sp; near.i=D.i; near.g=null; near.d=7; } const d=Math.hypot(V2.x-PP.x,V2.z-PP.z); if(d<near.d-.01){ near.d=d; near.g=g; } on=near.g===g; } }
    s.tk=(s.tk||0)+((on?1:0)-(s.tk||0))*.12; if(s.tk>.02&&!s.xR.own){ const k=s.tk, a=sin(n*3.3+s.seed), b=sin(n*2.1+s.seed*2); w[F.aR]+=(-.62-.22*a-w[F.aR])*k; w[F.aR+1]+=(-.25-w[F.aR+1])*k; w[F.aR+2]+=(.22+.12*b-w[F.aR+2])*k; w[F.eR]+=(1.35+.3*b-w[F.eR])*k; w[9]+=.05*a*k; w[7]+=.08*b*k; }
    if(F0.mood&&F0.face){ const m=on?(window.LM53V?LM53V.shape():Math.floor(n*7)%2?'open':'talk'):'open'; if(m!==(s.mo||'open')){ s.mo=m; F0.mood(m); } } }
  // nobody walks like anybody else
  const GAIT={
    dan:(o,ph,a)=>{ o[5]*=1.7; o[4]*=1.25; o[7]*=1.25; o[6]-=.07; o[9]-=.03; o[14]-=.16; o[18]+=.16; o[12]*=.8; o[16]*=.8; o[15]+=.3*(1-a); o[19]+=.3*(1-a); o[F.fL]-=.03; o[F.fR]+=.03; }, // a swagger
    nora:(o,ph,a)=>{ o[12]*=1.3; o[16]*=1.3; o[15]=o[15]*.65+.1; o[19]=o[19]*.65+.1; o[6]-=.03; o[5]*=.6; o[9]+=.02; }, // she marches
    miko:(o,ph,a)=>{ const b=Math.abs(sin(ph)); o[1]+=.05*b; o[14]-=.35; o[18]+=.35; o[8]+=.07*sin(ph); o[11]-=.08*sin(ph); }, // half a skip
    andy:(o,ph,a)=>{ const k=1-a; o[6]+=.12; o[9]+=.08; o[12]=o[12]*(1-.75*k)+.12*k; o[16]=o[16]*(1-.75*k)+.12*k; o[15]+=.6*k; o[19]+=.6*k; }, // hands in his pockets
    cat:(o,ph,a)=>{ const b=Math.abs(sin(ph)); o[1]+=.045*b*(.4+a); o[3]+=.1*a; o[6]+=.12+.14*a; o[9]-=.14+.12*a; o[12]-=.35*a; o[16]-=.35*a; o[14]-=.14; o[18]+=.14; o[15]+=.35; o[19]+=.35; }, // light, low, on the toes
    latifa:(o,ph,a)=>{ o[5]*=1.9; o[4]*=1.4; o[0]*=1.8; o[6]-=.06; o[9]+=.04; o[12]*=.7; o[16]*=.7; }, // glides, and knows it
    a:(o,ph,a)=>{ o[6]+=.09; o[9]+=.05; o[12]*=.6; o[16]*=.6; }, b:(o,ph,a)=>{ o[5]*=1.5; o[1]+=.02*Math.abs(sin(ph)); o[11]+=.05*sin(ph); }, c:(o,ph,a)=>{ o[12]*=1.25; o[16]*=1.25; o[6]-=.04; }};
  function gait(u,s,am,o,cat){ const w=u.who; if(w==='eilam') return; if(cat){ GAIT.cat(o,s.ph,am); if(w==='latifa') GAIT.latifa(o,s.ph,am); return; } const f=GAIT[w]||GAIT['abc'[Math.floor((s.seed||0)*7)%3]]; if(f) f(o,s.ph,am); }
  const near={sp:null,i:-1,g:null,d:7};
  function pose(rigs){ const n=nowS(), dt=Math.min(.05,n-last||.016); last=n; if(typeof W3==='undefined') return;
    if(W3.mode==='combat'){ if(typeof CB3==='undefined') return; Object.values(CB3.allyMeshes).concat(CB3.foeMeshes||[]).forEach(shade); for(const id in CB3.allyMeshes) try{ one(CB3.allyMeshes[id],id,dt,n); }catch(e){ err(e); } (CB3.foeMeshes||[]).forEach(m=>{ if(m&&m.visible) try{ one(m,null,dt,n); }catch(e){ err(e); } }); }
    else if(W3.mode==='explore'&&rigs) try{ city(rigs,dt,n); }catch(e){ err(e); }
  }
  const FLAT=new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI/2,0,0)), qi=new THREE.Quaternion();
  function shade(m){ // the contact shadow stays on the ground, whatever the body does
    if(!m) return; const u=m.userData; if(u.sh50===undefined) u.sh50=m.children.find(c=>c.geometry&&c.geometry.type==='CircleGeometry'&&c.material&&c.material.opacity<.4)||null; const s=u.sh50; if(!s) return; m.updateMatrixWorld(); m.getWorldPosition(V); const h=Math.max(0,V.y-(u.groundY||0)), g=a=>Math.max(.001,Math.abs(a)); V.y=.07; m.worldToLocal(V); s.position.copy(V); s.quaternion.copy(qi.copy(m.quaternion).invert()).multiply(FLAT); const k=Math.max(.45,1-h*.28)*(u.k50||(u.k50=(u.battleHeight||2.3)>3?m.scale.x*1.5:m.scale.x)); s.scale.set(k/g(m.scale.x),k/g(m.scale.x),1); s.material.opacity=.3*Math.max(.35,1-h*.35); }
  const err=e=>{ if(!err.d){ err.d=1; console.warn('[LM50 motion]',e); } };
  function one(m,id,dt,n){ const g=rigOf(m); if(!g) return; const s=st(g), a=CombatMotion23.get(m), H=id?HERO[id]||HERO.andy:FOE; let w=a&&s.want, r=s.rate;
    if(!w){ r=9; const al=id&&CB.allies.find(x=>x.id===id); w=tmpB; if(al&&!al.alive){ w.set(KO); const F0=g.userData.ffx; if(!s.ko){ s.ko=true; if(F0.mood) F0.mood('shut'); } }
      else { if(s.ko){ s.ko=false; const F0=g.userData.ffx; if(F0.mood) F0.mood('open'); } const won=CB.phase==='victory'||m.userData.won50!=null; let base=won&&H.win?H.win:ST[H.st];
        if(al&&!won){ if(al.shield>0) base=GUARD; else if((G.hp[id]||0)<(typeof maxHP==='function'?maxHP(id):100)*.28){ mix(base,TIRED,.75,tmpA); for(let k=16;k<23;k++) tmpA[k]=base[k]; base=tmpA; } }
        w.set(base); breathe(w,n,s.seed,won?1.6:1);
        if(!won&&al&&CB.activeAlly===id&&CB.phase==='choice'){ w[1]-=.03; w[1]+=Math.abs(sin(n*3.4+s.seed))*.03; w[6]+=.05; } // on their toes when it is their turn
        if(H.st==='box'&&!won&&!(al&&al.shield>0)){ const b=Math.abs(sin(n*3.1)); w[1]+=b*.035; w[F.fL+1]+=b*.02; w[F.fR+1]+=b*.02; }
        if(won){ if(id==='miko'){ const b=Math.abs(sin(n*5)); w[1]+=b*.1; w[F.fL+1]+=b*.12; w[F.fR+1]+=b*.12; } if(id==='yechiel') w[6]+=.3*(1+sin(n*1.6)); if(id==='eilam') w[F.aR]+=sin(n*4)*.12; if(id==='pablo') w[F.wR]+=sin(n*7)*.4; } if(id&&window.LM53T) LM53T.pose(id,m,w,n); } }
    if(m.userData.won50!=null&&!a) m.rotation.y=m.userData.won50;
    if(!s.cur) s.cur=Float32Array.from(w); else { const k=1-Math.exp(-r*dt); for(let i=0;i<N;i++) s.cur[i]+=(w[i]-s.cur[i])*k; }
    write(g,s.cur); if(a&&a.ribbon){ m.updateMatrixWorld(true); sample(g,H); } }

  /* ---------- what they carry ---------- */
  function arm(id,g){ const F0=g&&g.userData.ffx, K=window.LM40; if(!F0||!K||F0.armed) return; F0.armed=true; const {Kit,G,V,MAT_SHINY}=K; let w=null;
    if(id==='nora'){ w=new Kit().add(G.box,0x9aa4ae,V(0,.12,0),null,V(.05,.62,.035)).add(G.box,0xc0392b,V(0,-.14,0),null,V(.06,.26,.045)).add(G.cyl(.1,.1,.05,16),0xb6c0ca,V(0,.47,0),[PI/2,0,0]).add(G.box,0xb6c0ca,V(-.075,.56,0),[0,0,.25],V(.05,.16,.05)).add(G.box,0xb6c0ca,V(.075,.56,0),[0,0,-.25],V(.05,.16,.05)).mesh(MAT_SHINY); w.userData.tip=.62; }
    if(id==='miko'){ w=new Kit().add(G.cyl(.012,.014,.34),0xe8d8b0,V(0,.06,0)).add(G.sph,0xfff2b0,V(0,.27,0),null,V(.06,.06,.06)).mesh(new THREE.MeshStandardMaterial({vertexColors:true,emissive:0x6a5a20,roughness:.4})); }
    if(w){ w.rotation.x=PI/2.3; w.position.set(0,-.08,.04); w.traverse&&w.traverse(o=>o.castShadow=true); g.userData.parts.handR.add(w); F0.weapon=w; } }

  let floorT=null;
  function stage(){ // light pooling where the fight is, old paint on the ground, a few scattered sheets
    if(!floorT){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); let s=11; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
      let gr=g.createRadialGradient(256,256,10,256,256,250); gr.addColorStop(0,'rgba(255,222,170,.30)'); gr.addColorStop(.55,'rgba(255,205,150,.13)'); gr.addColorStop(1,'rgba(255,200,150,0)'); g.fillStyle=gr; g.fillRect(0,0,512,512);
      const cols=['255,79,163','69,200,232','255,209,102','155,225,93','178,141,255']; for(let i=0;i<17;i++){ const a=r()*6.28, d=60+r()*150, x=256+cos(a)*d, y=256+sin(a)*d*.9, q=5+r()*15, al=.14+r()*.2; g.fillStyle='rgba('+cols[i%5]+','+al+')'; g.beginPath(); for(let k=0;k<=14;k++){ const b=k/14*6.283, z=q*(.75+r()*.45); g[k?'lineTo':'moveTo'](x+cos(b)*z,y+sin(b)*z); } g.fill(); for(let k=0;k<6;k++){ const b=r()*6.28, z=q*(1.2+r()*1.4); g.beginPath(); g.arc(x+cos(b)*z,y+sin(b)*z,1+r()*2.6,0,7); g.fill(); } }
      g.strokeStyle='rgba(255,246,224,.16)'; g.lineWidth=3; g.setLineDash([18,9]); g.beginPath(); g.arc(256,256,176,0,7); g.stroke(); g.setLineDash([]); g.lineWidth=2; for(let i=0;i<9;i++){ const a=r()*6.28,d=80+r()*140; let x=256+cos(a)*d,y=256+sin(a)*d; g.strokeStyle='rgba(12,14,22,.30)'; g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ x+=(r()-.5)*36; y+=(r()-.5)*36; g.lineTo(x,y); } g.stroke(); }
      floorT=new THREE.CanvasTexture(c); floorT.encoding=THREE.sRGBEncoding; floorT.anisotropy=4; }
    const f=new THREE.Mesh(new THREE.PlaneGeometry(17,17),new THREE.MeshBasicMaterial({map:floorT,transparent:true,depthWrite:false})); f.rotation.x=-PI/2; f.position.y=.055; f.renderOrder=-1; f.name='LM50 stage'; W3.scene.add(f);
    const K=window.LM40, k=new K.Kit(); [[-4.6,2.7,.4],[4.9,3.0,1.1],[1.3,4.2,2.2],[-1.8,-3.6,.9],[5.2,-2.6,2.7],[-5.6,-1.4,1.7],[-3.1,4.6,.2]].forEach(([x,z,a],i)=>{ if(i%3===2) k.add(K.G.cyl(.09,.09,.26,10),[0xff4fa3,0x45c8e8,0xffd166][(i/3)|0],K.V(x,.14,z),[PI/2,0,a]).add(K.G.cyl(.05,.05,.06,8),0xe8e4da,K.V(x+sin(a)*.0,.14,z),[PI/2,0,a]); else k.add(K.G.box,0xe9e2d0,K.V(x,.062,z),[0,a,0],K.V(.34,.006,.46)).add(K.G.box,0x9a94a0,K.V(x,.066,z),[0,a,0],K.V(.22,.004,.03)); }); const d=k.mesh(); d.receiveShadow=true; W3.scene.add(d); }

  function install(){
    if(window.LM50M) return; if(!(window.__LM_FF7_32__&&window.LM50&&window.LM50B&&typeof CombatMotion23!=='undefined')){ setTimeout(install,60); return; }
    window.LM50M={pace,FID,CATFID,SIT,CATSTAND,STAND,stride,duty,pose,queue,write,run,breathe,mix,P,ST,HERO,rigOf,st,N,F,GUARD,HURT,KO,CASTUP,CASTIN};
    queueCombatMotion23=queue; updateCombatMotion23=step;
    const raw=window.enterCombat3D; window.enterCombat3D=function(){ const r=raw.apply(this,arguments); try{ Object.keys(CB3.allyMeshes).forEach(id=>{ const m=CB3.allyMeshes[id], g=rigOf(m); if(g){ arm(id,g); } }); if(combat()) stage(); }catch(e){ err(e); } return r; };
    const pr=window.LM50B.guardResult; window.LM50B.guardResult=function(f,targets){ const r=pr.apply(this,arguments); try{ const ms=targets.filter(t=>t&&t.alive).map(t=>CB3.allyMeshes[t.id]); if(r==='perfect'){ ms.forEach(m=>queue(m,'parry',f._mesh)); setTimeout(()=>{ if(f.alive&&f._mesh) queue(f._mesh,'hit',null,{force:true}); },60); } else if(r==='good') ms.forEach(m=>queue(m,'guard')); }catch(e){ err(e); } return r; };
  }
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
