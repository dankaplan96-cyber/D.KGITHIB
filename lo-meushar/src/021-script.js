
/* ==== music.js ==== */
/* ============ OROLOGIA — מנוע מוזיקה (v2, עשיר יותר) ============ */
"use strict";

// The music engine lives in the lm-36-audio-js block (pre-rendered loops); this is the API it fills in.
const MUSIC = { play(){}, stop(){}, mood(){}, setAnxiety(){}, setEnabled(){}, resume(){}, get current(){ return null; } };

window.addEventListener("pointerdown", ()=>{ if(typeof MUSIC!=="undefined") MUSIC.resume(); }, {once:false});
window.setMusicMood=function(m){ if(typeof MUSIC!=="undefined") MUSIC.mood(m); };

