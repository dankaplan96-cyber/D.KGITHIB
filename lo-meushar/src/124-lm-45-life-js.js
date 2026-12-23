
/* 0.45 — a fuller city, with things to do in every district.
   Look: street trees (each district its own kind: leafy, topiary, blossom, bare, glowing
   mushrooms, crystals), parked cars / market carts / mine carts, doors, balconies with flower
   pots, AC units and rooftop water tanks on every building, string lights and bunting across
   the avenues, chalk drawings, paint splats and puddles on the ground, a bus stop, and a
   district touch (clock faces that tell the real time, departure boards, smoking chimneys,
   butterflies, fireflies, dream bubbles).
   Life: people doing something (a painter at an easel, a kid with a ball, a newspaper reader,
   neighbours gossiping...), each with something to say.
   Things to do (all saved):
   - "Whitewashed walls": 3 per district; paint them back (18 for the city quest).
   - Golden spray cans: 3 hidden per district, rewards at 3/8/16/24.
   - A neighbour's request in each district: find what they lost and bring it back.
   - A street race in each district: four paint rings, one per avenue, against the clock.
   Cheap by design: instanced meshes and small canvas textures, no extra lights. */
(function(){
  'use strict';
  const AV=4.5;
  const $id=id=>document.getElementById(id);
  const reduced=()=>{ try{ return (typeof LivingFX!=='undefined'&&LivingFX.reduced())||!!(G&&G.settings&&G.settings.reduceMotion); }catch(e){ return false; } };
  let seed=1; const rand=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
  const pick=a=>a[Math.floor(rand()*a.length)];
  function seedFor(id,salt){ seed=7; for(const ch of id+'|'+salt) seed=(seed*31+ch.charCodeAt(0))>>>0; seed=(seed^0x9e3779b9)>>>0; rand(); }
  const PAL=['#ff4fa3','#ffb36b','#6ee7ff','#b18cff','#7ef0a6','#ffe066','#ff6b6b'];
  const has=f=>!!(typeof G!=='undefined'&&G&&G.flags&&G.flags[f]);
  const setf=(f,v)=>{ if(G&&G.flags) G.flags[f]=v===undefined?true:v; };
  const L45={scene:null,root:null,ready:false,t:0,sway:[],npcs:[],cans:[],walls:[],motes:null,clocks:[],smoke:null,balloons:[],req:null,race:null,lay:null,busy:false,frame:0};
  window.LM45=L45; L45.api={get person(){ return person; },get sit(){ return sit; },get point(){ return point; },get say(){ return say; }};

  /* ---------- districts ---------- */
  const TH={
    alley:{tree:'leafy',leaf:[0x5f9a4e,0x7bb85f,0x4e8a45],ground:'cars',bunting:true,vign:['painter','kid']},
    market:{tree:'leafy',leaf:[0x6f9e3f,0x94b84a,0x5d8c3a],ground:'carts',bunting:true,vign:['chat','kid']},
    clock:{tree:'round',leaf:[0x3f7f5f,0x5a9a72,0x467a5a],ground:'cars',extra:'clocks',vign:['reader','photo']},
    roof:{tree:'blossom',leaf:[0xf4a6c8,0xffc4dd,0xf7d6e8],ground:'beds',bunting:true,motes:'butterfly',vign:['meditate','painter']},
    factory:{tree:'bare',leaf:[0x6d6a55,0x7a7560],ground:'cars',extra:'chimneys',motes:'spark',vign:['worker','sweeper']},
    station:{tree:'leafy',leaf:[0x4f8a6b,0x6aa889,0x3f7a5a],ground:'cars',extra:'boards',vign:['traveler','reader']},
    under:{tree:'mushroom',leaf:[0x2fb39a,0x8a5ad8,0x2a8fc8],ground:'mine',motes:'firefly',vign:['miner','kid']},
    reservoir:{tree:'crystal',leaf:[0x9fd8ff,0xd6b8ff,0xffc4ec],ground:null,motes:'bubble',vign:['dreamer','meditate']},
  };
  const BOUNDS=id=>id==='alley'?{x:44,z:42}:{x:50,z:50};
  const dname=id=>(typeof DISTRICTS!=='undefined'&&DISTRICTS[id]&&DISTRICTS[id].name)||'';

  /* ---------- people: what they say ---------- */
  const SPK={
    lm45_painter:{name:'הצייר מהפינה',face:'🖼️',color:'#ffb36b'}, lm45_kid:{name:'ילד עם כדור',face:'⚽',color:'#7ef0a6'},
    lm45_reader:{name:'קורא עיתון',face:'📰',color:'#cfd8e3'}, lm45_chatA:{name:'שכנה',face:'💬',color:'#ff8fc7'}, lm45_chatB:{name:'שכן',face:'💬',color:'#8fd3ff'},
    lm45_sweeper:{name:'המטאטא',face:'🧹',color:'#d9c38a'}, lm45_photo:{name:'צלמת רחוב',face:'📷',color:'#b18cff'},
    lm45_meditate:{name:'מתרגלת נשימות',face:'🧘',color:'#9be15d'}, lm45_worker:{name:'עובד משמרת',face:'⚙️',color:'#c99a4b'},
    lm45_traveler:{name:'נוסע מתמיד',face:'🧳',color:'#ffd166'}, lm45_miner:{name:'כורה גבישים',face:'⛏️',color:'#6ee7ff'},
    lm45_dreamer:{name:'שומרת הבועות',face:'🫧',color:'#d6b8ff'}, lm45_racer:{name:'נועם השליח',face:'🏁',color:'#ff6b6b'},
    lm45_bus:{name:'',face:'🚏',color:'#c9bda2'},
  };
  const LINES={
    painter:[['אני מצייר את הרחוב כמו שהוא יהיה אחרי שתסיים איתו.'],['כל פעם שאני מסיים ציור, מישהו מהעירייה בא להסתכל. הוא לא מוחק. רק מסתכל. זה יותר גרוע.'],['צבע אמיתי עושה רעש. שמעת פעם קיר אפור? שקט מוחלט.']],
    kid:[['אמא אמרה לא לשחק ברחוב. אז אני משחק על המדרכה. טכנית.'],['ראית את הקיר הוורוד? אני חושב שהוא חייך אליי.'],['כשאני אהיה גדול אני אהיה פקח. סתם! אני אהיה צבע.']],
    reader:[['כתוב פה שהעירייה החליטה שאסור לצבוע עננים. אני לא יודע איך הם יאכפו את זה.'],['אני קורא את אותו עיתון כבר שבוע. כל יום הוא מבטיח שמחר יהיה טוב יותר.'],['הכותרת: "צבע חזר לרחובות". ומתחת: "העירייה: זה לא קרה".']],
    chat:[[['lm45_chatA','שמעת? אומרים שמישהו צובע את העיר בחזרה.'],['lm45_chatB','שמעתי. שמעתי גם שזה לא חוקי.'],['lm45_chatA','אז למה אתה מחייך?']],
          [['lm45_chatB','הפח שלי מסתכל עליי. מישהו הדביק לו עין.'],['lm45_chatA','ואיך זה מרגיש?'],['lm45_chatB','...קצת פחות לבד, האמת.']]],
    sweeper:[['אני מטאטא עלים. העירייה רצתה שאטאטא גם צבע. אמרתי שהמטאטא שלי לא עושה את זה.'],['פעם הרחוב הזה היה כל כך צבעוני שהיונים היו מתבלבלות.']],
    photo:[['אני מצלמת קירות לפני שמוחקים אותם. יש לי כבר אלבום שלם של "לפני".'],['חייך! לא, לא אתה. הקיר.']],
    meditate:[['נושמת פנימה... צבע. נושמת החוצה... אפור. ככה עושים את זה, נכון?'],['המטפלת שלי אומרת שמותר להרגיש. העירייה אומרת שרק בין תשע לאחת־עשרה.']],
    worker:[['במפעל אומרים שרגשות מאטים את הקו. אני חושב שהם פשוט מפחדים מהשיר שלי.'],['המשמרת שלי נגמרת בעוד שלוש שעות. או שלושה חיים. קשה לדעת פה.']],
    traveler:[['הרכבת שלי מאחרת בשלוש שנים. אבל היא תגיע. יש לי תחושה.'],['אני לא בטוח לאן אני נוסע. אבל יש לי מזוודה, אז זה מרגיש רשמי.']],
    miner:[['פה למטה האור יקר. אז מדברים בשקט, כדי לא לבזבז אותו.'],['מצאתי פעם גביש שזכר שיר ערש. החזרתי אותו. הוא היה של מישהו.']],
    dreamer:[['כל הבועות פה הן חלומות שמישהו ויתר עליהם. אני שומרת עליהן עד שיחזרו.'],['אל תיגע בבועה הסגולה. היא חולמת שהיא ורודה, וזה עדין.']],
  };
  const BUS_LINES=['לוח הזמנים: "האוטובוס יגיע כשתפסיקו לחכות לו."','מודעה בתחנה: "אסור לחלום בתחנה. החלומות נאספים בימי שלישי."','מישהו חרט על הספסל: "הייתי פה. חיכיתי. היה שווה."'];

  /* ---------- a neighbour's request in every district ---------- */
  const REQ={
    alley:{who:'זיוה מבית הקפה',face:'☕',item:'ספל המזל',icon:'🍵',model:'mug',spec:'shosh',look:{hair:'bun',top:'apron',feet:'shoe',lash:true},gift:'paint',
      ask:['מישהו מהעירייה "פינה" את ספל המזל שלי מהחלון. אמר שהוא "לא תואם לחזית".','ראיתי אותו זורק אותו לכיוון הרחובות האחוריים. תוכל להביא אותו?'],
      wait:'הספל עם הסדק. הוא אמור להיות איפשהו ברחובות הצדדיים.', back:['הספל! עם הסדק והכול. בדיוק כמו שצריך.','סדק זה לא פגם. זה המקום שבו הספל זוכר מה עבר עליו.']},
    market:{who:'בוקי הלהטוטן',face:'🤹',item:'כדור הלהטוטים האדום',icon:'🔴',model:'ball',spec:'rafi',look:{hair:'messy',top:'vest',feet:'sneaker'},gift:'cake',
      ask:['יש לי שני כדורים. להטוט עם שני כדורים זה סתם לזרוק דברים באוויר.','השלישי התגלגל לאחד הרחובות. בלעדיו אני רק בן אדם עם ידיים עסוקות.'],
      wait:'אדום, עגול, קצת מבויש. הוא תמיד מתגלגל לפינות.', back:['שלושה! עכשיו זה מופע.','תודה. אתה יודע מה הסוד? לא להסתכל על הידיים. להסתכל על מה שבאוויר.']},
    clock:{who:'השען אליהו',face:'🕰️',item:'קפיץ הזהב',icon:'🌀',model:'spring',spec:'hanan',look:{hair:'bald',top:'cardigan',feet:'shoe'},gift:'spring',
      ask:['השעון שלי מאחר בשבע דקות. כל החיים. ככה אני אוהב אותו.','אתמול הוא פתאום דייק, כי הקפיץ נפל ממנו והתגלגל לרחוב. אני רוצה את האיחור שלי בחזרה.'],
      wait:'קפיץ זהב קטן. הוא מזמזם כשמתקרבים אליו.', back:['הנה הוא. שבע דקות של איחור, בחזרה במקום.','אנשים חושבים שזמן צריך להיות מדויק. אני חושב שהוא צריך להיות שלך.']},
    roof:{who:'נוגה הגננת',face:'🌱',item:'השתיל העקשן',icon:'🌱',model:'sprout',spec:'shirley',look:{hair:'pony',top:'apron',feet:'boot',lash:true},gift:'pigment',
      ask:['גדל אצלי צמח בסדק של הגג. העירייה עקרה אותו וזרקה, כי "צמחייה לא מאושרת".','הוא עקשן. בטוח שהוא עדיין חי איפשהו פה.'],
      wait:'שתיל קטן בעציץ שבור. אם הוא שרד את העירייה, הוא ישרוד גם את הדרך.', back:['תראה אותו. עוד ירוק. עוד מתעקש.','יש דברים שגדלים דווקא בסדקים. גם אצל אנשים.']},
    factory:{who:'עוזי ממשמרת הלילה',face:'🎶',item:'קופסת הנגינה',f:true,icon:'🎶',model:'musicbox',spec:'hanan',look:{hair:'short',top:'uniform',feet:'boot'},gift:'quiet',
      ask:['הייתה לי קופסת נגינה בתא. פה אסור מוזיקה בזמן העבודה. גם בהפסקה. גם בחלומות.','החרימו אותה וזרקו אותה לאחת הסמטאות. זה השיר של אמא שלי.'],
      wait:'קופסה קטנה עם ידית זהב. אם תסובב אותה, תשמע.', back:['...זה הוא. זה בדיוק השיר.','תודה. אני אנגן אותה בשקט. אבל אני אנגן אותה.']},
    station:{who:'הנוסעת המבולבלת',face:'🎫',item:'הכרטיס לרכבת',icon:'🎫',model:'ticket',spec:'ariela',look:{hair:'bob',top:'jacket',feet:'shoe',lash:true},gift:'spring',
      ask:['יש לי כרטיס לרכבת של 17:40. הבעיה היא שאין רכבת של 17:40.','והבעיה השנייה היא שאיבדתי את הכרטיס. הרוח לקחה אותו לאחד הרחובות.'],
      wait:'כרטיס צהוב עם חור אחד. הוא נוטה לעוף.', back:['הכרטיס שלי! עכשיו רק צריך שהרכבת תתחיל להתקיים.','אולי זה לא משנה לאן היא נוסעת. העיקר שיש לי כרטיס.']},
    under:{who:'הילד עם הקסדה',face:'⛑️',item:'הפנס הקטן',icon:'🔦',model:'torch',spec:'chen',look:{hair:'messy',top:'tee',feet:'sneaker'},small:true,gift:'paint',
      ask:['הפנס שלי נפל לי כשברחתי מהצללים.','בלי הפנס אני לא רואה אותם. ובלי לראות אותם, הם נראים יותר גדולים.'],
      wait:'פנס קטן, עדיין דולק. תחפש את האור.', back:['הפנס! והצללים... הם בעצם די קטנים, נכון?','אני אשאיר אותו דולק. לא כי אני מפחד. כי ככה נעים.']},
    reservoir:{who:'החולמת',face:'💭',item:'בועת החלום הוורודה',f:true,icon:'🫧',model:'bubble',spec:'piris',look:{hair:'long',top:'cardigan',feet:'shoe',lash:true},gift:'pigment',
      ask:['חלמתי חלום שהיה בו צבע. הוא ברח ממני כשהתעוררתי.','הוא צף פה איפשהו. ורוד, קצת מבויש. כמו חלומות.'],
      wait:'בועה ורודה שצפה נמוך. חלומות לא אוהבים לעוף גבוה.', back:['הנה הוא. אני זוכרת עכשיו: זה היה חלום על בית.','תודה ששמרת עליו בדרך. חלומות נשברים בקלות.']},
  };

  /* ---------- canvas textures (cached) ---------- */
  const TEX={};
  function tex(key,w,h,draw){ if(TEX[key]) return TEX[key]; const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); draw(g,w,h);
    const t=new THREE.CanvasTexture(c); t.anisotropy=2; if(THREE.sRGBEncoding&&'encoding' in t) t.encoding=THREE.sRGBEncoding; TEX[key]=t; return t; }
  function blob(g,x,y,r,col,k){ g.fillStyle=col; g.beginPath(); for(let a=0;a<=Math.PI*2+.01;a+=.4){ const rr=r*(.72+((Math.sin(a*3+k)+1)*.5)*.45); g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } g.closePath(); g.fill(); }
  const grayTex=()=>tex('gray',512,256,(g,w,h)=>{
    // the ghost of a mural under a coat of whitewash
    for(let i=0;i<9;i++) blob(g,40+i*55,60+(i%3)*60,46,PAL[i%PAL.length],i);
    g.fillStyle='rgba(196,193,186,.9)'; g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=22){ g.fillStyle=`rgba(${x%44?225:170},${x%44?222:168},${x%44?216:162},.35)`; g.fillRect(x+Math.sin(x)*3,0,18,h); }
    g.strokeStyle='rgba(120,118,112,.35)'; g.lineWidth=2; for(let i=0;i<14;i++){ g.beginPath(); const y=Math.random()*h; g.moveTo(0,y); g.lineTo(w,y+Math.random()*10-5); g.stroke(); }
    g.font='700 22px system-ui,sans-serif'; g.direction='rtl'; g.textAlign='right'; g.fillStyle='rgba(70,70,70,.55)'; g.fillText('נוקה ע״י העירייה',w-16,h-16);
    g.fillStyle='rgba(255,255,255,.14)'; g.fillRect(0,0,w,10); g.fillRect(0,h-6,w,6);
  });
  const MURAL=[
    (g,w,h,name)=>{ const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#ff4fa3'); gr.addColorStop(.5,'#ffb36b'); gr.addColorStop(1,'#6ee7ff'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.strokeStyle='#fff'; g.lineWidth=12; g.beginPath(); g.ellipse(w/2,h/2,120,62,0,0,Math.PI*2); g.stroke();
      for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; g.beginPath(); g.moveTo(w/2+Math.cos(a)*140,h/2+Math.sin(a)*78); g.lineTo(w/2+Math.cos(a)*175,h/2+Math.sin(a)*100); g.stroke(); }
      g.fillStyle='#1a1022'; g.beginPath(); g.arc(w/2,h/2,40,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(w/2+14,h/2-14,12,0,Math.PI*2); g.fill(); },
    (g,w,h,name)=>{ g.fillStyle='#24163a'; g.fillRect(0,0,w,h); for(let i=0;i<22;i++) blob(g,Math.random()*w,Math.random()*h,14+Math.random()*26,PAL[i%PAL.length],i);
      g.font='900 84px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl'; g.lineWidth=14; g.strokeStyle='#1a1022'; g.strokeText('הצבע חוזר',w/2,h/2); g.fillStyle='#fff'; g.fillText('הצבע חוזר',w/2,h/2);
      g.fillStyle='#ff4fa3'; for(let i=0;i<8;i++){ g.fillRect(90+i*44,h/2+40,6,20+Math.random()*40); } },
    (g,w,h,name)=>{ g.fillStyle='#173a3a'; g.fillRect(0,0,w,h); g.fillStyle='#ff6b6b'; g.beginPath(); const cx=w/2,cy=h/2+10; g.moveTo(cx,cy+70); g.bezierCurveTo(cx-120,cy-20,cx-60,cy-110,cx,cy-40); g.bezierCurveTo(cx+60,cy-110,cx+120,cy-20,cx,cy+70); g.fill();
      [-1,1].forEach(s=>{ g.fillStyle='#ffe066'; for(let k=0;k<5;k++){ g.beginPath(); g.ellipse(cx+s*(110+k*26),cy-30-k*10,34,12,s*(.5+k*.12),0,Math.PI*2); g.fill(); } }); },
    (g,w,h,name)=>{ g.fillStyle='#ffe9a8'; g.fillRect(0,0,w,h); g.fillStyle='#ff9f43'; g.beginPath(); g.arc(w/2,h*.62,70,Math.PI,0); g.fill();
      for(let i=0;i<12;i++){ const a=Math.PI+i/11*Math.PI; g.strokeStyle='#ff9f43'; g.lineWidth=8; g.beginPath(); g.moveTo(w/2+Math.cos(a)*85,h*.62+Math.sin(a)*85); g.lineTo(w/2+Math.cos(a)*120,h*.62+Math.sin(a)*120); g.stroke(); }
      for(let r=0;r<4;r++){ g.strokeStyle=['#3fb6a8','#6ee7ff','#2d7ab8','#b18cff'][r]; g.lineWidth=14; g.beginPath(); for(let x=0;x<=w;x+=8) g.lineTo(x,h*.68+r*20+Math.sin(x/30+r)*8); g.stroke(); } },
    (g,w,h,name)=>{ g.fillStyle='#2b2b3a'; g.fillRect(0,0,w,h); const cx=w/2, cy=h/2+12; g.fillStyle='#8a8a92';
      g.beginPath(); g.moveTo(cx-90,cy-40); g.lineTo(cx-70,cy-110); g.lineTo(cx-30,cy-60); g.lineTo(cx+30,cy-60); g.lineTo(cx+70,cy-110); g.lineTo(cx+90,cy-40); g.quadraticCurveTo(cx+100,cy+70,cx,cy+80); g.quadraticCurveTo(cx-100,cy+70,cx-90,cy-40); g.fill();
      g.fillStyle='#7ef0a6'; [-1,1].forEach(s=>{ g.beginPath(); g.ellipse(cx+s*36,cy,18,22,0,0,Math.PI*2); g.fill(); g.fillStyle='#111'; g.beginPath(); g.ellipse(cx+s*36,cy,5,18,0,0,Math.PI*2); g.fill(); g.fillStyle='#7ef0a6'; });
      g.fillStyle='#ff8fb1'; g.beginPath(); g.moveTo(cx-8,cy+28); g.lineTo(cx+8,cy+28); g.lineTo(cx,cy+38); g.fill();
      g.strokeStyle='#ffe066'; g.lineWidth=5; for(let i=0;i<10;i++){ g.beginPath(); g.arc(40+Math.random()*(w-80),30+Math.random()*(h-60),6,0,Math.PI*2); g.stroke(); } },
    (g,w,h,name)=>{ g.fillStyle='#1d2742'; g.fillRect(0,0,w,h); for(let i=0;i<30;i++){ g.fillStyle=PAL[i%PAL.length]; g.globalAlpha=.5; g.fillRect(Math.random()*w,Math.random()*h,4,4); } g.globalAlpha=1;
      g.font='900 64px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl'; const t=name||'העיר שלנו';
      for(let k=6;k>0;k--){ g.fillStyle=PAL[k%PAL.length]; g.fillText(t,w/2+k*2,h/2+k*2); } g.fillStyle='#fff'; g.fillText(t,w/2,h/2);
      g.fillStyle='#ff4fa3'; for(let i=0;i<10;i++){ g.fillRect(70+i*38,h/2+30,5,12+Math.random()*30); } },
  ];
  const muralTex=(i,name)=>tex('m45mural'+i+'|'+name,512,256,(g,w,h)=>MURAL[i%MURAL.length](g,w,h,name));
  const glowTex=()=>tex('glow',64,64,(g,w,h)=>{ const gr=g.createRadialGradient(32,32,1,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.3,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  const smokeTex=()=>tex('smoke45',64,64,(g,w,h)=>{ const gr=g.createRadialGradient(32,32,2,32,32,30); gr.addColorStop(0,'rgba(200,200,205,.6)'); gr.addColorStop(1,'rgba(200,200,205,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  const bubbleTex=(kind)=>tex('bub'+kind,128,96,(g,w,h)=>{ g.fillStyle='rgba(255,255,255,.95)'; g.strokeStyle='rgba(30,20,40,.55)'; g.lineWidth=4;
    g.beginPath(); g.moveTo(24,8); g.lineTo(104,8); g.quadraticCurveTo(120,8,120,24); g.lineTo(120,56); g.quadraticCurveTo(120,72,104,72); g.lineTo(70,72); g.lineTo(56,90); g.lineTo(54,72); g.lineTo(24,72); g.quadraticCurveTo(8,72,8,56); g.lineTo(8,24); g.quadraticCurveTo(8,8,24,8); g.closePath(); g.fill(); g.stroke();
    if(kind==='!'||kind==='?'){ g.fillStyle=kind==='!'?'#e0a000':'#2a9d8f'; g.font='900 54px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(kind,64,42); }
    else { g.fillStyle='#3a2a4a'; [44,64,84].forEach(x=>{ g.beginPath(); g.arc(x,40,7,0,Math.PI*2); g.fill(); }); } });
  const DECALS={
    splat:(g,w,h)=>{ blob(g,w/2,h/2,w*.32,'#fff',1); for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; g.beginPath(); g.arc(w/2+Math.cos(a)*w*.42,h/2+Math.sin(a)*h*.42,4+i%3*3,0,Math.PI*2); g.fill(); } },
    hop:(g,w,h)=>{ g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=5; g.fillStyle='rgba(255,255,255,.85)'; g.font='700 30px system-ui'; g.textAlign='center'; g.textBaseline='middle';
      const cells=[[1,0],[2,1],[3,1],[4,2],[5,3],[6,3],[7,4],[8,5]]; const rows=[[0],[1,1],[2],[3,3],[4],[5]];
      let n=1; [[w/2-40,h-60,80],[w/2-80,h-140,80],[w/2,h-140,80],[w/2-40,h-220,80],[w/2-80,h-300,80],[w/2,h-300,80],[w/2-40,h-380,80]].forEach(([x,y,s])=>{ g.strokeRect(x,y,s,s); g.fillText(String(n++),x+s/2,y+s/2); });
      g.beginPath(); g.arc(w/2,h-430,40,Math.PI,0); g.stroke(); },
    sun:(g,w,h)=>{ g.strokeStyle='rgba(255,230,120,.9)'; g.lineWidth=7; g.beginPath(); g.arc(w/2,h/2,52,0,Math.PI*2); g.stroke(); for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; g.beginPath(); g.moveTo(w/2+Math.cos(a)*68,h/2+Math.sin(a)*68); g.lineTo(w/2+Math.cos(a)*100,h/2+Math.sin(a)*100); g.stroke(); }
      g.fillStyle='rgba(255,230,120,.9)'; [-1,1].forEach(s=>{ g.beginPath(); g.arc(w/2+s*18,h/2-10,6,0,Math.PI*2); g.fill(); }); g.beginPath(); g.arc(w/2,h/2+8,24,.2,Math.PI-.2); g.stroke(); },
    heart:(g,w,h)=>{ g.strokeStyle='rgba(255,140,190,.9)'; g.lineWidth=8; const cx=w/2,cy=h/2; g.beginPath(); g.moveTo(cx,cy+70); g.bezierCurveTo(cx-110,cy-10,cx-50,cy-100,cx,cy-35); g.bezierCurveTo(cx+50,cy-100,cx+110,cy-10,cx,cy+70); g.stroke(); },
    words:(g,w,h)=>{ g.fillStyle='rgba(255,255,255,.85)'; g.font='800 46px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.direction='rtl'; g.fillText(pick(['אורי היה כאן','תצבעו!','מותר להרגיש','עוד לא סיימנו']),w/2,h/2); },
    puddle:(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.75,'rgba(255,255,255,.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.beginPath(); g.ellipse(w/2,h/2,w/2,h*.36,0,0,Math.PI*2); g.fill(); },
  };
  const decalTex=(k,v)=>tex('dec'+k+(v||''),k==='hop'?256:256,k==='hop'?512:256,DECALS[k]);
  const clockTex=()=>tex('clockface',256,256,(g,w,h)=>{ g.fillStyle='#f4ead2'; g.beginPath(); g.arc(128,128,118,0,Math.PI*2); g.fill(); g.lineWidth=12; g.strokeStyle='#6b4a22'; g.stroke();
    g.fillStyle='#3a2a1a'; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; g.save(); g.translate(128+Math.sin(a)*96,128-Math.cos(a)*96); g.rotate(a); g.fillRect(-3,-12,6,i%3?14:24); g.restore(); } });
  const boardTex=()=>tex('board',512,256,(g,w,h)=>{ g.fillStyle='#10141c'; g.fillRect(0,0,w,h); g.fillStyle='#ffb000'; g.font='700 30px monospace'; g.direction='rtl'; g.textAlign='right';
    g.fillText('יציאות',w-20,40); g.fillStyle='#ffd25a'; g.font='600 23px system-ui,sans-serif';
    [['17:40','הרכבת שלא קיימת','בוטלה'],['--:--','הלוך-חזור לאתמול','בזמן'],['07:07','תחנה הבאה: אולי','מתעכבת'],['00:00','מאגר החלומות','בקרוב']].forEach(([t,d,s],i)=>{ const y=84+i*42; g.textAlign='right'; g.fillText(t+'   '+d,w-20,y); g.textAlign='left'; g.fillStyle=s==='בוטלה'?'#ff6b6b':'#7ef0a6'; g.fillText(s,20,y); g.fillStyle='#ffd25a'; }); });
  const busSignTex=()=>tex('bussign',128,128,(g,w,h)=>{ g.fillStyle='#2e86de'; g.beginPath(); g.arc(64,64,60,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; g.fillRect(30,38,68,40); g.fillStyle='#2e86de'; g.fillRect(36,44,26,14); g.fillRect(66,44,26,14);
    g.fillStyle='#fff'; g.beginPath(); g.arc(42,84,7,0,Math.PI*2); g.arc(86,84,7,0,Math.PI*2); g.fill(); g.font='800 18px system-ui'; g.textAlign='center'; g.fillText('קו 7',64,112); });
  const adTex=()=>tex('busad',128,256,(g,w,h)=>{ g.fillStyle='#e9e2d0'; g.fillRect(0,0,w,h); g.fillStyle='#8a8a92'; g.fillRect(10,10,w-20,120); g.fillStyle='#222'; g.font='800 17px system-ui,sans-serif'; g.textAlign='center'; g.direction='rtl';
    ['העירייה','מזכירה:','אפור זה','צבע','אחראי'].forEach((t,i)=>g.fillText(t,w/2,154+i*20)); g.strokeStyle='#ff4fa3'; g.lineWidth=6; g.beginPath(); g.moveTo(14,140); g.lineTo(w-14,h-14); g.stroke(); });
  const ticketTex=()=>tex('ticket',128,64,(g,w,h)=>{ g.fillStyle='#ffd23f'; g.fillRect(0,0,w,h); g.fillStyle='#3a2a1a'; g.font='800 18px system-ui'; g.textAlign='center'; g.fillText('17:40',w/2,28); g.font='600 13px system-ui'; g.fillText('כרטיס · הלוך',w/2,50); g.fillStyle='#fff'; g.beginPath(); g.arc(14,32,6,0,Math.PI*2); g.fill(); });

  /* ---------- helpers ---------- */
  const box=new THREE.BoxGeometry(1,1,1), plane=new THREE.PlaneGeometry(1,1);
  const O=new THREE.Object3D();
  function M(x,y,z,sx,sy,sz,ry,rx,rz){ O.position.set(x,y,z); O.rotation.set(rx||0,ry||0,rz||0,'YXZ'); O.scale.set(sx,sy,sz); O.updateMatrix(); return O.matrix.clone(); }
  const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
  function inst(geo,mat,list,root,colors,shadow){ if(!list.length) return null; const m=new THREE.InstancedMesh(geo,mat,list.length); list.forEach((mx,i)=>m.setMatrixAt(i,mx)); m.instanceMatrix.needsUpdate=true; m.receiveShadow=true; m.castShadow=!!shadow;
    if(colors&&m.setColorAt){ colors.forEach((c,i)=>m.setColorAt(i,c instanceof THREE.Color?c:new THREE.Color(c))); if(m.instanceColor) m.instanceColor.needsUpdate=true; } root.add(m); return m; }
  function sfxNoise(dur,f,vol){ try{ const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c||c.state!=='running'||(G&&G.settings&&G.settings.sfx===false)) return; const t=c.currentTime, len=Math.floor(c.sampleRate*dur), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.min(1,i/(len*.08))*(1-i/len*.6); const s=c.createBufferSource(); s.buffer=b; const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=f||3200; bp.Q.value=.8; const g=c.createGain(); g.gain.value=(vol||.1)*(((G.settings&&G.settings.sfxVolume)||70)/100);
    s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(t); }catch(e){} }
  function blip(n){ try{ const c=window.LMAUDIO&&LMAUDIO.ctx(); if(!c||c.state!=='running'||(G&&G.settings&&G.settings.sfx===false)) return; const t=c.currentTime; (n||[880,1320]).forEach((f,i)=>{ const o=c.createOscillator(), g=c.createGain(); o.type='triangle'; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t+i*.07); g.gain.linearRampToValueAtTime(.09*(((G.settings&&G.settings.sfxVolume)||70)/100),t+i*.07+.015); g.gain.exponentialRampToValueAtTime(.0001,t+i*.07+.25); o.connect(g); g.connect(c.destination); o.start(t+i*.07); o.stop(t+i*.07+.3); }); }catch(e){} }
  const save=()=>{ try{ refreshHUD(); }catch(e){} try{ autosave(); }catch(e){} };
  const tst=(i,t,c)=>{ try{ toast(i,t,c); }catch(e){} };

  /* ---------- reading the 0.34 outer city ---------- */
  function cityInfo(id){
    const B=BOUNDS(id), out=[], lamps=[]; const v=new THREE.Vector3(), q=new THREE.Quaternion(), s=new THREE.Vector3(), m=new THREE.Matrix4();
    W3.scene.traverse(o=>{ if(o.userData.lampAt) lamps.push(...o.userData.lampAt); if(!o.isInstancedMesh||!o.parent||!/0\.34/.test(o.parent.name||'')) return;
      if(o.geometry.type==='BoxGeometry'&&o.count){ o.getMatrixAt(0,m); m.decompose(v,q,s); if(Math.abs(s.y-.4)<.01&&s.x>3){ for(let i=0;i<o.count;i++){ o.getMatrixAt(i,m); m.decompose(v,q,s); out.push({x:v.x,z:v.z,w:s.x-.4,d:s.z-.4,h:v.y-.2,ring:Math.abs(v.x)>B.x+1||Math.abs(v.z)>B.z+1}); } } }
      if(o.geometry.type==='CylinderGeometry'&&o.geometry.parameters&&o.geometry.parameters.height===4.2){ for(let i=0;i<o.count;i++){ o.getMatrixAt(i,m); m.decompose(v,q,s); lamps.push([v.x,v.z]); } } });
    let r=16; (W3.colliders||[]).forEach(c=>{ if(c.outer34||c.w36||c.l45||c.foe37||c.hw>14||c.hd>14) return; if(Math.abs(c.x)>B.x-6||Math.abs(c.z)>B.z-6) return; r=Math.max(r,Math.abs(c.x)+c.hw,Math.abs(c.z)+c.hd); });
    const spots=typeof HOT3D!=='undefined'?Object.values(HOT3D[id]||{}):[]; spots.forEach(p=>{ if(Array.isArray(p)) r=Math.max(r,Math.abs(p[0])+2,Math.abs(p[1])+2); });
    const inner=Math.min(Math.max(r+3,18),Math.min(B.x,B.z)-12);
    // empty cells of the 10-unit block grid are little squares
    const plazas=[]; for(let gx=-B.x+5;gx<=B.x-5;gx+=10) for(let gz=-B.z+5;gz<=B.z-5;gz+=10){ if(Math.max(Math.abs(gx),Math.abs(gz))<inner+4) continue; if(Math.abs(gx)<AV+4||Math.abs(gz)<AV+4) continue; if(!out.some(b=>Math.abs(b.x-gx)<1&&Math.abs(b.z-gz)<1)) plazas.push([gx,gz]); }
    return {B,blds:out,lamps,inner,plazas};
  }
  function faceToAvenue(b){ // the side of a building that looks at the nearest avenue
    if(Math.abs(b.x)<Math.abs(b.z)){ const s=-Math.sign(b.x)||1; return {x:b.x+s*b.w/2,z:b.z,nx:s,nz:0,span:b.d}; }
    const s=-Math.sign(b.z)||1; return {x:b.x,z:b.z+s*b.d/2,nx:0,nz:s,span:b.w};
  }
  const ryOf=(nx,nz)=>Math.atan2(nx,nz);

  /* ---------- layout: everything that has a place (stable per district) ---------- */
  function layout(id,info){
    const {B,blds,inner,plazas}=info, taken=[];
    const solid=(x,z,r)=>(W3.colliders||[]).some(c=>c.outer34&&Math.abs(c.x-x)<c.hw+r&&Math.abs(c.z-z)<c.hd+r);
    const ok=(x,z,r)=>Math.abs(x)<B.x-2&&Math.abs(z)<B.z-2&&!solid(x,z,r)&&!taken.some(([a,b,rr])=>Math.hypot(a-x,b-z)<r+rr);
    // whitewashed walls: the avenue face of three blocks
    seedFor(id,'walls');
    const cand=blds.filter(b=>!b.ring&&Math.max(Math.abs(b.x),Math.abs(b.z))>inner+2&&Math.abs(b.x)<B.x-3&&Math.abs(b.z)<B.z-3).map(b=>({b,f:faceToAvenue(b),k:rand()})).filter(c=>c.f.span>=5).sort((a,b)=>a.k-b.k);
    const walls=[]; for(const c of cand){ if(walls.length>=3) break; if(walls.some(w=>Math.hypot(w.f.x-c.f.x,w.f.z-c.f.z)<14)) continue; walls.push(c); }
    walls.forEach((w,i)=>{ w.i=i; w.ix=w.f.x+w.f.nx*1.7; w.iz=w.f.z+w.f.nz*1.7; w.design=(id.length+i*2)%MURAL.length; taken.push([w.ix,w.iz,1.2]); });
    // golden cans: squares first, then the side streets between blocks
    seedFor(id,'cans');
    const spots=[]; plazas.forEach(([x,z])=>spots.push([x+2.2,z+2.2],[x-2.4,z-1.8]));
    for(let a=-B.x+10;a<=B.x-10;a+=10) for(let b=-B.z+5;b<=B.z-5;b+=10){ if(Math.abs(a)<AV+3) continue; spots.push([a,b]); spots.push([b,a]); }
    const good=spots.filter(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>inner+4&&Math.abs(x)>AV+2.5&&Math.abs(z)>AV+2.5&&ok(x,z,.7)).map(p=>({p,k:rand()})).sort((a,b)=>a.k-b.k).map(o=>o.p);
    const cans=[]; for(const p of good){ if(cans.length>=3) break; if(cans.some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])<16)) continue; cans.push(p); taken.push([p[0],p[1],1]); }
    // the lost item of the district's request: far from the start, in a quiet street
    const rest=good.filter(p=>!cans.includes(p));
    // people: on the sidewalks around the plaza and in squares
    seedFor(id,'people');
    const side=[]; for(let k=inner+4;k<Math.max(B.x,B.z)-8;k+=3.5) for(const s of [-1,1]) for(const sd of [-1,1]){ side.push([sd*(AV+3.1),s*k]); side.push([s*k,sd*(AV+3.1)]); }
    const sideOk=side.filter(([x,z])=>ok(x,z,1.4)).map(p=>({p,k:rand()})).sort((a,b)=>a.k-b.k).map(o=>o.p);
    const takeSpot=(pool,minD)=>{ for(const p of pool){ if(taken.some(([a,b,r])=>Math.hypot(a-p[0],b-p[1])<(minD||6))) continue; taken.push([p[0],p[1],2]); return p; } return null; };
    const giver=takeSpot(sideOk.slice().sort((a,b)=>Math.max(Math.abs(a[0]),Math.abs(a[1]))-Math.max(Math.abs(b[0]),Math.abs(b[1]))),5);
    const item=giver?rest.slice().sort((a,b)=>Math.hypot(b[0]-giver[0],b[1]-giver[1])-Math.hypot(a[0]-giver[0],a[1]-giver[1]))[0]:null; if(item) taken.push([item[0],item[1],1]);
    const vign=TH[id].vign.map(()=>takeSpot(plazas.map(([x,z])=>[x,z+2.6]).filter(([x,z])=>ok(x,z,1)).concat(sideOk),8));
    // race: start at the plaza mouth of the longest avenue, a ring down each avenue
    const arms=[[0,1],[1,0],[0,-1],[-1,0]];
    const ringAt=Math.max(inner+8,Math.min(B.x,B.z)-12);
    const start=[0,inner+3]; const racer=[AV-1.2,inner+3.2];
    const rings=arms.map(([ax,az])=>[ax*ringAt,az*ringAt]);
    const bus=takeSpot(sideOk.filter(([x,z])=>Math.abs(Math.abs(x)-(AV+3.1))<.1||Math.abs(Math.abs(z)-(AV+3.1))<.1),6);
    return {walls,cans,giver,item,vign,race:{start,racer,rings},bus,taken};
  }

  /* ---------- build the look ---------- */
  function build(id){
    clear();
    if(typeof W3==='undefined'||!W3.scene||!TH[id]) return;
    const th=TH[id], info=cityInfo(id); if(!info.blds.length) return;
    const lay=layout(id,info); L45.lay=lay; L45.info=info;
    const root=new THREE.Group(); root.name='City life (0.45)'; L45.root=root; L45.scene=id;
    const {B,blds,inner,lamps}=info, red=reduced();
    const taken=lay.taken.slice();
    const free=(x,z,r)=>Math.abs(x)<B.x-1.5&&Math.abs(z)<B.z-1.5&&!(W3.colliders||[]).some(c=>Math.abs(c.x-x)<c.hw+r&&Math.abs(c.z-z)<c.hd+r)
      &&!(W3.interactables||[]).some(i=>Math.hypot(i.x-x,i.z-z)<r+2.2)&&!lamps.some(([a,b])=>Math.hypot(a-x,b-z)<r+.5)&&!taken.some(([a,b,rr])=>Math.hypot(a-x,b-z)<r+rr);
    const wallSet=new Set(lay.walls.map(w=>w.b));
    seedFor(id,'look');

    /* street trees */
    const trees=[]; for(let k=inner+3.5;k<Math.max(B.x,B.z)-5;k+=7) for(const s of [-1,1]) for(const sd of [-1,1]){ trees.push([sd*(AV+1.05),s*k]); trees.push([s*k,sd*(AV+1.05)]); }
    const T=trees.filter(([x,z])=>rand()<.9&&free(x,z,.7)); T.forEach(([x,z])=>{ taken.push([x,z,.9]); W3.colliders.push({x,z,hw:.3,hd:.3,l45:true}); });
    const bt=window.LM55&&LM55.ready()?new LM55.Batch(root):null;
    if(bt) T.forEach(([x,z],i)=>bt.put(LM55.treeKind(id,i),x,z,{s:.92+.22*rand(),ry:rand()*6,pal:LM55.foliage(id,i),shadow:true}));
    else if(T.length){
      const trunkH=th.tree==='mushroom'?2.3:th.tree==='crystal'?0:2.4;
      if(trunkH) inst(new THREE.CylinderGeometry(.13,.2,1,7),std(th.tree==='mushroom'?0xe8e0d0:th.tree==='bare'?0x3a3330:0x5a3d28,{roughness:1}),T.map(([x,z])=>M(x,trunkH/2,z,1,trunkH,1)),root,null,true);
      inst(box,std(0x2a2622),T.map(([x,z])=>M(x,.03,z,1,.05,1)),root);
      const leafCol=()=>new THREE.Color(pick(th.leaf)).offsetHSL((rand()-.5)*.03,0,(rand()-.5)*.08);
      let geo=null, mat=null, blobs=[], cols=[];
      if(th.tree==='leafy'||th.tree==='blossom'){ geo=new THREE.IcosahedronGeometry(1,1); mat=std(0xffffff,{roughness:.9,flatShading:true});
        T.forEach(([x,z])=>{ const r=rand()*6; [[0,3.1,0,1.25],[Math.cos(r)*.55,2.75,Math.sin(r)*.55,.95],[-Math.cos(r)*.5,3.55,-Math.sin(r)*.4,.85],[Math.sin(r)*.4,2.7,-Math.cos(r)*.5,.8]].forEach(([dx,y,dz,s])=>{ blobs.push([x+dx,y,z+dz,s,s*.9,s,rand()*6]); cols.push(leafCol()); }); }); }
      else if(th.tree==='round'){ geo=new THREE.SphereGeometry(1,14,10); mat=std(0xffffff,{roughness:.8});
        T.forEach(([x,z])=>{ blobs.push([x,2.9,z,1.15,1.15,1.15,0]); cols.push(leafCol()); blobs.push([x,4.05,z,.6,.6,.6,0]); cols.push(leafCol()); }); }
      else if(th.tree==='bare'){ geo=new THREE.CylinderGeometry(.03,.07,1.5,5); mat=std(0x3a3330,{roughness:1});
        T.forEach(([x,z])=>{ for(let b=0;b<4;b++){ const a=b/4*Math.PI*2+rand(); blobs.push([x+Math.cos(a)*.35,2.6+b*.2,z+Math.sin(a)*.35,1,1,1,a,.7]); cols.push(new THREE.Color(0x3a3330)); } }); }
      else if(th.tree==='mushroom'){ geo=new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2); mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,emissive:0x1a4a46,emissiveIntensity:.45});
        T.forEach(([x,z])=>{ blobs.push([x,trunkH-.05,z,1.35,.75,1.35,0]); cols.push(leafCol()); }); }
      else if(th.tree==='crystal'){ geo=new THREE.OctahedronGeometry(1,0); mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.15,metalness:.1,emissive:0x5a5aa0,emissiveIntensity:.6,transparent:true,opacity:.86});
        T.forEach(([x,z])=>{ blobs.push([x,1.7,z,.45,1.7,.45,rand()]); cols.push(leafCol()); blobs.push([x+.45,.9,z+.2,.25,.9,.25,rand()]); cols.push(leafCol()); blobs.push([x-.35,.7,z-.3,.2,.7,.2,rand()]); cols.push(leafCol()); }); }
      if(geo){ const m=inst(geo,mat,blobs.map(([x,y,z,sx,sy,sz,ry,tilt])=>M(x,y,z,sx,sy,sz,ry,0,tilt||0)),root,cols,true);
        if(m&&(th.tree==='leafy'||th.tree==='blossom'||th.tree==='round')&&!red) L45.sway.push({m,b:blobs}); }
    }

    /* parked cars / carts / flower beds on the avenue lanes */
    const lanes=[]; for(let k=inner+6;k<Math.max(B.x,B.z)-9;k+=10.5) for(const s of [-1,1]) for(const sd of [-1,1]){ lanes.push({x:sd*3.05,z:s*k,ax:'z'}); lanes.push({x:s*k,z:sd*3.05,ax:'x'}); }
    const L=lanes.filter(l=>Math.abs(l.x)<B.x-9&&Math.abs(l.z)<B.z-9&&rand()<(th.ground==='cars'?.55:.4)&&free(l.x,l.z,1.9));
    if(th.ground&&L.length){
      L.forEach(l=>{ taken.push([l.x,l.z,2.2]); W3.colliders.push(l.ax==='z'?{x:l.x,z:l.z,hw:.95,hd:1.9,l45:true}:{x:l.x,z:l.z,hw:1.9,hd:.95,l45:true}); });
      const P=(l,a,y,c,sx,sy,sz)=>l.ax==='z'?M(l.x+c,y,l.z+a,sx,sy,sz):M(l.x+a,y,l.z+c,sz,sy,sx); // a: along, c: across
      if(bt){
        const cc=[0xe0485a,0x3f8ae0,0xf4efe6,0x46406a,0xf4b83c,0x3fb88a,0x8c7ae6];
        L.forEach((l,i)=>{ const ry=(l.ax==='z'?0:Math.PI/2)+(rand()<.5?Math.PI:0);
          if(th.ground==='cars') bt.put('car',l.x,l.z,{ry,pal:{GLOW2:cc[(i*3+id.length)%7]},shadow:true});
          else if(th.ground==='mine') bt.put('minecart',l.x,l.z,{ry,s:1.15,pal:{GLOW2:[0x4fd0ff,0xb98cff,0x5fe8c0][i%3]},shadow:true});
          else if(th.ground==='carts'){ bt.put('cart',l.x,l.z,{ry:ry+Math.PI/2,s:1.08,pal:{GLOW2:cc[[0,1,4,5,6][i%5]]},shadow:true}); const bal=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),std(new THREE.Color(pick(PAL)).getHex(),{roughness:.3})); bal.position.set(l.x+.5,3.9,l.z+.4); root.add(bal); L45.balloons.push({m:bal,x:bal.position.x,y:3.9,z:bal.position.z,ph:rand()*6}); }
          else [-1.05,0,1.05].forEach((d,k)=>bt.put('planter',l.x+(l.ax==='z'?0:d),l.z+(l.ax==='z'?d:0),{s:1+.1*k,ry:i+k,pal:Object.assign({GLOW2:[0xff4fa3,0xffd84a,0xffffff,0xb18cff,0xff9f43][(i+k)%5]},LM55.foliage(id,k))})); });
      } else if(th.ground==='cars'){
        const body=[],cab=[],glass=[],wh=[],hl=[],tl=[],cols=[],cols2=[];
        L.forEach(l=>{ const c=new THREE.Color(pick(['#c0392b','#2e86de','#f1f2f6','#2d3436','#e1b12c','#44bd32','#8c7ae6','#e17055','#00a8a8','#6d4c41'])), dir=rand()<.5?1:-1;
          body.push(P(l,0,.58,0,1.7,.62,3.6)); cols.push(c); cab.push(P(l,-.2*dir,1.12,0,1.48,.5,1.9)); cols2.push(c);
          glass.push(P(l,-.2*dir,1.1,0,1.52,.3,1.72));
          [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([a,b])=>wh.push(l.ax==='z'?M(l.x+b*.8,.34,l.z+a*1.18,.68,.24,.68,0,0,Math.PI/2):M(l.x+a*1.18,.34,l.z+b*.8,.68,.24,.68,0,Math.PI/2,0)));
          [-.55,.55].forEach(c2=>{ hl.push(P(l,1.81*dir,.66,c2,.34,.14,.05)); tl.push(P(l,-1.81*dir,.66,c2,.34,.14,.05)); }); });
        inst(box,std(0xffffff,{roughness:.35,metalness:.35}),body,root,cols,true); inst(box,std(0xffffff,{roughness:.35,metalness:.35}),cab,root,cols2,true);
        inst(box,std(0x1d2a38,{roughness:.1,metalness:.6}),glass,root); inst(new THREE.CylinderGeometry(.5,.5,1,12),std(0x151515),wh,root);
        inst(box,new THREE.MeshBasicMaterial({color:0xfff2c0}),hl,root); inst(box,new THREE.MeshBasicMaterial({color:0xff3b3b}),tl,root);
      } else if(th.ground==='carts'||th.ground==='mine'){
        const mine=th.ground==='mine', body=[],wh=[],fruit=[],fc=[],pole=[],umb=[],uc=[];
        L.forEach(l=>{ body.push(P(l,0,.75,0,1.4,.7,2.3)); [-1,1].forEach(b=>wh.push(l.ax==='z'?M(l.x+b*.78,.38,l.z,.76,.16,.76,0,0,Math.PI/2):M(l.x,.38,l.z+b*.78,.76,.16,.76,0,Math.PI/2,0)));
          for(let f=0;f<14;f++){ const a=(rand()-.5)*1.8, c=(rand()-.5)*1.05; fruit.push(P(l,a,1.18+rand()*.12,c,1,1,1)); fc.push(new THREE.Color(mine?pick(['#2a9ad8','#8a5ad8','#2fb39a']):pick(['#ff9f1c','#e63946','#8ac926','#ffd23f','#c1121f']))); }
          if(!mine){ pole.push(P(l,0,1.9,0,.06,2.2,.06)); umb.push(P(l,0,3,0,2.4,.6,2.4)); uc.push(new THREE.Color(pick(PAL)));
            const bal=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),std(new THREE.Color(pick(PAL)).getHex(),{roughness:.3})); bal.position.set(l.x+.5,3.9,l.z+.4); root.add(bal);
            L45.balloons.push({m:bal,x:bal.position.x,y:3.9,z:bal.position.z,ph:rand()*6}); } });
        inst(box,std(mine?0x3b3f46:0x8a5a3c,{metalness:mine?.5:0}),body,root,null,true); inst(new THREE.CylinderGeometry(.5,.5,1,12),std(0x2a2a2a),wh,root);
        inst(mine?new THREE.OctahedronGeometry(.17,0):new THREE.IcosahedronGeometry(.15,0),mine?new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x1a3a4a,emissiveIntensity:.5,roughness:.2}):std(0xffffff,{roughness:.5}),fruit,root,fc);
        inst(new THREE.CylinderGeometry(.5,.5,1,6),std(0x444444),pole,root); inst(new THREE.ConeGeometry(.5,1,10),std(0xffffff),umb,root,uc);
      } else if(th.ground==='beds'){
        const bed=[],soil=[],fl=[],fc=[]; L.forEach(l=>{ bed.push(P(l,0,.3,0,1.5,.6,3)); soil.push(P(l,0,.62,0,1.3,.06,2.8)); for(let f=0;f<16;f++){ fl.push(P(l,(rand()-.5)*2.5,.78+rand()*.12,(rand()-.5)*1.1,1,1,1)); fc.push(new THREE.Color(pick(['#ff4fa3','#ffe066','#ffffff','#b18cff','#ff9f43']))); } });
        inst(box,std(0x8a5a3c),bed,root,null,true); inst(box,std(0x3b2a1e),soil,root); inst(new THREE.IcosahedronGeometry(.13,0),std(0xffffff,{roughness:.6}),fl,root,fc);
      }
    }

    if(bt) bt.done();

    /* facades: doors, balconies, AC units, rooftop tanks and antennas */
    const door=[],frame=[],step=[],ac=[],slab=[],rail=[],pot=[],flw=[],fcol=[],tank=[],legs=[],ant=[],vent=[];
    blds.forEach(b=>{ if(Math.abs(b.x)>B.x+12||Math.abs(b.z)>B.z+12) return;
      const fa=faceToAvenue(b), faces=[{x:b.x,z:b.z+b.d/2,nx:0,nz:1,span:b.w},{x:b.x,z:b.z-b.d/2,nx:0,nz:-1,span:b.w},{x:b.x+b.w/2,z:b.z,nx:1,nz:0,span:b.d},{x:b.x-b.w/2,z:b.z,nx:-1,nz:0,span:b.d}];
      const along=f=>[f.nz?1:0,f.nx?1:0]; // unit vector along the wall
      faces.forEach(f=>{ const main=f.nx===fa.nx&&f.nz===fa.nz, [ax,az]=along(f), ry=ryOf(f.nx,f.nz);
        if(b.ring&&!main) return;
        const wallHere=main&&wallSet.has(b);
        if((main&&!wallHere)||(!main&&rand()<.35)){ const off=(Math.floor(rand()*Math.max(1,Math.floor((f.span-2.4)/2)))*2)-f.span/2+2.2;
          if(Math.abs(off)<f.span/2-.7){ const px=f.x+ax*off, pz=f.z+az*off; door.push(M(px+f.nx*.06,1.0,pz+f.nz*.06,1.05,2,.1,ry)); frame.push(M(px+f.nx*.03,1.08,pz+f.nz*.03,1.35,2.25,.08,ry)); step.push(M(px+f.nx*.35,.08,pz+f.nz*.35,1.5,.16,.6,ry)); } }
        const floors=Math.max(1,Math.floor((b.h-1.6)/2.6));
        for(let n=1;n<floors;n++){ for(let k=-f.span/2+1.2;k<=f.span/2-1.2;k+=2){ const px=f.x+ax*k, pz=f.z+az*k, y=2.2+2.6*n; const r=rand();
          if(main&&r<.16&&b.h>8){ slab.push(M(px+f.nx*.4,y-.62,pz+f.nz*.4,1.5,.1,.8,ry)); rail.push(M(px+f.nx*.78,y-.36,pz+f.nz*.78,1.5,.45,.05,ry));
            rail.push(M(px+f.nx*.4+ax*.73,y-.36,pz+f.nz*.4+az*.73,.05,.45,.8,ry)); rail.push(M(px+f.nx*.4-ax*.73,y-.36,pz+f.nz*.4-az*.73,.05,.45,.8,ry));
            [-.45,.45].forEach(o=>{ pot.push(M(px+f.nx*.55+ax*o,y-.45,pz+f.nz*.55+az*o,.26,.22,.26,ry)); for(let q=0;q<3;q++){ flw.push(M(px+f.nx*.55+ax*(o+(rand()-.5)*.2),y-.25+rand()*.08,pz+f.nz*.55+az*(o+(rand()-.5)*.2),.11,.11,.11)); fcol.push(new THREE.Color(pick(PAL))); } }); }
          else if(r<.26){ ac.push(M(px+f.nx*.22,y-.92,pz+f.nz*.22,.72,.44,.38,ry)); } } } });
      if(!b.ring||rand()<.4){ const tx=b.x+(rand()-.5)*(b.w-2), tz=b.z+(rand()-.5)*(b.d-2), r=rand();
        if(r<.45){ tank.push(M(tx,b.h+1.05,tz,1,1,1)); [[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].forEach(([a,c])=>legs.push(M(tx+a,b.h+.45,tz+c,.06,.6,.06))); }
        else if(r<.75){ ant.push(M(tx,b.h+1.3,tz,.04,2.2,.04)); ant.push(M(tx,b.h+1.9,tz,.9,.04,.04)); ant.push(M(tx,b.h+1.6,tz,.6,.04,.04)); }
        if(rand()<.5) vent.push(M(b.x+(rand()-.5)*(b.w-1.5),b.h+.55,b.z+(rand()-.5)*(b.d-1.5),.7,.6,.7)); }
    });
    inst(box,std(0x4a2f22,{roughness:.7}),door,root); inst(box,std(0xd8cfc0),frame,root); inst(box,std(0x9a948a),step,root);
    inst(box,std(0xc9ccd0,{metalness:.3,roughness:.5}),ac,root); inst(box,std(0xbfb6a8),slab,root); inst(box,std(0x2a2a30,{metalness:.5}),rail,root);
    inst(box,std(0xb5653d),pot,root); inst(new THREE.IcosahedronGeometry(1,0),std(0xffffff,{roughness:.6}),flw,root,fcol);
    inst(new THREE.CylinderGeometry(.55,.55,1,12),std(0x8a8f96,{metalness:.4}),tank,root); inst(box,std(0x3a3a3a),legs,root); inst(box,std(0x2a2a2a,{metalness:.6}),ant,root); inst(box,std(0x7a7f86),vent,root);

    /* string lights and bunting across the avenues */
    if(!red||true){ const bulbs=[],bc=[],flags=[],flc=[],wire=[];
      for(let k=inner+5;k<Math.max(B.x,B.z)-6;k+=12) for(const s of [-1,1]) for(const ax of ['x','z']){
        const n=11, P2=(u,y)=>{ const c=-AV-.4+u*(AV*2+.8); return ax==='z'?[c,y,s*k]:[s*k,y,c]; };
        if(ax==='z'&&Math.abs(s*k)>B.z-4) continue; if(ax==='x'&&Math.abs(s*k)>B.x-4) continue;
        let prev=null; for(let i=0;i<=n;i++){ const u=i/n, y=4.35-Math.sin(u*Math.PI)*.5, p=P2(u,y); if(prev) wire.push(prev[0],prev[1],prev[2],p[0],p[1],p[2]); prev=p;
          if(i&&i<n){ bulbs.push(M(p[0],p[1]-.12,p[2],1,1,1)); bc.push(new THREE.Color(th.bunting?pick(['#ffe2a8','#ffd166','#ffc4dd']):pick(['#ffe2a8','#bfe3ff','#ffe2a8']))); } }
        if(th.bunting){ for(let i=1;i<n*2;i++){ const u=i/(n*2), y=3.85-Math.sin(u*Math.PI)*.4, p=P2(u,y); flags.push(M(p[0],p[1],p[2],.36,.42,1,ax==='z'?0:Math.PI/2)); flc.push(new THREE.Color(PAL[i%PAL.length])); } }
        [0,1].forEach(u=>{ const p=P2(u,0); const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,4.4,6),std(0x2a3438,{metalness:.4})); pole.position.set(p[0],2.2,p[2]); root.add(pole); });
      }
      inst(new THREE.IcosahedronGeometry(.075,0),new THREE.MeshBasicMaterial({color:0xffffff}),bulbs,root,bc);
      if(flags.length){ const tri=new THREE.BufferGeometry(); tri.setAttribute('position',new THREE.Float32BufferAttribute([-.5,.5,0,.5,.5,0,0,-.5,0],3)); tri.computeVertexNormals();
        inst(tri,new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.9}),flags,root,flc); }
      if(wire.length){ const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(wire,3)); root.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1a1a1a}))); }
    }

    /* on the ground: chalk, splats, puddles, road markings */
    const dmat={};
    const decal=(k,x,z,s,rot,col,op)=>{ const key=k+'|'+col; const m=dmat[key]||(dmat[key]=new THREE.MeshBasicMaterial({map:decalTex(k),color:col,transparent:true,opacity:op||.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
      const d=new THREE.Mesh(plane,m); d.rotation.set(-Math.PI/2,0,rot); d.scale.set(s,k==='hop'?s*2:s,1); d.position.set(x,.035,z); d.renderOrder=1; root.add(d); };
    for(let i=0;i<16;i++){ const s=rand()<.5?-1:1, k=inner+3+rand()*(Math.max(B.x,B.z)-inner-10), off=(rand()<.5?-1:1)*(1+rand()*(AV+2)), p=rand()<.5?[off,s*k]:[s*k,off];
      if(Math.abs(p[0])>B.x-3||Math.abs(p[1])>B.z-3||!free(p[0],p[1],.6)) continue;
      const r=rand(); const kind=r<.32?'splat':r<.45?'puddle':r<.58?'hop':r<.7?'sun':r<.82?'heart':'words';
      if(kind==='puddle') decal('puddle',p[0],p[1],1.6+rand()*1.4,rand()*3,th.tree==='mushroom'?0x2a6a7a:0x3a4a5e,.55);
      else if(kind==='splat') decal('splat',p[0],p[1],.9+rand()*1.3,rand()*6,new THREE.Color(pick(PAL)).getHex(),.85);
      else decal(kind,p[0],p[1],kind==='hop'?1.3:1.8,rand()*.6-.3,0xffffff,.75); }
    if(th.ground==='cars'){ const dash=[]; for(let k=inner+5;k<Math.max(B.x,B.z)-6;k+=4) for(const s of [-1,1]){ if(s*k<B.z-4&&-s*k<B.z-4) dash.push(M(0,.03,s*k,.16,.02,1.6)); if(Math.abs(k)<B.x-4) dash.push(M(s*k,.03,0,1.6,.02,.16)); }
      inst(box,new THREE.MeshBasicMaterial({color:0xe9dfc4,transparent:true,opacity:.75}),dash,root); }

    /* bus stop */
    if(lay.bus&&(th.ground==='cars')){ const [x,z]=lay.bus, alongZ=Math.abs(Math.abs(x)-(AV+3.1))<.2, nx=alongZ?-Math.sign(x):0, nz=alongZ?0:-Math.sign(z), ry=ryOf(nx,nz);
      const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; root.add(g);
      if(bt){ g.add(LM55.one('stop',{s:1.02})); const ad=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:adTex(),roughness:.8})); ad.scale.set(.85,1.15,1); ad.position.set(-.7,1.38,-.48); g.add(ad); const bs=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:busSignTex(),transparent:true})); bs.scale.set(.62,.62,1); bs.position.set(1.96,3.01,.38); g.add(bs); }
      const add=(geo,mat,px,py,pz,sx,sy,sz)=>{ if(bt) return new THREE.Object3D(); const m=new THREE.Mesh(geo,mat); m.position.set(px,py,pz); m.scale.set(sx,sy,sz); g.add(m); return m; };
      add(box,std(0x2a3438,{metalness:.5}),0,2.45,-.1,3,.1,1.4); add(box,new THREE.MeshStandardMaterial({color:0x9fd8ff,transparent:true,opacity:.35,roughness:.1}),0,1.35,-.75,2.9,2,.05);
      [-1.45,1.45].forEach(px=>add(box,std(0x2a3438,{metalness:.5}),px,1.2,-.75,.08,2.4,.08)); add(box,std(0x876047),0,.5,-.45,2.2,.08,.45); add(box,std(0x2a3438),0,.25,-.45,2,.5,.06);
      add(plane,new THREE.MeshStandardMaterial({map:adTex(),roughness:.8}),1.55,1.3,-.2,.9,1.8,1).rotation.y=Math.PI/2;
      add(new THREE.CylinderGeometry(.04,.04,1,6),std(0x555555),-1.9,1.3,.2,1,2.6,1); const sg=add(plane,new THREE.MeshBasicMaterial({map:busSignTex(),transparent:true,side:THREE.DoubleSide}),-1.9,2.75,.2,.7,.7,1);
      W3.colliders.push({x,z,hw:alongZ?.8:1.5,hd:alongZ?1.5:.8,l45:true}); L45.busAt=[x+nx*.9,z+nz*.9]; }

    /* district touches */
    if(th.extra==='clocks'){ const cands=blds.filter(b=>!b.ring&&b.h>9&&!wallSet.has(b)).slice(0,6); cands.filter((b,i)=>i%2===0).slice(0,3).forEach(b=>{ const f=faceToAvenue(b), ry=ryOf(f.nx,f.nz), y=b.h-1.8;
        const face=new THREE.Mesh(new THREE.CircleGeometry(1.1,28),new THREE.MeshBasicMaterial({map:clockTex()})); face.position.set(f.x+f.nx*.08,y,f.z+f.nz*.08); face.rotation.y=ry; root.add(face);
        const mk=(len,w,col)=>{ const h=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:col})); h.scale.set(w,len,.03); h.geometry=box; const piv=new THREE.Group(); piv.position.copy(face.position).add(new THREE.Vector3(f.nx*.03,0,f.nz*.03)); piv.rotation.y=ry; h.position.y=len/2; piv.add(h); root.add(piv); return piv; };
        L45.clocks.push({h:mk(.55,.09,0x2a1a10),m:mk(.85,.06,0x2a1a10),s:mk(.9,.025,0xc0392b)}); }); }
    if(th.extra==='boards'){ blds.filter(b=>!b.ring&&!wallSet.has(b)).slice(0,4).filter((b,i)=>i%2===0).forEach(b=>{ const f=faceToAvenue(b);
        const m=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:boardTex()})); m.scale.set(3,1.5,1); m.position.set(f.x+f.nx*.1,3.6,f.z+f.nz*.1); m.rotation.y=ryOf(f.nx,f.nz); root.add(m); }); }
    if(th.extra==='chimneys'){ const ch=[],band=[],tops=[]; blds.filter(b=>b.h>8).slice(0,10).forEach((b,i)=>{ if(i%2) return; const x=b.x+b.w*.25, z=b.z-b.d*.25;
        ch.push(M(x,b.h+3,z,.9,6,.9)); band.push(M(x,b.h+4.5,z,.95,.5,.95)); band.push(M(x,b.h+5.6,z,.95,.5,.95)); tops.push([x,b.h+6.1,z]); });
      inst(new THREE.CylinderGeometry(.5,.6,1,12),std(0x7a3a2a),ch,root); inst(new THREE.CylinderGeometry(.5,.5,1,12),std(0xe8e0d0),band,root);
      if(tops.length&&!red){ const N=tops.length*7, sm=new THREE.InstancedMesh(plane,new THREE.MeshBasicMaterial({map:smokeTex(),transparent:true,depthWrite:false,opacity:.55}),N); sm.frustumCulled=false; root.add(sm);
        L45.smoke={m:sm,tops,p:Array.from({length:N},(_,i)=>({v:i%tops.length,age:rand()*4}))}; } }

    /* ambient motes around the hero */
    if(th.motes&&!red){ const N=th.motes==='bubble'?14:th.motes==='butterfly'?16:28;
      let geo, mat; if(th.motes==='butterfly'){ geo=new THREE.PlaneGeometry(.26,.16); mat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}); }
      else if(th.motes==='bubble'){ geo=new THREE.SphereGeometry(.35,14,10); mat=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.32,roughness:.05,metalness:.2,emissive:0x3a2a5a,emissiveIntensity:.5}); }
      else { geo=new THREE.SphereGeometry(.05,6,5); mat=new THREE.MeshBasicMaterial({color:0xffffff}); }
      const m=new THREE.InstancedMesh(geo,mat,N); m.frustumCulled=false; root.add(m);
      const cols=th.motes==='butterfly'?['#ff8fc7','#ffe066','#ffffff','#b18cff','#7ef0a6']:th.motes==='spark'?['#ffb347','#ff7b29','#ffd25a']:th.motes==='firefly'?['#d4ff7a','#7ef0d6','#fff3a0']:['#ffc4ec','#c9b8ff','#bfe9ff'];
      for(let i=0;i<N;i++) m.setColorAt(i,new THREE.Color(cols[i%cols.length])); if(m.instanceColor) m.instanceColor.needsUpdate=true;
      L45.motes={m,kind:th.motes,p:Array.from({length:N},()=>({x:(rand()-.5)*24,y:.6+rand()*3,z:(rand()-.5)*24,ph:rand()*9,s:.6+rand()*.8}))}; }

    /* whitewashed walls */
    lay.walls.forEach(w=>{ const f=w.f, ry=ryOf(f.nx,f.nz), wd=Math.min(f.span-1.4,4.4), done=has(`lm45w_${id}_${w.i}`);
      const gm=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:grayTex(),roughness:.95,transparent:true,opacity:done?0:1,polygonOffset:true,polygonOffsetFactor:-3}));
      const mm=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:muralTex(w.design,dname(id)),roughness:.85,transparent:true,opacity:done?1:0,polygonOffset:true,polygonOffsetFactor:-4}));
      [gm,mm].forEach((m,k)=>{ m.scale.set(wd,wd/2,1); m.position.set(f.x+f.nx*(.09+k*.01),.35+wd/4,f.z+f.nz*(.09+k*.01)); m.rotation.y=ry; root.add(m); });
      gm.visible=!done; mm.visible=done; L45.walls.push({w,gray:gm,mural:mm,done}); });

    /* golden cans */
    lay.cans.forEach((p,i)=>{ if(has(`lm45c_${id}_${i}`)) return; const g=new THREE.Group(); g.position.set(p[0],0,p[1]);
      const can=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.52,16),new THREE.MeshStandardMaterial({color:0xffc83d,metalness:.85,roughness:.22,emissive:0x5a3a00,emissiveIntensity:.8})); can.position.y=.9;
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,.14,12),std(0xff4fa3,{roughness:.4})); cap.position.y=.33; can.add(cap);
      const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffd36a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.85})); glow.scale.set(1.6,1.6,1); glow.position.y=.9;
      const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.22,7,8,1,true),new THREE.MeshBasicMaterial({color:0xffd36a,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=3.5;
      g.add(can,glow,beam); root.add(g); L45.cans.push({g,can,glow,i,x:p[0],z:p[1]}); });

    /* people */
    L45.npcs=[];
    TH[id].vign.forEach((kind,i)=>{ const p=lay.vign[i]; if(p) L45.npcs.push(vignette(kind,p,root,i)); });
    const R=REQ[id]; if(R&&lay.giver){ const n=person(R.spec,R.look,R.small); n.position.set(lay.giver[0],0,lay.giver[1]); n.rotation.y=Math.atan2(-lay.giver[0],-lay.giver[1]); root.add(n);
      L45.req={id,R,m:n,x:lay.giver[0],z:lay.giver[1],item:null};
      if(lay.item&&G.quests[`q_lm45_${id}`]==='active'&&!has(`lm45i_${id}`)){ const it=itemModel(R.model); it.position.set(lay.item[0],0,lay.item[1]); root.add(it); L45.req.item={m:it,x:lay.item[0],z:lay.item[1]}; } }
    const rc=person('chen',{hair:'spiky',top:'tee',feet:'sneaker'},true,{shirt:0xe84a5f,pants:0x2a2a44}); rc.position.set(lay.race.racer[0],0,lay.race.racer[1]); rc.rotation.y=Math.PI; root.add(rc);
    L45.racer={m:rc,x:lay.race.racer[0],z:lay.race.racer[1]};

    W3.scene.add(root);
  }

  function person(key,look,small,over){
    const base=(typeof CHAR_SPECS!=='undefined'&&CHAR_SPECS[key])||{}; const spec=Object.assign({},base,over||{},{look:Object.assign({eye:0x4a3a2a},look||{})}); if(small) spec.small=true;
    const m=buildChar(spec); if(small&&!base.small) m.scale.setScalar(.82); m.userData.spec55=[key,look,small,over]; return m;
  }
  function vignette(kind,p,root,i){
    const tints=[0xd98a3a,0x3f6fb5,0x6a9a6a,0xc05a7a,0x8a5ab0,0x3aa0a0,0xb5653d];
    const looks={painter:['rafi',{hair:'messy',top:'apron',feet:'boot'}],kid:['chen',{hair:'short',top:'tee',feet:'sneaker'},true],reader:['hanan',{hair:'slick',top:'cardigan',feet:'shoe'}],
      chat:['ariela',{hair:'long',top:'jacket',feet:'shoe',lash:true}],sweeper:['hanan',{hair:'bald',top:'uniform',feet:'boot'}],photo:['chen',{hair:'bob',top:'jacket',feet:'sneaker',lash:true}],
      meditate:['shirley',{hair:'pony',top:'tee',feet:'sneaker',lash:true}],worker:['rafi',{hair:'short',top:'uniform',feet:'boot'}],traveler:['andy',{hair:'side',top:'jacket',feet:'shoe'}],
      miner:['hanan',{hair:'short',top:'vest',feet:'boot'}],dreamer:['piris',{hair:'long',top:'cardigan',feet:'shoe',lash:true}]};
    const [key,look,small]=looks[kind]||looks.painter;
    const g=new THREE.Group(); g.position.set(p[0],0,p[1]); g.rotation.y=Math.atan2(-p[0],-p[1])+(rand()-.5)*.8; root.add(g);
    const m=person(key,look,small,{shirt:tints[(i*3+kind.length)%tints.length]}); g.add(m);
    const v={kind,g,m,x:p[0],z:p[1],props:{},ph:rand()*6,i};
    const pr=v.props, P=m.userData.parts||{};
    if(kind==='painter'){ const e=new THREE.Group(); e.position.set(.15,0,.85); [[-.3,.2],[.3,.2],[0,-.3]].forEach(([x,z])=>{ const l=new THREE.Mesh(box,std(0x8a5a3c)); l.scale.set(.05,1.7,.05); l.position.set(x,.8,z); l.rotation.x=z>0?-.12:.2; e.add(l); });
      const cv=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({map:muralTex((i+3)%MURAL.length,''),roughness:.9})); cv.scale.set(.9,.6,1); cv.position.set(0,1.35,.18); cv.rotation.y=Math.PI; cv.rotation.x=-.12; e.add(cv); g.add(e); }
    if(kind==='kid'){ const b=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),std(0xff6b3d,{roughness:.5})); b.position.set(.25,.3,.45); g.add(b); pr.ball=b; }
    if(kind==='reader'||kind==='meditate'||kind==='dreamer'){ if(kind==='reader'){ const bench=new THREE.Group(); const seat=new THREE.Mesh(box,std(0x876047)); seat.scale.set(1.6,.08,.5); seat.position.set(0,.5,-.1); const back=new THREE.Mesh(box,std(0x876047)); back.scale.set(1.6,.45,.06); back.position.set(0,.85,-.36);
        const legs=new THREE.Mesh(box,std(0x2a2a2a)); legs.scale.set(1.4,.5,.4); legs.position.set(0,.25,-.1); bench.add(seat,back,legs); g.add(bench); W3.colliders.push({x:p[0],z:p[1],hw:.85,hd:.85,l45:true});
        const np=new THREE.Mesh(plane,new THREE.MeshStandardMaterial({color:0xece6d8,side:THREE.DoubleSide,roughness:1})); np.scale.set(.55,.4,1); np.position.set(0,1.05,.32); np.rotation.x=-.3; m.add(np); pr.paper=np; }
      sit(m,kind!=='reader'); }
    if(kind==='sweeper'){ const br=new THREE.Group(); const st=new THREE.Mesh(box,std(0x8a6a3a)); st.scale.set(.04,1.3,.04); st.position.y=.65; const hd=new THREE.Mesh(box,std(0xd9b46a)); hd.scale.set(.35,.12,.12); br.add(st,hd); br.position.set(.1,0,.45); br.rotation.x=.35; g.add(br); pr.broom=br; }
    if(kind==='photo'){ const cam=new THREE.Mesh(box,std(0x222222,{metalness:.4})); cam.scale.set(.22,.14,.12); cam.position.set(0,1.42,.28); m.add(cam);
      const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0})); fl.scale.set(1.2,1.2,1); fl.position.set(0,1.45,.45); m.add(fl); pr.flash=fl;
      if(P.armL&&P.armR){ P.armL.rotation.x=-1.25; P.armR.rotation.x=-1.25; P.armL.rotation.z=-.35; P.armR.rotation.z=.35; } }
    if(kind==='traveler'){ const s=new THREE.Mesh(box,std(0x8a3a3a,{roughness:.6})); s.scale.set(.45,.6,.22); s.position.set(.55,.32,.1); g.add(s); const h=new THREE.Mesh(box,std(0x2a2a2a)); h.scale.set(.2,.04,.04); h.position.set(.55,.66,.1); g.add(h); }
    if(kind==='miner'){ const pk=new THREE.Group(); const st=new THREE.Mesh(box,std(0x6a4a2a)); st.scale.set(.05,.9,.05); st.position.y=-.45; const hd=new THREE.Mesh(box,std(0x9aa3a8,{metalness:.6})); hd.scale.set(.5,.06,.06); hd.position.y=-.88; pk.add(st,hd); if(P.handR) P.handR.add(pk); pr.pick=pk;
      const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xfff3a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.7})); lamp.scale.set(.6,.6,1); lamp.position.set(0,1.95,.2); m.add(lamp); }
    if(kind==='chat'){ const m2=person('hanan',{hair:'short',top:'flannel',feet:'boot'},false,{shirt:0x3f6fb5}); m2.position.set(1.1,0,.2); m2.rotation.y=-Math.PI/2; m.position.x=-.3; m.rotation.y=Math.PI/2; g.add(m2); v.m2=m2; }
    if(kind==='worker'){ const tool=new THREE.Mesh(box,std(0xc0c4c8,{metalness:.7,roughness:.3})); tool.scale.set(.05,.05,.4); if(P.handR){ tool.position.set(0,-.1,.15); P.handR.add(tool); } }
    if(kind==='dreamer'){ for(let k=0;k<3;k++){ const b=new THREE.Mesh(new THREE.SphereGeometry(.22+k*.06,14,10),new THREE.MeshStandardMaterial({color:[0xffc4ec,0xc9b8ff,0xbfe9ff][k],transparent:true,opacity:.4,roughness:.05,emissive:0x3a2a5a,emissiveIntensity:.5})); b.position.set(-.5+k*.5,1.6+k*.3,.6); g.add(b); (pr.bubbles||(pr.bubbles=[])).push(b); } }
    if(!W3.colliders.some(c=>c.l45&&c.x===p[0]&&c.z===p[1])) W3.colliders.push({x:p[0],z:p[1],hw:.45,hd:.45,l45:true});
    return v;
  }
  function sit(m,cross){ const P=m.userData.parts||{}; m.position.y=cross?-.62:-.38;
    if(P.legL&&P.legR){ P.legL.rotation.x=-1.45; P.legR.rotation.x=-1.45; if(cross){ P.legL.rotation.z=-.5; P.legR.rotation.z=.5; } }
    if(P.kneeL&&P.kneeR){ P.kneeL.rotation.x=cross?2.3:1.5; P.kneeR.rotation.x=cross?2.3:1.5; }
    if(P.armL&&P.armR){ P.armL.rotation.x=-.7; P.armR.rotation.x=-.7; } m.userData.lm45sit=true; }
  function itemModel(kind){
    const g=new THREE.Group(), it=new THREE.Group(); it.position.y=.75; g.add(it);
    if(kind==='mug'){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.16,.13,.3,14),std(0xf2efe6,{roughness:.4})); const h=new THREE.Mesh(new THREE.TorusGeometry(.09,.025,6,12),std(0xf2efe6)); h.position.x=.18; const band=new THREE.Mesh(new THREE.CylinderGeometry(.163,.163,.06,14),std(0xff4fa3)); it.add(c,h,band); }
    else if(kind==='ball'){ it.add(new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),std(0xe63946,{roughness:.35}))); }
    else if(kind==='spring'){ for(let k=0;k<5;k++){ const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,6,18),new THREE.MeshStandardMaterial({color:0xffc83d,metalness:.9,roughness:.2})); r.rotation.x=Math.PI/2+.15; r.position.y=-.12+k*.06; it.add(r); } }
    else if(kind==='sprout'){ const pot=new THREE.Mesh(new THREE.CylinderGeometry(.16,.12,.24,10),std(0xb5653d)); const s=new THREE.Mesh(new THREE.ConeGeometry(.05,.3,6),std(0x5fae4e)); s.position.y=.25;
      [-1,1].forEach(sd=>{ const l=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),std(0x7bc25f)); l.scale.set(1.3,.4,.8); l.position.set(sd*.08,.3,0); it.add(l); }); it.add(pot,s); }
    else if(kind==='musicbox'){ const b=new THREE.Mesh(box,std(0x7a3a2a,{roughness:.5})); b.scale.set(.34,.2,.24); const k=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.14,6),new THREE.MeshStandardMaterial({color:0xffc83d,metalness:.9,roughness:.2})); k.rotation.z=Math.PI/2; k.position.x=.23; it.add(b,k); }
    else if(kind==='ticket'){ const t=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:ticketTex(),side:THREE.DoubleSide})); t.scale.set(.5,.25,1); it.add(t); }
    else if(kind==='torch'){ const b=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.32,10),std(0x2a2a2a,{metalness:.4})); b.rotation.z=Math.PI/2; const lens=new THREE.Mesh(new THREE.CylinderGeometry(.09,.06,.08,10),new THREE.MeshBasicMaterial({color:0xfff3a0})); lens.rotation.z=Math.PI/2; lens.position.x=.2; it.add(b,lens); }
    else { it.add(new THREE.Mesh(new THREE.SphereGeometry(.3,18,14),new THREE.MeshStandardMaterial({color:0xffc4ec,transparent:true,opacity:.55,roughness:.05,emissive:0x5a2a4a,emissiveIntensity:.6}))); }
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0x9ff5d0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.8})); glow.scale.set(1.3,1.3,1); glow.position.y=.75; g.add(glow);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.05,.25,6,8,1,true),new THREE.MeshBasicMaterial({color:0x7ef0a6,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=3; g.add(beam);
    g.userData.spin=it; return g;
  }

  function clear(){
    if(L45.root&&L45.root.parent) L45.root.parent.remove(L45.root);
    if(L45.root){ L45.root.traverse(o=>{ if(o.geometry&&o.geometry!==box&&o.geometry!==plane&&!(o.userData&&o.userData.shared)) try{ o.geometry.dispose(); }catch(e){}
      (Array.isArray(o.material)?o.material:o.material?[o.material]:[]).forEach(m=>{ if(window.LM40&&(m===LM40.MAT||m===LM40.MAT_SHINY)) return; try{ m.dispose(); }catch(e){} }); }); }
    if(typeof W3!=='undefined'&&W3.colliders) W3.colliders=W3.colliders.filter(c=>!c.l45);
    endRace(null,true);
    Object.assign(L45,{root:null,scene:null,ready:false,sway:[],npcs:[],cans:[],walls:[],motes:null,clocks:[],smoke:null,balloons:[],req:null,racer:null,busAt:null,lay:null});
  }

  /* ---------- interaction points ---------- */
  function point(x,z,icon,label,color,run,o){
    o=o||{}; const before=W3.interactables.length;
    addInteractable(W3.scene,x,z,icon,label,color,run,{kind:o.kind||'talk',hid:o.hid,radius:o.radius||2.6,dim:false});
    const it=W3.interactables[before]; if(!it) return null;
    if(it.light){ it.group.remove(it.light); it.light=null; }
    if(o.subtle){ if(it.beam) it.beam.visible=false; if(it.ringBase) it.ringBase.visible=false; if(it.marker) it.marker.visible=false; }
    else { if(it.beam){ it.beam.material.opacity=.12; it.beam.scale.set(.7,.8,.7); it.beam.position.y*=.8; } if(it.marker){ it.marker.scale.setScalar(.65); it.marker.position.y*=.85; } }
    if(o.bubble){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex(o.bubble),transparent:true,depthWrite:false})); sp.scale.set(.62,.47,1); sp.position.set(0,o.bubbleY||2.45,0); it.group.add(sp); it.lm45bubble=sp; }
    return it;
  }
  function talkLines(kind,i){
    const sets=LINES[kind]||LINES.painter, flagK=`lm45t_${L45.scene}_${kind}`, n=(G.flags[flagK+'_n']|0); const set=sets[n%sets.length]; setf(flagK+'_n',n+1);
    const steps=set.map(x=>Array.isArray(x)?{s:x[0],t:x[1]}:{s:'lm45_'+kind,t:x});
    say(steps,()=>{ if(!has(flagK)){ setf(flagK); try{ addXP(4,'הכרת את השכונה'); }catch(e){} save(); } });
  }
  function addPoints(id){
    if(!L45.ready||L45.scene!==id||!L45.lay) return;
    const lay=L45.lay;
    L45.walls.forEach(W=>{ if(W.done) return; const w=W.w; point(w.ix,w.iz,'🎨','קיר שהולבן',0xff4fa3,()=>paintWall(W),{kind:'art',hid:`lm45_wallart_${id}_${w.i}`,radius:2.8}); });
    L45.npcs.forEach(v=>{ point(v.x,v.z,'💬',SPK['lm45_'+(v.kind==='chat'?'chatA':v.kind)].name,0xffffff,()=>{ faceHero(v.g); talkLines(v.kind,v.i); },{subtle:true,bubble:'…',bubbleY:v.kind==='reader'||v.kind==='meditate'||v.kind==='dreamer'?1.9:2.45,hid:'lm45_npc_'+v.i}); });
    const rq=L45.req; if(rq){ const qid=`q_lm45_${id}`, st=G.quests[qid], got=has(`lm45i_${id}`);
      point(rq.x,rq.z,'❗',rq.R.who,0x7ef0a6,()=>request(id),{subtle:true,bubble:st==='done'?'…':got?'?':'!',hid:'lm45_req_'+id,radius:2.7});
      if(rq.item) point(rq.item.x,rq.item.z,rq.R.icon,rq.R.item,0x7ef0a6,()=>pickItem(id),{kind:'ex',subtle:true,hid:'lm45_item_'+id,radius:2.2}); }
    if(L45.racer) point(L45.racer.x,L45.racer.z,'🏁','נועם השליח',0xff6b6b,()=>racePrompt(id),{subtle:true,bubble:has(`lm45r_${id}`)?'…':'!',hid:'lm45_racer_'+id});
    if(L45.busAt) point(L45.busAt[0],L45.busAt[1],'🚏','תחנת אוטובוס',0xffffff,()=>say([{s:'n',t:BUS_LINES[(G.flags.lm45_busn|0)%BUS_LINES.length]}],()=>setf('lm45_busn',(G.flags.lm45_busn|0)+1)),{kind:'ex',subtle:true,hid:'lm45_bus'});
  }
  function faceHero(g){ try{ const P=W3.player.position; const wp=new THREE.Vector3(); g.getWorldPosition(wp); g.rotation.y=Math.atan2(P.x-wp.x,P.z-wp.z); }catch(e){} }
  function rebuildPoints(){ try{ if(typeof rebuildSceneInteractables==='function') rebuildSceneInteractables(); }catch(e){} }

  /* ---------- quests ---------- */
  function sideDone(qid){ if(G.quests[qid]==='done') return; G.quests[qid]='done'; tst('✅','משימת צד הושלמה: '+QUESTS[qid].name,'quest'); try{ journal('הושלם: '+QUESTS[qid].name); }catch(e){} try{ LMAUDIO.jingle('quest'); }catch(e){} }
  function sideStart(qid){ if(G.quests[qid]) return; G.quests[qid]='active'; tst(QUESTS[qid].icon,'משימת צד: '+QUESTS[qid].name,'quest'); try{ journal('משימת צד: '+QUESTS[qid].name); }catch(e){} }
  const countFlags=pre=>Object.keys(G.flags||{}).filter(k=>k.indexOf(pre)===0&&G.flags[k]===true).length;
  function registerQuests(){
    if(typeof QUESTS==='undefined') return;
    QUESTS.q_lm45_walls={name:'העיר בצבע מלא',icon:'🎨',cat:'side',hint:'קירות אפורים עם הכיתוב "נוקה ע״י העירייה". הם מחכים לך ברחובות של כל מחוז.',get desc(){ return `העירייה הלבינה קירות בכל העיר. החזירו את הצבע ל-18 קירות (${Math.min(18,countFlags('lm45w_'))}/18).`; }};
    QUESTS.q_lm45_cans={name:'פחיות הזהב',icon:'🥫',cat:'side',hint:'שלוש בכל מחוז. הן נוצצות בסמטאות ובכיכרות הקטנות.',get desc(){ return `מישהו החביא פחיות ספריי מזהב ברחבי העיר (${countFlags('lm45c_')}/24).`; }};
    Object.keys(REQ).forEach(id=>{ const R=REQ[id]; QUESTS[`q_lm45_${id}`]={name:`${R.item} (${dname(id)})`,icon:R.icon,cat:'side',hint:R.wait,desc:`${R.item} של ${R.who} ${R.f?'אבדה':'אבד'} ברחובות של ${dname(id)}. מצאו ${R.f?'אותה':'אותו'} והחזירו.`}; });
    Object.keys(SPK).forEach(k=>{ if(typeof SPEAKERS!=='undefined'&&!SPEAKERS[k]) SPEAKERS[k]=SPK[k]; });
    Object.keys(REQ).forEach(id=>{ const k='lm45_req_'+id; if(typeof SPEAKERS!=='undefined'&&!SPEAKERS[k]) SPEAKERS[k]={name:REQ[id].who,face:REQ[id].face,color:'#7ef0a6'}; });
  }

  /* walls */
  function paintWall(W){
    if(L45.busy||W.done) return; L45.busy=true; const w=W.w, id=L45.scene;
    try{ W3.walkTarget=null; W3.walkInteract=null; W3.player.rotation.y=Math.atan2(-w.f.nx,-w.f.nz); }catch(e){}
    const N=46, sp=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,6,5),new THREE.MeshBasicMaterial({color:0xffffff}),N); sp.frustumCulled=false; L45.root.add(sp);
    for(let i=0;i<N;i++) sp.setColorAt(i,new THREE.Color(PAL[i%PAL.length])); if(sp.instanceColor) sp.instanceColor.needsUpdate=true;
    const P=W3.player.position, from=new THREE.Vector3(P.x,1.3,P.z), wd=W.gray.scale.x, tgt=Array.from({length:N},()=>{ const off=(Math.random()-.5)*wd; return new THREE.Vector3(w.f.x+(w.f.nz?off:0)+w.f.nx*.1,.35+wd/4+(Math.random()-.5)*wd/2,w.f.z+(w.f.nx?off:0)+w.f.nz*.1); });
    const delay=Array.from({length:N},()=>Math.random()*.9), T0=performance.now(), tmp=new THREE.Object3D();
    W.mural.visible=true; sfxNoise(1.5,3600,.12);
    const step=()=>{ const t=(performance.now()-T0)/1000;
      for(let i=0;i<N;i++){ const k=Math.max(0,Math.min(1,(t-delay[i])/.45)); tmp.position.lerpVectors(from,tgt[i],k); tmp.position.y+=Math.sin(k*Math.PI)*.4; const s=k<=0||k>=1?0:1; tmp.scale.set(s,s,s); tmp.updateMatrix(); sp.setMatrixAt(i,tmp.matrix); }
      sp.instanceMatrix.needsUpdate=true; const f=Math.min(1,t/1.5); W.gray.material.opacity=1-f; W.mural.material.opacity=f;
      if(t<1.6&&L45.root) requestAnimationFrame(step); else finish(); };
    const finish=()=>{ if(sp.parent) sp.parent.remove(sp); W.gray.visible=false; W.mural.material.opacity=1; W.done=true; L45.busy=false;
      setf(`lm45w_${id}_${w.i}`); sideStart('q_lm45_walls'); const here=[0,1,2].filter(i=>has(`lm45w_${id}_${i}`)).length, all=countFlags('lm45w_');
      try{ G.pigment=Math.min(G.pigMax,(G.pigment||0)+1); }catch(e){} try{ LMAUDIO.jingle('item'); }catch(e){}
      tst('🎨',`הקיר חזר לחיים! (${here}/${L45.walls.length} במחוז · ${all}/18 בעיר) +1 פיגמנט`); try{ addXP(8,'קיר חזר לצבע'); }catch(e){}
      if(here===L45.walls.length&&!has('lm45wd_'+id)){ setf('lm45wd_'+id); try{ crystals(4); }catch(e){} tst('🌈','כל הקירות ב'+dname(id)+' צבעוניים שוב!'); }
      if(all>=18) sideDone('q_lm45_walls');
      save(); rebuildPoints(); };
    requestAnimationFrame(step);
  }
  /* cans */
  function takeCan(c){
    if(c.taken) return; c.taken=true; const id=L45.scene; setf(`lm45c_${id}_${c.i}`); sideStart('q_lm45_cans');
    const n=countFlags('lm45c_'); blip([988,1319,1760]); tst('🥫',`פחית זהב! (${n}/24)`);
    if(n===3){ try{ crystals(5); }catch(e){} } if(n===8){ try{ addItem('spring'); }catch(e){} } if(n===16){ try{ crystals(15); }catch(e){} }
    if(n>=24){ try{ crystals(30); }catch(e){} sideDone('q_lm45_cans'); }
    const g=c.g, T0=performance.now(); const up=()=>{ const t=(performance.now()-T0)/600; g.position.y=t*2; g.scale.setScalar(Math.max(.01,1-t)); if(t<1) requestAnimationFrame(up); else if(g.parent) g.parent.remove(g); }; up();
    L45.cans=L45.cans.filter(x=>x!==c); save();
  }
  /* requests */
  function request(id){
    const rq=L45.req; if(!rq) return; const R=rq.R, qid=`q_lm45_${id}`, st=G.quests[qid], s='lm45_req_'+id; faceHero(rq.m);
    if(st==='done'){ say([{s,t:R.back[1]}]); return; }
    if(st==='active'&&has(`lm45i_${id}`)){ say([{s,t:R.back[0]},{s:'eilam',t:'בבקשה. שמרתי עליו כל הדרך.'},{s,t:R.back[1]}],()=>{
        sideDone(qid); try{ crystals(6); }catch(e){} try{ addXP(25,'עזרת לשכנים'); }catch(e){} try{ addItem(R.gift); }catch(e){} save(); rebuildPoints(); }); return; }
    if(st==='active'){ say([{s,t:R.wait}]); return; }
    say([{s,t:R.ask[0]},{s,t:R.ask[1]},{ch:[{t:'אני אמצא את זה',fn:()=>{ setTimeout(()=>{ sideStart(qid); placeItem(id); rebuildPoints(); save(); },50); }},{t:'אולי אחר כך',end:true}]}]);
  }
  function placeItem(id){ const rq=L45.req, lay=L45.lay; if(!rq||rq.item||!lay||!lay.item||L45.scene!==id) return; const it=itemModel(rq.R.model); it.position.set(lay.item[0],0,lay.item[1]); L45.root.add(it); rq.item={m:it,x:lay.item[0],z:lay.item[1]}; }
  function pickItem(id){ const rq=L45.req; if(!rq||!rq.item) return; setf(`lm45i_${id}`); const m=rq.item.m; rq.item=null; if(m.parent) m.parent.remove(m);
    blip([660,880,1175]); tst(rq.R.icon,'מצאת את '+rq.R.item+'! עכשיו להחזיר '+(rq.R.f?'אותה':'אותו')+' אל '+rq.R.who+'.'); save(); rebuildPoints(); }

  /* ---------- race ---------- */
  function racePrompt(id){
    if(L45.race){ return; } const lay=L45.lay; if(!lay) return; faceHero(L45.racer.m);
    const P=W3.player.position, pts=lay.race.rings, start=[P.x,P.z];
    // a generous limit: out and back along every avenue through the plaza
    let dist=0, cur=start; pts.forEach(p=>{ dist+=Math.hypot(cur[0],cur[1])+Math.hypot(p[0],p[1]); cur=p; });
    const limit=Math.round(dist/6.2+8), best=G.flags[`lm45rb_${id}`];
    say([{s:'lm45_racer',t:has(`lm45r_${id}`)?`שוב? השיא שלך פה: ${(+best||0).toFixed(1)} שניות.`:'אתה אורי, נכון? אומרים שאתה מהיר כמו שאתה צבעוני. בוא נבדוק.'},
      {s:'lm45_racer',t:`ארבע טבעות צבע, אחת בכל רחוב. יש לך ${limit} שניות. מוכן?`},
      {ch:[{t:'יאללה!',fn:()=>setTimeout(()=>countdown(id,limit),250)},{t:'לא עכשיו',end:true}]}]);
  }
  function hud(){ let h=$id('lm45-race'); if(!h){ h=document.createElement('div'); h.id='lm45-race'; document.body.appendChild(h); } let c=$id('lm45-count'); if(!c){ c=document.createElement('div'); c.id='lm45-count'; document.body.appendChild(c); } return {h,c}; }
  function countdown(id,limit){
    const {c}=hud(); let n=3; const show=t=>{ c.classList.remove('on'); void c.offsetWidth; c.textContent=t; c.classList.add('on'); clearTimeout(c._h); c._h=setTimeout(()=>c.classList.remove('on'),720); };
    const go=()=>{ if(L45.scene!==id) return; if(n>0){ show(String(n)); blip([660]); n--; setTimeout(go,800); } else { show('!צא'); blip([990,1320]); startRace(id,limit); } };
    go();
  }
  function startRace(id,limit){
    const lay=L45.lay; if(!lay||!L45.root) return; const rings=[];
    lay.race.rings.forEach((p,i)=>{ const g=new THREE.Group(); g.position.set(p[0],0,p[1]);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.12,10,32),new THREE.MeshBasicMaterial({color:new THREE.Color(PAL[i%PAL.length])})); ring.position.y=1.5; g.add(ring);
      const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:new THREE.Color(PAL[i%PAL.length]),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6})); glow.scale.set(3.4,3.4,1); glow.position.y=1.5; g.add(glow);
      const beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.4,14,10,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(PAL[i%PAL.length]),transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=7; g.add(beam);
      L45.root.add(g); rings.push({g,ring,x:p[0],z:p[1]}); });
    L45.race={id,limit,t0:performance.now(),rings,got:0}; const {h}=hud(); h.classList.add('on'); drawHud();
  }
  function drawHud(){ const r=L45.race; if(!r) return; const {h}=hud(); const left=Math.max(0,r.limit-(performance.now()-r.t0)/1000); h.innerHTML=`🏁 טבעות ${r.got}/4 · <b>${left.toFixed(1)}</b>`; h.classList.toggle('warn',left<6); }
  function endRace(win,silent){
    const r=L45.race; if(!r) return; L45.race=null; r.rings.forEach(x=>{ if(x.g.parent) x.g.parent.remove(x.g); }); const h=$id('lm45-race'); if(h) h.classList.remove('on','warn'); if(silent) return;
    const id=r.id, time=(performance.now()-r.t0)/1000;
    if(win){ const first=!has(`lm45r_${id}`), best=+G.flags[`lm45rb_${id}`]||0, rec=!best||time<best; setf(`lm45r_${id}`); if(rec) setf(`lm45rb_${id}`,Math.round(time*10)/10);
      try{ LMAUDIO.jingle('quest'); }catch(e){} tst('🏁',`ניצחת! ${time.toFixed(1)} שניות${rec&&!first?' · שיא חדש!':''}`);
      if(first){ try{ crystals(5); }catch(e){} try{ addXP(20,'ניצחון במרוץ'); }catch(e){} } else if(rec){ try{ addXP(6,'שיא חדש'); }catch(e){} }
      save(); rebuildPoints(); }
    else tst('⏱️','כמעט! נועם מחכה לסיבוב נוסף.');
  }

  /* ---------- per frame ---------- */
  const tmp=new THREE.Object3D(), col=new THREE.Color();
  function tick(dt){
    if(typeof W3==='undefined'||!L45.root||L45.scene!==W3.current){ if(L45.race&&(typeof W3==='undefined'||L45.scene!==W3.current)) endRace(null,true); return; }
    if(W3.mode!=='explore'){ if(L45.race) endRace(false); return; }
    dt=Math.min(.05,dt||.016); L45.t+=dt; L45.frame++; const t=L45.t, P=W3.player&&W3.player.position; if(!P) return;
    // trees sway (every other frame)
    if(L45.frame%2===0) L45.sway.forEach(S=>{ S.b.forEach(([x,y,z,sx,sy,sz,ry],i)=>{ const w=Math.sin(t*1.2+x*.3+z*.2)*.05; tmp.position.set(x+w*y*.25,y,z+w*y*.12); tmp.rotation.set(0,ry,w*.6); tmp.scale.set(sx,sy,sz); tmp.updateMatrix(); S.m.setMatrixAt(i,tmp.matrix); }); S.m.instanceMatrix.needsUpdate=true; });
    // clocks tell the real time
    if(L45.clocks.length){ const d=new Date(), s=d.getSeconds()+d.getMilliseconds()/1000, m=d.getMinutes()+s/60, h=(d.getHours()%12)+m/60; L45.clocks.forEach(c=>{ c.s.rotation.z=-s/60*Math.PI*2; c.m.rotation.z=-m/60*Math.PI*2; c.h.rotation.z=-h/12*Math.PI*2; }); }
    // smoke
    if(L45.smoke){ const S=L45.smoke; S.p.forEach((p,i)=>{ p.age+=dt; if(p.age>4) p.age=0; const v=S.tops[p.v], k=p.age/4; tmp.position.set(v[0]+k*2.2+Math.sin(p.age+i)*.3,v[1]+k*5,v[2]+k*.8); tmp.quaternion.copy(W3.camera.quaternion); const sz=1+k*3.2; tmp.scale.set(sz,sz,sz); tmp.updateMatrix(); S.m.setMatrixAt(i,tmp.matrix); }); S.m.instanceMatrix.needsUpdate=true; }
    // balloons bob
    L45.balloons.forEach(b=>{ b.m.position.y=b.y+Math.sin(t*1.4+b.ph)*.18; b.m.position.x=b.x+Math.sin(t*.9+b.ph)*.12; });
    // motes around the hero
    const Mo=L45.motes; if(Mo){ Mo.p.forEach((p,i)=>{ p.ph+=dt*p.s;
        if(Mo.kind==='butterfly'){ p.x+=Math.sin(p.ph*.7+i)*dt*1.1; p.z+=Math.cos(p.ph*.5+i*2)*dt*1.1; p.y=1+Math.sin(p.ph*1.3)*.6+i%3*.4; }
        else if(Mo.kind==='spark'){ p.y+=dt*(1.2+p.s); p.x+=Math.sin(p.ph*3)*dt*.3; if(p.y>4){ p.y=.3; p.x=(Math.random()-.5)*20; p.z=(Math.random()-.5)*20; } }
        else if(Mo.kind==='bubble'){ p.y+=dt*.35*p.s; p.x+=Math.sin(p.ph)*dt*.2; if(p.y>7){ p.y=.4; p.x=(Math.random()-.5)*24; p.z=(Math.random()-.5)*24; } }
        else { p.x+=Math.sin(p.ph*.9+i)*dt*.5; p.z+=Math.cos(p.ph*.7+i)*dt*.5; p.y=1+Math.sin(p.ph*.6+i)*.8+i%4*.3; }
        if(Math.abs(p.x)>14){ p.x=-Math.sign(p.x)*13; } if(Math.abs(p.z)>14){ p.z=-Math.sign(p.z)*13; }
        tmp.position.set(P.x+p.x,p.y,P.z+p.z);
        if(Mo.kind==='butterfly'){ tmp.rotation.set(Math.PI/2,0,p.ph*.5); const f=.2+Math.abs(Math.sin(p.ph*14)); tmp.scale.set(f,1,1); }
        else if(Mo.kind==='firefly'){ tmp.rotation.set(0,0,0); const b=Math.max(.15,Math.sin(p.ph*2.2+i)); tmp.scale.set(b*1.4,b*1.4,b*1.4); }
        else if(Mo.kind==='spark'){ tmp.rotation.set(0,0,0); const b=Math.max(0,1-p.y/4); tmp.scale.set(b,b,b); }
        else { tmp.rotation.set(0,0,0); tmp.scale.set(p.s,p.s,p.s); }
        tmp.updateMatrix(); Mo.m.setMatrixAt(i,tmp.matrix); }); Mo.m.instanceMatrix.needsUpdate=true; }
    // people (only drawn near the hero: each one is a full character)
    if(L45.frame%10===0){ const near=(x,z)=>Math.hypot(x-P.x,z-P.z)<30; L45.npcs.forEach(v=>{ v.g.visible=near(v.x,v.z); }); if(L45.req) L45.req.m.visible=near(L45.req.x,L45.req.z); if(L45.racer) L45.racer.m.visible=near(L45.racer.x,L45.racer.z); }
    L45.npcs.forEach(v=>{ if(!v.g.visible) return; const p=v.m.userData.parts||{}, d=Math.hypot(v.x-P.x,v.z-P.z), ph=t+v.ph;
      if(p.head) p.head.rotation.y=d<5?Math.max(-.9,Math.min(.9,Math.atan2(P.x-v.x,P.z-v.z)-v.g.rotation.y)):Math.sin(ph*.4)*.3;
      if(v.kind==='painter'&&p.armR){ p.armR.rotation.x=-1.35+Math.sin(ph*3)*.25; p.armR.rotation.z=Math.sin(ph*1.5)*.3; }
      if(v.kind==='kid'&&v.props.ball){ const b=Math.abs(Math.sin(ph*3.2)); v.props.ball.position.y=.16+b*.9; if(p.armR) p.armR.rotation.x=-.5-(1-b)*.6; }
      if(v.kind==='sweeper'&&v.props.broom){ v.props.broom.rotation.z=Math.sin(ph*2.4)*.35; if(p.armL&&p.armR){ p.armL.rotation.x=-.6+Math.sin(ph*2.4)*.2; p.armR.rotation.x=-.6-Math.sin(ph*2.4)*.2; } }
      if(v.kind==='photo'&&v.props.flash){ const k=(ph%4.5); v.props.flash.material.opacity=k<.12?1-k/.12:0; }
      if((v.kind==='meditate'||v.kind==='dreamer')&&p.torso){ const s=1+Math.sin(ph*.9)*.025; p.torso.scale.set(1,s,1); }
      if(v.kind==='dreamer'&&v.props.bubbles) v.props.bubbles.forEach((b,k)=>{ b.position.y=1.6+k*.3+Math.sin(ph*.8+k)*.2; });
      if(v.kind==='reader'&&v.props.paper&&p.head){ p.head.rotation.x=.25; v.props.paper.rotation.y=Math.sin(ph*.3)>.97?.4:0; }
      if(v.kind==='miner'&&p.armR){ const k=Math.max(0,Math.sin(ph*2.2)); p.armR.rotation.x=-2.2+k*1.9; }
      if(v.kind==='chat'){ if(p.armR) p.armR.rotation.x=-.4+Math.sin(ph*2.6)*.35; const p2=v.m2&&v.m2.userData.parts; if(p2&&p2.armL) p2.armL.rotation.x=-.3+Math.sin(ph*1.9+1)*.3; }
      if(v.kind==='traveler'&&p.legR) p.legR.rotation.x=Math.max(0,Math.sin(ph*5))*-.15;
      if(v.kind==='worker'&&p.armR) p.armR.rotation.x=-.9+Math.sin(ph*4)*.15;
    });
    if(L45.req){ const p=L45.req.m.userData.parts; if(p&&p.armR) p.armR.rotation.x=Math.sin(t*1.1)*.08; if(L45.req.item){ const s=L45.req.item.m.userData.spin; if(s){ s.rotation.y=t*1.6; s.position.y=.75+Math.sin(t*2)*.12; } } }
    if(L45.racer){ const p=L45.racer.m.userData.parts; if(p&&p.legL&&!L45.race){ const j=Math.sin(t*6); p.legL.rotation.x=j*.12; p.legR.rotation.x=-j*.12; } }
    // cans: spin, glint, pick up on contact
    L45.cans.slice().forEach(c=>{ c.can.rotation.y=t*2.4; c.can.position.y=.9+Math.sin(t*2+c.i)*.1; c.glow.material.opacity=.55+Math.sin(t*4+c.i)*.3;
      if(Math.hypot(c.x-P.x,c.z-P.z)<1.35&&typeof canControl==='function'&&canControl()) takeCan(c); });
    // race
    const r=L45.race; if(r){ const left=r.limit-(performance.now()-r.t0)/1000;
      r.rings.forEach(x=>{ if(x.done) return; x.ring.rotation.y=t*1.5; if(Math.hypot(x.x-P.x,x.z-P.z)<2.1){ x.done=true; r.got++; blip([1047,1397]); const g=x.g, T0=performance.now(); const pop=()=>{ const k=(performance.now()-T0)/350; g.scale.setScalar(1+k); if(k<1) requestAnimationFrame(pop); else if(g.parent) g.parent.remove(g); }; pop(); } });
      if(L45.frame%3===0) drawHud(); if(r.got>=4) endRace(true); else if(left<=0) endRace(false); }
  }

  /* ---------- install ---------- */
  function install(){
    if(window.__LM45__) return; window.__LM45__=true; registerQuests();
    if(typeof window.loadEnv3D==='function'){ const raw=window.loadEnv3D; window.loadEnv3D=function(id){ L45.ready=false; const r=raw.apply(this,arguments);
      try{ build(id||W3.current); L45.ready=!!L45.root; if(L45.ready) addPoints(L45.scene); try{ updateBeacon&&updateBeacon(); }catch(e){} }catch(e){ console.warn('[LM 0.45 life]',e); } return r; }; }
    if(typeof window.buildScene3DInteractables==='function'){ const rawB=window.buildScene3DInteractables; window.buildScene3DInteractables=function(id){ const r=rawB.apply(this,arguments); try{ if(L45.ready&&L45.scene===(id||W3.current)) addPoints(L45.scene); }catch(e){ console.warn('[LM 0.45 points]',e); } return r; }; }
    if(typeof window.animate3DBody==='function'){ const raw=window.animate3DBody; window.animate3DBody=function(dt){ const r=raw.apply(this,arguments); try{ tick(dt); }catch(e){ if(!L45._err){ L45._err=1; console.warn('[LM 0.45 tick]',e); } } return r; }; }
    try{ if(typeof W3!=='undefined'&&W3.scene&&W3.current&&W3.mode==='explore'&&!L45.root){ build(W3.current); L45.ready=!!L45.root; if(L45.ready) addPoints(L45.scene); } }catch(e){ console.warn('[LM 0.45 life]',e); }
  }
  L45.rebuild=()=>{ build(W3.current); L45.ready=!!L45.root; rebuildPoints(); };
  const later=()=>setTimeout(()=>setTimeout(install,0),0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',later,{once:true}); else later();
})();
