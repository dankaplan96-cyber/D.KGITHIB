
(function(){
 function clearMovement(){if(typeof W3!=='undefined'){W3.keys={};W3.joy={x:0,z:0};W3.walkTarget=null;W3.walkInteract=null;if(W3.dpad)W3.dpad={x:0,z:0};}}
 window.addEventListener('blur',clearMovement);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearMovement();if(G&&G.started)autosave();}});
 window.addEventListener('pagehide',()=>{if(G&&G.started)autosave();});
 function ready(){
   window.LM_GAME_VERSION='0.17.0'; LM_SET_TITLE();
   const title=document.getElementById('title-sub');if(title)title.textContent='אורי, שני חתולים ועיר שלא מפסיקה לבקש אישור.';
   const help=document.createElement('button');help.className='menu-btn';help.textContent='איך משחקים?';
   help.addEventListener('click',()=>modal('איך משחקים?',
     '<p><b>תנועה:</b> הקישו על הקרקע כדי ללכת לשם, או על דמות / חפץ / אויב כדי לגשת ולפעול. גררו אצבע כדי לסובב את המצלמה.</p><p><b>שיחות:</b> הקשה משלימה את המשפט, הקשה נוספת ממשיכה. כשמופיעות אפשרויות — בחרו אחת.</p><p><b>קרבות:</b> הקישו על אויב כדי לכוון אליו. כשתוקפים אתכם מופיע למטה כפתור גדול: לחצו עליו ברגע שהפסים נפגשים, והמכה נהדפת. ״מגן״ חוסם מכה אחת מראש, ודיבור פותח דרך אחרת לניצחון.</p><p><b>אויבים:</b> סיורים מסתובבים בעולם ורודפים אחריכם כשהם מבחינים בכם. בוסים מחכים במקום.</p><p><b>נתקעתם?</b> הקישו על שורת המשימה למעלה. עמוד האור מוביל אל הצעד הבא.</p><p><b>שמירה:</b> המשחק נשמר לבד. אפשר גם לשמור ידנית ולייצא גיבוי מהתפריט ← שמירות.</p>',[{t:'סגור'}]));
   document.getElementById('title-actions').appendChild(help);
   // Earlier title enhancements finish synchronously before this final state refresh.
       // boot() owns the initial title; do not reopen it after the player interacts.
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
